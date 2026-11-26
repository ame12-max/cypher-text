from typing import Any, Literal
from .base import BaseCipher, CipherMetadata, CipherResult, CipherStep


class RailFenceCipher(BaseCipher):
    """Rail Fence zigzag transposition cipher (treats every character as data)."""

    def metadata(self) -> CipherMetadata:
        return CipherMetadata(
            id="railfence",
            name="Rail Fence Cipher",
            type="transposition",
            era="Ancient / 19th Century",
            security_level="Low",
            complexity="O(n)",
            key_description="Number of rails (integer >= 1, e.g. 3)",
            key_space="At most n - 1 meaningful rail counts for length n",
            cia_notes="Targets Confidentiality only (weakly). Preserves character frequencies and offers no Integrity.",
            weaknesses=[
                "Very small key space bounded by message length.",
                "Character frequencies remain identical to plaintext.",
                "Easily broken by trying all rail counts from 2 up to message length.",
            ],
        )

    def validate_key(self, key: str) -> tuple[bool, str | None]:
        if not key or not key.strip():
            return False, "Number of rails must be a positive integer."
        try:
            rails = int(key.strip())
            if rails < 1:
                return False, "Number of rails must be at least 1."
            if rails > 1000:
                return False, "Number of rails cannot exceed 1000."
            return True, None
        except ValueError:
            return False, "Number of rails must be a valid integer (e.g. 3)."

    def _parse_rails(self, key: str) -> int:
        ok, err = self.validate_key(key)
        if not ok:
            raise ValueError(err)
        return int(key.strip())

    def _rail_pattern(self, length: int, rails: int) -> list[int]:
        if rails == 1 or rails >= length:
            return [min(i, rails - 1) for i in range(length)]
        pattern: list[int] = []
        row = 0
        step = 1
        for _ in range(length):
            pattern.append(row)
            if row == 0:
                step = 1
            elif row == rails - 1:
                step = -1
            row += step
        return pattern

    def encrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        rails = self._parse_rails(key)
        if not text or rails == 1 or rails >= len(text):
            return CipherResult(output=text)
        pattern = self._rail_pattern(len(text), rails)
        buckets = [[] for _ in range(rails)]
        for ch, r in zip(text, pattern):
            buckets[r].append(ch)
        return CipherResult(output="".join("".join(b) for b in buckets))

    def decrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        rails = self._parse_rails(key)
        n = len(text)
        if not text or rails == 1 or rails >= n:
            return CipherResult(output=text)
        pattern = self._rail_pattern(n, rails)
        counts = [pattern.count(r) for r in range(rails)]
        rail_chars: list[list[str]] = []
        pos = 0
        for c in counts:
            rail_chars.append(list(text[pos : pos + c]))
            pos += c
        rail_iters = [iter(rc) for rc in rail_chars]
        out = "".join(next(rail_iters[r]) for r in pattern)
        return CipherResult(output=out)

    def steps(
        self, text: str, key: str, mode: Literal["encrypt", "decrypt"], **options: Any
    ) -> list[CipherStep]:
        rails = self._parse_rails(key)
        n = len(text)
        if n == 0:
            return []
        pattern = self._rail_pattern(n, rails)
        plaintext = text if mode == "encrypt" else self.decrypt(text, key).output

        grid: list[list[str | None]] = [[None for _ in range(n)] for _ in range(rails)]
        for col, (ch, row) in enumerate(zip(plaintext, pattern)):
            grid[row][col] = ch

        trace: list[CipherStep] = []
        if mode == "encrypt":
            for col, (ch, row) in enumerate(zip(plaintext, pattern)):
                trace.append(
                    CipherStep(
                        step_index=col,
                        description=f"Place '{ch}' at rail {row + 1}, column {col + 1}",
                        input_segment=ch,
                        output_segment=ch,
                        state={
                            "rails": rails,
                            "grid": grid,
                            "active_row": row,
                            "active_col": col,
                            "pattern": pattern,
                            "mode": mode,
                        },
                    )
                )
        else:
            # Read-off order for decrypt visualization
            coords_by_rail: list[tuple[int, int, str]] = []
            for r in range(rails):
                for c in range(n):
                    if grid[r][c] is not None:
                        coords_by_rail.append((r, c, grid[r][c] or ""))
            for idx, (row, col, ch) in enumerate(coords_by_rail):
                trace.append(
                    CipherStep(
                        step_index=idx,
                        description=f"Read '{ch}' from rail {row + 1}, column {col + 1}",
                        input_segment=ch,
                        output_segment=ch,
                        state={
                            "rails": rails,
                            "grid": grid,
                            "active_row": row,
                            "active_col": col,
                            "pattern": pattern,
                            "mode": mode,
                        },
                    )
                )
        return trace
