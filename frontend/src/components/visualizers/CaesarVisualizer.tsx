import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { CipherStep } from '../../api/client';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const CaesarVisualizer: React.FC<{
  step: CipherStep | null;
  steps?: CipherStep[];
  activeIndex?: number;
}> = ({ step, steps = [], activeIndex = 0 }) => {
  const shift = step?.state?.effective_shift ?? 3;
  const inIdx: number | null = step?.state?.input_index ?? null;
  const outIdx: number | null = step?.state?.output_index ?? null;
  const previewSteps = steps.slice(0, 12);

  return (
    <div className="space-y-5">
      {/* Vertical Letter-by-Letter Shift Cards (matching lab diagram) */}
      {previewSteps.length > 0 && (
        <div className="flex flex-wrap items-center gap-2.5">
          {previewSteps.map((s, idx) => {
            const isCurrent = idx === activeIndex;
            const isDone = idx <= activeIndex;
            return (
              <motion.div
                key={s.step_index}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all ${
                  isCurrent
                    ? 'border-[#2563EB] bg-blue-500/15 shadow-[0_0_16px_rgba(37,99,235,0.25)] scale-105'
                    : isDone
                    ? 'border-white/[0.1] bg-slate-100 dark:bg-[#0F172A]/80'
                    : 'border-white/[0.05] opacity-40'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center font-mono font-bold text-sm">
                  {s.input_segment === ' ' ? '␣' : s.input_segment}
                </div>
                <ArrowDown className="w-3.5 h-3.5 text-sky-400" />
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm ${
                    isCurrent
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-blue-500/15 text-blue-600 dark:text-sky-300'
                  }`}
                >
                  {s.output_segment === ' ' ? '␣' : s.output_segment}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Aligned Alphabet Mapping */}
      <div className="space-y-2">
        <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
          Aligned Alphabet Mapping (Effective Shift:{' '}
          <span className="font-mono font-semibold text-sky-400">{shift}</span>)
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[680px] space-y-1.5">
            <div className="grid grid-cols-26 gap-1">
              {ALPHABET.map((ch, idx) => {
                const active = inIdx === idx;
                return (
                  <div
                    key={`p-${ch}`}
                    className={`text-center py-1 rounded-md text-[11px] font-mono font-semibold border ${
                      active
                        ? 'bg-[#2563EB] text-white border-[#2563EB] scale-105'
                        : 'bg-slate-100 dark:bg-[#0F172A] border-slate-200 dark:border-white/[0.08]'
                    }`}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-26 gap-1">
              {ALPHABET.map((_, idx) => {
                const shiftedIdx = (idx + shift + 26) % 26;
                const shiftedChar = ALPHABET[shiftedIdx];
                const active = outIdx === shiftedIdx && inIdx === idx;
                return (
                  <div
                    key={`c-${idx}`}
                    className={`text-center py-1 rounded-md text-[11px] font-mono font-semibold border ${
                      active
                        ? 'bg-[#10B981] text-white border-[#10B981] scale-105'
                        : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-[#94A3B8]'
                    }`}
                  >
                    {shiftedChar}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
