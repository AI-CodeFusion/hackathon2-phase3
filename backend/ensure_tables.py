"""
Script to ensure database tables are created in Neon PostgreSQL
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from sqlmodel import SQLModel
from src.core.database import engine

def create_tables():
    """Create all tables in the database"""
    print("Creating tables in the database...")
    
    # Import models to register them with SQLModel metadata
    from src.models.task import Task
    from src.models.user import User
    from src.models.conversation import Conversation
    from src.models.message import Message
    
    # Create all tables
    SQLModel.metadata.create_all(bind=engine)
    
    print("Tables created successfully!")

if __name__ == "__main__":
    create_tables()