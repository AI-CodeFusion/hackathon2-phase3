from fastapi import FastAPI
from sqlmodel import SQLModel
from src.api.v1.api_router import api_router
from src.core.database import engine

def create_app() -> FastAPI:
    app = FastAPI(
        title="Secure Task API"
    )

    # Create tables on startup
    SQLModel.metadata.create_all(bind=engine)

    app.include_router(api_router, prefix="/api/v1")

    @app.get("/health")
    def health_check():
        return {"status": "healthy"}

    return app


app = create_app()