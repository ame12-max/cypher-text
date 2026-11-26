import React, { useState } from 'react';
import { BookOpen, CheckCircle2, XCircle } from 'lucide-react';
import { CIPHER_THEORY } from '../data/cipherTheory';
import { AlgorithmBadge, Card, CodeBlock, SectionHeader } from '../components/ui/LabComponents';

export const Theory: React.FC = () => {
  const theories = Object.values(CIPHER_THEORY);
  const [selectedId, setSelectedId] = useState('caesar');
  const current = CIPHER_THEORY[selectedId] ?? theories[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<BookOpen className="w-5 h-5" />}
        title="Classical Cryptography Theory"
        subtitle="Mathematical foundations, history, pseudocode, and security trade-offs."
      />

      {/* Algorithm Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {theories.map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedId(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedId === t.id
                ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-md'
                : 'border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1E293B] hover:border-sky-500/40'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              {current.inventorImage && (
                <img
                  src={current.inventorImage}
                  alt={current.inventor}
                  className="w-14 h-16 object-cover rounded-xl border border-white/[0.12]"
                />
              )}
              <div>
                <h2 className="text-xl font-bold">{current.name}</h2>
                <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Inventor: {current.inventor}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <AlgorithmBadge label={current.family} variant="purple" />
              <AlgorithmBadge label={current.year} variant="blue" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">Definition</h3>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
              {current.definition}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">History</h3>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
              {current.history}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
              <div className="text-xs font-bold text-emerald-400 uppercase">Advantages</div>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                {current.advantages.map((a) => (
                  <li key={a} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 space-y-2">
              <div className="text-xs font-bold text-rose-400 uppercase">Disadvantages</div>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                {current.disadvantages.map((d) => (
                  <li key={d} className="flex items-start gap-1.5">
                    <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <CodeBlock title="Mathematical Formula" code={current.formula} />
          <CodeBlock title="Algorithm Pseudocode" code={current.pseudocode} />
          <div className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0F172A] space-y-1.5 text-xs">
            <div className="font-bold text-sky-400">Worked Example</div>
            <div className="font-mono">{current.example}</div>
            <div className="text-slate-500 dark:text-[#94A3B8] pt-1">{current.realWorld}</div>
          </div>
        </Card>
      </div>
    </div>
  );
};
