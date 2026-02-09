import tempfile
import os
from sqlmodel import SQLModel, create_engine
from src.core.database import SessionLocal
from src.models.user import User
from src.api.v1.auth import register_user
from src.models.user import UserCreate

# Create a temporary in-memory database for testing
temp_db = tempfile.NamedTemporaryFile(delete=False, suffix='.db')
temp_db.close()
temp_db_path = f"sqlite:///{temp_db.name}"

# Set the database URL
os.environ['DATABASE_URL'] = temp_db_path

# Create a new engine for the test
test_engine = create_engine(temp_db_path)

# Create all tables
SQLModel.metadata.create_all(test_engine)

# Create a test user
import uuid
unique_email = f"test_{uuid.uuid4()}@example.com"
user_data = UserCreate(email=unique_email, password="password123")

try:
    with SessionLocal() as db:
        result = register_user(user=user_data, db=db)
        print("Success! Registration result:", result)
except Exception as e:
    print(f"Error during registration: {e}")
    import traceback
    traceback.print_exc()
finally:
    # Clean up the temporary database file
    os.unlink(temp_db.name)