import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  FileUp,
  Info,
  KeyRound,
  Lock,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Shield,
  ShieldAlert,
  SkipBack,
  SkipForward,
  Timer,
  Unlock,
  XCircle,
  Zap,
} from 'lucide-react';
import { api, CipherMetadata, CipherStep } from '../api/client';
import { ALGO_CONFIGS } from '../config/algorithms';
import { CIPHER_THEORY } from '../data/cipherTheory';
import { Lang, translations } from '../i18n/translations';
import {
  AlgorithmBadge,
  Card,
  CodeBlock,
  MetricCard,
} from '../components/ui/LabComponents';
import { CaesarVisualizer } from '../components/visualizers/CaesarVisualizer';
import { PlayfairVisualizer } from '../components/visualizers/PlayfairVisualizer';
import { VigenereVisualizer } from '../components/visualizers/VigenereVisualizer';
import { RailFenceVisualizer } from '../components/visualizers/RailFenceVisualizer';
import { ColumnarVisualizer } from '../components/visualizers/ColumnarVisualizer';
import { RSAVisualizer } from '../components/visualizers/RSAVisualizer';

export const Workbench: React.FC<{ lang: Lang }> = ({ lang }) => {
  const { algoId = 'caesar' } = useParams();
  const t = translations[lang];
  const cfg = ALGO_CONFIGS[algoId] ?? ALGO_CONFIGS.caesar;
  const theory = CIPHER_THEORY[algoId] ?? CIPHER_THEORY.caesar;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [meta, setMeta] = useState<CipherMetadata | null>(null);
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [text, setText] = useState(cfg.defaultSample);
  const [key, setKey] = useState(cfg.defaultKey);
  const [strictMode, setStrictMode] = useState(false);

  const [output, setOutput] = useState('');
  const [cleanedOutput, setCleanedOutput] = useState<string | null>(null);
  const [roundTripOk, setRoundTripOk] = useState<boolean | null>(null);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [execMs, setExecMs] = useState<number | null>(null);

  const [steps, setSteps] = useState<CipherStep[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Modification (Integrity Attack) demo state
  const [tamperedCiphertext, setTamperedCiphertext] = useState('');
  const [tamperedPlaintext, setTamperedPlaintext] = useState('');

  useEffect(() => {
    const nextCfg = ALGO_CONFIGS[algoId] ?? ALGO_CONFIGS.caesar;
    setText(nextCfg.defaultSample);
    setKey(nextCfg.defaultKey);
    setStrictMode(false);
    setStepIdx(0);
    setPlaying(false);
    setTamperedCiphertext('');
    setTamperedPlaintext('');
    api.listAlgorithms().then((list) => {
      setMeta(list.find((m) => m.id === algoId) ?? null);
    });
  }, [algoId]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      const t0 = performance.now();
      try {
        if (mode === 'encrypt') {
          const res = await api.encrypt(algoId, text, key, strictMode);
          if (!active) return;
          if (!res.key_valid) {
            setKeyError(res.error);
            setOutput('');
            setRoundTripOk(null);
            setSteps([]);
            return;
          }
          setKeyError(null);
          setOutput(res.output);
          setCleanedOutput(res.cleaned_output);
          setRoundTripOk(res.round_trip_ok);
        } else {
          const res = await api.decrypt(algoId, text, key, strictMode);
          if (!active) return;
          if (!res.key_valid) {
            setKeyError(res.error);
            setOutput('');
            setSteps([]);
            return;
          }
          setKeyError(null);
          setOutput(res.output);
          setCleanedOutput(res.cleaned_output);
          setRoundTripOk(null);
        }
        setExecMs(Number((performance.now() - t0).toFixed(2)));
        const trace = await api.steps(algoId, text.slice(0, 60), key, mode, strictMode);
        if (!active) return;
        setSteps(trace.steps);
        setStepIdx(0);
      } catch (e: any) {
        if (active) setKeyError(e.message);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [algoId, text, key, mode, strictMode]);

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 650);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  const currentStep = steps[stepIdx] ?? null;

  const Visualizer = useMemo(() => {
    switch (algoId) {
      case 'playfair':
        return PlayfairVisualizer;
      case 'vigenere':
        return VigenereVisualizer;
      case 'railfence':
        return RailFenceVisualizer;
      case 'columnar':
        return ColumnarVisualizer;
      case 'rsa':
        return RSAVisualizer;
      default:
        return CaesarVisualizer;
    }
  }, [algoId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleImportText = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setText(reader.result.slice(0, 5000));
      }
    };
    reader.readAsText(file);
  };

  const handleFlipChar = async () => {
    const source = mode === 'encrypt' ? output : text;
    if (!source) return;
    const idx = Math.floor(source.length / 2);
    const ch = source[idx];
    const replacement = ch === 'Z' || ch === 'z' ? 'A' : String.fromCharCode(ch.charCodeAt(0) + 1);
    const modified = source.slice(0, idx) + replacement + source.slice(idx + 1);
    setTamperedCiphertext(modified);
    try {
      const dec = await api.decrypt(algoId, modified, key, strictMode);
      setTamperedPlaintext(dec.output);
    } catch {
      setTamperedPlaintext('(Decryption failed)');
    }
  };

  const handleExportJson = () => {
    const report = {
      timestamp: new Date().toISOString(),
      algorithm: meta?.name ?? algoId,
      mode,
      input: text,
      key,
      output,
      round_trip_ok: roundTripOk,
      cia_notes: meta?.cia_notes,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cryptosim-${algoId}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Simulator Header */}
      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              {meta?.name ?? algoId.toUpperCase()} Simulator
            </h1>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              {meta?.era} • {meta?.key_space}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AlgorithmBadge
            label={meta?.type === 'transposition' ? 'Transposition Cipher' : 'Substitution Cipher'}
            variant="green"
          />
          <button
            onClick={handleExportJson}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-semibold hover:bg-white/[0.05]"
          >
            <Download className="w-3.5 h-3.5" />
            {t.exportJson}
          </button>
          <button
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-semibold hover:bg-white/[0.05]"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.printReport}
          </button>
        </div>
      </Card>

      {/* 3-Column Upper Lab (Left: Input, Center: Visualization, Right: Results & Metrics) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT PANEL: Input & Controls */}
        <Card className="lg:col-span-4 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-sky-400" />
              {t.inputText}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              onChange={handleImportText}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/[0.08] text-xs font-semibold hover:bg-white/[0.05]"
            >
              <FileUp className="w-3.5 h-3.5" />
              Import .txt
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            aria-label="Input text"
            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0F172A] p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
              {t.keyLabel} — {meta?.key_description}
            </label>
            {algoId === 'rsa' ? (
              <div className="space-y-2">
                {(() => {
                  const [eVal = '17', dVal = '2753', nVal = '3233'] = key.split(',');
                  const updateRsa = (ne: string, nd: string, nn: string) =>
                    setKey(`${ne},${nd},${nn}`);
                  return (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-sky-400">
                            Public Key (e)
                          </span>
                          <input
                            type="text"
                            value={eVal}
                            onChange={(ev) => updateRsa(ev.target.value, dVal, nVal)}
                            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] p-2 font-mono text-xs bg-slate-50 dark:bg-[#0F172A]"
                          />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold text-violet-400">
                            Private Key (d)
                          </span>
                          <input
                            type="text"
                            value={dVal}
                            onChange={(ev) => updateRsa(eVal, ev.target.value, nVal)}
                            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] p-2 font-mono text-xs bg-slate-50 dark:bg-[#0F172A]"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <span className="text-[11px] font-semibold text-slate-400">
                            Modulus (n = p × q)
                          </span>
                          <input
                            type="text"
                            value={nVal}
                            onChange={(ev) => updateRsa(eVal, dVal, ev.target.value)}
                            className="w-full rounded-xl border border-slate-200 dark:border-white/[0.08] p-2 font-mono text-xs bg-slate-50 dark:bg-[#0F172A]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setKey(key === '17,2753,3233' ? '7,103,143' : '17,2753,3233')
                          }
                          className="mt-4 px-2.5 py-2 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 text-[11px] font-semibold whitespace-nowrap"
                        >
                          Switch Keypair
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : (
              <input
                type="text"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder={cfg.keyPlaceholder}
                aria-label="Cipher key"
                className={`w-full rounded-xl border p-2.5 font-mono text-sm bg-slate-50 dark:bg-[#0F172A] focus:outline-none focus:ring-2 ${
                  keyError
                    ? 'border-rose-500 focus:ring-rose-500'
                    : 'border-slate-200 dark:border-white/[0.08] focus:ring-[#2563EB]'
                }`}
              />
            )}
            {keyError && <p className="text-xs text-rose-400">{keyError}</p>}
            {cfg.supportsStrictMode && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-[#94A3B8] pt-1">
                <input
                  type="checkbox"
                  checked={strictMode}
                  onChange={(e) => setStrictMode(e.target.checked)}
                  className="rounded border-slate-400"
                />
                {t.strictMode}
              </label>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={() => setMode('encrypt')}
              className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                mode === 'encrypt'
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-md'
                  : 'border border-slate-200 dark:border-white/[0.08] hover:bg-white/[0.05]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              {t.encrypt}
            </button>
            <button
              onClick={() => setMode('decrypt')}
              className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                mode === 'decrypt'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white shadow-md'
                  : 'border border-slate-200 dark:border-white/[0.08] hover:bg-white/[0.05]'
              }`}
            >
              <Unlock className="w-3.5 h-3.5" />
              {t.decrypt}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setPlaying((p) => !p)}
              disabled={steps.length === 0}
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 text-xs font-semibold disabled:opacity-40"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5" />}
              {playing ? t.pause : 'Animate'}
            </button>
            <button
              onClick={() => {
                setText(cfg.defaultSample);
                setKey(cfg.defaultKey);
                setPlaying(false);
                setStepIdx(0);
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-semibold hover:bg-white/[0.05]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.reset}
            </button>
          </div>
        </Card>

        {/* CENTER PANEL: Step-by-Step Visualization */}
        <Card className="lg:col-span-5 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Activity className="w-4 h-4 text-sky-400" />
                {t.stepVisualizer}
              </div>
              <div className="no-print flex items-center gap-1">
                <button
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  disabled={stepIdx === 0}
                  aria-label="Previous step"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] disabled:opacity-40"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPlaying((p) => !p)}
                  disabled={steps.length === 0}
                  aria-label="Play or pause"
                  className="p-1.5 rounded-lg bg-[#2563EB] text-white disabled:opacity-40"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                  disabled={stepIdx >= steps.length - 1}
                  aria-label="Next step"
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] disabled:opacity-40"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#0F172A] border border-slate-200 dark:border-white/[0.06] font-mono text-sky-600 dark:text-sky-300">
              {currentStep
                ? `Step ${currentStep.step_index + 1}/${steps.length}: ${currentStep.description}`
                : 'Enter valid text and key to step through the algorithm.'}
            </div>

            <Visualizer step={currentStep} steps={steps} activeIndex={stepIdx} />
          </div>
        </Card>

        {/* RIGHT PANEL: Results & Performance Metrics */}
        <Card className="lg:col-span-3 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">{t.outputText}</span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/[0.08] text-xs font-semibold hover:bg-white/[0.05]"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? t.copied : t.copy}
            </button>
          </div>

          <div className="min-h-[84px] rounded-xl border border-dashed border-sky-500/40 bg-slate-50 dark:bg-[#0F172A] p-3 font-mono text-sm font-bold text-violet-600 dark:text-sky-300 break-all">
            {output || '—'}
          </div>

          {algoId === 'playfair' && mode === 'decrypt' && cleanedOutput && (
            <div className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Cleaned heuristic: <span className="font-mono font-semibold">{cleanedOutput}</span>
            </div>
          )}

          {roundTripOk !== null && (
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border ${
                roundTripOk
                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/25'
              }`}
            >
              {roundTripOk ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{roundTripOk ? t.roundTripPass : t.roundTripFail}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 pt-1">
            <MetricCard
              icon={<Timer className="w-4 h-4" />}
              label="API Latency"
              value={execMs !== null ? `${execMs} ms` : '—'}
              accent="text-amber-400"
            />
            <MetricCard
              icon={<Cpu className="w-4 h-4" />}
              label="Complexity"
              value={meta?.complexity ?? 'O(n)'}
              accent="text-sky-400"
            />
            <MetricCard
              icon={<Shield className="w-4 h-4" />}
              label="Security Rating"
              value={meta?.security_level ?? '—'}
              accent="text-violet-400"
            />
          </div>

          {/* Modification (Integrity Attack) Demo */}
          <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold flex items-center gap-1.5 text-rose-400">
                <ShieldAlert className="w-3.5 h-3.5" />
                Integrity Attack
              </span>
              <button
                onClick={handleFlipChar}
                className="no-print px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold hover:bg-rose-700"
              >
                {t.flipChar}
              </button>
            </div>
            {tamperedCiphertext && (
              <div className="text-[11px] font-mono bg-slate-100 dark:bg-[#0F172A] p-2.5 rounded-xl space-y-1 break-all">
                <div className="text-rose-400">Tampered: {tamperedCiphertext}</div>
                <div>Decoded: {tamperedPlaintext}</div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* BOTTOM PANEL: Educational Notes */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-bold">
          <Info className="w-4 h-4 text-sky-400" />
          Educational Notes — {theory.name}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
              Definition & Inventor
            </h3>
            <div className="flex items-start gap-3">
              {theory.inventorImage && (
                <img
                  src={theory.inventorImage}
                  alt={theory.inventor}
                  className="w-16 h-20 object-cover rounded-xl border border-white/[0.12] shrink-0"
                />
              )}
              <div className="space-y-1">
                <div className="text-xs font-semibold text-slate-800 dark:text-white">
                  {theory.inventor} ({theory.year})
                </div>
                <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  {theory.definition}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {theory.history}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Key Insights
            </h3>
            <ul className="space-y-1 text-xs text-slate-600 dark:text-[#94A3B8]">
              {theory.advantages.map((a) => (
                <li key={a} className="flex items-start gap-1.5">
                  <span className="text-emerald-400">✓</span> {a}
                </li>
              ))}
              {theory.disadvantages.map((d) => (
                <li key={d} className="flex items-start gap-1.5">
                  <span className="text-rose-400">✕</span> {d}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-violet-400">
              Formula & Pseudo Code
            </h3>
            <CodeBlock title="Mathematical Formula" code={theory.formula} />
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Quick Facts & Real-World
            </h3>
            <div className="text-xs space-y-1.5 text-slate-600 dark:text-[#94A3B8]">
              <div>
                <span className="font-semibold text-slate-800 dark:text-white">Family:</span>{' '}
                {theory.family}
              </div>
              <div>
                <span className="font-semibold text-slate-800 dark:text-white">Example:</span>{' '}
                <span className="font-mono text-sky-400">{theory.example}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-800 dark:text-white">Usage:</span>{' '}
                {theory.realWorld}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
