import React, { useEffect, useState } from 'react';
import { BellRing, Search, ExternalLink, Calendar, ShieldAlert } from 'lucide-react';
import api from '../api/client';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAlerts = async (q = query, cat = category) => {
    try {
      const { data } = await api.get(`/alerts?q=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}`);
      setAlerts(data.alerts || []);
      setCategories(data.categories || ['All']);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts(query, category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const sevStyle = (sev) => {
    if (sev === 'critical') return 'bg-rose-100 text-rose-800 border-rose-300';
    if (sev === 'warning') return 'bg-amber-100 text-amber-800 border-amber-300';
    return 'bg-sky-100 text-sky-800 border-sky-300';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <BellRing className="h-7 w-7 text-emerald-400" /> Cybersecurity News & Alerts
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Curated fraud awareness advisories referencing verified official sources with publication dates.
        </p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              loadAlerts(e.target.value, category);
            }}
            placeholder="Search alerts (digital arrest, KYC, APK)..."
            className="w-full rounded-xl border border-slate-700 bg-[#0f223d] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === c ? 'bg-emerald-500 text-[#071120]' : 'bg-[#0f223d] text-slate-300 border border-slate-700 hover:border-emerald-500/60'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-36 rounded-2xl bg-slate-800/60 animate-pulse" />)}
        </div>
      ) : alerts.length > 0 ? (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <article key={alert.id} className="content-card p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${sevStyle(alert.severity)}`}>
                    <ShieldAlert className="h-3 w-3" /> {alert.severity}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {alert.category}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5" /> Published: {alert.publishedDate}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">{alert.title}</h2>
              <p className="text-sm font-medium text-slate-700">{alert.summary}</p>
              {alert.details && <p className="text-sm text-slate-600 leading-relaxed">{alert.details}</p>}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap gap-1.5">
                  {(alert.tags || []).map((tag) => (
                    <span key={tag} className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      #{tag}
                    </span>
                  ))}
                </div>
                <a
                  href={alert.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
                >
                  Source: {alert.sourceName} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="content-card p-10 text-center text-slate-500">No alerts match your filter.</div>
      )}
    </div>
  );
}
