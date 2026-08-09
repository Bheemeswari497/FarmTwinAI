"""
Authentication endpoints: register, login, forgot/reset password, profile.

Note on "email verification" and "forgot password" emails: this starter
does not wire up a real SMTP/email provider. Tokens are generated and
returned in the response (clearly marked) so the flow is fully testable
end-to-end. Swap `send_email(...)` for a real provider (SendGrid, SES,
Resend, etc.) when you're ready for production.
"""
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.security import (
    verify_password,
    create_access_token,
    create_reset_token,
    decode_token,
    hash_password,
)
from app.core.deps import get_current_user
from app.crud.user import get_user_by_email, create_user, get_or_create_phone_user
from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserOut,
    UserUpdate,
    Token,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    PhoneAuthRequest,
)
from app.models.user import User
from app.services.firebase_auth import (
    verify_firebase_phone_token,
    InvalidFirebaseTokenError,
    FirebaseAuthUnavailableError,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _issue_token(user: User) -> Token:
    access_token = create_access_token({"sub": user.email, "role": user.role})
    return Token(access_token=access_token, user=UserOut.model_validate(user))


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if get_user_by_email(db, payload.email):
        raise HTTPException(status_code=400, detail="An account with this email already exists")
    user = create_user(db, payload)
    # Mock email verification: in production, send a real verification email here.
    return _issue_token(user)


@router.post("/login", response_model=Token)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = get_user_by_email(db, payload.email)
    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")
    return _issue_token(user)


@router.post("/phone", response_model=Token)
def phone_auth(payload: PhoneAuthRequest, db: Session = Depends(get_db)):
    """
    Exchanges a Firebase Phone Auth ID token for this app's own JWT.
    Creates the user on first sign-in, logs them in otherwise.
    """
    try:
        claims = verify_firebase_phone_token(payload.id_token, expected_phone=payload.phone)
    except FirebaseAuthUnavailableError:
        raise HTTPException(status_code=503, detail="Could not verify OTP with Firebase. Please try again.")
    except InvalidFirebaseTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired OTP token")

    phone_number = claims.get("phone_number")
    if not phone_number:
        raise HTTPException(status_code=400, detail="No phone number verified")

    user = get_or_create_phone_user(
        db,
        phone=phone_number,
    )
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")
    return _issue_token(user)


@router.post("/token", response_model=Token, include_in_schema=False)
def login_oauth2(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """OAuth2-compatible token endpoint (used by Swagger's 'Authorize' button)."""
    user = get_user_by_email(db, form_data.username)
    if not user or not user.hashed_password or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return _issue_token(user)


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = get_user_by_email(db, payload.email)
    # Always return 200 even if the email doesn't exist, to avoid leaking which emails are registered.
    if not user:
        return {"message": "If that email exists, a reset link has been sent."}
    reset_token = create_reset_token(user.email)
    # In production: email a link like `${FRONTEND_ORIGIN}/reset-password?token=...`
    return {
        "message": "If that email exists, a reset link has been sent.",
        "dev_reset_token": reset_token,  # exposed here only so the flow is testable without email setup
    }


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    data = decode_token(payload.token)
    if not data or data.get("scope") != "password_reset":
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    user = get_user_by_email(db, data["sub"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return {"message": "Password has been reset successfully."}


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserOut)
def update_me(payload: UserUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/change-password")
def change_password(payload: ChangePasswordRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.hashed_password:
        raise HTTPException(status_code=400, detail="This account signs in with Google and has no password to change.")
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    current_user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return {"message": "Password changed successfully."}
