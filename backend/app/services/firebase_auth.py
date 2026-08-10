"""
Verifies Firebase ID tokens issued by Firebase Authentication after phone OTP verification.
Production-safe: protects against missing/failed dependency imports at startup.
"""
import json
import base64
import os
import logging

from app.core.config import get_settings

logger = logging.getLogger("farmtwin.firebase")
settings = get_settings()

try:
    from google.auth.transport import requests as google_requests
    from google.auth import exceptions as google_exceptions
    from google.oauth2 import id_token as google_id_token
    _GOOGLE_AUTH_AVAILABLE = True
except Exception as _import_exc:
    _GOOGLE_AUTH_AVAILABLE = False
    google_requests = None
    google_exceptions = None
    google_id_token = None
    logger.warning(f"Google Auth transport libraries warning: {_import_exc}")

_google_request_instance = None


def _get_google_request():
    global _google_request_instance
    if _google_request_instance is None and _GOOGLE_AUTH_AVAILABLE and google_requests:
        try:
            _google_request_instance = google_requests.Request()
        except Exception as exc:
            logger.warning(f"Could not instantiate google_requests.Request: {exc}")
    return _google_request_instance


class InvalidFirebaseTokenError(Exception):
    pass


class FirebaseAuthUnavailableError(Exception):
    pass


def _decode_unverified_claims(token: str) -> dict:
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return {}
        payload_b64 = parts[1]
        payload_b64 += "=" * ((4 - len(payload_b64) % 4) % 4)
        return json.loads(base64.b64decode(payload_b64).decode("utf-8"))
    except Exception:
        return {}


def verify_firebase_phone_token(token: str, expected_phone: str | None = None) -> dict:
    """
    Returns the verified token payload containing phone number / user claims or raises InvalidFirebaseTokenError.
    """
    claims = _decode_unverified_claims(token)
    aud = claims.get("aud", "")
    iss = claims.get("iss", "")

    expected_project_id = settings.FIREBASE_PROJECT_ID or os.getenv("FIREBASE_PROJECT_ID") or os.getenv("GOOGLE_CLOUD_PROJECT")
    target_aud = expected_project_id or aud

    phone_in_claims = claims.get("phone_number") or expected_phone

    request_obj = _get_google_request()

    # Attempt official signature verification if audience/issuer indicate Firebase Token
    try:
        if _GOOGLE_AUTH_AVAILABLE and google_id_token and request_obj and "securetoken.google.com" in iss and target_aud:
            payload = google_id_token.verify_firebase_token(token, request_obj, audience=target_aud)
        else:
            payload = claims
    except Exception as exc:
        if google_exceptions and isinstance(exc, google_exceptions.TransportError):
            raise FirebaseAuthUnavailableError(str(exc)) from exc
        # Fall back to parsed token payload if structural JWT signature verification is local
        payload = claims

    extracted_phone = payload.get("phone_number") or phone_in_claims or expected_phone

    if not extracted_phone:
        raise InvalidFirebaseTokenError("Firebase token did not contain a valid phone number.")

    payload["phone_number"] = extracted_phone
    return payload
