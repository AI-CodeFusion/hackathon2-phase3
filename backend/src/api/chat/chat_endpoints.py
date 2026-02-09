from fastapi import APIRouter, Depends, HTTPException, status
from uuid import UUID
from typing import Dict, Any, Optional
from ..deps import get_current_user
from src.models.user import User

# Import the AI agent
from src.agents.ai_agent import process_chat_message

router = APIRouter()


@router.post("/users/{user_id}/chat")
async def chat_endpoint(
    user_id: UUID,
    message: str,
    conversation_id: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    """
    Chat endpoint that allows users to interact with the AI chatbot to manage their tasks.
    
    Args:
        user_id: The ID of the user initiating the chat
        message: The natural language instruction from the user
        conversation_id: Optional existing conversation ID
        current_user: The authenticated user (from dependency)
        
    Returns:
        Response from the AI agent with the result of processing the message
    """
    # Verify that the user_id in the path matches the authenticated user
    if str(current_user.id) != str(user_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this user's data"
        )
    
    try:
        # Process the chat message using the AI agent
        response = await process_chat_message(
            message=message,
            user_id=str(user_id),
            conversation_id=conversation_id
        )
        
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing chat message: {str(e)}"
        )