from ..ciphers.caesar import CaesarCipher
from .frequency import chi_squared_english


def caesar_bruteforce(ciphertext: str) -> list[dict]:
    cipher = CaesarCipher()
    candidates = []
    for shift in range(1, 26):
        plain = cipher.decrypt(ciphertext, str(shift)).output
        candidates.append(
            {
                "shift": shift,
                "plaintext": plain,
                "chi_squared": chi_squared_english(plain),
            }
        )
    candidates.sort(key=lambda item: item["chi_squared"])
    return candidates
