from fastapi import APIRouter

from src.api.v1 import tasks
from src.api.v1 import auth
from src.api.v1 import chat_router

api_router = APIRouter()
api_router.include_router(tasks.router, prefix="/users", tags=["tasks"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(chat_router.router, prefix="", tags=["chat"])