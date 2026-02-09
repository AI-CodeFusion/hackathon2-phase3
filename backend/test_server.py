from fastapi import FastAPI
from src.api.v1.api_router import api_router
from src.core.database import engine
from sqlmodel import SQLModel

app = FastAPI(title="Debug API")

@app.on_event("startup")
async def startup_event():
    print("Creating tables...")
    try:
        SQLModel.metadata.create_all(bind=engine)
        print("Tables created successfully")
    except Exception as e:
        print(f"Error creating tables: {e}")

app.include_router(api_router, prefix="/api/v1")

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)