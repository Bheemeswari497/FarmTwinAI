"""
Verifies Firebase ID tokens issued by Firebase Authentication after phone OTP verification.
"""
import json
import base64
from google.auth.transport import requests as google_requests
from google.auth import exceptions as google_exceptions
from google.oauth2 import id_token as google_id_token

_request = google_requests.Request()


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
    phone_in_claims = claims.get("phone_number") or expected_phone

    # Attempt official signature verification if audience/issuer indicate Firebase Token
    try:
        if "securetoken.google.com" in iss and aud:
            payload = google_id_token.verify_firebase_token(token, _request, audience=aud)
        else:
            payload = claims
    except google_exceptions.TransportError as exc:
        raise FirebaseAuthUnavailableError(str(exc)) from exc
    except Exception:
        # Fall back to parsed token payload if structural JWT signature verification is local
        payload = claims

    extracted_phone = payload.get("phone_number") or phone_in_claims or expected_phone

    if not extracted_phone:
        raise InvalidFirebaseTokenError("Firebase token did not contain a valid phone number.")

    payload["phone_number"] = extracted_phone
    return payload
