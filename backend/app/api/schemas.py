from typing import Literal
from pydantic import BaseModel, Field

MAX_TEXT_LEN = 20_000


class CipherTransformRequest(BaseModel):
    text: str = Field(..., max_length=MAX_TEXT_LEN)
    key: str = Field(..., max_length=200)
    strict_mode: bool = False


class CipherStepsRequest(BaseModel):
    text: str = Field(..., max_length=500)
    key: str = Field(..., max_length=200)
    mode: Literal["encrypt", "decrypt"] = "encrypt"
    strict_mode: bool = False


class CompareRequest(BaseModel):
    text: str = Field(..., max_length=MAX_TEXT_LEN)
    keys: dict[str, str] = Field(default_factory=dict)
    strict_mode: bool = False


class BenchmarkRequest(BaseModel):
    sizes: list[int] = Field(default_factory=lambda: [100, 500, 1000, 5000, 10000])
    iterations: int = Field(default=5, ge=1, le=10)


class AnalysisTextRequest(BaseModel):
    text: str = Field(..., max_length=MAX_TEXT_LEN)


class VigenereKeyLenRequest(BaseModel):
    text: str = Field(..., max_length=MAX_TEXT_LEN)
    max_len: int = Field(default=16, ge=2, le=30)


class ChallengeVerifyRequest(BaseModel):
    id: str
    guess_plaintext: str = Field(..., max_length=2000)
    guess_key: str | None = None
