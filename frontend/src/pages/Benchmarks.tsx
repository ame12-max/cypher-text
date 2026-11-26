import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Cpu, HardDrive, Play, Timer, Zap } from 'lucide-react';
import { api } from '../api/client';
import { Card, MetricCard, SectionHeader } from '../components/ui/LabComponents';

const ALGO_COLORS: Record<string, string> = {
  caesar: '#2563EB',
  playfair: '#7C3AED',
  vigenere: '#10B981',
  railfence: '#F59E0B',
  columnar: '#38BDF8',
  rsa: '#EC4899',
};

const RADAR_SECURITY = [
  { metric: 'Key Space', caesar: 15, playfair: 75, vigenere: 85, railfence: 25, columnar: 65 },
  { metric: 'Frequency Hiding', caesar: 10, playfair: 70, vigenere: 80, railfence: 20, columnar: 25 },
  { metric: 'Diffusion', caesar: 10, playfair: 55, vigenere: 40, railfence: 65, columnar: 75 },
  { metric: 'Brute-Force Res.', caesar: 10, playfair: 80, vigenere: 85, railfence: 20, columnar: 70 },
  { metric: 'Speed', caesar: 95, playfair: 70, vigenere: 85, railfence: 90, columnar: 80 },
];

const CATEGORY_PIE = [
  { name: 'Substitution (3)', value: 3, color: '#2563EB' },
  { name: 'Transposition (2)', value: 2, color: '#7C3AED' },
  { name: 'Asymmetric (1)', value: 1, color: '#10B981' },
];

export const Benchmarks: React.FC = () => {
  const [series, setSeries] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const runBench = async () => {
    setLoading(true);
    try {
      const res = await api.benchmark([100, 500, 1000, 5000, 10000], 5);
      setSeries(res.series);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runBench();
  }, []);

  const sizes = Array.from(new Set(series.map((s) => s.size))).sort((a, b) => a - b);
  const largestSize = sizes[sizes.length - 1] ?? 10000;
  const barData = series.filter((s) => s.size === largestSize);

  const avgEncMs =
    barData.length > 0
      ? (barData.reduce((acc, r) => acc + r.encrypt_ms, 0) / barData.length).toFixed(3)
      : '—';
  const maxMemKb =
    barData.length > 0 ? Math.max(...barData.map((r) => r.peak_memory_kb)).toFixed(1) : '—';
  const maxThroughput =
    barData.length > 0
      ? Math.max(...barData.map((r) => r.encrypt_throughput)).toLocaleString()
      : '—';

  const buildLineData = (field: 'encrypt_ms' | 'decrypt_ms') =>
    sizes.map((size) => {
      const row: Record<string, any> = { size };
      series
        .filter((s) => s.size === size)
        .forEach((s) => {
          row[s.algo] = s[field];
        });
      return row;
    });

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<BarChart3 className="w-5 h-5" />}
        title="Performance & Memory Benchmarks"
        subtitle="Median of 5 iterations (time.perf_counter_ns() in a dedicated pass, tracemalloc peak memory in a separate pass). Note: RSA is an asymmetric bonus cipher and has higher per-character modular exponentiation cost than symmetric classical ciphers."
        right={
          <button
            onClick={runBench}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            {loading ? 'Benchmarking...' : 'Re-run Benchmarks'}
          </button>
        }
      />

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<Timer className="w-4 h-4" />}
          label={`Avg Encrypt (${largestSize} ch)`}
          value={`${avgEncMs} ms`}
          accent="text-amber-400"
        />
        <MetricCard
          icon={<HardDrive className="w-4 h-4" />}
          label="Peak Memory"
          value={`${maxMemKb} KB`}
          accent="text-violet-400"
        />
        <MetricCard
          icon={<Zap className="w-4 h-4" />}
          label="Peak Throughput"
          value={`${maxThroughput} ch/s`}
          accent="text-emerald-400"
        />
        <MetricCard
          icon={<Cpu className="w-4 h-4" />}
          label="Max Input Size"
          value={`${largestSize.toLocaleString()} chars`}
          accent="text-sky-400"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Encryption Time vs Input Size (ms)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={buildLineData('encrypt_ms')}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="size" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                  }}
                />
                <Legend />
                {Object.entries(ALGO_COLORS).map(([algo, color]) => (
                  <Line key={algo} type="monotone" dataKey={algo} stroke={color} strokeWidth={2.5} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Decryption Time vs Input Size (ms)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={buildLineData('decrypt_ms')}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="size" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                  }}
                />
                <Legend />
                {Object.entries(ALGO_COLORS).map(([algo, color]) => (
                  <Line key={algo} type="monotone" dataKey={algo} stroke={color} strokeWidth={2.5} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">
            Throughput at {largestSize} chars (chars/sec)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="algo" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                  }}
                />
                <Legend />
                <Bar dataKey="encrypt_throughput" name="Encrypt ch/s" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="decrypt_throughput" name="Decrypt ch/s" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Peak Memory Usage at {largestSize} chars (KB)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="algo" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="peak_memory_kb" name="Peak Memory (KB)" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Radar & Pie Charts */}
        <Card className="p-5">
          <div className="mb-3">
            <h2 className="text-sm font-bold">Qualitative Security &amp; Strength Radar (0–100)</h2>
            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
              Heuristic rubric based on key space size, frequency-hiding ability, diffusion, brute-force resistance, and execution speed.
            </p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={RADAR_SECURITY}>
                <PolarGrid stroke="rgba(148,163,184,0.2)" />
                <PolarAngleAxis dataKey="metric" stroke="#94A3B8" fontSize={11} />
                <Radar name="Caesar" dataKey="caesar" stroke="#2563EB" fill="#2563EB" fillOpacity={0.18} />
                <Radar name="Playfair" dataKey="playfair" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.2} />
                <Radar name="Vigenère" dataKey="vigenere" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold mb-4">Cipher Categories Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_PIE}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {CATEGORY_PIE.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
