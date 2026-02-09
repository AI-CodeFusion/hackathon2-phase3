import os
os.environ['DATABASE_URL'] = 'sqlite:///./task_api.db'
from src.core.database import engine
from src.models.user import User
from sqlmodel import select

print("Testing database connection...")

# Test database connection
try:
    with engine.connect() as conn:
        print('+ Database connection successful')

    # Test if tables exist
    from sqlmodel import SQLModel
    SQLModel.metadata.create_all(bind=engine)
    print('+ Tables created/verified successfully')

    # Test querying users
    from sqlmodel import Session
    with Session(engine) as session:
        users = session.exec(select(User)).all()
        print(f'+ Number of users in database: {len(users)}')
        for user in users:
            print(f'  - User: {user.email}, ID: {user.id}')

except Exception as e:
    print(f'- Database error: {e}')
    import traceback
    traceback.print_exc()