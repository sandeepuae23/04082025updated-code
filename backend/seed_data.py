"""Seed the database with sample data for demonstration"""

from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
from models import Connection, Mapping, Migration
from datetime import datetime
import uuid

# Create all tables
Base.metadata.create_all(bind=engine)

def seed_database():
    """Populate database with sample data"""
    db = SessionLocal()
    
    try:
        # Check if data already exists
        if db.query(Connection).count() > 0:
            print("Database already seeded")
            return
        
        # Create sample connections
        oracle_connection = Connection(
            id=str(uuid.uuid4()),
            name="Production Oracle DB",
            type="oracle",
            host="oracle-prod.company.com",
            port=1521,
            database="ORCL",
            username="migration_user",
            password="encrypted_password",
            status="connected",
            created_at=datetime.utcnow()
        )
        
        elasticsearch_connection = Connection(
            id=str(uuid.uuid4()),
            name="Elasticsearch Cluster",
            type="elasticsearch",
            host="es-cluster.company.com",
            port=9200,
            url="https://es-cluster.company.com:9200",
            username="elastic",
            password="encrypted_password",
            status="connected",
            created_at=datetime.utcnow()
        )
        
        db.add(oracle_connection)
        db.add(elasticsearch_connection)
        db.flush()  # Get IDs
        
        # Create sample field mapping
        sample_mapping = Mapping(
            id=str(uuid.uuid4()),
            name="Customer Orders Mapping",
            source_connection_id=oracle_connection.id,
            target_connection_id=elasticsearch_connection.id,
            field_mappings=[
                {
                    "id": "mapping-1",
                    "sourceField": "CUSTOMER_ID",
                    "targetField": "customer.id",
                    "transformation": "direct",
                    "isRequired": True
                },
                {
                    "id": "mapping-2",
                    "sourceField": "FIRST_NAME,LAST_NAME",
                    "targetField": "customer.fullName",
                    "transformation": "concatenate",
                    "transformationConfig": {"separator": ", "},
                    "isRequired": True
                },
                {
                    "id": "mapping-3",
                    "sourceField": "EMAIL",
                    "targetField": "customer.email",
                    "transformation": "lowercase",
                    "isRequired": True
                },
                {
                    "id": "mapping-4",
                    "sourceField": "LOYALTY_TIER",
                    "targetField": "customer.tier",
                    "transformation": "conditional",
                    "transformationConfig": {
                        "conditions": [
                            {"if": "Bronze", "then": "STANDARD_CUSTOMER"},
                            {"if": "Silver", "then": "PREFERRED_CUSTOMER"},
                            {"if": "Gold", "then": "PREMIUM_CUSTOMER"},
                            {"if": "Platinum", "then": "VIP_CUSTOMER"}
                        ]
                    },
                    "isRequired": False
                },
                {
                    "id": "mapping-5",
                    "sourceField": "ORDER_ITEMS",
                    "targetField": "order.lineItems",
                    "transformation": "array_flatten",
                    "transformationConfig": {
                        "arrayPath": "ORDER_ITEMS",
                        "flattenTo": "lineItems",
                        "includeFields": ["SKU", "PRICE", "QUANTITY"]
                    },
                    "isRequired": False
                }
            ],
            transformation_rules=[
                {
                    "type": "loyalty_tier_mapping",
                    "enabled": True,
                    "description": "Map Oracle loyalty tiers to Elasticsearch values"
                },
                {
                    "type": "address_normalization",
                    "enabled": True,
                    "description": "Normalize address formats and add validation"
                }
            ],
            business_rules=[
                {
                    "name": "Loyalty Tier Mapping",
                    "description": "Map Oracle loyalty tiers to Elasticsearch values",
                    "enabled": True,
                    "conditions": [
                        {"field": "LOYALTY_TIER", "operator": "equals", "value": "Bronze"},
                        {"field": "LOYALTY_TIER", "operator": "equals", "value": "Silver"},
                        {"field": "LOYALTY_TIER", "operator": "equals", "value": "Gold"},
                        {"field": "LOYALTY_TIER", "operator": "equals", "value": "Platinum"}
                    ],
                    "actions": [
                        {"type": "transform", "mapping": "tier_mapping"}
                    ]
                },
                {
                    "name": "Address Normalization",
                    "description": "Standardize address formats",
                    "enabled": True,
                    "conditions": [
                        {"field": "ADDRESSES", "operator": "exists"}
                    ],
                    "actions": [
                        {"type": "normalize", "target": "addresses"}
                    ]
                }
            ],
            created_at=datetime.utcnow()
        )
        
        db.add(sample_mapping)
        db.flush()
        
        # Create sample migrations
        migrations = [
            Migration(
                id=str(uuid.uuid4()),
                name="Customer Orders Migration",
                mapping_id=sample_mapping.id,
                source_query="SELECT * FROM CUSTOMERS c JOIN ORDERS o ON c.CUSTOMER_ID = o.CUSTOMER_ID",
                status="running",
                progress=78,
                total_records=200000,
                processed_records=156000,
                error_count=12,
                batch_size=10000,
                workers=4,
                priority="high",
                started_at=datetime.utcnow(),
                created_at=datetime.utcnow()
            ),
            Migration(
                id=str(uuid.uuid4()),
                name="Product Catalog Migration",
                mapping_id=sample_mapping.id,
                source_query="SELECT * FROM PRODUCTS",
                status="completed",
                progress=100,
                total_records=50000,
                processed_records=50000,
                error_count=0,
                batch_size=5000,
                workers=2,
                priority="normal",
                started_at=datetime.utcnow(),
                completed_at=datetime.utcnow(),
                created_at=datetime.utcnow()
            ),
            Migration(
                id=str(uuid.uuid4()),
                name="User Profiles Migration",
                mapping_id=sample_mapping.id,
                source_query="SELECT * FROM USER_PROFILES",
                status="pending",
                progress=0,
                total_records=75000,
                processed_records=0,
                error_count=0,
                batch_size=8000,
                workers=3,
                priority="low",
                created_at=datetime.utcnow()
            )
        ]
        
        for migration in migrations:
            db.add(migration)
        
        db.commit()
        print("Database seeded successfully!")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()