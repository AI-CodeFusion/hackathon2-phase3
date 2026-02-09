"""
MCP tool for updating a task.
"""
from typing import Dict, Any
from src.services.task_service import TaskService
from src.models.task import TaskUpdate
from uuid import UUID
from src.core.database import SessionLocal


def get_session():
    """Generator to yield database sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def update_task(task_id: str, user_id: str, title: str = None, description: str = None, completed: bool = None) -> Dict[str, Any]:
    """
    Modifies an existing task.

    Args:
        task_id: ID of the task to update
        user_id: ID of the user who owns the task
        title: New title (optional)
        description: New description (optional)
        completed: New completion status (optional)

    Returns:
        Updated task object
    """
    try:
        # Convert IDs to UUIDs
        task_uuid = UUID(task_id)
        user_uuid = UUID(user_id)

        # Prepare update data
        task_update_data = {}
        if title is not None:
            task_update_data['title'] = title
        if description is not None:
            task_update_data['description'] = description
        if completed is not None:
            task_update_data['is_completed'] = completed

        task_update = TaskUpdate(**task_update_data)

        # Get a database session and update the task
        session_gen = get_session()
        session = next(session_gen)
        try:
            task_service = TaskService(session)
            updated_task = task_service.update_task(task_uuid, task_update, user_uuid)
        finally:
            session.close()

        if updated_task is None:
            return {"error": "Task not found or unauthorized"}

        # Return the updated task data
        return {
            "task_id": str(updated_task.id),
            "title": updated_task.title,
            "description": updated_task.description,
            "completed": updated_task.is_completed,
            "created_at": updated_task.created_at.isoformat(),
            "updated_at": updated_task.updated_at.isoformat()
        }
    except Exception as e:
        return {
            "error": f"Failed to update task: {str(e)}"
        }