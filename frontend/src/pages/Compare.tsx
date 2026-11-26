import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, GitCompare, Play, XCircle } from 'lucide-react';
import { api } from '../api/client';
import { ALGO_CONFIGS } from '../config/algorithms';
import { CIPHER_THEORY } from '../data/cipherTheory';
import { AlgorithmBadge, Card, SectionHeader } from '../components/ui/LabComponents';

export const Compare: React.FC = () => {
  const [text, setText] = useState('INFORMATION SECURITY CLASSICAL CIPHERS');
  const [keys, setKeys] = useState<Record<string, string>>({
    caesar: ALGO_CONFIGS.caesar.defaultKey,
    playfair: ALGO_CONFIGS.playfair.defaultKey,
    vigenere: ALGO_CONFIGS.vigenere.defaultKey,
    railfence: ALGO_CONFIGS.railfence.defaultKey,
    columnar: ALGO_CONFIGS.columnar.defaultKey,
    rsa: ALGO_CONFIGS.rsa.defaultKey,
  });
  const [results, setResults] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

  const runCompare = async () => {
    setLoading(true);
    try {
      const res = await api.compare(text, keys);
      setResults(res.results);
    } finally {
      setLoading(false);
    }
  };

  const matrixRows = [
    { key: 'family', label: 'Cipher Family' },
    { key: 'inventor', label: 'Inventor' },
    { key: 'year', label: 'Year / Era' },
    { key: 'formula', label: 'Formula / Rule' },
    { key: 'example', label: 'Example' },
    { key: 'advantages', label: 'Advantages' },
    { key: 'disadvantages', label: 'Disadvantages' },
  ];

  const theories = Object.values(CIPHER_THEORY);

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<GitCompare className="w-5 h-5" />}
        title="Compare All Algorithms"
        subtitle="Run live side-by-side encryption (time and memory measured in separate passes). Note: RSA is an asymmetric textbook bonus algorithm."
      />

      {/* Live Side-by-Side Runner */}
      <Card className="p-5 space-y-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          aria-label="Plaintext for comparison"
          className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0F172A] p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.keys(keys).map((id) => (
            <div key={id}>
              <label className="block text-[11px] font-semibold uppercase text-slate-500 dark:text-[#94A3B8] mb-1">
                {id}
              </label>
              <input
                value={keys[id]}
                onChange={(e) => setKeys({ ...keys, [id]: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0F172A] px-3 py-1.5 font-mono text-xs"
              />
            </div>
          ))}
        </div>
        <button
          onClick={runCompare}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          {loading ? 'Running...' : 'Run Live Comparison'}
        </button>
      </Card>

      {results && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 dark:bg-[#0F172A] text-xs uppercase text-slate-500 dark:text-[#94A3B8]">
                <tr>
                  <th className="p-3.5">Algorithm</th>
                  <th className="p-3.5">Key</th>
                  <th className="p-3.5">Ciphertext</th>
                  <th className="p-3.5">Time (ms)</th>
                  <th className="p-3.5">Memory (KB)</th>
                  <th className="p-3.5">Entropy</th>
                  <th className="p-3.5">Round-Trip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                {Object.entries(results).map(([id, r]: [string, any]) => (
                  <tr key={id} className="hover:bg-white/[0.03]">
                    <td className="p-3.5 font-semibold">{r.name ?? id}</td>
                    <td className="p-3.5 font-mono text-xs text-sky-400">{r.key}</td>
                    <td className="p-3.5 font-mono text-xs max-w-xs truncate">
                      {r.error ?? r.output}
                    </td>
                    <td className="p-3.5 font-mono text-xs">{r.elapsed_ms ?? '—'}</td>
                    <td className="p-3.5 font-mono text-xs">{r.memory_kb ?? '—'}</td>
                    <td className="p-3.5 font-mono text-xs">{r.entropy ?? '—'}</td>
                    <td className="p-3.5">
                      {r.round_trip_ok ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Structural Comparison Matrix */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
          <h2 className="font-bold text-base">Theoretical Comparison Matrix</h2>
          <AlgorithmBadge label="Click a row to highlight" variant="blue" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-[#0F172A] text-slate-500 dark:text-[#94A3B8] uppercase">
              <tr>
                <th className="p-3.5">Property</th>
                {theories.map((th) => (
                  <th key={th.id} className="p-3.5">
                    {th.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {matrixRows.map((row) => {
                const isSelected = selectedRow === row.key;
                return (
                  <motion.tr
                    key={row.key}
                    onClick={() => setSelectedRow(isSelected ? null : row.key)}
                    animate={{
                      backgroundColor: isSelected ? 'rgba(37, 99, 235, 0.12)' : 'transparent',
                    }}
                    className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="p-3.5 font-bold text-sky-400 whitespace-nowrap">{row.label}</td>
                    {theories.map((th) => {
                      const val = (th as any)[row.key];
                      return (
                        <td key={th.id} className="p-3.5 align-top text-slate-600 dark:text-[#94A3B8]">
                          {Array.isArray(val) ? val.join(' • ') : val}
                        </td>
                      );
                    })}
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
