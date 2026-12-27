import React, { useEffect, useState } from 'react';
import { Settings, Users, BellRing, FileWarning, ShieldAlert, Plus, Trash2 } from 'lucide-react';
import api from '../api/client';

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('alerts');
  const [alertForm, setAlertForm] = useState({
    title: '',
    category: 'UPI Safety',
    severity: 'warning',
    summary: '',
    details: '',
    sourceName: 'National Cyber Crime Reporting Portal (MHA)',
    sourceUrl: 'https://cybercrime.gov.in/',
    publishedDate: new Date().toISOString().slice(0, 10),
    tags: 'UPI, Alert',
  });
  const [msg, setMsg] = useState('');

  const load = async () => {
    const res = await api.get('/admin/overview');
    setData(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const handlePublishAlert = async (e) => {
    e.preventDefault();
    setMsg('');
    await api.post('/alerts', alertForm);
    setAlertForm({ ...alertForm, title: '', summary: '', details: '' });
    setMsg('New educational alert published.');
    load();
  };

  const handleDeleteAlert = async (id) => {
    await api.delete(`/alerts/${id}`);
    load();
  };

  const handleUpdateReport = async (id, status) => {
    await api.put(`/admin/reports/${id}`, { status });
    load();
  };

  if (!data) return <div className="h-64 rounded-2xl bg-slate-800/60 animate-pulse" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <Settings className="h-7 w-7 text-amber-400" /> Admin Console
        </h1>
        <p className="mt-1 text-sm text-slate-300">Manage educational cybersecurity alerts, documented incident statuses, and member overview.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Users', val: data.stats.totalUsers, icon: Users },
          { label: 'Total Scans', val: data.stats.totalAnalyses, icon: ShieldAlert },
          { label: 'Published Alerts', val: data.stats.totalAlerts, icon: BellRing },
          { label: 'Incident Reports', val: data.stats.totalReports, icon: FileWarning },
        ].map(({ label, val, icon: Icon }) => (
          <div key={label} className="content-card p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
              <p className="font-display text-2xl font-bold text-slate-900">{val}</p>
            </div>
            <Icon className="h-7 w-7 text-emerald-600" />
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {['alerts', 'reports', 'users'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              tab === t ? 'bg-amber-400 text-[#071120]' : 'bg-[#0f223d] text-slate-300 border border-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'alerts' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handlePublishAlert} className="lg:col-span-5 content-card p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="h-4 w-4 text-emerald-600" /> Publish Verified Alert
            </h2>
            {msg && <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-xs text-emerald-800">{msg}</div>}
            <input required placeholder="Alert title" value={alertForm.title} onChange={(e) => setAlertForm({ ...alertForm, title: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Category" value={alertForm.category} onChange={(e) => setAlertForm({ ...alertForm, category: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
              <select value={alertForm.severity} onChange={(e) => setAlertForm({ ...alertForm, severity: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900">
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <textarea required rows={2} placeholder="Short summary" value={alertForm.summary} onChange={(e) => setAlertForm({ ...alertForm, summary: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
            <textarea rows={2} placeholder="Additional details" value={alertForm.details} onChange={(e) => setAlertForm({ ...alertForm, details: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
            <input required placeholder="Source name" value={alertForm.sourceName} onChange={(e) => setAlertForm({ ...alertForm, sourceName: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
            <input required placeholder="Official source URL" value={alertForm.sourceUrl} onChange={(e) => setAlertForm({ ...alertForm, sourceUrl: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
            <button type="submit" className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
              Publish Alert
            </button>
          </form>

          <div className="lg:col-span-7 content-card p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">Manage Published Alerts</h2>
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
              {data.alerts.map((a) => (
                <div key={a.id} className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-500">{a.category} • {a.publishedDate}</p>
                    <p className="text-sm font-bold text-slate-900">{a.title}</p>
                  </div>
                  <button onClick={() => handleDeleteAlert(a.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-100" title="Delete alert">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="content-card p-5 overflow-x-auto">
          <h2 className="font-display text-base font-bold text-slate-900 mb-3">Internal Documented Fraud Reports</h2>
          {data.reports.length === 0 ? (
            <p className="text-sm text-slate-500">No reports submitted yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2 pr-3">Ref</th>
                  <th className="py-2 pr-3">User</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.reports.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-mono font-bold text-emerald-700">{r.referenceCode}</td>
                    <td className="py-2.5 pr-3 text-slate-700">{r.userEmail}</td>
                    <td className="py-2.5 pr-3 font-medium text-slate-800">{r.category}</td>
                    <td className="py-2.5 pr-3">₹{Number(r.approximateAmount || 0).toLocaleString('en-IN')}</td>
                    <td className="py-2.5">
                      <select
                        value={r.status}
                        onChange={(e) => handleUpdateReport(r.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
                      >
                        <option>Documented</option>
                        <option>Under Review (Internal)</option>
                        <option>Action Guidance Provided</option>
                        <option>Closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="content-card p-5 overflow-x-auto">
          <h2 className="font-display text-base font-bold text-slate-900 mb-3">Registered Accounts</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Points</th>
                <th className="py-2">Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900">{u.name}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{u.email}</td>
                  <td className="py-2.5 pr-3 uppercase font-bold text-emerald-700">{u.role}</td>
                  <td className="py-2.5 pr-3 font-bold text-slate-800">{u.points}</td>
                  <td className="py-2.5 text-slate-600">{(u.badges || []).join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
