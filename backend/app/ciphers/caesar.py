from typing import Any, Literal
from .base import BaseCipher, CipherMetadata, CipherResult, CipherStep


class CaesarCipher(BaseCipher):
    """Caesar monoalphabetic substitution cipher preserving case and non-letters."""

    def metadata(self) -> CipherMetadata:
        return CipherMetadata(
            id="caesar",
            name="Caesar Cipher",
            type="substitution",
            era="~50 BC (Julius Caesar)",
            security_level="Very Low",
            complexity="O(n)",
            key_description="Integer shift value (e.g. 3)",
            key_space="25 effective shifts (mod 26)",
            cia_notes="Targets Confidentiality only (very weakly). Provides no Integrity or Authentication.",
            weaknesses=[
                "Only 25 non-trivial keys — trivially broken by brute force.",
                "Preserves single-letter frequency distribution.",
                "Vulnerable to passive interception and known-plaintext attacks.",
            ],
        )

    def validate_key(self, key: str) -> tuple[bool, str | None]:
        if not key or not key.strip():
            return False, "Shift key must be an integer."
        try:
            int(key.strip())
            return True, None
        except ValueError:
            return False, "Shift key must be a valid integer (e.g. 3 or -5)."

    def _parse_shift(self, key: str) -> int:
        ok, err = self.validate_key(key)
        if not ok:
            raise ValueError(err)
        return int(key.strip()) % 26

    def _shift_char(self, ch: str, shift: int) -> tuple[str, int | None, int | None]:
        if "A" <= ch <= "Z":
            p_idx = ord(ch) - ord("A")
            c_idx = (p_idx + shift) % 26
            return chr(ord("A") + c_idx), p_idx, c_idx
        if "a" <= ch <= "z":
            p_idx = ord(ch) - ord("a")
            c_idx = (p_idx + shift) % 26
            return chr(ord("a") + c_idx), p_idx, c_idx
        return ch, None, None

    def encrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        shift = self._parse_shift(key)
        out = "".join(self._shift_char(ch, shift)[0] for ch in text)
        return CipherResult(output=out)

    def decrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        shift = self._parse_shift(key)
        out = "".join(self._shift_char(ch, -shift)[0] for ch in text)
        return CipherResult(output=out)

    def steps(
        self, text: str, key: str, mode: Literal["encrypt", "decrypt"], **options: Any
    ) -> list[CipherStep]:
        shift = self._parse_shift(key)
        effective_shift = shift if mode == "encrypt" else (-shift) % 26
        result: list[CipherStep] = []
        for idx, ch in enumerate(text):
            out_ch, in_idx, out_idx = self._shift_char(ch, effective_shift)
            if in_idx is not None:
                op = "+" if mode == "encrypt" else "-"
                desc = f"'{ch}' ({in_idx}) {op} {shift} mod 26 -> '{out_ch}' ({out_idx})"
            else:
                desc = f"Non-letter '{ch}' kept unchanged"
            result.append(
                CipherStep(
                    step_index=idx,
                    description=desc,
                    input_segment=ch,
                    output_segment=out_ch,
                    state={
                        "char": ch,
                        "output_char": out_ch,
                        "shift": shift,
                        "effective_shift": effective_shift,
                        "input_index": in_idx,
                        "output_index": out_idx,
                        "mode": mode,
                    },
                )
            )
        return result
