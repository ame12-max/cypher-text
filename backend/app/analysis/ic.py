from collections import Counter
import math


def index_of_coincidence(letters: str) -> float:
    n = len(letters)
    if n < 2:
        return 0.0
    counts = Counter(letters)
    numerator = sum(c * (c - 1) for c in counts.values())
    return numerator / (n * (n - 1))


def estimate_vigenere_key_length(ciphertext: str, max_len: int = 16) -> dict:
    letters = "".join(c.upper() for c in ciphertext if "A" <= c.upper() <= "Z")
    ic_scores = []
    if len(letters) >= 2:
        limit = min(max_len, max(1, len(letters) // 2))
        for k in range(1, limit + 1):
            slices = [letters[i::k] for i in range(k)]
            avg_ic = sum(index_of_coincidence(s) for s in slices) / k
            ic_scores.append({"length": k, "avg_ic": round(avg_ic, 4)})

    # Kasiski examination on repeated 3-grams
    positions: dict[str, list[int]] = {}
    for i in range(len(letters) - 2):
        gram = letters[i : i + 3]
        positions.setdefault(gram, []).append(i)

    distances: list[int] = []
    for pos_list in positions.values():
        if len(pos_list) > 1:
            for j in range(len(pos_list) - 1):
                distances.append(pos_list[j + 1] - pos_list[j])

    factor_counts: Counter[int] = Counter()
    for d in distances:
        for f in range(2, min(max_len, d) + 1):
            if d % f == 0:
                factor_counts[f] += 1

    kasiski_factors = [
        {"factor": f, "count": cnt}
        for f, cnt in factor_counts.most_common(10)
    ]

    # Suggest best key length from IC closest to English (~0.0667)
    best_ic_len = None
    if ic_scores:
        best_ic_len = min(ic_scores, key=lambda x: abs(x["avg_ic"] - 0.0667))["length"]

    return {
        "total_letters": len(letters),
        "ic_scores": ic_scores,
        "kasiski_factors": kasiski_factors,
        "suggested_length": best_ic_len,
    }
