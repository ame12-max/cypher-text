from collections import Counter
import math

ENGLISH_FREQUENCIES: dict[str, float] = {
    "A": 8.167, "B": 1.492, "C": 2.782, "D": 4.253, "E": 12.702,
    "F": 2.228, "G": 2.015, "H": 6.094, "I": 6.966, "J": 0.153,
    "K": 0.772, "L": 4.025, "M": 2.406, "N": 6.749, "O": 7.507,
    "P": 1.929, "Q": 0.095, "R": 5.987, "S": 6.327, "T": 9.056,
    "U": 2.758, "V": 0.978, "W": 2.360, "X": 0.150, "Y": 1.974,
    "Z": 0.074,
}


def shannon_entropy(text: str) -> float:
    if not text:
        return 0.0
    counts = Counter(text)
    total = len(text)
    return round(
        -sum((c / total) * math.log2(c / total) for c in counts.values()),
        4,
    )


def chi_squared_english(text: str) -> float:
    letters = [c.upper() for c in text if "A" <= c.upper() <= "Z"]
    total = len(letters)
    if total == 0:
        return 0.0
    counts = Counter(letters)
    score = 0.0
    for letter, expected_pct in ENGLISH_FREQUENCIES.items():
        expected = total * (expected_pct / 100.0)
        observed = counts.get(letter, 0)
        score += ((observed - expected) ** 2) / expected
    return round(score, 2)


def analyze_frequency(text: str) -> dict:
    letters = [c.upper() for c in text if "A" <= c.upper() <= "Z"]
    total = len(letters)
    counts = Counter(letters)
    alphabet = list(ENGLISH_FREQUENCIES.keys())

    distribution = []
    for ch in alphabet:
        cnt = counts.get(ch, 0)
        pct = round((cnt / total) * 100.0, 2) if total > 0 else 0.0
        distribution.append(
            {
                "letter": ch,
                "count": cnt,
                "observed_pct": pct,
                "english_pct": ENGLISH_FREQUENCIES[ch],
            }
        )

    return {
        "total_letters": total,
        "entropy": shannon_entropy(text),
        "chi_squared": chi_squared_english(text),
        "distribution": distribution,
    }
