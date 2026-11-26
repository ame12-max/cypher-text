import React from 'react';
import { CipherStep } from '../../api/client';

export const ColumnarVisualizer: React.FC<{ step: CipherStep | null }> = ({ step }) => {
  const keyword: string[] = step?.state?.keyword ?? [];
  const ranks: number[] = step?.state?.ranks ?? [];
  const grid: string[][] = step?.state?.grid ?? [];
  const activeCol: number = step?.state?.active_col ?? -1;

  if (!grid.length) {
    return <div className="text-sm text-slate-500">Run steps to view the columnar transposition grid.</div>;
  }

  return (
    <div className="overflow-x-auto pb-2">
      <table className="border-collapse font-mono text-sm">
        <thead>
          <tr>
            {keyword.map((ch, c) => (
              <th
                key={`kw-${c}`}
                className={`px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-center ${
                  activeCol === c
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                <div>{ch}</div>
                <div className="text-[10px] opacity-80">#{ranks[c]}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((row, r) => (
            <tr key={`row-${r}`}>
              {row.map((cell, c) => (
                <td
                  key={`${r}-${c}`}
                  className={`px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-center ${
                    activeCol === c
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 font-bold text-indigo-700 dark:text-indigo-300'
                      : ''
                  }`}
                >
                  {cell === ' ' ? '␣' : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
