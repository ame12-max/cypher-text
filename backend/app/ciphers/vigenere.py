from typing import Any, Literal
from .base import BaseCipher, CipherMetadata, CipherResult, CipherStep


class VigenereCipher(BaseCipher):
    """Vigenère polyalphabetic substitution cipher (advances key only on letters)."""

    def metadata(self) -> CipherMetadata:
        return CipherMetadata(
            id="vigenere",
            name="Vigenère Cipher",
            type="substitution",
            era="1553 (Giovan Battista Bellaso; misattributed to Blaise de Vigenère)",
            security_level="Medium-High",
            complexity="O(n)",
            key_description="Alphabetic keyword (e.g. KEY)",
            key_space="26^m for keyword length m",
            cia_notes="Targets Confidentiality only. Provides no Integrity or Authentication.",
            weaknesses=[
                "Periodic key repeats every m letters, leaking key length.",
                "Broken via Kasiski examination and Index of Coincidence + frequency analysis.",
                "Short keys are quickly cracked on moderate-length ciphertexts.",
            ],
        )

    def validate_key(self, key: str) -> tuple[bool, str | None]:
        letters = [c for c in key if c.isalpha() and c.isascii()]
        if not letters:
            return False, "Keyword must contain at least one ASCII letter (A-Z)."
        return True, None

    def _normalize_key(self, key: str) -> list[int]:
        ok, err = self.validate_key(key)
        if not ok:
            raise ValueError(err)
        return [ord(c.upper()) - ord("A") for c in key if c.isalpha() and c.isascii()]

    def _transform(
        self, text: str, key: str, mode: Literal["encrypt", "decrypt"]
    ) -> tuple[str, list[CipherStep]]:
        key_shifts = self._normalize_key(key)
        key_letters = [c.upper() for c in key if c.isalpha() and c.isascii()]
        key_idx = 0
        out_chars: list[str] = []
        trace: list[CipherStep] = []

        for idx, ch in enumerate(text):
            if ch.isalpha() and ch.isascii():
                base = ord("A") if ch.isupper() else ord("a")
                p_idx = ord(ch) - base
                k_pos = key_idx % len(key_shifts)
                k_shift = key_shifts[k_pos]
                k_char = key_letters[k_pos]
                if mode == "encrypt":
                    c_idx = (p_idx + k_shift) % 26
                    op = "+"
                else:
                    c_idx = (p_idx - k_shift) % 26
                    op = "-"
                out_ch = chr(base + c_idx)
                key_idx += 1
                desc = f"'{ch}' ({p_idx}) {op} key '{k_char}' ({k_shift}) mod 26 -> '{out_ch}' ({c_idx})"
                state = {
                    "plain_char": ch,
                    "key_char": k_char,
                    "output_char": out_ch,
                    "input_index": p_idx,
                    "key_index": k_shift,
                    "output_index": c_idx,
                    "key_position": k_pos,
                    "mode": mode,
                }
            else:
                out_ch = ch
                desc = f"Non-letter '{ch}' preserved; key index stays at {key_idx % len(key_shifts)}"
                state = {
                    "plain_char": ch,
                    "key_char": None,
                    "output_char": ch,
                    "input_index": None,
                    "key_index": None,
                    "output_index": None,
                    "key_position": None,
                    "mode": mode,
                }
            out_chars.append(out_ch)
            trace.append(
                CipherStep(
                    step_index=idx,
                    description=desc,
                    input_segment=ch,
                    output_segment=out_ch,
                    state=state,
                )
            )
        return "".join(out_chars), trace

    def encrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        out, _ = self._transform(text, key, "encrypt")
        return CipherResult(output=out)

    def decrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        out, _ = self._transform(text, key, "decrypt")
        return CipherResult(output=out)

    def steps(
        self, text: str, key: str, mode: Literal["encrypt", "decrypt"], **options: Any
    ) -> list[CipherStep]:
        _, trace = self._transform(text, key, mode)
        return trace
