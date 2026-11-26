import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Cpu,
  GitCompare,
  KeyRound,
  Lock,
  Play,
  SearchCode,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { api, CipherMetadata } from '../api/client';
import { Lang, translations } from '../i18n/translations';
import { AlgorithmBadge, Card } from '../components/ui/LabComponents';

const SECURITY_VARIANT: Record<string, 'red' | 'amber' | 'green' | 'blue'> = {
  'Very Low': 'red',
  Low: 'amber',
  Medium: 'blue',
  'Medium-High': 'green',
};

export const Home: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = translations[lang];
  const [algos, setAlgos] = useState<CipherMetadata[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listAlgorithms().then(setAlgos).catch((e) => setError(e.message));
  }, []);

  const stats = [
    { label: '5 Algorithms', sub: 'Substitution & Transposition', icon: Cpu },
    { label: 'Encryption', sub: 'Real-time cipher engine', icon: Lock },
    { label: 'Decryption', sub: 'Round-trip verification', icon: Unlock },
    { label: 'Step-by-Step', sub: 'Interactive animations', icon: Activity },
    { label: 'Benchmark', sub: 'Speed & memory charts', icon: BarChart3 },
    { label: 'Cryptanalysis', sub: 'Passive interception lab', icon: SearchCode },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-br from-[#0F172A] via-[#1E3A8A]/90 to-[#312E81] p-8 sm:p-10 text-white">
        {/* Subtle circuit grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(56,189,248,0.45) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-sky-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              University Information Security Laboratory
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
              Classical <span className="text-sky-400">Cryptography</span> Simulator
            </h1>

            <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
              Learn, Visualize, Compare and Analyze Classical Encryption Algorithms with
              step-by-step execution traces, performance benchmarks, and passive interception
              attacks.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/algorithms/caesar"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white font-semibold text-sm shadow-lg hover:opacity-95 transition-opacity"
              >
                <Play className="w-4 h-4" />
                Start Simulation
              </Link>
              <Link
                to="/compare"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white font-semibold text-sm hover:opacity-95 transition-opacity"
              >
                <GitCompare className="w-4 h-4" />
                Compare Algorithms
              </Link>
              <Link
                to="/benchmarks"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/15 transition-colors"
              >
                <BarChart3 className="w-4 h-4" />
                Benchmark Performance
              </Link>
            </div>
          </div>

          {/* Animated Lock Illustration */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center relative">
            <div className="font-mono text-[11px] text-sky-300/60 tracking-widest mb-3 select-none">
              01010100 • 01001001 • 01001111
            </div>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-36 h-36 rounded-3xl bg-gradient-to-br from-[#2563EB]/30 to-[#7C3AED]/30 border border-sky-400/40 flex items-center justify-center shadow-[0_0_50px_rgba(56,189,248,0.28)] backdrop-blur-sm"
            >
              <Lock className="w-16 h-16 text-sky-300" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="absolute -top-3 -right-3 p-2 rounded-xl bg-[#0F172A] border border-sky-400/40 text-sky-400"
              >
                <KeyRound className="w-4 h-4" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Statistics Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-600/15 text-sky-400 shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">{s.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-[#94A3B8] truncate">
                  {s.sub}
                </div>
              </div>
            </Card>
          );
        })}
      </section>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
          Could not reach backend API ({error}). Ensure FastAPI is running on port 8000.
        </div>
      )}

      {/* Algorithm Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Simulation Modules</h2>
          <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Select an algorithm to open its interactive workbench
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {algos.map((algo) => (
            <Card key={algo.id} hover className="p-5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-600/15 text-sky-400 border border-blue-500/20">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{algo.name}</h3>
                      <span className="text-xs text-slate-500 dark:text-[#94A3B8]">{algo.era}</span>
                    </div>
                  </div>
                  <AlgorithmBadge
                    label={algo.security_level}
                    variant={SECURITY_VARIANT[algo.security_level] ?? 'blue'}
                  />
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <AlgorithmBadge
                    label={algo.type === 'substitution' ? 'Substitution' : 'Transposition'}
                    variant="purple"
                  />
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#0F172A] border border-slate-200 dark:border-white/[0.08] font-mono text-xs">
                    {algo.complexity}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  {algo.cia_notes}
                </p>
              </div>

              <Link
                to={`/algorithms/${algo.id}`}
                className="mt-5 inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white text-sm font-semibold hover:opacity-95 transition-opacity"
              >
                {t.openWorkbench}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
