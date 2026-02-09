from fastapi import APIRouter
from src.api.chat import chat_endpoints

router = APIRouter()

# Include the chat endpoints
router.include_router(chat_endpoints.router, prefix="/chat", tags=["chat"])