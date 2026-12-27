import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Gamepad2,
  GraduationCap,
  QrCode,
  PhoneCall,
  Bot,
  FileWarning,
  ArrowRight,
  Lock,
  BookOpen,
  BellRing,
  CheckCircle2,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { icon: ShieldAlert, title: 'AI Scam Detector', desc: 'Inspect suspicious SMS, WhatsApp texts, payment requests, and URLs across 12 UPI fraud categories with risk scoring.' },
  { icon: Gamepad2, title: 'Scam Simulation Lab', desc: 'Practice 10 realistic, harmless scam scenarios—fake QR, KYC, customer care, digital arrest—and earn guardian points.' },
  { icon: GraduationCap, title: 'Cybersecurity Quiz', desc: '55+ randomized questions across Beginner, Intermediate & Advanced levels with timer, leaderboard & certificate.' },
  { icon: QrCode, title: 'Local QR Safety Inspector', desc: 'Decode QR code contents strictly on your device—inspect payee VPA, name & amount without auto-opening links.' },
  { icon: BookOpen, title: 'Payment Learning Hub', desc: '13 structured lessons with infographics, key takeaways, official resources, search filters & progress tracking.' },
  { icon: FileWarning, title: 'Fraud Reporting & PDF', desc: 'Document incidents safely (no PIN/OTP collected), attach evidence & export clean PDF summaries for official filing.' },
  { icon: PhoneCall, title: 'Emergency Help (1930)', desc: 'Direct access to National Cyber Crime Helpline 1930, cybercrime.gov.in, bank guidance & response checklist.' },
  { icon: Bot, title: 'AI Safety Assistant', desc: 'Instant answers on leaked OTPs, fake cashback messages, QR code risks, screen-sharing traps & next steps.' },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#071120] text-slate-100 cyber-grid-bg">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-[#071120]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
          <Logo />
          <div className="flex items-center gap-3">
            <Link
              to="/alerts"
              className="hidden md:inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-emerald-300"
            >
              <BellRing className="h-4 w-4" />
              Latest Alerts
            </Link>
            <Link
              to="/emergency"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/35 hover:bg-rose-500 hover:text-white transition"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Helpline 1930
            </Link>
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-[#071120] shadow-lg shadow-emerald-900/40 hover:bg-emerald-400 transition"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-200 hover:text-emerald-300 px-2">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-[#071120] shadow-lg shadow-emerald-900/40 hover:bg-emerald-400 transition"
                >
                  Get Protected
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
              <ShieldCheck className="h-4 w-4" />
              Your Digital Payment Guardian
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Outsmart UPI Scams Before They <span className="text-emerald-400">Touch Your Money.</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              An interactive cybersecurity awareness and prevention platform combining AI-assisted scam message detection, realistic fraud simulations, 55+ quiz challenges, local QR inspection, incident documentation, and instant emergency response guidance.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-[#071120] shadow-xl shadow-emerald-900/40 hover:bg-emerald-400 transition pulse-emerald"
              >
                Launch Security Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-900/60 px-6 py-3.5 text-sm font-semibold text-slate-100 hover:border-emerald-400/60 hover:bg-slate-800/80 transition"
              >
                <Lock className="h-4 w-4 text-emerald-400" />
                Sign In (Demo Included)
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 12 Scam Pattern Detectors
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 10 Interactive Simulations
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> 55+ Quiz Questions & Certificate
              </span>
            </div>
          </div>

          {/* Right Live Preview Card */}
          <div className="lg:col-span-5">
            <div className="glass-panel rounded-3xl p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-700/70 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Advisory Scan Preview</p>
                  <p className="font-display text-lg font-bold text-white">KYC SMS Threat Check</p>
                </div>
                <span className="rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300 ring-1 ring-rose-400/40">
                  HIGH RISK • 88%
                </span>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3.5 text-xs text-slate-300 border border-slate-800">
                "URGENT: Your UPI & bank account will be blocked tonight! Update KYC now at{' '}
                <span className="text-rose-300 underline">http://kyc-verify-now.xyz</span> and share OTP to avoid suspension."
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Detected Indicators</span>
                  <span className="font-semibold text-emerald-400">4 Red Flags</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['KYC Update Fraud', 'Phishing Links', 'OTP Theft', 'Urgency Tactic'].map((tag) => (
                    <span key={tag} className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-200 ring-1 ring-rose-500/30">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3 text-xs text-emerald-100">
                <strong>Golden Rule:</strong> Banks never ask for your OTP, UPI PIN, or urgent KYC updates via random links.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="bg-slate-50 py-16 text-slate-900">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">Complete Defense Platform</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Every Tool You Need for Safer Digital Payments
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="content-card p-5 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Emergency Banner */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-rose-950/90 via-[#161a30] to-[#0b192c] border border-rose-500/30 p-6 sm:p-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-300">
              <PhoneCall className="h-4 w-4" /> Immediate Fraud Response (India)
            </span>
            <h3 className="font-display text-2xl font-bold text-white">Experienced an Unauthorized UPI Debit?</h3>
            <p className="text-sm text-slate-300 max-w-xl">
              Time matters. Contact your bank immediately, call <strong>1930</strong> within the golden hour, and submit an official report on{' '}
              <strong>cybercrime.gov.in</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-bold text-white hover:bg-rose-400 transition"
            >
              <PhoneCall className="h-4 w-4" /> Call 1930
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-500 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-white hover:border-emerald-400 transition"
            >
              cybercrime.gov.in
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
