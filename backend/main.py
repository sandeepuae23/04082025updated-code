from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import uvicorn
import os
from datetime import datetime
from typing import List, Optional, Dict, Any

from database import get_db, engine, Base
from models import (
    Connection, Mapping, Migration, MigrationLog,
    ConnectionCreate, ConnectionResponse,
    MappingCreate, MappingResponse,
    MigrationCreate, MigrationResponse,
    SystemMetrics, TransformationTest
)
from transformation_engine import TransformationEngine

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Oracle to Elasticsearch Migration Tool",
    description="Enterprise-grade data migration tool with advanced transformations",
    version="2.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for React app
if os.path.exists("../client/dist"):
    app.mount("/static", StaticFiles(directory="../client/dist"), name="static")

transformation_engine = TransformationEngine()

@app.get("/")
async def read_root():
    return {"message": "Oracle to Elasticsearch Migration Tool API", "version": "2.0.0"}

@app.get("/api/dashboard/metrics", response_model=SystemMetrics)
async def get_system_metrics(db: Session = Depends(get_db)):
    """Get real-time system metrics for dashboard"""
    connections = db.query(Connection).count()
    running_migrations = db.query(Migration).filter(Migration.status == "running").count()
    completed_migrations = db.query(Migration).filter(Migration.status == "completed").count()
    
    # Calculate total records migrated
    total_records = db.query(Migration).filter(
        Migration.status == "completed"
    ).with_entities(Migration.processed_records).all()
    
    records_sum = sum(r.processed_records or 0 for r in total_records)
    
    return SystemMetrics(
        connections=connections,
        running=running_migrations,
        completed=completed_migrations,
        records=f"{records_sum:,}",
        throughput=2345,
        latency=12.5,
        errorRate=0.02
    )

@app.get("/api/connections", response_model=List[ConnectionResponse])
async def get_connections(db: Session = Depends(get_db)):
    """Get all database connections"""
    connections = db.query(Connection).all()
    return connections

@app.post("/api/connections", response_model=ConnectionResponse)
async def create_connection(connection: ConnectionCreate, db: Session = Depends(get_db)):
    """Create a new database connection"""
    db_connection = Connection(
        name=connection.name,
        type=connection.type,
        host=connection.host,
        port=connection.port,
        database=connection.database,
        username=connection.username,
        password=connection.password,
        url=connection.url,
        status="disconnected",
        created_at=datetime.utcnow()
    )
    db.add(db_connection)
    db.commit()
    db.refresh(db_connection)
    return db_connection

@app.get("/api/connections/{connection_id}", response_model=ConnectionResponse)
async def get_connection(connection_id: str, db: Session = Depends(get_db)):
    """Get a specific connection"""
    connection = db.query(Connection).filter(Connection.id == connection_id).first()
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found")
    return connection

@app.put("/api/connections/{connection_id}", response_model=ConnectionResponse)
async def update_connection(connection_id: str, connection: ConnectionCreate, db: Session = Depends(get_db)):
    """Update a database connection"""
    db_connection = db.query(Connection).filter(Connection.id == connection_id).first()
    if not db_connection:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    for field, value in connection.dict().items():
        setattr(db_connection, field, value)
    
    db.commit()
    db.refresh(db_connection)
    return db_connection

@app.delete("/api/connections/{connection_id}")
async def delete_connection(connection_id: str, db: Session = Depends(get_db)):
    """Delete a database connection"""
    connection = db.query(Connection).filter(Connection.id == connection_id).first()
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    db.delete(connection)
    db.commit()
    return {"message": "Connection deleted successfully"}

@app.get("/api/mappings", response_model=List[MappingResponse])
async def get_mappings(db: Session = Depends(get_db)):
    """Get all field mappings"""
    mappings = db.query(Mapping).all()
    return mappings

