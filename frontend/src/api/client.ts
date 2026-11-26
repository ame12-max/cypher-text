export interface CipherMetadata {
  id: string;
  name: string;
  type: 'substitution' | 'transposition';
  era: string;
  security_level: string;
  complexity: string;
  key_description: string;
  key_space: string;
  cia_notes: string;
  weaknesses: string[];
}

export interface CipherStep {
  step_index: number;
  description: string;
  input_segment: string;
  output_segment: string;
  state: Record<string, any>;
}

const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'API request failed');
  }
  return res.json();
}

export const api = {
  listAlgorithms: async (): Promise<CipherMetadata[]> => {
    const res = await fetch(`${API_BASE}/algorithms`);
    if (!res.ok) throw new Error('Failed to load algorithms');
    return res.json();
  },
  encrypt: (algo: string, text: string, key: string, strictMode = false) =>
    postJson<{
      output: string;
      normalized_input: string | null;
      cleaned_output: string | null;
      round_trip_ok: boolean;
      key_valid: boolean;
      error: string | null;
    }>(`/${algo}/encrypt`, { text, key, strict_mode: strictMode }),

  decrypt: (algo: string, text: string, key: string, strictMode = false) =>
    postJson<{
      output: string;
      cleaned_output: string | null;
      key_valid: boolean;
      error: string | null;
    }>(`/${algo}/decrypt`, { text, key, strict_mode: strictMode }),

  steps: (algo: string, text: string, key: string, mode: 'encrypt' | 'decrypt', strictMode = false) =>
    postJson<{ steps: CipherStep[]; output: string }>(`/${algo}/steps`, {
      text,
      key,
      mode,
      strict_mode: strictMode,
    }),

  compare: (text: string, keys: Record<string, string>, strictMode = false) =>
    postJson<{ results: Record<string, any> }>('/compare', {
      text,
      keys,
      strict_mode: strictMode,
    }),

  benchmark: (sizes: number[], iterations: number) =>
    postJson<{ series: any[] }>('/benchmark', { sizes, iterations }),

  frequency: (text: string) =>
    postJson<{
      total_letters: number;
      entropy: number;
      chi_squared: number;
      distribution: { letter: string; count: number; observed_pct: number; english_pct: number }[];
    }>('/analysis/frequency', { text }),

  caesarBruteforce: (text: string) =>
    postJson<{ candidates: { shift: number; plaintext: string; chi_squared: number }[] }>(
      '/analysis/caesar-bruteforce',
      { text }
    ),

  vigenereKeyLength: (text: string, maxLen = 16) =>
    postJson<{
      total_letters: number;
      ic_scores: { length: number; avg_ic: number }[];
      kasiski_factors: { factor: number; count: number }[];
      suggested_length: number | null;
    }>('/analysis/vigenere-keylength', { text, max_len: maxLen }),

  getChallenge: async () => {
    const res = await fetch(`${API_BASE}/challenge`);
    if (!res.ok) throw new Error('Failed to fetch challenge');
    return res.json() as Promise<{
      id: string;
      algo: string;
      ciphertext: string;
      hint: string;
      text_length: number;
    }>;
  },

  verifyChallenge: (id: string, guessPlaintext: string) =>
    postJson<{
      found: boolean;
      correct: boolean;
      similarity: number;
      actual_plaintext: string | null;
      actual_key: string | null;
    }>('/challenge/verify', { id, guess_plaintext: guessPlaintext }),
};
