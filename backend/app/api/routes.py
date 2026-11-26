from collections import defaultdict
import time
from fastapi import APIRouter, HTTPException, Request
from ..analysis.bruteforce import caesar_bruteforce
from ..analysis.frequency import analyze_frequency, shannon_entropy
from ..analysis.ic import estimate_vigenere_key_length
from ..benchmark.runner import DEFAULT_BENCHMARK_KEYS, measure_single_run, run_benchmark
from ..ciphers import CIPHER_REGISTRY
from .challenge import create_challenge, verify_challenge
from .schemas import (
    AnalysisTextRequest,
    BenchmarkRequest,
    ChallengeVerifyRequest,
    CipherStepsRequest,
    CipherTransformRequest,
    CompareRequest,
    VigenereKeyLenRequest,
)

router = APIRouter(prefix="/api")

# Simple sliding-window rate limiter for CPU-heavy /api/benchmark (12 req / 60s per IP)
_BENCHMARK_HITS: dict[str, list[float]] = defaultdict(list)
BENCHMARK_RATE_LIMIT = 12
BENCHMARK_WINDOW_SEC = 60.0


def _get_cipher(algo: str):
    cipher = CIPHER_REGISTRY.get(algo.lower())
    if not cipher:
        raise HTTPException(status_code=404, detail=f"Unknown algorithm '{algo}'.")
    return cipher


@router.get("/algorithms")
def list_algorithms():
    return [c.metadata().model_dump() for c in CIPHER_REGISTRY.values()]


@router.post("/{algo}/encrypt")
def encrypt_text(algo: str, req: CipherTransformRequest):
    cipher = _get_cipher(algo)
    ok, err = cipher.validate_key(req.key)
    if not ok:
        return {
            "output": "",
            "normalized_input": None,
            "cleaned_output": None,
            "round_trip_ok": False,
            "key_valid": False,
            "error": err,
        }
    res = cipher.encrypt(req.text, req.key, strict_mode=req.strict_mode)
    dec = cipher.decrypt(res.output, req.key, strict_mode=req.strict_mode)
    if algo == "playfair":
        round_trip_ok = dec.output == (res.normalized_input or "")
    elif algo == "columnar":
        expected = res.normalized_input if req.strict_mode else req.text
        round_trip_ok = dec.output == (expected or "")
    else:
        round_trip_ok = dec.output == req.text

    return {
        "output": res.output,
        "normalized_input": res.normalized_input,
        "cleaned_output": res.cleaned_output,
        "round_trip_ok": round_trip_ok,
        "key_valid": True,
        "error": None,
    }


@router.post("/{algo}/decrypt")
def decrypt_text(algo: str, req: CipherTransformRequest):
    cipher = _get_cipher(algo)
    ok, err = cipher.validate_key(req.key)
    if not ok:
        return {
            "output": "",
            "cleaned_output": None,
            "key_valid": False,
            "error": err,
        }
    res = cipher.decrypt(req.text, req.key, strict_mode=req.strict_mode)
    return {
        "output": res.output,
        "cleaned_output": res.cleaned_output,
        "key_valid": True,
        "error": None,
    }


@router.post("/{algo}/steps")
def cipher_steps(algo: str, req: CipherStepsRequest):
    cipher = _get_cipher(algo)
    ok, err = cipher.validate_key(req.key)
    if not ok:
        raise HTTPException(status_code=400, detail=err)
    steps = cipher.steps(req.text, req.key, req.mode, strict_mode=req.strict_mode)
    out = (
        cipher.encrypt(req.text, req.key, strict_mode=req.strict_mode).output
        if req.mode == "encrypt"
        else cipher.decrypt(req.text, req.key, strict_mode=req.strict_mode).output
    )
    return {"steps": [s.model_dump() for s in steps], "output": out}


@router.post("/compare")
def compare_ciphers(req: CompareRequest):
    results = {}
    for algo_id, cipher in CIPHER_REGISTRY.items():
        key = req.keys.get(algo_id) or DEFAULT_BENCHMARK_KEYS[algo_id]
        ok, err = cipher.validate_key(key)
        if not ok:
            results[algo_id] = {"error": err, "key": key}
            continue
        perf = measure_single_run(algo_id, req.text, key, strict_mode=req.strict_mode)
        enc = cipher.encrypt(req.text, key, strict_mode=req.strict_mode)
        dec = cipher.decrypt(enc.output, key, strict_mode=req.strict_mode)
        if algo_id == "playfair":
            rt = dec.output == (enc.normalized_input or "")
        elif algo_id == "columnar":
            expected = enc.normalized_input if req.strict_mode else req.text
            rt = dec.output == (expected or "")
        else:
            rt = dec.output == req.text
        results[algo_id] = {
            "name": cipher.metadata().name,
            "key": key,
            "output": perf["output"],
            "elapsed_ms": perf["elapsed_ms"],
            "memory_kb": perf["memory_kb"],
            "entropy": shannon_entropy(perf["output"]),
            "round_trip_ok": rt,
        }
    return {"results": results}


@router.post("/benchmark")
def benchmark_ciphers(req: BenchmarkRequest, request: Request):
    forwarded = request.headers.get("x-forwarded-for")
    client_ip = (
        forwarded.split(",")[0].strip()
        if forwarded
        else (request.client.host if request.client else "unknown")
    )
    now = time.monotonic()
    hits = [t for t in _BENCHMARK_HITS[client_ip] if now - t < BENCHMARK_WINDOW_SEC]
    if len(hits) >= BENCHMARK_RATE_LIMIT:
        raise HTTPException(
            status_code=429,
            detail="Benchmark rate limit exceeded. Please wait before re-running.",
        )
    hits.append(now)
    _BENCHMARK_HITS[client_ip] = hits

    sizes = [s for s in req.sizes if 10 <= s <= 10_000][:5]
    if not sizes:
        sizes = [100, 500, 1000, 5000]
    return {"series": run_benchmark(sizes=sizes, iterations=req.iterations)}


@router.post("/analysis/frequency")
def frequency_analysis(req: AnalysisTextRequest):
    return analyze_frequency(req.text)


@router.post("/analysis/caesar-bruteforce")
def caesar_bf(req: AnalysisTextRequest):
    return {"candidates": caesar_bruteforce(req.text)}


@router.post("/analysis/vigenere-keylength")
def vigenere_kl(req: VigenereKeyLenRequest):
    return estimate_vigenere_key_length(req.text, max_len=req.max_len)


@router.get("/challenge")
def get_challenge():
    return create_challenge()


@router.post("/challenge/verify")
def check_challenge(req: ChallengeVerifyRequest):
    res = verify_challenge(req.id, req.guess_plaintext, req.guess_key)
    if not res["found"]:
        raise HTTPException(status_code=404, detail="Challenge expired or not found.")
    return res
