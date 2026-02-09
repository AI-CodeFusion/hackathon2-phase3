from datetime import datetime, timezone
from typing import List, Optional
from uuid import UUID

from sqlmodel import select, Session
from src.models.task import Task, TaskCreate, TaskUpdate
from src.models.user import User


class TaskService:
    def __init__(self, session: Session):
        self.session = session

    def create_task(self, task: TaskCreate, user_id: UUID) -> Task:
        """
        Creates a new task for the specified user.
        Ensures that the task is associated with the correct user.
        """
        db_task = Task(
            title=task.title,
            description=task.description,
            is_completed=task.is_completed,
            due_date=task.due_date,
            user_id=user_id
        )
        self.session.add(db_task)
        self.session.commit()
        self.session.refresh(db_task)
        return db_task

    def get_task_by_id(self, task_id: UUID, user_id: UUID) -> Optional[Task]:
        """
        Retrieves a specific task by its ID for the specified user.
        This ensures that users can only access their own tasks.
        """
        statement = select(Task).where(Task.id == task_id, Task.user_id == user_id)
        result = self.session.execute(statement).scalar_one_or_none()
        return result

    def get_tasks_by_user(self, user_id: UUID, completed: Optional[bool] = None) -> List[Task]:
        """
        Retrieves all tasks for the specified user.
        Optionally filters by completion status.
        """
        statement = select(Task).where(Task.user_id == user_id)
        if completed is not None:
            statement = statement.where(Task.is_completed == completed)
        results = self.session.execute(statement).scalars().all()
        return results

    def update_task(self, task_id: UUID, task_update: TaskUpdate, user_id: UUID) -> Optional[Task]:
        """
        Updates a specific task for the specified user.
        Ensures that users can only update their own tasks.
        """
        db_task = self.get_task_by_id(task_id, user_id)
        if not db_task:
            return None

        task_data = task_update.dict(exclude_unset=True)
        for field, value in task_data.items():
            setattr(db_task, field, value)

        db_task.updated_at = datetime.now(timezone.utc)
        self.session.add(db_task)
        self.session.commit()
        self.session.refresh(db_task)
        return db_task

    def delete_task(self, task_id: UUID, user_id: UUID) -> bool:
        """
        Deletes a specific task for the specified user.
        Ensures that users can only delete their own tasks.
        """
        db_task = self.get_task_by_id(task_id, user_id)
        if not db_task:
            return False

        self.session.delete(db_task)
        self.session.commit()
        return True

    def check_user_owns_task(self, task_id: UUID, user_id: UUID) -> bool:
        """
        Checks if a user owns a specific task.
        Returns True if the user owns the task, False otherwise.
        """
        task = self.get_task_by_id(task_id, user_id)
        return task is not None