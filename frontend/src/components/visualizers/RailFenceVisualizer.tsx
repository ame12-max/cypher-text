import React from 'react';
import { CipherStep } from '../../api/client';

export const RailFenceVisualizer: React.FC<{ step: CipherStep | null }> = ({ step }) => {
  const grid: (string | null)[][] = step?.state?.grid ?? [];
  const activeRow: number = step?.state?.active_row ?? -1;
  const activeCol: number = step?.state?.active_col ?? -1;

  if (!grid.length) {
    return <div className="text-sm text-slate-500">Run steps to view the zigzag rail grid.</div>;
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div className="inline-block border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50 dark:bg-slate-900/50">
        {grid.map((row, r) => (
          <div key={r} className="flex items-center gap-1 mb-1 last:mb-0">
            <span className="w-12 text-[11px] font-mono text-slate-400">Rail {r + 1}</span>
            {row.map((cell, c) => {
              const isActive = r === activeRow && c === activeCol;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`w-7 h-7 flex items-center justify-center rounded text-xs font-mono font-semibold border ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-600 scale-110'
                      : cell !== null
                      ? 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                      : 'border-transparent text-slate-300 dark:text-slate-700'
                  }`}
                >
                  {cell === ' ' ? '␣' : cell ?? '·'}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
