export interface CipherTheoryInfo {
  id: string;
  name: string;
  family: string;
  inventor: string;
  inventorImage?: string;
  year: string;
  definition: string;
  history: string;
  formula: string;
  pseudocode: string;
  example: string;
  realWorld: string;
  advantages: string[];
  disadvantages: string[];
}

export const CIPHER_THEORY: Record<string, CipherTheoryInfo> = {
  caesar: {
    id: 'caesar',
    name: 'Caesar Cipher',
    family: 'Monoalphabetic Substitution',
    inventor: 'Julius Caesar',
    inventorImage: '/inventors/caesar.jpg',
    year: '~50 BC',
    definition:
      'A substitution cipher in which each letter in the plaintext is shifted a fixed number of positions down the alphabet.',
    history:
      'Used by Julius Caesar in his private correspondence to protect military messages with a standard shift of 3.',
    formula: 'E(x) = (x + k) mod 26\nD(x) = (x - k) mod 26',
    pseudocode:
      'for ch in plaintext:\n  if is_alpha(ch):\n    out += shift(ch, k mod 26)\n  else:\n    out += ch',
    example: 'HELLO (Shift 3) → KHOOR',
    realWorld:
      'ROT13 (shift 13) is still used in online forums to obscure spoilers and puzzle hints.',
    advantages: ['Extremely fast O(n) execution', 'Simple mental & code implementation'],
    disadvantages: ['Only 25 possible keys (trivial brute-force)', 'Preserves single-letter frequency'],
  },
  playfair: {
    id: 'playfair',
    name: 'Playfair Cipher',
    family: 'Digraph Substitution',
    inventor: 'Charles Wheatstone (promoted by Lord Playfair)',
    inventorImage: '/inventors/playfair.jpg',
    year: '1854',
    definition:
      'A manual symmetric encryption technique that encrypts pairs of letters (digraphs) using a 5×5 keyword matrix with I/J merged.',
    history:
      'Rejected initially by the British Foreign Office for complexity, later adopted by British forces in the Boer War and WWI.',
    formula: 'Same Row: (r, (c+1) mod 5)\nSame Col: ((r+1) mod 5, c)\nRectangle: (r1, c2) & (r2, c1)',
    pseudocode:
      'matrix = build_5x5(keyword)\ndigraphs = split_pairs(clean(text), filler="X")\nfor a, b in digraphs:\n  out += apply_playfair_rule(matrix, a, b)',
    example: 'HELLO (Key: MONARCHY) → HE LX LO → CFSUPM',
    realWorld:
      'Used by Australian coastwatchers and JFK during WWII Pacific operations for tactical field messages.',
    advantages: ['Masks single-letter frequencies', '26×26 = 676 digraphs instead of 26 letters'],
    disadvantages: ['Cannot encrypt digits/punctuation', 'Symmetric pair property (AB→XY ⇒ BA→YX)'],
  },
  vigenere: {
    id: 'vigenere',
    name: 'Vigenère Cipher',
    family: 'Polyalphabetic Substitution',
    inventor: 'Giovan Battista Bellaso (commonly misattributed to Blaise de Vigenère)',
    year: '1553',
    definition:
      'A polyalphabetic substitution cipher that applies a series of interwoven Caesar shifts determined by the letters of a repeating keyword.',
    history:
      'Known as "le chiffre indéchiffrable" for three centuries until Friedrich Kasiski published a general attack in 1863.',
    formula: 'Ci = (Pi + Ki) mod 26\nPi = (Ci - Ki) mod 26',
    pseudocode:
      'j = 0\nfor ch in text:\n  if is_alpha(ch):\n    out += shift(ch, key[j % len(key)])\n    j += 1',
    example: 'HELLOWORLD (Key: KEY) → RIJVSUYVJN',
    realWorld:
      'Foundation of the one-time pad (Vernam cipher) when the key is truly random and as long as the message.',
    advantages: ['Flattens single-letter frequency distribution', 'Large key space (26^m)'],
    disadvantages: ['Key length leaks via Kasiski examination', 'Cracked via Index of Coincidence'],
  },
  railfence: {
    id: 'railfence',
    name: 'Rail Fence Cipher',
    family: 'Transposition',
    inventor: 'Classical / Ancient',
    year: '19th Century',
    definition:
      'A transposition cipher that writes plaintext characters diagonally down and up across a fixed number of "rails", then reads off row by row.',
    history:
      'Used as a quick field transposition cipher during the American Civil War and earlier military campaigns.',
    formula: 'row(i) = zigzag(i, rails)\nCiphertext = concat(rail[0..r-1])',
    pseudocode:
      'rails_buf = [[] for _ in range(r)]\nfor ch, row in zip(text, zigzag_pattern):\n  rails_buf[row].append(ch)\nreturn join(rails_buf)',
    example: 'HELLOWORLD (3 Rails) → HOLELWRDLO',
    realWorld:
      'Often combined with substitution ciphers (product ciphers) to add diffusion in historical systems.',
    advantages: ['Preserves all characters (no padding required)', 'Fast O(n) rearrangement'],
    disadvantages: ['Key space bounded by message length', 'Letter frequencies remain unchanged'],
  },
  columnar: {
    id: 'columnar',
    name: 'Columnar Transposition Cipher',
    family: 'Transposition',
    inventor: 'Classical Military Cryptography',
    year: 'Late 19th Century',
    definition:
      'Writes the plaintext row-by-row into a grid of width equal to the keyword length, then reads columns in alphabetical order of the keyword.',
    history:
      'Widely used in WWI and WWII (including double columnar transposition by the German and Allied forces).',
    formula: 'grid[r][c] = text[r*k + c]\nRead columns sorted by rank(keyword[c])',
    pseudocode:
      'ranks = sort_indices(keyword)\ngrid = fill_rows(text, len(keyword), pad="X")\nreturn "".join(grid[:, col] for col in ranks)',
    example: 'HELLOWORLD (Key: HACK) → EWXLOXHLRLOD',
    realWorld:
      'Double columnar transposition was one of the strongest manual field ciphers of WWII.',
    advantages: ['Stronger diffusion than Rail Fence', 'k! possible column permutations'],
    disadvantages: ['Preserves letter frequencies', 'Vulnerable to anagramming attacks'],
  },
  rsa: {
    id: 'rsa',
    name: 'RSA (Textbook Public / Private Key)',
    family: 'Asymmetric Public-Key Cryptography (Bonus)',
    inventor: 'Ron Rivest, Adi Shamir, Leonard Adleman',
    year: '1977',
    definition:
      'Educational textbook RSA using a Public Key (e, n) for encryption and Private Key (d, n) for decryption. WARNING: This uses tiny primes (n=3233) with no OAEP padding, making per-character encryption a deterministic substitution cipher vulnerable to frequency analysis. Real RSA uses 2048+ bit keys and OAEP.',
    history:
      'Published at MIT in 1977, RSA enabled secure communication without sharing a secret key in advance.',
    formula: 'Encrypt (Public): c = m^e mod n\nDecrypt (Private): m = c^d mod n',
    pseudocode:
      'n = p * q; phi = (p-1)*(q-1)\ne = coprime(phi); d = modinv(e, phi)\nencrypt(m) = pow(m, e, n)\ndecrypt(c) = pow(c, d, n)',
    example: 'Public (17, 3233), Private (2753, 3233): "A" (65) → 2790 → "A"',
    realWorld:
      'Used in TLS/HTTPS handshakes, SSH authentication, and digital signatures worldwide.',
    advantages: ['Solves key distribution with separate Public & Private keys', 'Supports digital signatures'],
    disadvantages: ['Computationally heavier than symmetric ciphers', 'Small primes are insecure'],
  },
};
