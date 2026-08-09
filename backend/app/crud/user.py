from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import hash_password


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_phone(db: Session, phone: str) -> User | None:
    return db.query(User).filter(User.phone == phone).first()


def create_user(db: Session, payload: UserCreate) -> User:
    user = User(
        full_name=payload.full_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        phone=payload.phone,
        auth_provider="local",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def get_or_create_phone_user(db: Session, *, phone: str, full_name: str | None = None) -> User:
    """
    Looks up a user by phone number. Creates a new account if no match exists.
    """
    user = get_user_by_phone(db, phone)
    if user:
        return user

    clean_phone_digits = "".join(filter(str.isdigit, phone)) or "farmer"
    generated_email = f"phone_{clean_phone_digits}@farmtwin.local"
    
    user = User(
        full_name=full_name or f"Farmer ({phone[-4:] if len(phone) >= 4 else phone})",
        email=generated_email,
        hashed_password=None,
        phone=phone,
        auth_provider="phone",
        is_verified=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
