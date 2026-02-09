import os
import sys
import traceback
from src.main import app
from fastapi.testclient import TestClient

# Set the database URL
os.environ['DATABASE_URL'] = 'sqlite:///./task_api.db'

def test_api():
    try:
        client = TestClient(app)
        
        print("Making request to register endpoint...")
        response = client.post('/api/v1/auth/register', json={
            'email': 'test_new_user@example.com', 
            'password': 'password123'
        })
        
        print(f"Status Code: {response.status_code}")
        print(f"Response Text: {response.text}")
        
        if response.status_code == 500:
            print("Received 500 error")
        elif response.status_code == 200:
            print("Success!")
        else:
            print(f"Other status: {response.status_code}")
            
    except Exception as e:
        print(f"Exception during test: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    test_api()