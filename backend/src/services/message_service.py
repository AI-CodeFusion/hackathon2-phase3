"""
Service for managing messages.
"""
from typing import List, Optional
from uuid import UUID
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from src.models.message import Message, MessageCreate
from src.core.database import get_session


async def create_message(message_data: MessageCreate) -> Message:
    """
    Create a new message.
    
    Args:
        message_data: Data for creating the message
        
    Returns:
        The created message
    """
    async with get_session() as session:
        message = Message.from_orm(message_data)
        session.add(message)
        await session.commit()
        await session.refresh(message)
        return message


async def get_message_by_id(message_id: UUID) -> Optional[Message]:
    """
    Get a message by its ID.
    
    Args:
        message_id: The ID of the message
        
    Returns:
        The message if found, None otherwise
    """
    async with get_session() as session:
        statement = select(Message).where(Message.message_id == message_id)
        result = await session.exec(statement)
        return result.first()


async def get_messages_by_conversation(conversation_id: UUID) -> List[Message]:
    """
    Get all messages for a conversation.
    
    Args:
        conversation_id: The ID of the conversation
        
    Returns:
        List of messages in the conversation
    """
    async with get_session() as session:
        statement = select(Message).where(Message.conversation_id == conversation_id).order_by(Message.timestamp)
        result = await session.exec(statement)
        return result.all()


async def update_message(message_id: UUID, message_data: dict) -> Optional[Message]:
    """
    Update a message.
    
    Args:
        message_id: The ID of the message to update
        message_data: Data to update the message with
        
    Returns:
        The updated message if found, None otherwise
    """
    async with get_session() as session:
        statement = select(Message).where(Message.message_id == message_id)
        result = await session.exec(statement)
        message = result.first()
        
        if not message:
            return None
        
        # Update the message with the new data
        for key, value in message_data.items():
            setattr(message, key, value)
            
        session.add(message)
        await session.commit()
        await session.refresh(message)
        return message


async def delete_message(message_id: UUID) -> bool:
    """
    Delete a message.
    
    Args:
        message_id: The ID of the message to delete
        
    Returns:
        True if the message was deleted, False otherwise
    """
    async with get_session() as session:
        statement = select(Message).where(Message.message_id == message_id)
        result = await session.exec(statement)
        message = result.first()
        
        if not message:
            return False
        
        await session.delete(message)
        await session.commit()
        return True