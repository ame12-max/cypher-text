from .base import BaseCipher, CipherMetadata, CipherResult, CipherStep
from .caesar import CaesarCipher
from .playfair import PlayfairCipher
from .vigenere import VigenereCipher
from .railfence import RailFenceCipher
from .columnar import ColumnarCipher
from .rsa import RSACipher

CIPHER_REGISTRY: dict[str, BaseCipher] = {
    "caesar": CaesarCipher(),
    "playfair": PlayfairCipher(),
    "vigenere": VigenereCipher(),
    "railfence": RailFenceCipher(),
    "columnar": ColumnarCipher(),
    "rsa": RSACipher(),
}

__all__ = [
    "BaseCipher",
    "CipherMetadata",
    "CipherResult",
    "CipherStep",
    "CaesarCipher",
    "PlayfairCipher",
    "VigenereCipher",
    "RailFenceCipher",
    "ColumnarCipher",
    "RSACipher",
    "CIPHER_REGISTRY",
]
