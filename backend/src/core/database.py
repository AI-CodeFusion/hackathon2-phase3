from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from urllib.parse import urlparse
from sqlalchemy import event
from sqlalchemy.types import TypeDecorator, String
import json

from src.core.config import settings


class JSONEncodedDict(TypeDecorator):
    """Represents an immutable structure as a json-encoded string."""
    
    impl = String

    def process_bind_param(self, value, dialect):
        if value is not None:
            value = json.dumps(value)
        return value

    def process_result_value(self, value, dialect):
        if value is not None:
            value = json.loads(value)
        return value


def create_engine_and_session():
    """Create database engine and session based on the database URL scheme"""
    parsed_url = urlparse(settings.DATABASE_URL)
    
    if parsed_url.scheme.startswith('postgresql'):
        # For PostgreSQL (Neon or local), use specific connection parameters
        engine = create_engine(
            settings.DATABASE_URL, 
            echo=True,
            pool_pre_ping=True,  # Verify connections before use
            pool_recycle=300,    # Recycle connections every 5 minutes
            pool_size=10,
            max_overflow=20,
        )
    else:
        # For SQLite, use different parameters and register JSON type handler
        engine = create_engine(
            settings.DATABASE_URL,
            echo=True,
        )
        # Register the JSON type handler for SQLite
        @event.listens_for(engine, "connect")
        def sqlite_on_connect(dbapi_connection, connection_record):
            # Enable foreign key constraints
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

    SessionLocal = sessionmaker(engine, expire_on_commit=False)
    return engine, SessionLocal

# Create the engine and session based on the database URL
engine, SessionLocal = create_engine_and_session()