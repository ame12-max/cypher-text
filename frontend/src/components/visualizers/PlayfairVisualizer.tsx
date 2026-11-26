import React from 'react';
import { CipherStep } from '../../api/client';

export const PlayfairVisualizer: React.FC<{ step: CipherStep | null }> = ({ step }) => {
  const matrix: string[][] = step?.state?.matrix ?? [];
  const coordsIn: number[][] = step?.state?.coords_in ?? [];
  const coordsOut: number[][] = step?.state?.coords_out ?? [];
  const rule: string = step?.state?.rule ?? '';

  if (!matrix.length) {
    return <div className="text-sm text-slate-500">Run steps to inspect the 5×5 key matrix.</div>;
  }

  const isCoord = (list: number[][], r: number, c: number) =>
    list.some(([lr, lc]) => lr === r && lc === c);

  return (
    <div className="flex flex-col sm:flex-row items-start gap-6">
      <div className="grid grid-cols-5 gap-1.5">
        {matrix.map((row, r) =>
          row.map((cell, c) => {
            const inHit = isCoord(coordsIn, r, c);
            const outHit = isCoord(coordsOut, r, c);
            let cls = 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
            if (inHit && outHit) {
              cls = 'bg-amber-500 text-white border-amber-500';
            } else if (inHit) {
              cls = 'bg-indigo-600 text-white border-indigo-600';
            } else if (outHit) {
              cls = 'bg-emerald-600 text-white border-emerald-600';
            }
            return (
              <div
                key={`${r}-${c}`}
                className={`w-11 h-11 flex items-center justify-center rounded-lg border font-mono font-bold text-sm transition-all ${cls}`}
              >
                {cell === 'I' ? 'I/J' : cell}
              </div>
            );
          })
        )}
      </div>
      <div className="space-y-2 text-sm">
        <div>
          <span className="text-slate-500 dark:text-slate-400">Active Rule: </span>
          <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-semibold">
            {rule}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-indigo-600 inline-block" /> Input Pair
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Output Pair
          </span>
        </div>
      </div>
    </div>
  );
};
