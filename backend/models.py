from sqlalchemy import Column, String, Integer, DateTime, JSON, Text, Float
from sqlalchemy.sql import func
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

from database import Base

# SQLAlchemy Models
class Connection(Base):
    __tablename__ = "connections"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # oracle, elasticsearch
    host = Column(String, nullable=False)
    port = Column(Integer, nullable=False)
    database = Column(String)
    username = Column(String)
    password = Column(String)
    url = Column(String)
    status = Column(String, default="disconnected")  # connected, disconnected, error
    created_at = Column(DateTime, default=func.now())

class Mapping(Base):
    __tablename__ = "mappings"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    source_connection_id = Column(String, nullable=False)
    target_connection_id = Column(String, nullable=False)
    field_mappings = Column(JSON, nullable=False)
    transformation_rules = Column(JSON, nullable=False)
    business_rules = Column(JSON)
    created_at = Column(DateTime, default=func.now())

class Migration(Base):
    __tablename__ = "migrations"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    mapping_id = Column(String, nullable=False)
    source_query = Column(Text, nullable=False)
    status = Column(String, default="pending")  # pending, running, completed, failed, stopped
    progress = Column(Integer, default=0)
    total_records = Column(Integer)
    processed_records = Column(Integer)
    error_count = Column(Integer)
    batch_size = Column(Integer, default=1000)
    workers = Column(Integer, default=4)
    priority = Column(String, default="normal")
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    error_message = Column(Text)
    created_at = Column(DateTime, default=func.now())

class MigrationLog(Base):
    __tablename__ = "migration_logs"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    migration_id = Column(String, nullable=False)
    level = Column(String, nullable=False)  # info, warning, error
    message = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=func.now())
    log_metadata = Column(JSON)

# Pydantic Models for API
class ConnectionCreate(BaseModel):
    name: str
    type: str
    host: str
    port: int
    database: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None
    url: Optional[str] = None

class ConnectionResponse(BaseModel):
    id: str
    name: str
    type: str
    host: str
    port: int
    database: Optional[str]
    username: Optional[str]
    password: Optional[str]
    url: Optional[str]
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class MappingCreate(BaseModel):
    name: str
    source_connection_id: str
    target_connection_id: str
    field_mappings: List[Dict[str, Any]]
    transformation_rules: List[Dict[str, Any]]
    business_rules: Optional[List[Dict[str, Any]]] = []

class MappingResponse(BaseModel):
    id: str
    name: str
    source_connection_id: str
    target_connection_id: str
    field_mappings: List[Dict[str, Any]]
    transformation_rules: List[Dict[str, Any]]
    business_rules: Optional[List[Dict[str, Any]]]
    created_at: datetime
    
    class Config:
        from_attributes = True

class MigrationCreate(BaseModel):
    name: str
    mapping_id: str
    source_query: str
    batch_size: Optional[int] = 1000
    workers: Optional[int] = 4
    priority: Optional[str] = "normal"

class MigrationResponse(BaseModel):
    id: str
    name: str
    mapping_id: str
    source_query: str
    status: str
    progress: int
    total_records: Optional[int]
    processed_records: Optional[int]
    error_count: Optional[int]
    batch_size: int
    workers: int
    priority: str
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    error_message: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class SystemMetrics(BaseModel):
    connections: int
    running: int
    completed: int
    records: str
    throughput: float
    latency: float
    errorRate: float

class TransformationTest(BaseModel):
    source_data: Dict[str, Any]
    mapping_id: str

class FieldMappingRule(BaseModel):
    id: str
    source_field: str
    target_field: str
    transformation: str
    transformation_config: Optional[Dict[str, Any]] = {}
    is_required: bool = False

class BusinessRule(BaseModel):
    name: str
    description: str
    enabled: bool = True
    conditions: List[Dict[str, Any]] = []
    actions: List[Dict[str, Any]] = []