#!/usr/bin/env python3

import sys
import traceback
from contextlib import redirect_stderr
from io import StringIO

print("Starting debug...")

# Capture stderr to see any import errors
stderr_capture = StringIO()
try:
    with redirect_stderr(stderr_capture):
        from src.main import app
    print("App imported successfully")
except ImportError as e:
    print(f"Import error: {e}")
    print(f"Stderr: {stderr_capture.getvalue()}")
    sys.exit(1)

# Test creating a simple request
try:
    from fastapi.testclient import TestClient
    client = TestClient(app)

    print("Testing register endpoint...")
    response = client.post('/api/v1/auth/register', json={'email': 'test@example.com', 'password': 'password123'})
    print(f'Status: {response.status_code}')
    print(f'Response text: {response.text}')
    
    if response.status_code == 500:
        print("There's an internal server error. Let's try to simulate the request handling to see the error...")
        
        # Manually trigger the register function
        from src.api.v1.auth import register_user
        from src.models.user import UserCreate
        from src.core.database import SessionLocal
        
        user_data = UserCreate(email='test@example.com', password='password123')
        
        with SessionLocal() as db:
            try:
                result = register_user(user=user_data, db=db)
                print(f"Direct function call result: {result}")
            except Exception as e:
                print(f"Error in register_user function: {e}")
                traceback.print_exc()

except Exception as e:
    print(f"Error during test: {e}")
    traceback.print_exc()