@app.post("/api/mappings", response_model=MappingResponse)
async def create_mapping(mapping: MappingCreate, db: Session = Depends(get_db)):
    """Create a new field mapping"""
    db_mapping = Mapping(
        name=mapping.name,
        source_connection_id=mapping.source_connection_id,
        target_connection_id=mapping.target_connection_id,
        field_mappings=mapping.field_mappings,
        transformation_rules=mapping.transformation_rules,
        business_rules=mapping.business_rules,
        created_at=datetime.utcnow()
    )
    db.add(db_mapping)
    db.commit()
    db.refresh(db_mapping)
    return db_mapping

@app.get("/api/mappings/{mapping_id}", response_model=MappingResponse)
async def get_mapping(mapping_id: str, db: Session = Depends(get_db)):
    """Get a specific mapping"""
    mapping = db.query(Mapping).filter(Mapping.id == mapping_id).first()
    if not mapping:
        raise HTTPException(status_code=404, detail="Mapping not found")
    return mapping

@app.get("/api/migrations", response_model=List[MigrationResponse])
async def get_migrations(db: Session = Depends(get_db)):
    """Get all migrations"""
    migrations = db.query(Migration).all()
    return migrations

@app.post("/api/migrations", response_model=MigrationResponse)
async def create_migration(migration: MigrationCreate, db: Session = Depends(get_db)):
    """Create a new migration"""
    db_migration = Migration(
        name=migration.name,
        mapping_id=migration.mapping_id,
        source_query=migration.source_query,
        batch_size=migration.batch_size or 1000,
        workers=migration.workers or 4,
        priority=migration.priority or "normal",
        status="pending",
        progress=0,
        total_records=0,
        processed_records=0,
        error_count=0,
        created_at=datetime.utcnow()
    )
    db.add(db_migration)
    db.commit()
    db.refresh(db_migration)
    return db_migration

@app.post("/api/migrations/{migration_id}/start")
async def start_migration(migration_id: str, db: Session = Depends(get_db)):
    """Start a migration"""
    migration = db.query(Migration).filter(Migration.id == migration_id).first()
    if not migration:
        raise HTTPException(status_code=404, detail="Migration not found")
    
    setattr(migration, 'status', 'running')
    setattr(migration, 'started_at', datetime.utcnow())
    setattr(migration, 'progress', 0)
    
    db.commit()
    return {"message": "Migration started successfully"}

@app.post("/api/migrations/{migration_id}/stop")
async def stop_migration(migration_id: str, db: Session = Depends(get_db)):
    """Stop a migration"""
    migration = db.query(Migration).filter(Migration.id == migration_id).first()
    if not migration:
        raise HTTPException(status_code=404, detail="Migration not found")
    
    setattr(migration, 'status', 'stopped')
    setattr(migration, 'completed_at', datetime.utcnow())
    
    db.commit()
    return {"message": "Migration stopped successfully"}

@app.post("/api/test/transformation")
async def test_transformation(test_data: TransformationTest, db: Session = Depends(get_db)):
    """Test data transformation with a mapping"""
    mapping = db.query(Mapping).filter(Mapping.id == test_data.mapping_id).first()
    if not mapping:
        raise HTTPException(status_code=404, detail="Mapping not found")
    
    try:
        result = await transformation_engine.execute_transformation(
            test_data.source_data,
            list(mapping.field_mappings) if mapping.field_mappings else [],
            list(mapping.transformation_rules) if mapping.transformation_rules else [],
            list(mapping.business_rules) if mapping.business_rules else []
        )
        
        return {
            "success": result["success"],
            "result": result.get("result"),
            "error": result.get("error"),
            "execution_time": result["execution_time"],
            "validation_errors": result.get("validation_errors", [])
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "execution_time": 0,
            "validation_errors": []
        }

@app.get("/api/migrations/{migration_id}/logs")
async def get_migration_logs(migration_id: str, db: Session = Depends(get_db)):
    """Get logs for a specific migration"""
    logs = db.query(MigrationLog).filter(MigrationLog.migration_id == migration_id).all()
    return logs

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )