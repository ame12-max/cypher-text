import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { CipherStep } from '../../api/client';

export const RSAVisualizer: React.FC<{
  step: CipherStep | null;
  steps?: CipherStep[];
  activeIndex?: number;
}> = ({ step, steps = [], activeIndex = 0 }) => {
  const preview = steps.slice(0, 8);
  const exp = step?.state?.exp ?? 17;
  const n = step?.state?.n ?? 3233;
  const mode = step?.state?.mode ?? 'encrypt';

  return (
    <div className="space-y-4">
      <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
        {mode === 'encrypt' ? (
          <span>
            Using <span className="font-semibold text-sky-400">Public Key (e={exp}, n={n})</span>:
            c = m<sup>e</sup> mod n
          </span>
        ) : (
          <span>
            Using <span className="font-semibold text-violet-400">Private Key (d={exp}, n={n})</span>:
            m = c<sup>d</sup> mod n
          </span>
        )}
      </div>

      {preview.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2.5">
          {preview.map((s, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <motion.div
                key={s.step_index}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border ${
                  isCurrent
                    ? 'border-[#2563EB] bg-blue-500/15 scale-105'
                    : 'border-white/[0.08] bg-slate-100 dark:bg-[#0F172A]/80'
                }`}
              >
                <div className="px-2 py-1 rounded-lg bg-white dark:bg-[#1E293B] font-mono font-bold text-xs">
                  {s.input_segment === ' ' ? '␣' : s.input_segment}
                </div>
                <ArrowDown className="w-3.5 h-3.5 text-sky-400" />
                <div
                  className={`px-2 py-1 rounded-lg font-mono font-bold text-xs ${
                    isCurrent ? 'bg-[#2563EB] text-white' : 'bg-blue-500/15 text-sky-400'
                  }`}
                >
                  {s.output_segment}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-sm text-slate-400">Enter text and an RSA keypair to animate.</div>
      )}
    </div>
  );
};
