import os
import sys
import traceback
from contextlib import redirect_stderr
from io import StringIO

# Set the database URL
os.environ['DATABASE_URL'] = 'sqlite:///./task_api.db'

# Capture stderr
stderr_capture = StringIO()

try:
    with redirect_stderr(stderr_capture):
        from src.main import app
        from fastapi.testclient import TestClient
        
        client = TestClient(app)
        
        print("Making request to register endpoint...")
        response = client.post('/api/v1/auth/register', json={
            'email': 'testuser@example.com', 
            'password': 'password123'
        })
        
        print(f"Status Code: {response.status_code}")
        print(f"Response Text: {response.text}")
        
        # If there's an internal server error, try to get more details
        if response.status_code == 500:
            print("\nTrying to make the call directly to see the error...")
            from src.api.v1.auth import register_user
            from src.models.user import UserCreate
            from src.core.database import SessionLocal
            
            user_data = UserCreate(email='testuser@example.com', password='password123')
            
            with SessionLocal() as db:
                try:
                    result = register_user(user=user_data, db=db)
                    print(f"Direct call result: {result}")
                except Exception as e:
                    print(f"Direct call error: {e}")
                    traceback.print_exc()
                    
except Exception as e:
    print(f"Error during test: {e}")
    print(f"Stderr during import: {stderr_capture.getvalue()}")
    traceback.print_exc()