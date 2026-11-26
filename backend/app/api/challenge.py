import base64
import hashlib
import hmac
import json
import os
import random
import secrets
import time
from ..ciphers import CIPHER_REGISTRY

PASSAGES = [
    "INFORMATION SECURITY PROTECTS CONFIDENTIALITY INTEGRITY AND AVAILABILITY",
    "PASSIVE INTERCEPTION ATTACKS OBSERVE CIPHERTEXT WITHOUT MODIFYING DATA",
    "CLASSICAL SUBSTITUTION CIPHERS LEAK LETTER FREQUENCIES OVER LONG TEXTS",
    "TRANSPOSITION CIPHERS REARRANGE CHARACTER POSITIONS USING A SECRET KEY",
]

_env_secret = os.environ.get("CHALLENGE_SECRET")
if not _env_secret:
    if os.environ.get("ENV", "").lower() == "production":
        raise RuntimeError("CHALLENGE_SECRET environment variable must be set in production.")
    _env_secret = secrets.token_hex(32)

_SECRET = _env_secret.encode("utf-8")
_TTL_SECONDS = 3600


def _hmac_hex(data: str) -> str:
    return hmac.new(_SECRET, data.encode("utf-8"), hashlib.sha256).hexdigest()


def create_challenge() -> dict:
    algo = random.choice(["caesar", "vigenere", "railfence"])
    plaintext = random.choice(PASSAGES)
    if algo == "caesar":
        key = str(random.randint(2, 24))
        hint = "Caesar shift between 2 and 24. Try the Caesar Brute-Force tool!"
    elif algo == "vigenere":
        key = random.choice(["KEY", "LOCK", "CODE", "SAFE"])
        hint = "Vigenère with a 3-4 letter keyword. Try Index of Coincidence!"
    else:
        key = str(random.randint(2, 5))
        hint = "Rail Fence with 2 to 5 rails."

    ciphertext = CIPHER_REGISTRY[algo].encrypt(plaintext, key).output
    normalized = plaintext.strip().upper()

    # Store ONLY a keyed HMAC of the answer + expiry (never the plaintext or key)
    payload = {
        "algo": algo,
        "answer_hmac": _hmac_hex(normalized),
        "exp": int(time.time()) + _TTL_SECONDS,
    }
    payload_b64 = base64.urlsafe_b64encode(json.dumps(payload).encode("utf-8")).decode("utf-8")
    token = f"{payload_b64}.{_hmac_hex(payload_b64)}"

    return {
        "id": token,
        "algo": algo,
        "ciphertext": ciphertext,
        "hint": hint,
        "text_length": len(plaintext),
    }


def verify_challenge(token: str, guess_plaintext: str, guess_key: str | None = None) -> dict:
    if "." not in token:
        return {"found": False, "correct": False, "similarity": 0.0}
    payload_b64, sig = token.split(".", 1)
    if not hmac.compare_digest(sig, _hmac_hex(payload_b64)):
        return {"found": False, "correct": False, "similarity": 0.0}

    try:
        entry = json.loads(base64.urlsafe_b64decode(payload_b64.encode("utf-8")).decode("utf-8"))
    except Exception:
        return {"found": False, "correct": False, "similarity": 0.0}

    if entry.get("exp", 0) < int(time.time()):
        return {"found": False, "correct": False, "similarity": 0.0}

    guess_norm = guess_plaintext.strip().upper()
    guess_hmac = _hmac_hex(guess_norm)
    correct = hmac.compare_digest(guess_hmac, entry.get("answer_hmac", ""))

    return {
        "found": True,
        "correct": correct,
        "similarity": 100.0 if correct else 0.0,
        "actual_plaintext": guess_norm if correct else None,
        "actual_key": None,
    }
