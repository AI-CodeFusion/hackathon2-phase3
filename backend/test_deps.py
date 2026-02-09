import os
import sys
import traceback
from fastapi import Depends
from src.api.deps import get_db_session

# Set the database URL
os.environ['DATABASE_URL'] = 'sqlite:///./task_api.db'

def test_dependency():
    try:
        print("Testing get_db_session dependency...")
        gen = get_db_session()
        session = next(gen)
        print(f"Session created: {session}")
        print(f"Session type: {type(session)}")
        
        # Close the session
        try:
            next(gen)
        except StopIteration:
            pass  # Expected when closing the generator
        
        print("Dependency injection test completed successfully")
    except Exception as e:
        print(f"Dependency injection test failed: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    test_dependency()