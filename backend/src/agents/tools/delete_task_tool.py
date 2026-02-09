"""
MCP tool for deleting a task.
"""
from typing import Dict, Any
from src.services.task_service import TaskService
from uuid import UUID
from src.core.database import SessionLocal


def get_session():
    """Generator to yield database sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def delete_task(task_id: str, user_id: str) -> Dict[str, Any]:
    """
    Removes a specific task.

    Args:
        task_id: ID of the task to delete
        user_id: ID of the user who owns the task

    Returns:
        Confirmation of deletion
    """
    try:
        # Convert IDs to UUIDs
        task_uuid = UUID(task_id)
        user_uuid = UUID(user_id)

        # Get a database session and delete the task
        session_gen = get_session()
        session = next(session_gen)
        try:
            task_service = TaskService(session)
            success = task_service.delete_task(task_uuid, user_uuid)
        finally:
            session.close()

        # Return confirmation
        return {
            "deleted": success,
            "task_id": task_id
        }
    except Exception as e:
        return {
            "error": f"Failed to delete task: {str(e)}"
        }