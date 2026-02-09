"""
Service for managing conversations.
"""
from typing import List, Optional
from uuid import UUID
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from src.models.conversation import Conversation, ConversationCreate
from src.core.database import get_session


async def create_conversation(conversation_data: ConversationCreate) -> Conversation:
    """
    Create a new conversation.
    
    Args:
        conversation_data: Data for creating the conversation
        
    Returns:
        The created conversation
    """
    async with get_session() as session:
        conversation = Conversation.from_orm(conversation_data)
        session.add(conversation)
        await session.commit()
        await session.refresh(conversation)
        return conversation


async def get_conversation_by_id(conversation_id: UUID) -> Optional[Conversation]:
    """
    Get a conversation by its ID.
    
    Args:
        conversation_id: The ID of the conversation
        
    Returns:
        The conversation if found, None otherwise
    """
    async with get_session() as session:
        statement = select(Conversation).where(Conversation.conversation_id == conversation_id)
        result = await session.exec(statement)
        return result.first()


async def get_conversations_by_user(user_id: UUID) -> List[Conversation]:
    """
    Get all conversations for a user.
    
    Args:
        user_id: The ID of the user
        
    Returns:
        List of conversations for the user
    """
    async with get_session() as session:
        statement = select(Conversation).where(Conversation.user_id == user_id)
        result = await session.exec(statement)
        return result.all()


async def update_conversation(conversation_id: UUID, conversation_data: dict) -> Optional[Conversation]:
    """
    Update a conversation.
    
    Args:
        conversation_id: The ID of the conversation to update
        conversation_data: Data to update the conversation with
        
    Returns:
        The updated conversation if found, None otherwise
    """
    async with get_session() as session:
        statement = select(Conversation).where(Conversation.conversation_id == conversation_id)
        result = await session.exec(statement)
        conversation = result.first()
        
        if not conversation:
            return None
        
        # Update the conversation with the new data
        for key, value in conversation_data.items():
            setattr(conversation, key, value)
            
        session.add(conversation)
        await session.commit()
        await session.refresh(conversation)
        return conversation


async def delete_conversation(conversation_id: UUID) -> bool:
    """
    Delete a conversation.
    
    Args:
        conversation_id: The ID of the conversation to delete
        
    Returns:
        True if the conversation was deleted, False otherwise
    """
    async with get_session() as session:
        statement = select(Conversation).where(Conversation.conversation_id == conversation_id)
        result = await session.exec(statement)
        conversation = result.first()
        
        if not conversation:
            return False
        
        await session.delete(conversation)
        await session.commit()
        return True