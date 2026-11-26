import statistics
import time
import tracemalloc
from ..ciphers import CIPHER_REGISTRY

DEFAULT_BENCHMARK_KEYS: dict[str, str] = {
    "caesar": "7",
    "playfair": "MONARCHY",
    "vigenere": "SECURITY",
    "railfence": "4",
    "columnar": "CIPHER",
    "rsa": "17,2753,3233",
}

SAMPLE_TEXT = (
    "CLASSICAL CRYPTOGRAPHY STUDIES SUBSTITUTION AND TRANSPOSITION CIPHERS "
    "TO ILLUSTRATE CONFIDENTIALITY AND PASSIVE INTERCEPTION ATTACKS "
)


def _build_text(size: int) -> str:
    repeats = (size // len(SAMPLE_TEXT)) + 1
    return (SAMPLE_TEXT * repeats)[:size]


def measure_single_run(algo: str, text: str, key: str, strict_mode: bool = False) -> dict:
    """Measure execution time and peak memory in separate passes so tracemalloc does not distort timing."""
    cipher = CIPHER_REGISTRY[algo]

    # Pass 1: clean timing without tracemalloc overhead
    t0 = time.perf_counter_ns()
    enc = cipher.encrypt(text, key, strict_mode=strict_mode)
    t1 = time.perf_counter_ns()

    # Pass 2: isolated peak memory measurement
    tracemalloc.start()
    cipher.encrypt(text, key, strict_mode=strict_mode)
    _, peak_bytes = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    return {
        "output": enc.output,
        "elapsed_ms": round((t1 - t0) / 1_000_000, 4),
        "memory_kb": round(peak_bytes / 1024, 2),
    }


def run_benchmark(sizes: list[int], iterations: int = 5) -> list[dict]:
    """Benchmark encrypt/decrypt median latency (separate from tracemalloc) and peak memory."""
    series: list[dict] = []
    for size in sizes:
        payload = _build_text(size)
        for algo_id, cipher in CIPHER_REGISTRY.items():
            key = DEFAULT_BENCHMARK_KEYS[algo_id]
            enc_times_ns: list[int] = []
            dec_times_ns: list[int] = []

            encrypted_sample = cipher.encrypt(payload, key).output

            # Pass 1: pure timing for encrypt & decrypt
            for _ in range(iterations):
                t0 = time.perf_counter_ns()
                cipher.encrypt(payload, key)
                enc_times_ns.append(time.perf_counter_ns() - t0)

            for _ in range(iterations):
                t0 = time.perf_counter_ns()
                cipher.decrypt(encrypted_sample, key)
                dec_times_ns.append(time.perf_counter_ns() - t0)

            # Pass 2: isolated memory measurement
            tracemalloc.start()
            cipher.encrypt(payload, key)
            _, peak_bytes = tracemalloc.get_traced_memory()
            tracemalloc.stop()

            med_enc_ms = statistics.median(enc_times_ns) / 1_000_000
            med_dec_ms = statistics.median(dec_times_ns) / 1_000_000
            enc_throughput = round(size / (med_enc_ms / 1000.0)) if med_enc_ms > 0 else 0
            dec_throughput = round(size / (med_dec_ms / 1000.0)) if med_dec_ms > 0 else 0

            series.append(
                {
                    "algo": algo_id,
                    "name": cipher.metadata().name,
                    "size": size,
                    "encrypt_ms": round(med_enc_ms, 4),
                    "decrypt_ms": round(med_dec_ms, 4),
                    "encrypt_throughput": enc_throughput,
                    "decrypt_throughput": dec_throughput,
                    "peak_memory_kb": round(peak_bytes / 1024, 2),
                }
            )
    return series
