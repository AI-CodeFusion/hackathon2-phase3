from datetime import timedelta
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status, Form
from fastapi.security import HTTPBearer
from sqlmodel import Session

from src.api.deps import get_db_session
from src.models.user import User, UserCreate
from src.core.security import create_access_token, create_refresh_token, verify_password, get_password_hash, verify_token
from src.core.config import settings

router = APIRouter()
security = HTTPBearer()


@router.post("/register", response_model=dict)
def register_user(
    user: UserCreate,
    db: Session = Depends(get_db_session)
):
    """
    Register a new user with email and password.
    Returns a JWT token upon successful registration.
    """
    # Normalize email to lowercase for case-insensitive comparison
    normalized_email = user.email.lower().strip()
    
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == normalized_email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Hash the password
    hashed_password = get_password_hash(user.password)

    # Create new user
    db_user = User(
        email=normalized_email,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    # Create access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        {"sub": str(db_user.id)}, expires_delta=access_token_expires
    )

    # Create refresh token
    refresh_token = create_refresh_token({"sub": str(db_user.id)})

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user_id": str(db_user.id)
    }


@router.post("/login", response_model=dict)
def login_user(
    email: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db_session)
):
    """
    Authenticate user with email and password.
    Returns a JWT token upon successful authentication.
    """
    import logging
    logger = logging.getLogger(__name__)
    
    # Normalize email to lowercase for case-insensitive comparison
    email = email.lower().strip()
    
    logger.info(f"Login attempt for email: {email}")
    
    # Find user by email
    user = db.query(User).filter(User.email == email).first()
    
    if not user:
        logger.warning(f"Login failed: User not found for email: {email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verify password
    password_valid = verify_password(password, user.hashed_password)
    if not password_valid:
        logger.warning(f"Login failed: Invalid password for email: {email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    logger.info(f"Login successful for email: {email}")

    # Create access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        {"sub": str(user.id)}, expires_delta=access_token_expires
    )

    # Create refresh token
    refresh_token = create_refresh_token({"sub": str(user.id)})

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user_id": str(user.id)
    }


@router.post("/refresh", response_model=dict)
def refresh_token(
    refresh_token: str = Form(...),
    db: Session = Depends(get_db_session)
):
    """
    Refresh an access token using a refresh token.
    """
    payload = verify_token(refresh_token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Check if token type is refresh
    token_type = payload.get("type")
    if token_type != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verify user still exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User no longer exists",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create new access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    new_access_token = create_access_token(
        {"sub": user_id}, expires_delta=access_token_expires
    )

    # Create new refresh token to rotate it
    new_refresh_token = create_refresh_token({"sub": user_id})

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }


@router.post("/logout")
def logout_user():
    """
    Logout user (client-side token removal is sufficient for stateless JWT)
    """
    # For stateless JWT tokens, the client should just remove the token
    # If using refresh tokens, we might want to invalidate them here
    return {"message": "Logged out successfully"}