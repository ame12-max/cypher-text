from abc import ABC, abstractmethod
from typing import Any, Literal
from pydantic import BaseModel


class CipherMetadata(BaseModel):
    id: str
    name: str
    type: Literal["substitution", "transposition", "asymmetric"]
    era: str
    security_level: Literal["Very Low", "Low", "Medium", "Medium-High"]
    complexity: str
    key_description: str
    key_space: str
    cia_notes: str
    weaknesses: list[str]


class CipherStep(BaseModel):
    step_index: int
    description: str
    input_segment: str
    output_segment: str
    state: dict[str, Any]


class CipherResult(BaseModel):
    output: str
    normalized_input: str | None = None
    cleaned_output: str | None = None


class BaseCipher(ABC):
    """Abstract base class for all classical cipher implementations."""

    @abstractmethod
    def metadata(self) -> CipherMetadata:
        """Return static metadata and security properties for this cipher."""
        ...

    @abstractmethod
    def validate_key(self, key: str) -> tuple[bool, str | None]:
        """Validate the provided key. Returns (is_valid, error_message)."""
        ...

    @abstractmethod
    def encrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        """Encrypt plaintext using the provided key."""
        ...

    @abstractmethod
    def decrypt(self, text: str, key: str, **options: Any) -> CipherResult:
        """Decrypt ciphertext using the provided key."""
        ...

    @abstractmethod
    def steps(
        self, text: str, key: str, mode: Literal["encrypt", "decrypt"], **options: Any
    ) -> list[CipherStep]:
        """Generate step-by-step trace payloads for the interactive visualizer."""
        ...
