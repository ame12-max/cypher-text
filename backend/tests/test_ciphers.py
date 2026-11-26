from app.ciphers import CIPHER_REGISTRY


def test_caesar_vector_and_roundtrip():
    caesar = CIPHER_REGISTRY["caesar"]
    assert caesar.encrypt("HELLO", "3").output == "KHOOR"
    assert caesar.decrypt("KHOOR", "3").output == "HELLO"

    sample = "Hello, World! 123"
    enc = caesar.encrypt(sample, "7").output
    assert caesar.decrypt(enc, "7").output == sample


def test_playfair_digraphs_ij_and_double_letters():
    pf = CIPHER_REGISTRY["playfair"]
    digraphs = pf.prepare_digraphs("HELLO")
    assert digraphs == ["HE", "LX", "LO"]

    # XX padding fallback to Q
    assert pf.prepare_digraphs("XX") == ["XQ", "XQ"]

    # I and J merge
    enc = pf.encrypt("JUNGLE", "MONARCHY")
    dec = pf.decrypt(enc.output, "MONARCHY")
    assert dec.output == enc.normalized_input


def test_vigenere_vector_and_non_alpha_key_preservation():
    vig = CIPHER_REGISTRY["vigenere"]
    assert vig.encrypt("HELLOWORLD", "KEY").output == "RIJVSUYVJN"
    assert vig.decrypt("RIJVSUYVJN", "KEY").output == "HELLOWORLD"

    # Key index must advance only on alphabetic characters
    sample = "Attack at dawn! 09:00"
    enc = vig.encrypt(sample, "LEMON").output
    assert vig.decrypt(enc, "LEMON").output == sample


def test_railfence_vector_and_edge_cases():
    rf = CIPHER_REGISTRY["railfence"]
    assert rf.encrypt("HELLOWORLD", "3").output == "HOLELWRDLO"
    assert rf.decrypt("HOLELWRDLO", "3").output == "HELLOWORLD"

    # Edge cases: 1 rail and rails > len(text)
    assert rf.encrypt("TEST", "1").output == "TEST"
    assert rf.encrypt("TEST", "10").output == "TEST"

    sample = "Meet me at 5 PM!"
    enc = rf.encrypt(sample, "4").output
    assert rf.decrypt(enc, "4").output == sample


def test_columnar_repeated_letters_and_strict_mode():
    col = CIPHER_REGISTRY["columnar"]
    # Repeated letters in keyword 'BALLOON'
    sample = "DEFEND THE EAST WALL"
    enc = col.encrypt(sample, "BALLOON", strict_mode=False).output
    assert col.decrypt(enc, "BALLOON", strict_mode=False).output == sample

    strict_enc = col.encrypt("HELLO WORLD", "HACK", strict_mode=True)
    assert strict_enc.normalized_input == "HELLOWORLD"
    assert col.decrypt(strict_enc.output, "HACK", strict_mode=True).output == "HELLOWORLD"


def test_steps_generation_for_all_ciphers():
    assert len(CIPHER_REGISTRY["caesar"].steps("HELLO", "3", "encrypt")) == 5
    assert len(CIPHER_REGISTRY["playfair"].steps("HELLO", "MONARCHY", "encrypt")) == 3
    assert len(CIPHER_REGISTRY["vigenere"].steps("HELLO", "KEY", "encrypt")) == 5
    assert len(CIPHER_REGISTRY["railfence"].steps("HELLO", "3", "encrypt")) == 5
    assert len(CIPHER_REGISTRY["columnar"].steps("HELLO", "HACK", "encrypt")) == 4
    assert len(CIPHER_REGISTRY["rsa"].steps("HELLO", "17,2753,3233", "encrypt")) == 5


def test_rsa_public_private_roundtrip():
    rsa = CIPHER_REGISTRY["rsa"]
    sample = "Hello RSA!"
    enc = rsa.encrypt(sample, "17,2753,3233")
    dec = rsa.decrypt(enc.output, "17,2753,3233")
    assert dec.output == sample


def test_playfair_classic_known_vector():
    pf = CIPHER_REGISTRY["playfair"]
    enc = pf.encrypt("HIDE THE GOLD IN THE TREE STUMP", "PLAYFAIR EXAMPLE")
    assert enc.output == "BMODZBXDNABEKUDMUIXMMOUVIF"


def test_vigenere_and_railfence_classic_vectors():
    vig = CIPHER_REGISTRY["vigenere"]
    assert vig.encrypt("ATTACKATDAWN", "LEMON").output == "LXFOPVEFRNHR"
    assert vig.decrypt("LXFOPVEFRNHR", "LEMON").output == "ATTACKATDAWN"

    rf = CIPHER_REGISTRY["railfence"]
    assert rf.encrypt("WEAREDISCOVEREDFLEEATONCE", "3").output == "WECRLTEERDSOEEFEAOCAIVDEN"
    assert rf.decrypt("WECRLTEERDSOEEFEAOCAIVDEN", "3").output == "WEAREDISCOVEREDFLEEATONCE"


def test_empty_invalid_keys_and_unicode_passthrough():
    amharic = "ሰላም 123!"
    assert CIPHER_REGISTRY["caesar"].encrypt("", "3").output == ""
    assert CIPHER_REGISTRY["caesar"].encrypt(amharic, "3").output == amharic
    assert CIPHER_REGISTRY["vigenere"].encrypt(amharic, "KEY").output == amharic
    assert CIPHER_REGISTRY["railfence"].decrypt(
        CIPHER_REGISTRY["railfence"].encrypt(amharic, "3").output, "3"
    ).output == amharic

    assert CIPHER_REGISTRY["caesar"].validate_key("abc")[0] is False
    assert CIPHER_REGISTRY["playfair"].validate_key("1234")[0] is False
    assert CIPHER_REGISTRY["vigenere"].validate_key("999")[0] is False
    assert CIPHER_REGISTRY["railfence"].validate_key("0")[0] is False
    assert CIPHER_REGISTRY["columnar"].validate_key("A")[0] is False
    assert CIPHER_REGISTRY["rsa"].validate_key("17,2753,50")[0] is False
