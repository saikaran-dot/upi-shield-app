import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { PhoneCall, ArrowLeft } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import Layout from './Layout';

export default function HybridLayout() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Layout />;

  return (
    <div className="min-h-screen bg-[#071120] text-slate-100 cyber-grid-bg flex flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#071120]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
          <Link to="/">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/" className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> Home
            </Link>
            <a
              href="tel:1930"
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-300 ring-1 ring-rose-500/40"
            >
              <PhoneCall className="h-3.5 w-3.5" /> 1930
            </a>
            <Link
              to="/login"
              className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-[#071120] hover:bg-emerald-400"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
