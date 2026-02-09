"""
MCP tool for listing tasks.
"""
from typing import Dict, Any, List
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


async def list_tasks(user_id: str, completed: bool = None) -> Dict[str, Any]:
    """
    Retrieves all tasks for the authenticated user.

    Args:
        user_id: ID of the user whose tasks to retrieve
        completed: Optional filter for completed/incomplete tasks

    Returns:
        Array of task objects
    """
    try:
        # Convert user_id to UUID
        user_uuid = UUID(user_id)

        # Get a database session and retrieve tasks
        session_gen = get_session()
        session = next(session_gen)
        try:
            task_service = TaskService(session)
            tasks = task_service.get_tasks_by_user(user_uuid, completed)
        finally:
            session.close()

        # Format the tasks for return
        formatted_tasks = []
        for task in tasks:
            formatted_tasks.append({
                "task_id": str(task.id),
                "title": task.title,
                "description": task.description,
                "completed": task.is_completed,
                "created_at": task.created_at.isoformat(),
                "updated_at": task.updated_at.isoformat()
            })

        return {
            "tasks": formatted_tasks
        }
    except Exception as e:
        return {
            "error": f"Failed to list tasks: {str(e)}"
        }