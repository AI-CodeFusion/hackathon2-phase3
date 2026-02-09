import os
os.environ['DATABASE_URL'] = 'sqlite:///./task_api.db'
from src.main import app
from fastapi.testclient import TestClient
import traceback

client = TestClient(app)

try:
    # First, login to get a token
    login_response = client.post('/api/v1/auth/login', data={
        'email': 'test_new_user@example.com',
        'password': 'password123'
    })
    print('Login response status:', login_response.status_code)
    print('Login response text:', login_response.text)

    if login_response.status_code == 200:
        token_data = login_response.json()
        token = token_data['access_token']
        user_id = token_data['user_id']
        print(f"User ID: {user_id}")
        
        # Now try to get tasks
        headers = {'Authorization': f'Bearer {token}'}
        tasks_response = client.get(f'/api/v1/users/{user_id}/tasks', headers=headers)
        print('Tasks response status:', tasks_response.status_code)
        print('Tasks response text:', tasks_response.text)
    else:
        print("Login failed, cannot proceed with tasks test")
        
except Exception as e:
    print(f"Error during test: {e}")
    traceback.print_exc()