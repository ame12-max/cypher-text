import React from 'react';
import { motion } from 'framer-motion';

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}> = ({ children, className = '', hover = false }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.25 }}
    whileHover={hover ? { y: -3, transition: { duration: 0.15 } } : undefined}
    className={`rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1E293B] ${className}`}
  >
    {children}
  </motion.div>
);

export const MetricCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent?: string;
}> = ({ icon, label, value, accent = 'text-sky-400' }) => (
  <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0F172A]/70 p-3 flex items-center gap-3">
    <div className={`p-2 rounded-lg bg-slate-200/70 dark:bg-white/[0.06] ${accent}`}>{icon}</div>
    <div className="min-w-0">
      <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
        {label}
      </div>
      <div className="font-mono font-bold text-sm text-slate-900 dark:text-[#F8FAFC] truncate">
        {value}
      </div>
    </div>
  </div>
);

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
}> = ({ title, subtitle, icon, right }) => (
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div className="flex items-center gap-3">
      {icon && (
        <div className="p-2.5 rounded-xl bg-blue-600/15 text-blue-500 dark:text-sky-400 border border-blue-500/20">
          {icon}
        </div>
      )}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-slate-500 dark:text-[#94A3B8]">{subtitle}</p>
        )}
      </div>
    </div>
    {right}
  </div>
);

export const AlgorithmBadge: React.FC<{
  label: string;
  variant?: 'blue' | 'purple' | 'green' | 'amber' | 'red';
}> = ({ label, variant = 'blue' }) => {
  const styles: Record<string, string> = {
    blue: 'bg-blue-500/15 text-blue-600 dark:text-sky-400 border-blue-500/25',
    purple: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/25',
    green: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
    amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25',
    red: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[variant]}`}
    >
      {label}
    </span>
  );
};

export const CodeBlock: React.FC<{ code: string; title?: string }> = ({ code, title }) => (
  <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#0F172A] overflow-hidden">
    {title && (
      <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8] border-b border-slate-200 dark:border-white/[0.08]">
        {title}
      </div>
    )}
    <pre className="p-3 font-mono text-xs text-slate-800 dark:text-sky-300 overflow-x-auto leading-relaxed">
      {code}
    </pre>
  </div>
);
