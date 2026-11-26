import React from 'react';
import { CipherStep } from '../../api/client';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const VigenereVisualizer: React.FC<{ step: CipherStep | null }> = ({ step }) => {
  const mode = step?.state?.mode ?? 'encrypt';
  const inputIdx: number | null = step?.state?.input_index ?? null;
  const keyIdx: number | null = step?.state?.key_index ?? null;
  const outputIdx: number | null = step?.state?.output_index ?? null;

  // In encrypt: row = keyIdx, col = inputIdx -> intersection = outputIdx
  // In decrypt: row = keyIdx, col = outputIdx (plaintext) -> intersection = inputIdx
  const activeCol = mode === 'encrypt' ? inputIdx : outputIdx;
  const activeRow = keyIdx;

  return (
    <div className="space-y-2">
      <div className="text-xs text-slate-500 dark:text-slate-400">
        Tabula Recta (Row = Key Letter, Column = Plaintext Letter)
      </div>
      <div className="overflow-auto max-h-80 border border-slate-200 dark:border-slate-800 rounded-lg">
        <table className="border-collapse text-[10px] font-mono w-full">
          <thead>
            <tr>
              <th className="p-1 bg-slate-100 dark:bg-slate-800 sticky top-0 left-0 z-10">#</th>
              {ALPHABET.map((ch, c) => (
                <th
                  key={`h-${ch}`}
                  className={`p-1 sticky top-0 ${
                    activeCol === c
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {ch}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ALPHABET.map((rowCh, r) => (
              <tr key={`r-${rowCh}`}>
                <th
                  className={`p-1 sticky left-0 ${
                    activeRow === r
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {rowCh}
                </th>
                {ALPHABET.map((_, c) => {
                  const cellChar = ALPHABET[(r + c) % 26];
                  const isIntersection = activeRow === r && activeCol === c;
                  const isHighlight = activeRow === r || activeCol === c;
                  return (
                    <td
                      key={`${r}-${c}`}
                      className={`p-1 text-center ${
                        isIntersection
                          ? 'bg-emerald-600 text-white font-bold'
                          : isHighlight
                          ? 'bg-indigo-50 dark:bg-indigo-950/50'
                          : ''
                      }`}
                    >
                      {cellChar}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
