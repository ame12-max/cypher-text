import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns,
  GitCompare,
  Github,
  Grid3X3,
  Home,
  KeyRound,
  Languages,
  Lock,
  Menu,
  Moon,
  Search,
  SearchCode,
  Settings,
  Shield,
  Sun,
  User,
  Waves,
  X,
} from 'lucide-react';
import { Lang, translations } from '../i18n/translations';

interface LayoutProps {
  children: React.ReactNode;
  lang: Lang;
  setLang: (l: Lang) => void;
  dark: boolean;
  setDark: (d: boolean) => void;
}

const SEARCH_ITEMS = [
  { label: 'Caesar Cipher', to: '/algorithms/caesar' },
  { label: 'Playfair Cipher', to: '/algorithms/playfair' },
  { label: 'Vigenère Cipher', to: '/algorithms/vigenere' },
  { label: 'Rail Fence Cipher', to: '/algorithms/railfence' },
  { label: 'Columnar Transposition', to: '/algorithms/columnar' },
  { label: 'RSA (Public / Private Key)', to: '/algorithms/rsa' },
  { label: 'Compare Algorithms', to: '/compare' },
  { label: 'Performance Benchmarks', to: '/benchmarks' },
  { label: 'Cryptanalysis Lab', to: '/analysis' },
  { label: 'Theory & Mathematics', to: '/theory' },
];

export const Layout: React.FC<LayoutProps> = ({ children, lang, setLang, dark, setDark }) => {
  const t = translations[lang];
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [simOpen, setSimOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);

  const simItems = [
    { to: '/algorithms/caesar', label: 'Caesar Cipher', icon: KeyRound },
    { to: '/algorithms/playfair', label: 'Playfair Cipher', icon: Grid3X3 },
    { to: '/algorithms/vigenere', label: 'Vigenère Cipher', icon: Lock },
    { to: '/algorithms/railfence', label: 'Rail Fence', icon: Waves },
    { to: '/algorithms/columnar', label: 'Columnar', icon: Columns },
    { to: '/algorithms/rsa', label: 'RSA (Public/Private)', icon: Shield },
  ];

  const toolItems = [
    { to: '/compare', label: t.navCompare, icon: GitCompare },
    { to: '/benchmarks', label: t.navBenchmarks, icon: BarChart3 },
    { to: '/analysis', label: t.navAnalysis, icon: SearchCode },
  ];

  const learningItems = [{ to: '/theory', label: 'Theory & Quiz', icon: BookOpen }];

  const filteredSearch = query.trim()
    ? SEARCH_ITEMS.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()))
    : [];

  const NavLinkItem = ({
    to,
    label,
    icon: Icon,
  }: {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const active = location.pathname === to;
    return (
      <Link
        to={to}
        onClick={() => setMobileOpen(false)}
        className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
          active
            ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-sm'
            : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-white/[0.05]'
        }`}
      >
        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-sky-500/80'}`} />
        {!collapsed && <span className="truncate">{label}</span>}
      </Link>
    );
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between gap-2 px-1">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white shrink-0 shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <Shield className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-bold text-lg tracking-tight text-slate-900 dark:text-[#F8FAFC] truncate">
                  {t.appTitle}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-[#94A3B8] truncate">
                  Security Lab v1.0
                </div>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06]"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Home */}
        <div className="space-y-1">
          <NavLinkItem to="/" label={t.navDashboard} icon={Home} />
        </div>

        {/* Simulation */}
        <div className="space-y-1.5">
          <button
            onClick={() => setSimOpen(!simOpen)}
            className="w-full flex items-center justify-between px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#94A3B8]"
          >
            {!collapsed && <span>Simulation</span>}
            {!collapsed && (
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${simOpen ? 'rotate-0' : '-rotate-90'}`}
              />
            )}
          </button>
          {simOpen && (
            <div className="space-y-1">
              {simItems.map((item) => (
                <NavLinkItem key={item.to} {...item} />
              ))}
            </div>
          )}
        </div>

        {/* Tools */}
        <div className="space-y-1.5">
          {!collapsed && (
            <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#94A3B8]">
              Tools
            </div>
          )}
          <div className="space-y-1">
            {toolItems.map((item) => (
              <NavLinkItem key={item.to} {...item} />
            ))}
          </div>
        </div>

        {/* Learning */}
        <div className="space-y-1.5">
          {!collapsed && (
            <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#94A3B8]">
              Learning
            </div>
          )}
          <div className="space-y-1">
            {learningItems.map((item) => (
              <NavLinkItem key={item.to} {...item} />
            ))}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      {!collapsed && (
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#0F172A]/80 p-3.5 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-600/15 text-sky-400 shrink-0">
            <Settings className="w-4 h-4" />
          </div>
          <div className="text-xs leading-snug">
            <div className="font-semibold text-slate-800 dark:text-[#F8FAFC]">Secure Your Data</div>
            <div className="text-slate-500 dark:text-[#94A3B8]">Explore Cryptography</div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-[#F8FAFC]">
      {/* Desktop Left Sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col shrink-0 sticky top-0 h-screen border-r border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827] transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-[280px]'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-[280px] h-full bg-white dark:bg-[#111827] border-r border-white/[0.08] z-10 overflow-y-auto">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky 72px Top Navbar */}
        <header className="no-print sticky top-0 z-30 h-[72px] border-b border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-[#0F172A]/85 backdrop-blur-md">
          <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-white/[0.08]"
                aria-label="Open navigation"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Quick Search */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search ciphers, tools, theory..."
                  aria-label="Search algorithms and tools"
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#1E293B] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                {filteredSearch.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1E293B] shadow-xl overflow-hidden z-50">
                    {filteredSearch.map((item) => (
                      <button
                        key={item.to}
                        onClick={() => {
                          navigate(item.to);
                          setQuery('');
                        }}
                        className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-between"
                      >
                        <span>{item.label}</span>
                        <span className="text-xs text-sky-400">Jump →</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDark(!dark)}
                aria-label="Toggle theme"
                className="p-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#1E293B] hover:border-sky-500/40 transition-colors"
              >
                {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
                aria-label="Switch language"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#1E293B] text-xs font-semibold hover:border-sky-500/40"
              >
                <Languages className="w-4 h-4 text-sky-400" />
                {lang === 'en' ? 'EN' : 'አማ'}
              </button>

              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub repository"
                className="hidden sm:flex p-2 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#1E293B] hover:border-sky-500/40"
              >
                <Github className="w-4 h-4" />
              </a>

              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-label="Profile menu"
                  className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#1E293B] text-xs font-semibold"
                >
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center text-white">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span className="hidden md:inline">Student Lab</span>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1E293B] p-2 shadow-xl text-xs space-y-1">
                    <div className="px-2.5 py-1.5 text-slate-400 border-b border-white/[0.06]">
                      InfoSec Course • Ch. 3
                    </div>
                    <Link
                      to="/theory"
                      onClick={() => setProfileOpen(false)}
                      className="block px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06]"
                    >
                      Theory & Formulas
                    </Link>
                    <Link
                      to="/analysis"
                      onClick={() => setProfileOpen(false)}
                      className="block px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06]"
                    >
                      Challenge Mode
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
