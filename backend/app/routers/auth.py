from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.auth import UserRegister, UserLogin, UserResponse, Token
from app.core.security import verify_password, get_password_hash, create_access_token
from app.core.auth_deps import get_current_user
from app.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED, summary="Register a new user")
def register_user(user_in: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
    
    user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role=user_in.role.value if isinstance(user_in.role, UserRole) else str(user_in.role),
        organization=user_in.organization,
        phone_number=user_in.phone_number,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.post("/login", response_model=Token, summary="Authenticate and obtain JWT bearer token")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Inactive user account")
    
    access_token = create_access_token(
        subject=user.id,
        role=user.role,
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=UserResponse, summary="Get current authenticated user profile")
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.post("/seed-users", summary="Seed standard demo accounts (Admin, NGO, Community)")
def seed_default_users(db: Session = Depends(get_db)):
    accounts = [
        {"email": "admin@firelens.org", "password": "adminpassword123", "full_name": "Chief Disaster Officer", "role": UserRole.ADMIN.value, "org": "FireLens HQ"},
        {"email": "ngo@firelens.org", "password": "ngopassword123", "full_name": "Wildfire Response Volunteer", "role": UserRole.NGO.value, "org": "Disaster Rapid Response NGO"},
        {"email": "community@firelens.org", "password": "communitypass123", "full_name": "Village Warden", "role": UserRole.COMMUNITY.value, "org": "Kallatti Village Panchayat"}
    ]
    created = []
    for acc in accounts:
        user = db.query(User).filter(User.email == acc["email"]).first()
        if not user:
            user = User(
                email=acc["email"],
                hashed_password=get_password_hash(acc["password"]),
                full_name=acc["full_name"],
                role=acc["role"],
                organization=acc["org"],
                is_active=True
            )
            db.add(user)
            created.append(acc["email"])
    db.commit()
    return {"message": "Default accounts ready", "created": created, "accounts": accounts}
