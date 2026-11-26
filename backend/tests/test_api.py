from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_list_algorithms():
    res = client.get("/api/algorithms")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 6
    ids = {item["id"] for item in data}
    assert ids == {"caesar", "playfair", "vigenere", "railfence", "columnar", "rsa"}


def test_encrypt_decrypt_roundtrip_api():
    res = client.post("/api/caesar/encrypt", json={"text": "HELLO", "key": "3"})
    assert res.status_code == 200
    body = res.json()
    assert body["output"] == "KHOOR"
    assert body["round_trip_ok"] is True


def test_caesar_bruteforce_and_frequency():
    res = client.post(
        "/api/analysis/caesar-bruteforce",
        json={"text": "KHOOR ZRUOG WKLV LV D VHFUHW PHVVDJH"},
    )
    assert res.status_code == 200
    top = res.json()["candidates"][0]
    assert top["shift"] == 3

    freq = client.post("/api/analysis/frequency", json={"text": "HELLO WORLD"})
    assert freq.status_code == 200
    assert freq.json()["total_letters"] == 10


def test_benchmark_endpoint():
    res = client.post("/api/benchmark", json={"sizes": [100, 500], "iterations": 2})
    assert res.status_code == 200
    assert len(res.json()["series"]) == 12


def test_challenge_flow_and_tamper_rejection():
    import base64
    import json

    ch = client.get("/api/challenge").json()
    assert "id" in ch and "ciphertext" in ch
    assert "plaintext" not in ch and "key" not in ch

    # Decode base64 token payload and confirm answer/key are NOT readable
    payload_b64 = ch["id"].split(".", 1)[0]
    decoded = json.loads(base64.urlsafe_b64decode(payload_b64.encode("utf-8")).decode("utf-8"))
    assert "plaintext" not in decoded and "key" not in decoded and "answer_hmac" in decoded

    verify = client.post(
        "/api/challenge/verify",
        json={"id": ch["id"], "guess_plaintext": "WRONG GUESS"},
    )
    assert verify.status_code == 200
    assert verify.json()["correct"] is False

    # Tampered HMAC token must be rejected
    tampered = ch["id"][:-4] + "dead"
    bad = client.post(
        "/api/challenge/verify",
        json={"id": tampered, "guess_plaintext": "ANYTHING"},
    )
    assert bad.status_code == 404


def test_vigenere_keylength_estimation_and_input_cap():
    from app.ciphers import CIPHER_REGISTRY

    passage = (
        "Classical cryptography studies substitution and transposition ciphers to illustrate "
        "confidentiality and passive interception attacks. When an adversary eavesdrops on "
        "a communication channel without altering the message, they perform a passive attack. "
        "Longer English passages exhibit predictable letter frequencies and an index of "
        "coincidence near zero point zero six seven, which allows statistical key length recovery."
    )
    ct = CIPHER_REGISTRY["vigenere"].encrypt(passage, "SECRET").output
    res = client.post("/api/analysis/vigenere-keylength", json={"text": ct, "max_len": 12})
    assert res.status_code == 200
    assert res.json()["suggested_length"] in (6, 12)

    # Input length cap (> 20,000 chars) returns 422
    too_long = "A" * 20_005
    cap_res = client.post("/api/caesar/encrypt", json={"text": too_long, "key": "3"})
    assert cap_res.status_code == 422
