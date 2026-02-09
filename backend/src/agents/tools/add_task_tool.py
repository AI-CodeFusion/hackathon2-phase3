"""
MCP tool for adding a new task.
"""
from typing import Dict, Any
from src.services.task_service import TaskService
from src.models.task import TaskCreate
from uuid import UUID
from src.core.database import SessionLocal


def get_session():
    """Generator to yield database sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def add_task(title: str, user_id: str, description: str = None) -> Dict[str, Any]:
    """
    Creates a new task for the authenticated user.

    Args:
        title: Task title (required)
        user_id: ID of the user creating the task
        description: Task description (optional)

    Returns:
        Created task object with assigned ID
    """
    try:
        # Convert user_id to UUID
        user_uuid = UUID(user_id)

        # Prepare task data
        task_data = TaskCreate(
            title=title,
            description=description,
            is_completed=False  # Default to not completed
        )

        # Get a database session and create the task
        session_gen = get_session()
        session = next(session_gen)
        try:
            task_service = TaskService(session)
            task = task_service.create_task(task_data, user_uuid)
        finally:
            session.close()

        # Return the created task data
        return {
            "task_id": str(task.id),
            "title": task.title,
            "description": task.description,
            "completed": task.is_completed,
            "created_at": task.created_at.isoformat(),
            "updated_at": task.updated_at.isoformat()
        }
    except Exception as e:
        return {
            "error": f"Failed to add task: {str(e)}"
        }