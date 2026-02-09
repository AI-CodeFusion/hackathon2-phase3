"""
Test script to verify task creation functionality
"""
import os
from uuid import uuid4
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from sqlmodel import Session
from src.core.database import SessionLocal, engine
from src.models.task import Task, TaskCreate
from src.models.user import User, UserCreate
from src.services.task_service import TaskService
from src.core.security import get_password_hash


def test_task_creation():
    """Test task creation functionality"""
    print("Testing task creation...")
    
    # Create a test user with a unique email
    import uuid
    unique_email = f"test_{uuid.uuid4()}@example.com"
    user_data = UserCreate(email=unique_email, password="testpassword")
    hashed_password = get_password_hash(user_data.password)
    
    with SessionLocal() as session:
        # Create user with a unique email
        user = User(email=user_data.email, hashed_password=hashed_password)
        session.add(user)
        try:
            session.commit()
            session.refresh(user)
        except Exception as e:
            # If user already exists, retrieve the existing user
            session.rollback()
            from sqlmodel import select
            existing_user = session.exec(select(User).where(User.email == user_data.email)).first()
            if existing_user:
                user = existing_user
            else:
                raise e
        
        print(f"Created user: {user.email} with ID: {user.id}")
        
        # Create a task for the user
        task_data = TaskCreate(title="Test Task", description="This is a test task")
        task_service = TaskService(session)
        created_task = task_service.create_task(task_data, user.id)
        
        print(f"Created task: {created_task.title} with ID: {created_task.id}")
        
        # Verify the task was created and is associated with the user
        retrieved_task = task_service.get_task_by_id(created_task.id, user.id)
        if retrieved_task:
            print(f"Successfully retrieved task: {retrieved_task.title}")
            print(f"Task belongs to user: {retrieved_task.user_id}")
            print("Task creation and persistence is working correctly!")
        else:
            print("ERROR: Task was not found in the database!")
            
        # Clean up - delete the test data
        session.delete(retrieved_task)
        session.delete(user)
        session.commit()
        print("Test data cleaned up.")


if __name__ == "__main__":
    test_task_creation()