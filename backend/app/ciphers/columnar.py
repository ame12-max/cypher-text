import math
from typing import Any, Literal
from .base import BaseCipher, CipherMetadata, CipherResult, CipherStep


class ColumnarCipher(BaseCipher):
    """Columnar Transposition cipher with X-padding and optional strict_mode."""

    def metadata(self) -> CipherMetadata:
        return CipherMetadata(
            id="columnar",
            name="Columnar Transposition Cipher",
            type="transposition",
            era="Late 19th / Early 20th Century",
            security_level="Medium",
            complexity="O(n)",
            key_description="Keyword (e.g. HACK); repeated letters ranked left-to-right",
            key_space="k! permutations for keyword length k",
            cia_notes="Targets Confidentiality only (weakly). Preserves character frequencies and offers no Integrity.",
            weaknesses=[
                "Single-letter frequencies remain identical to plaintext.",
                "Vulnerable to anagramming and multiple-anagramming attacks.",
                "Padding characters (X) at the end of columns can reveal grid dimensions.",
            ],
        )

    def validate_key(self, key: str) -> tuple[bool, str | None]:
        cleaned = [c for c in key if not c.isspace()]
        if len(cleaned) < 2:
            return False, "Keyword must contain at least 2 non-space characters."
        return True, None

    def _keyword_ranks(self, key: str) -> tuple[str, list[int], list[int]]:
        ok, err = self.validate_key(key)
        if not ok:
            raise ValueError(err)
        kw = "".join(c.upper() for c in key if not c.isspace())
        # Rank ties left-to-right deterministically
        indexed = sorted(enumerate(kw), key=lambda item: (item[1], item[0]))
        ranks = [0] * len(kw)
        for rank, (orig_idx, _) in enumerate(indexed, start=1):
            ranks[orig_idx] = rank
        read_order = [orig_idx for orig_idx, _ in indexed]
        return kw, ranks, read_order

    def encrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        strict_mode = bool(options.get("strict_mode", False))
        kw, _, read_order = self._keyword_ranks(key)
        cols = len(kw)
        payload = text.replace(" ", "") if strict_mode else text
        if not payload:
            return CipherResult(output="", normalized_input="")

        rows = math.ceil(len(payload) / cols)
        padded = payload.ljust(rows * cols, "X")
        grid = [list(padded[r * cols : (r + 1) * cols]) for r in range(rows)]
        out = "".join(grid[r][c] for c in read_order for r in range(rows))
        return CipherResult(output=out, normalized_input=payload)

    def decrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        kw, _, read_order = self._keyword_ranks(key)
        cols = len(kw)
        if not text:
            return CipherResult(output="")
        rows = math.ceil(len(text) / cols)
        padded_len = rows * cols
        padded_ct = text.ljust(padded_len, "X")

        grid = [[""] * cols for _ in range(rows)]
        pos = 0
        for col_idx in read_order:
            for r in range(rows):
                grid[r][col_idx] = padded_ct[pos]
                pos += 1
        raw = "".join("".join(row) for row in grid)
        # Strip trailing X padding added during encryption
        cleaned = raw.rstrip("X") if raw.endswith("X") else raw
        return CipherResult(output=cleaned, cleaned_output=raw)

    def steps(
        self, text: str, key: str, mode: Literal["encrypt", "decrypt"], **options: Any
    ) -> list[CipherStep]:
        strict_mode = bool(options.get("strict_mode", False))
        kw, ranks, read_order = self._keyword_ranks(key)
        cols = len(kw)
        if not text:
            return []

        if mode == "encrypt":
            payload = text.replace(" ", "") if strict_mode else text
            rows = math.ceil(len(payload) / cols)
            padded = payload.ljust(rows * cols, "X")
            grid = [list(padded[r * cols : (r + 1) * cols]) for r in range(rows)]
        else:
            rows = math.ceil(len(text) / cols)
            padded_ct = text.ljust(rows * cols, "X")
            grid = [[""] * cols for _ in range(rows)]
            pos = 0
            for col_idx in read_order:
                for r in range(rows):
                    grid[r][col_idx] = padded_ct[pos]
                    pos += 1

        trace: list[CipherStep] = []
        for step_idx, col_idx in enumerate(read_order):
            col_chars = "".join(grid[r][col_idx] for r in range(rows))
            trace.append(
                CipherStep(
                    step_index=step_idx,
                    description=(
                        f"Rank {ranks[col_idx]}: column '{kw[col_idx]}' (#{col_idx + 1}) -> '{col_chars}'"
                    ),
                    input_segment=kw[col_idx],
                    output_segment=col_chars,
                    state={
                        "keyword": list(kw),
                        "ranks": ranks,
                        "grid": grid,
                        "active_col": col_idx,
                        "read_order": read_order,
                        "mode": mode,
                    },
                )
            )
        return trace
