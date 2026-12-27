import React, { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldAlert,
  Gamepad2,
  GraduationCap,
  BookOpen,
  FileWarning,
  PhoneCall,
  QrCode,
  BellRing,
  Bot,
  UserCircle,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const navGroups = [
  {
    title: 'Core Protection',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/detector', label: 'AI Scam Detector', icon: ShieldAlert },
      { to: '/qr-safety', label: 'QR Safety Checker', icon: QrCode },
      { to: '/chatbot', label: 'Safety Assistant', icon: Bot },
    ],
  },
  {
    title: 'Awareness & Training',
    items: [
      { to: '/simulations', label: 'Simulation Lab', icon: Gamepad2 },
      { to: '/quiz', label: 'Cyber Quiz (55 Qs)', icon: GraduationCap },
      { to: '/learning', label: 'Learning Hub', icon: BookOpen },
      { to: '/alerts', label: 'News & Alerts', icon: BellRing },
    ],
  },
  {
    title: 'Incident Response',
    items: [
      { to: '/report', label: 'Fraud Report', icon: FileWarning },
      { to: '/emergency', label: 'Emergency Help (1930)', icon: PhoneCall, urgent: true },
    ],
  },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const renderNav = (onClickItem) => (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {navGroups.map((group) => (
        <div key={group.title}>
          <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {group.title}
          </div>
          <nav className="space-y-1">
            {group.items.map(({ to, label, icon: Icon, urgent }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClickItem}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-500/18 text-emerald-300 ring-1 ring-emerald-400/35 shadow-sm'
                      : urgent
                        ? 'text-rose-300 hover:bg-rose-500/15 hover:text-rose-200'
                        : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`
                }
              >
                <Icon className={`h-4 w-4 shrink-0 ${urgent ? 'text-rose-400' : ''}`} />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      ))}

      <div>
        <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Account</div>
        <nav className="space-y-1">
          <NavLink
            to="/profile"
            onClick={onClickItem}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive ? 'bg-emerald-500/18 text-emerald-300 ring-1 ring-emerald-400/35' : 'text-slate-300 hover:bg-white/6 hover:text-white'
              }`
            }
          >
            <UserCircle className="h-4 w-4" />
            <span>Profile & Badges</span>
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              onClick={onClickItem}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40' : 'text-amber-300/90 hover:bg-amber-500/10'
                }`
              }
            >
              <Settings className="h-4 w-4" />
              <span>Admin Console</span>
            </NavLink>
          )}
        </nav>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#071120] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0b192c] border-r border-slate-800/80 z-30">
        <div className="flex h-16 items-center px-5 border-b border-slate-800/80">
          <NavLink to="/dashboard">
            <Logo />
          </NavLink>
        </div>
        {renderNav(undefined)}
        <div className="border-t border-slate-800/80 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-900/60 p-2.5 mb-2">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
              style={{ backgroundColor: user?.avatarColor || '#10b981' }}
            >
              {(user?.name || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-[11px] text-emerald-400">
                {user?.role === 'admin' ? 'Administrator' : 'Protected Member'} • {user?.points || 0} pts
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-500/40"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#0b192c] border-r border-slate-800 shadow-2xl">
            <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800">
              <Logo />
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav(() => setDrawerOpen(false))}
            <div className="border-t border-slate-800 p-3">
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-rose-500/20 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#071120]/85 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Logo compact />
            </div>
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/25">
              <ShieldCheck className="h-3.5 w-3.5" />
              Digital Payment Guardian Active
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/35 transition hover:bg-rose-500 hover:text-white"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              SOS 1930
            </a>
            <NavLink
              to="/chatbot"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-[#071120] transition hover:bg-emerald-400"
            >
              <Bot className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ask Guardian AI</span>
            </NavLink>
          </div>
        </header>

        <main className="flex-1 cyber-grid-bg px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl animate-fade-in">
            <Outlet />
          </div>
        </main>

        <footer className="no-print border-t border-slate-800/80 bg-[#071120] px-4 py-4 text-center text-xs text-slate-400 lg:px-8">
          UPI SHIELD — Educational & Advisory Digital Payment Security Platform • Emergency Helpline:{' '}
          <a href="tel:1930" className="text-emerald-400 hover:underline font-semibold">
            1930
          </a>{' '}
          • Official Portal:{' '}
          <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline">
            cybercrime.gov.in
          </a>{' '}
          • Never share UPI PIN, OTP, or banking passwords.
        </footer>
      </div>
    </div>
  );
}
