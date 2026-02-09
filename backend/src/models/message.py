from uuid import UUID, uuid4
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import Enum as SQLEnum

from sqlmodel import Field, SQLModel
import enum


class SenderEnum(str, enum.Enum):
    user = "user"
    assistant = "assistant"


class MessageBase(SQLModel):
    conversation_id: UUID = Field(foreign_key="conversation.conversation_id")
    sender: SenderEnum = Field(sa_column=SQLEnum(SenderEnum))
    content: str = Field(min_length=1)
    # tool_calls: Optional[dict] = Field(default=None)  # Any tools called during message processing - JSON field handling varies by database
    response_to: Optional[UUID] = Field(default=None)  # Reference to the message this responds to


class Message(MessageBase, table=True):
    message_id: UUID = Field(default_factory=uuid4, primary_key=True)
    conversation_id: UUID = Field(foreign_key="conversation.conversation_id")
    sender: SenderEnum = Field(sa_column=SQLEnum(SenderEnum))
    content: str = Field(min_length=1)
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    # tool_calls: Optional[dict] = Field(default=None)  # Any tools called during message processing - JSON field handling varies by database
    response_to: Optional[UUID] = Field(default=None)  # Reference to the message this responds to


class MessageCreate(MessageBase):
    pass


class MessageUpdate(SQLModel):
    content: Optional[str] = Field(default=None, min_length=1)
    # tool_calls: Optional[dict] = Field(default=None)  # Any tools called during message processing - JSON field handling varies by database
    response_to: Optional[UUID] = Field(default=None)  # Reference to the message this responds to


class MessageRead(MessageBase):
    message_id: UUID
    conversation_id: UUID
    sender: SenderEnum
    content: str
    timestamp: datetime
    # tool_calls: Optional[dict]  # Any tools called during message processing - JSON field handling varies by database
    response_to: Optional[UUID]  # Reference to the message this responds to