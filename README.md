# CryptoSim — Classical & Educational Cryptographic Systems Simulator

CryptoSim is a full-stack educational cybersecurity laboratory built with **Python (FastAPI)** and **React (TypeScript + Tailwind CSS + Framer Motion + Recharts)**. It simulates classical symmetric ciphers alongside educational RSA public/private key cryptography, with step-by-step interactive animations, performance benchmarking, side-by-side comparison, passive-interception cryptanalysis, and Chapter 3 ("Attack Types and Protection Schemes") security framing.

---

## 1. Architecture Overview

```text
React + TypeScript + Vite + Tailwind + Recharts + Framer Motion
                         │
                    REST / JSON
                         │
            FastAPI Backend (Python 3.11)
   ├── Ciphers Engine (BaseCipher ABC: 6 algorithms)
   ├── Benchmarking Runner (time.perf_counter_ns + tracemalloc)
   ├── Cryptanalysis (Frequency, Brute-Force, IC & Kasiski)
   └── Challenge Mode (Ephemeral ciphertext generator & verifier)
```

---

## 2. Implemented Algorithms

All algorithms implement a uniform `BaseCipher` interface (`metadata`, `validate_key`, `encrypt`, `decrypt`, `steps`) in `backend/app/ciphers/`:

| Algorithm | Type | Key Format | Key Features |
| :--- | :--- | :--- | :--- |
| **Caesar Cipher** | Monoalphabetic Substitution | Integer shift (e.g. `3`) | Preserves case & punctuation; vertical `H ↓ K` step cards + aligned alphabet rows |
| **Playfair Cipher** | Digraph Substitution | Keyword (e.g. `MONARCHY`) | 5×5 matrix (`I/J` merged), `X`/`Q` filler, Row/Column/Rectangle rules, raw + cleaned decrypt |
| **Vigenère Cipher** | Polyalphabetic Substitution | Alphabetic keyword (e.g. `KEY`) | Advances key only on ASCII letters; interactive 26×26 Tabula Recta visualizer |
| **Rail Fence Cipher** | Transposition | Integer rails (e.g. `3`) | Treats all characters as data; handles `rails == 1` and `rails >= len(text)` |
| **Columnar Transposition** | Transposition | Keyword (e.g. `HACK`) | Left-to-right tie ranking for repeated letters, `X` padding, optional `strict_mode` |
| **RSA (Public / Private Key)** | Asymmetric | `e,d,n` (e.g. `17,2753,3233`) | Encrypts with **Public Key `(e, n)`**, decrypts with **Private Key `(d, n)`** |

---

## 3. Core Features

### Interactive Workbench (`/algorithms/:algoId`)
- **4-Panel Laboratory Layout**:
  - **Input Panel**: Plaintext/ciphertext textarea, `.txt` file import, live key validation, Encrypt/Decrypt toggle, Animate, and Reset controls (plus dedicated Public/Private key inputs for RSA).
  - **Visualization Panel**: Step-by-step playback (`Play`, `Pause`, `Step Back`, `Step Forward`, `Reset`) with algorithm-specific visualizers.
  - **Results & Metrics Panel**: Output with Copy button, automatic **Round-Trip Verification** (`decrypt(encrypt(x)) == x`), API latency, time complexity, and security rating.
  - **Educational Notes Panel**: Definition, inventor portrait (Julius Caesar & Charles Wheatstone), history, advantages/disadvantages, mathematical formula, and real-world usage.
- **Chapter 3 Integrity Attack Demo**: *Flip 1 Ciphertext Char* button demonstrates **Modification** attacks and why classical ciphers lack integrity protection.
- **Report Export**: Download session results as JSON or print/save as PDF.

### Algorithm Comparison (`/compare`)
- **Live Side-by-Side Runner**: Encrypts the same plaintext across all 6 algorithms simultaneously, reporting ciphertext, execution time (ms), memory usage (KB), Shannon entropy, and round-trip status.
- **Theoretical Comparison Matrix**: Interactive table comparing cipher family, inventor, era, formula, example, advantages, and disadvantages.

### Performance & Memory Benchmarks (`/benchmarks`)
- Measures median execution time (`time.perf_counter_ns()`) and peak memory (`tracemalloc`) across input sizes (`100` to `10,000` characters).
- **Recharts Visualizations**:
  - Encryption Time vs Input Size (Line Chart)
  - Decryption Time vs Input Size (Line Chart)
  - Throughput Comparison in chars/sec (Bar Chart)
  - Peak Memory Usage in KB (Bar Chart)
  - Security & Strength Comparison (Radar Chart)
  - Cipher Categories Distribution (Pie Chart)

### Cryptanalysis & Challenge Lab (`/analysis`)
- Framed as **Passive Attack — Interception (Eavesdropping)** from Chapter 3:
  - **Caesar Brute-Force**: Evaluates all 25 shifts ranked by English $\chi^2$ score.
  - **Frequency Analysis**: Compares observed ciphertext letter percentages against standard English frequencies, with Shannon entropy and $\chi^2$ distance.
  - **Vigenère Key-Length Estimation**: Computes Index of Coincidence (IC) across candidate lengths and Kasiski repeated-trigram factors.
  - **Challenge Mode**: Generates random ciphertexts from English passages and verifies user plaintext guesses.

### Theory & Reference (`/theory`)
- Dedicated educational view with algorithm tabs, inventor portraits, mathematical formulas, pseudocode blocks, worked examples, and pros/cons.

### UI/UX & Accessibility
- **Dark-first cybersecurity theme** (`#0F172A` background, `#111827` sidebar, `#1E293B` cards, `16px` rounded corners) with Light mode toggle.
- **Collapsible `280px` sidebar** and **sticky `72px` top navbar** with instant search jump.
- **Bilingual UI (`EN` / `አማ`)** supporting English and Amharic (`Noto Sans Ethiopic`).

---

## 4. REST API Endpoints (`backend/app/api/routes.py`)

- `GET /api/algorithms` — List metadata for all 6 algorithms
- `POST /api/{algo}/encrypt` — Encrypt text + round-trip verification
- `POST /api/{algo}/decrypt` — Decrypt text
- `POST /api/{algo}/steps` — Generate step-by-step visualizer trace
- `POST /api/compare` — Run all algorithms on the same input
- `POST /api/benchmark` — Run multi-size timing & memory benchmarks
- `POST /api/analysis/frequency` — Letter frequency, entropy, and $\chi^2$
- `POST /api/analysis/caesar-bruteforce` — Rank all 25 Caesar shifts
- `POST /api/analysis/vigenere-keylength` — IC & Kasiski key-length estimation
- `GET /api/challenge` & `POST /api/challenge/verify` — Challenge Mode endpoints

---

## 5. Running & Testing

### Backend
```powershell
cd backend
pip install -r requirements.txt
pytest -v
uvicorn app.main:app --reload
```
- Unit & API tests: `12 passed` (`7` cipher tests + `5` API integration tests).
- OpenAPI docs: `http://127.0.0.1:8000/docs`

### Frontend
```powershell
cd frontend
npm install
npm run build
npm run dev
```
- App URL: `http://localhost:5173`
