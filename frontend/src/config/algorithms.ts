export interface AlgoUIConfig {
  id: string;
  defaultSample: string;
  defaultKey: string;
  keyPlaceholder: string;
  supportsStrictMode?: boolean;
}

export const ALGO_CONFIGS: Record<string, AlgoUIConfig> = {
  caesar: {
    id: 'caesar',
    defaultSample: 'HELLO WORLD',
    defaultKey: '3',
    keyPlaceholder: 'Shift (e.g. 3)',
  },
  playfair: {
    id: 'playfair',
    defaultSample: 'HELLO',
    defaultKey: 'MONARCHY',
    keyPlaceholder: 'Keyword (e.g. MONARCHY)',
  },
  vigenere: {
    id: 'vigenere',
    defaultSample: 'HELLOWORLD',
    defaultKey: 'KEY',
    keyPlaceholder: 'Keyword (e.g. KEY)',
  },
  railfence: {
    id: 'railfence',
    defaultSample: 'HELLOWORLD',
    defaultKey: '3',
    keyPlaceholder: 'Rails (e.g. 3)',
  },
  columnar: {
    id: 'columnar',
    defaultSample: 'HELLOWORLD',
    defaultKey: 'HACK',
    keyPlaceholder: 'Keyword (e.g. HACK)',
    supportsStrictMode: true,
  },
  rsa: {
    id: 'rsa',
    defaultSample: 'HELLO',
    defaultKey: '17,2753,3233',
    keyPlaceholder: 'e,d,n (e.g. 17,2753,3233)',
  },
};
