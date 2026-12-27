import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  GraduationCap,
  BookOpen,
  Gamepad2,
  Award,
  Lightbulb,
  BellRing,
  ArrowRight,
  PhoneCall,
  QrCode,
  FileWarning,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-5 md:grid-cols-4 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-slate-800/70" />
        ))}
        <div className="md:col-span-2 h-72 rounded-2xl bg-slate-800/70" />
        <div className="md:col-span-2 h-72 rounded-2xl bg-slate-800/70" />
      </div>
    );
  }

  if (error) {
    return <div className="rounded-2xl bg-rose-500/15 border border-rose-500/40 p-5 text-rose-200">{error}</div>;
  }

  const score = data?.digitalSafetyScore ?? 0;
  const stats = data?.stats || {};
  const riskData = (data?.riskBreakdown || []).filter((d) => d.value > 0);
  const hasScans = riskData.length > 0;
  const quizTrend = data?.quizTrend || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Safety Score Ring */}
      <div className="glass-panel rounded-3xl p-6 lg:p-7 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Personalized Security Overview
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Welcome back, <span className="text-emerald-400">{user?.name}</span>
          </h1>
          <p className="text-sm text-slate-300">
            Track your digital payment readiness, review recent threat scans, and sharpen your scam defense skills.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              to="/detector"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-[#071120] hover:bg-emerald-400 transition"
            >
              <ShieldAlert className="h-4 w-4" /> Scan Message / URL
            </Link>
            <Link
              to="/simulations"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 transition"
            >
              <Gamepad2 className="h-4 w-4 text-emerald-300" /> Practice Simulation
            </Link>
            <Link
              to="/qr-safety"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 transition"
            >
              <QrCode className="h-4 w-4 text-sky-300" /> Inspect QR
            </Link>
          </div>
        </div>

        {/* Circular Score Indicator */}
        <div className="flex items-center gap-5 rounded-2xl bg-slate-950/60 border border-slate-700/70 p-4 shrink-0">
          <div className="relative h-24 w-24">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="42" stroke="#1e293b" strokeWidth="10" fill="none" />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke={score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#38bdf8'}
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${(score / 100) * 264} 264`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold text-white">{score}</span>
              <span className="text-[10px] text-slate-400">/ 100</span>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Digital Safety Score</p>
            <p className="font-display text-lg font-bold text-emerald-400">
              {score >= 80 ? 'Guardian Level' : score >= 50 ? 'Growing Strong' : 'Getting Started'}
            </p>
            <p className="text-xs text-slate-300 mt-0.5">{stats.points || 0} Guardian Points</p>
          </div>
        </div>
      </div>

      {/* KPI Cards (Clean white content cards) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Messages Analyzed',
            value: stats.messagesAnalyzed || 0,
            sub: 'Advisory scam & URL checks',
            icon: ShieldAlert,
            accent: 'bg-emerald-100 text-emerald-700',
          },
          {
            label: 'Quiz Completion',
            value: `${stats.bestQuizScore || 0}%`,
            sub: `${stats.quizAttemptsCount || 0} attempt(s) • Avg ${stats.avgQuizScore || 0}%`,
            icon: GraduationCap,
            accent: 'bg-sky-100 text-sky-700',
          },
          {
            label: 'Learning Progress',
            value: `${stats.completedLessons || 0}/${stats.totalLessons || 13}`,
            sub: `${data?.learningProgressPercent || 0}% hub completed`,
            icon: BookOpen,
            accent: 'bg-indigo-100 text-indigo-700',
          },
          {
            label: 'Simulations Mastered',
            value: `${stats.completedSimulations || 0}/${stats.totalSimulations || 10}`,
            sub: `${data?.simulationProgressPercent || 0}% safe decisions`,
            icon: Gamepad2,
            accent: 'bg-amber-100 text-amber-700',
          },
        ].map(({ label, value, sub, icon: Icon, accent }) => (
          <div key={label} className="content-card p-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
              <p className="mt-1 font-display text-3xl font-bold text-slate-900">{value}</p>
              <p className="mt-1 text-xs text-slate-500">{sub}</p>
            </div>
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Daily Safety Tip */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white shadow-lg flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <Lightbulb className="h-5 w-5 text-amber-200" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">Daily Safety Tip</p>
            <p className="mt-0.5 text-sm sm:text-base font-medium leading-snug">{data?.dailyTip}</p>
          </div>
        </div>
        <Link to="/learning" className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-white bg-white/15 hover:bg-white/25 rounded-lg px-3.5 py-2 transition">
          Learn More <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Charts Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Quiz Score Trend */}
        <div className="content-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">Quiz Performance Trend</h2>
              <p className="text-xs text-slate-500">Your recent cybersecurity quiz scores (%)</p>
            </div>
            <Link to="/quiz" className="text-xs font-bold text-emerald-600 hover:underline">
              Take Quiz →
            </Link>
          </div>
          <div className="h-56">
            {quizTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={quizTrend}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="attempt" stroke="#64748b" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} fill="url(#scoreGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                <GraduationCap className="h-10 w-10 mb-2 opacity-50" />
                <p className="text-sm font-medium text-slate-600">No quiz attempts yet</p>
                <Link to="/quiz" className="mt-2 text-xs font-bold text-emerald-600 hover:underline">
                  Start your first quiz →
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Risk Breakdown Pie */}
        <div className="content-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">Scanned Message Risk Distribution</h2>
              <p className="text-xs text-slate-500">Breakdown of your automated advisory scans</p>
            </div>
            <Link to="/detector" className="text-xs font-bold text-emerald-600 hover:underline">
              Scan Now →
            </Link>
          </div>
          <div className="h-56 flex items-center">
            {hasScans ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={riskData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={4}>
                    {riskData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex w-full flex-col items-center justify-center text-center text-slate-400">
                <ShieldAlert className="h-10 w-10 mb-2 opacity-50" />
                <p className="text-sm font-medium text-slate-600">No scanned messages yet</p>
                <Link to="/detector" className="mt-2 text-xs font-bold text-emerald-600 hover:underline">
                  Paste a suspicious SMS to test →
                </Link>
              </div>
            )}
          </div>
          {hasScans && (
            <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-slate-600">
              {riskData.map((r) => (
                <span key={r.name} className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: r.color }} />
                  {r.name}: {r.value}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Achievements, Recent Activity & Latest Alerts */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Badges */}
        <div className="content-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-500" /> Achievements
            </h2>
            <Link to="/profile" className="text-xs font-semibold text-emerald-600 hover:underline">
              View All
            </Link>
          </div>
          {(data?.badges || []).length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {data.badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-800"
                >
                  <Award className="h-3.5 w-3.5 text-amber-500" />
                  {badge}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">Complete a scam scan, lesson, simulation, or quiz to earn your first badge!</p>
          )}
          <div className="pt-2 space-y-2">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                <span>Learning Hub</span>
                <span>{data?.learningProgressPercent || 0}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${data?.learningProgressPercent || 0}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                <span>Simulation Lab</span>
                <span>{data?.simulationProgressPercent || 0}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full rounded-full bg-sky-500" style={{ width: `${data?.simulationProgressPercent || 0}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="content-card p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-600" /> Recent Activity
          </h2>
          {(data?.recentActivities || []).length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {data.recentActivities.slice(0, 5).map((act) => (
                <li key={act.id} className="py-2.5 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{act.title}</p>
                    {act.meta && <p className="text-xs text-slate-500">{act.meta}</p>}
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {new Date(act.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">Your activity log will appear here as you use UPI SHIELD.</p>
          )}
        </div>

        {/* Latest Alerts */}
        <div className="content-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <BellRing className="h-4 w-4 text-rose-500" /> Latest Alerts
            </h2>
            <Link to="/alerts" className="text-xs font-semibold text-emerald-600 hover:underline">
              All Alerts
            </Link>
          </div>
          <ul className="space-y-2.5">
            {(data?.latestAlerts || []).slice(0, 3).map((alert) => (
              <li key={alert.id} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      alert.severity === 'critical' ? 'bg-rose-500' : alert.severity === 'warning' ? 'bg-amber-500' : 'bg-sky-500'
                    }`}
                  />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {alert.category} • {alert.publishedDate}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-800 line-clamp-2">{alert.title}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Link to="/report" className="content-card p-4 flex items-center gap-3 hover:border-emerald-400 transition">
          <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <FileWarning className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Document a Fraud Incident</p>
            <p className="text-xs text-slate-500">Save details & export PDF summary</p>
          </div>
        </Link>
        <Link to="/emergency" className="content-card p-4 flex items-center gap-3 hover:border-rose-400 transition">
          <div className="h-10 w-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Emergency Help Center</p>
            <p className="text-xs text-slate-500">Call 1930 • cybercrime.gov.in</p>
          </div>
        </Link>
        <Link to="/quiz" className="content-card p-4 flex items-center gap-3 hover:border-sky-400 transition">
          <div className="h-10 w-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Earn Completion Certificate</p>
            <p className="text-xs text-slate-500">Score 60%+ in the cyber quiz</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
