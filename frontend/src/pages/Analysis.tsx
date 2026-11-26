import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, KeyRound, SearchCode, ShieldAlert, Terminal } from 'lucide-react';
import { api } from '../api/client';
import { Lang, translations } from '../i18n/translations';
import { AlgorithmBadge, Card, SectionHeader } from '../components/ui/LabComponents';

type AttackTab = 'bruteforce' | 'frequency' | 'vigenere';

export const Analysis: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = translations[lang];
  const [ciphertext, setCiphertext] = useState('KHOOR ZRUOG WKLV LV D VHFUHW PHVVDJH');
  const [activeAttack, setActiveAttack] = useState<AttackTab>('bruteforce');
  const [freqData, setFreqData] = useState<any>(null);
  const [bfResults, setBfResults] = useState<any[]>([]);
  const [vigData, setVigData] = useState<any>(null);

  // Challenge mode state
  const [challenge, setChallenge] = useState<any>(null);
  const [guess, setGuess] = useState('');
  const [challengeFeedback, setChallengeFeedback] = useState<any>(null);

  const runAttack = async (tab: AttackTab) => {
    setActiveAttack(tab);
    if (tab === 'frequency') {
      setFreqData(await api.frequency(ciphertext));
    } else if (tab === 'bruteforce') {
      const res = await api.caesarBruteforce(ciphertext);
      setBfResults(res.candidates.slice(0, 10));
    } else {
      setVigData(await api.vigenereKeyLength(ciphertext));
    }
  };

  const loadChallenge = async () => {
    const ch = await api.getChallenge();
    setChallenge(ch);
    setCiphertext(ch.ciphertext);
    setGuess('');
    setChallengeFeedback(null);
  };

  const submitGuess = async () => {
    if (!challenge) return;
    setChallengeFeedback(await api.verifyChallenge(challenge.id, guess));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<SearchCode className="w-5 h-5" />}
        title="Cryptanalysis & Penetration Lab"
        subtitle={t.passiveAttackBadge}
        right={
          <button
            onClick={loadChallenge}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] text-white text-sm font-semibold hover:opacity-95"
          >
            <Award className="w-4 h-4" />
            New Challenge Ciphertext
          </button>
        }
      />

      {challenge && (
        <Card className="p-5 border-emerald-500/30 bg-emerald-500/5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-emerald-400">
              Active Challenge ({challenge.algo.toUpperCase()})
            </span>
            <AlgorithmBadge label={challenge.hint} variant="green" />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Enter recovered plaintext..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0F172A] px-3 py-2 font-mono text-sm"
            />
            <button
              onClick={submitGuess}
              className="px-5 py-2 rounded-xl bg-[#10B981] text-white text-sm font-semibold"
            >
              Verify Guess
            </button>
          </div>
          {challengeFeedback && (
            <div className="text-xs font-semibold text-emerald-400">
              {challengeFeedback.correct
                ? 'Solved! Your recovered plaintext matches the challenge.'
                : 'Incorrect guess — keep analyzing the ciphertext!'}
            </div>
          )}
        </Card>
      )}

      {/* Intercepted Target & Attack Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold flex items-center gap-2">
              <Terminal className="w-4 h-4 text-sky-400" />
              Intercepted Ciphertext
            </span>
            <AlgorithmBadge label="Passive Eavesdrop" variant="amber" />
          </div>

          <textarea
            value={ciphertext}
            onChange={(e) => setCiphertext(e.target.value)}
            rows={5}
            aria-label="Intercepted ciphertext"
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0F172A] p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Select Attack Vector
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => runAttack('bruteforce')}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  activeAttack === 'bruteforce'
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white border-transparent'
                    : 'border-slate-200 dark:border-white/[0.08] hover:bg-white/[0.05]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4" /> Caesar Brute-Force (25 Shifts)
                </span>
                <span>Run →</span>
              </button>

              <button
                onClick={() => runAttack('frequency')}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  activeAttack === 'frequency'
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white border-transparent'
                    : 'border-slate-200 dark:border-white/[0.08] hover:bg-white/[0.05]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> Frequency Analysis & χ²
                </span>
                <span>Run →</span>
              </button>

              <button
                onClick={() => runAttack('vigenere')}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  activeAttack === 'vigenere'
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white border-transparent'
                    : 'border-slate-200 dark:border-white/[0.08] hover:bg-white/[0.05]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <SearchCode className="w-4 h-4" /> Vigenère IC & Kasiski
                </span>
                <span>Run →</span>
              </button>
            </div>
          </div>
        </Card>

        {/* Live Attack Results Panel */}
        <Card className="lg:col-span-7 p-5 space-y-4">
          <h2 className="text-sm font-bold">Live Attack Results</h2>

          {bfResults.length === 0 && !freqData && !vigData && (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400 border border-dashed border-white/[0.08] rounded-xl">
              Select an attack vector on the left to inspect recovered keys and plaintext.
            </div>
          )}

          {activeAttack === 'bruteforce' && bfResults.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-[#0F172A] text-slate-500 uppercase">
                  <tr>
                    <th className="p-2.5">Shift Key</th>
                    <th className="p-2.5">χ² Score</th>
                    <th className="p-2.5">Recovered Plaintext</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06] font-mono">
                  {bfResults.map((c, idx) => (
                    <tr key={c.shift} className={idx === 0 ? 'bg-emerald-500/10 text-emerald-400' : ''}>
                      <td className="p-2.5 font-bold">+{c.shift}</td>
                      <td className="p-2.5">{c.chi_squared}</td>
                      <td className="p-2.5">{c.plaintext}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeAttack === 'frequency' && freqData && (
            <div className="space-y-3">
              <div className="text-xs font-mono text-sky-400">
                Entropy: {freqData.entropy} bits/char • χ² Distance: {freqData.chi_squared}
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={freqData.distribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                    <XAxis dataKey="letter" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="observed_pct" name="Observed %" fill="#2563EB" />
                    <Bar dataKey="english_pct" name="English %" fill="#64748B" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeAttack === 'vigenere' && vigData && (
            <div className="space-y-4">
              <div className="text-xs font-mono text-emerald-400">
                Suggested Key Length: {vigData.suggested_length ?? 'N/A'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {vigData.ic_scores.map((item: any) => (
                  <div
                    key={item.length}
                    className={`p-2.5 rounded-xl border text-center font-mono text-xs ${
                      item.length === vigData.suggested_length
                        ? 'border-emerald-500 bg-emerald-500/15 font-bold text-emerald-400'
                        : 'border-slate-200 dark:border-white/[0.08]'
                    }`}
                  >
                    <div>Len {item.length}</div>
                    <div className="text-slate-400">{item.avg_ic}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
