from typing import Any, Literal
from .base import BaseCipher, CipherMetadata, CipherResult, CipherStep

ALPHABET_25 = "ABCDEFGHIKLMNOPQRSTUVWXYZ"  # I and J merged


class PlayfairCipher(BaseCipher):
    """Playfair 5x5 digraph substitution cipher (I/J merged, X/Q filler)."""

    def metadata(self) -> CipherMetadata:
        return CipherMetadata(
            id="playfair",
            name="Playfair Cipher",
            type="substitution",
            era="1854 (Charles Wheatstone / Lord Playfair)",
            security_level="Medium",
            complexity="O(n)",
            key_description="Alphabetic keyword (e.g. MONARCHY)",
            key_space="25! (~1.55 × 10^25) grid arrangements",
            cia_notes="Targets Confidentiality only (weakly). Loses formatting/case and provides no Integrity.",
            weaknesses=[
                "Digraph frequencies still leak statistical patterns on long texts.",
                "Symmetric pair property: if AB -> XY, then BA -> YX.",
                "Cannot encrypt digits or punctuation; requires X/Q padding.",
            ],
        )

    def validate_key(self, key: str) -> tuple[bool, str | None]:
        letters = [c for c in key.upper() if "A" <= c <= "Z"]
        if not letters:
            return False, "Keyword must contain at least one letter (A-Z)."
        return True, None

    def _build_matrix(self, key: str) -> tuple[list[list[str]], dict[str, tuple[int, int]]]:
        ok, err = self.validate_key(key)
        if not ok:
            raise ValueError(err)
        seen: set[str] = set()
        ordered: list[str] = []
        for ch in key.upper() + ALPHABET_25:
            if "A" <= ch <= "Z":
                norm = "I" if ch == "J" else ch
                if norm not in seen:
                    seen.add(norm)
                    ordered.append(norm)
        matrix = [ordered[r * 5 : (r + 1) * 5] for r in range(5)]
        pos = {matrix[r][c]: (r, c) for r in range(5) for c in range(5)}
        return matrix, pos

    def prepare_digraphs(self, text: str) -> list[str]:
        cleaned = ["I" if c == "J" else c for c in text.upper() if "A" <= c <= "Z"]
        digraphs: list[str] = []
        i = 0
        while i < len(cleaned):
            a = cleaned[i]
            if i + 1 < len(cleaned):
                b = cleaned[i + 1]
                if a == b:
                    filler = "Q" if a == "X" else "X"
                    digraphs.append(a + filler)
                    i += 1
                else:
                    digraphs.append(a + b)
                    i += 2
            else:
                filler = "Q" if a == "X" else "X"
                digraphs.append(a + filler)
                i += 1
        return digraphs

    def _transform_pair(
        self,
        matrix: list[list[str]],
        pos: dict[str, tuple[int, int]],
        pair: str,
        direction: int,
    ) -> tuple[str, str, tuple[int, int], tuple[int, int], tuple[int, int], tuple[int, int]]:
        r1, c1 = pos[pair[0]]
        r2, c2 = pos[pair[1]]
        if r1 == r2:
            nc1, nc2 = (c1 + direction) % 5, (c2 + direction) % 5
            nr1, nr2 = r1, r2
            rule = "Same Row"
        elif c1 == c2:
            nr1, nr2 = (r1 + direction) % 5, (r2 + direction) % 5
            nc1, nc2 = c1, c2
            rule = "Same Column"
        else:
            nr1, nc1 = r1, c2
            nr2, nc2 = r2, c1
            rule = "Rectangle"
        out_pair = matrix[nr1][nc1] + matrix[nr2][nc2]
        return out_pair, rule, (r1, c1), (r2, c2), (nr1, nc1), (nr2, nc2)

    def _clean_decrypted(self, raw: str) -> str:
        chars = list(raw)
        cleaned: list[str] = []
        i = 0
        while i < len(chars):
            if (
                i + 2 < len(chars)
                and chars[i] == chars[i + 2]
                and chars[i + 1] in ("X", "Q")
            ):
                cleaned.append(chars[i])
                i += 2
            else:
                cleaned.append(chars[i])
                i += 1
        if len(cleaned) > 1 and cleaned[-1] in ("X", "Q"):
            cleaned.pop()
        return "".join(cleaned)

    def encrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        matrix, pos = self._build_matrix(key)
        digraphs = self.prepare_digraphs(text)
        out_pairs = [self._transform_pair(matrix, pos, p, 1)[0] for p in digraphs]
        return CipherResult(
            output="".join(out_pairs),
            normalized_input="".join(digraphs),
        )

    def decrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        matrix, pos = self._build_matrix(key)
        letters = "".join("I" if c == "J" else c for c in text.upper() if "A" <= c <= "Z")
        if len(letters) % 2 != 0:
            letters += "Q" if letters.endswith("X") else "X"
        digraphs = [letters[i : i + 2] for i in range(0, len(letters), 2)]
        raw = "".join(self._transform_pair(matrix, pos, p, -1)[0] for p in digraphs)
        return CipherResult(output=raw, cleaned_output=self._clean_decrypted(raw))

    def steps(
        self, text: str, key: str, mode: Literal["encrypt", "decrypt"], **options: Any
    ) -> list[CipherStep]:
        matrix, pos = self._build_matrix(key)
        if mode == "encrypt":
            digraphs = self.prepare_digraphs(text)
            direction = 1
        else:
            letters = "".join("I" if c == "J" else c for c in text.upper() if "A" <= c <= "Z")
            if len(letters) % 2 != 0:
                letters += "Q" if letters.endswith("X") else "X"
            digraphs = [letters[i : i + 2] for i in range(0, len(letters), 2)]
            direction = -1

        result: list[CipherStep] = []
        for idx, pair in enumerate(digraphs):
            out_pair, rule, in1, in2, out1, out2 = self._transform_pair(
                matrix, pos, pair, direction
            )
            result.append(
                CipherStep(
                    step_index=idx,
                    description=f"Digraph '{pair}' -> '{out_pair}' ({rule})",
                    input_segment=pair,
                    output_segment=out_pair,
                    state={
                        "matrix": matrix,
                        "pair": pair,
                        "output_pair": out_pair,
                        "rule": rule,
                        "coords_in": [list(in1), list(in2)],
                        "coords_out": [list(out1), list(out2)],
                        "mode": mode,
                    },
                )
            )
        return result
