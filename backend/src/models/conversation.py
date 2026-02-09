from uuid import UUID, uuid4
from datetime import datetime, timezone
from typing import Optional

from sqlmodel import Field, SQLModel


class ConversationBase(SQLModel):
    user_id: UUID = Field(foreign_key="user.id")


class Conversation(ConversationBase, table=True):
    conversation_id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="user.id")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    # Note: JSON field handling varies by database - implementation depends on the database backend


class ConversationCreate(ConversationBase):
    pass


class ConversationUpdate(SQLModel):
    pass


class ConversationRead(ConversationBase):
    conversation_id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime