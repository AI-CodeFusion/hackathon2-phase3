import os
import sys
from src.main import app
from fastapi.testclient import TestClient

# Set the database URL
os.environ['DATABASE_URL'] = 'sqlite:///./task_api.db'

def test_login():
    client = TestClient(app)

    print("Making request to login endpoint...")
    response = client.post('/api/v1/auth/login', data={
        'email': 'test_new_user@example.com',
        'password': 'password123'
    })

    print(f"Status Code: {response.status_code}")
    print(f"Response Text: {response.text}")

    if response.status_code == 200:
        print("Login successful!")
        data = response.json()
        print(f"Access Token: {data.get('access_token', 'Not found')}")
    else:
        print(f"Login failed with status {response.status_code}")

if __name__ == "__main__":
    test_login()