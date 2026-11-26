from typing import Any, Literal
from .base import BaseCipher, CipherMetadata, CipherResult, CipherStep


class RSACipher(BaseCipher):
    """Educational RSA asymmetric cipher using Public Key (e, n) and Private Key (d, n)."""

    def metadata(self) -> CipherMetadata:
        return CipherMetadata(
            id="rsa",
            name="RSA (Public / Private Key)",
            type="asymmetric",
            era="1977 (Rivest, Shamir, Adleman)",
            security_level="Medium-High",
            complexity="O(n · log e)",
            key_description="Public/Private key triple 'e,d,n' (e.g. 17,2753,3233)",
            key_space="Depends on modulus bit-length n = p × q",
            cia_notes="Textbook Educational RSA ONLY (insecure: tiny modulus n=3233, no OAEP padding, deterministic per-character substitution). Real RSA uses 2048+ bit keys + OAEP.",
            weaknesses=[
                "Tiny modulus (e.g. n=3233 = 61×53) is factored in microseconds.",
                "Deterministic per-character encryption with no OAEP padding leaks frequency just like a substitution cipher over 3233 symbols.",
                "Asymmetric modular exponentiation is orders of magnitude slower than symmetric classical ciphers.",
            ],
        )

    def _parse_key(self, key: str) -> tuple[int, int, int]:
        parts = [p.strip() for p in key.split(",") if p.strip()]
        if len(parts) != 3:
            raise ValueError("RSA key must be 'e,d,n' (e.g. 17,2753,3233).")
        e, d, n = (int(parts[0]), int(parts[1]), int(parts[2]))
        if n <= 127:
            raise ValueError("Modulus n must be > 127 to encode ASCII characters.")
        if e <= 1 or d <= 1:
            raise ValueError("Exponents e and d must be > 1.")
        return e, d, n

    def validate_key(self, key: str) -> tuple[bool, str | None]:
        try:
            e, d, n = self._parse_key(key)
            # Quick sanity check on sample char 'A' (65)
            if pow(pow(65, e, n), d, n) != 65:
                return False, "Invalid RSA keypair: (65^e)^d mod n != 65."
            return True, None
        except ValueError as exc:
            return False, str(exc)

    def encrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        e, _, n = self._parse_key(key)
        if not text:
            return CipherResult(output="")
        blocks = [str(pow(ord(ch), e, n)) for ch in text]
        return CipherResult(output=" ".join(blocks))

    def decrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        _, d, n = self._parse_key(key)
        if not text.strip():
            return CipherResult(output="")
        chars: list[str] = []
        for token in text.strip().split():
            c_val = int(token)
            m_val = pow(c_val, d, n)
            chars.append(chr(m_val))
        return CipherResult(output="".join(chars))

    def steps(
        self, text: str, key: str, mode: Literal["encrypt", "decrypt"], **options: Any
    ) -> list[CipherStep]:
        e, d, n = self._parse_key(key)
        trace: list[CipherStep] = []
        if mode == "encrypt":
            for idx, ch in enumerate(text):
                m = ord(ch)
                c = pow(m, e, n)
                trace.append(
                    CipherStep(
                        step_index=idx,
                        description=f"Public Key ({e}, {n}): '{ch}' ({m})^{e} mod {n} = {c}",
                        input_segment=ch,
                        output_segment=str(c),
                        state={"m": m, "c": c, "exp": e, "n": n, "mode": "encrypt"},
                    )
                )
        else:
            for idx, token in enumerate(text.strip().split()):
                try:
                    c = int(token)
                except ValueError:
                    continue
                m = pow(c, d, n)
                ch = chr(m) if 0 <= m <= 0x10FFFF else "?"
                trace.append(
                    CipherStep(
                        step_index=idx,
                        description=f"Private Key ({d}, {n}): {c}^{d} mod {n} = {m} ('{ch}')",
                        input_segment=token,
                        output_segment=ch,
                        state={"m": m, "c": c, "exp": d, "n": n, "mode": "decrypt"},
                    )
                )
        return trace
