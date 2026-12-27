import React, { useEffect, useState } from 'react';
import { FileWarning, Upload, Download, AlertTriangle, CheckCircle2, ExternalLink, ShieldAlert } from 'lucide-react';
import api from '../api/client';

const CATEGORIES = [
  'Fake Cashback / Reward Scam',
  'QR Code Payment Scam',
  'OTP Theft',
  'KYC Update Phishing',
  'Fake Customer Care Call',
  'Screen-Sharing / APK Fraud',
  'Collect Request / AutoPay Scam',
  'Fake Lottery / Job Task Scam',
  'Fake Payment Screenshot',
  'Impersonation / Digital Arrest',
  'Other UPI Fraud',
];

const APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI', 'Amazon Pay', 'Bank UPI App', 'Other'];

export default function FraudReportPage() {
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({
    category: CATEGORIES[0],
    incidentDate: new Date().toISOString().slice(0, 10),
    approximateAmount: '',
    transactionRef: '',
    paymentApp: APPS[0],
    description: '',
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadReports = () => {
    api.get('/reports').then((res) => setReports(res.data.reports || [])).catch(() => {});
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('evidence', file);

      const { data } = await api.post('/reports', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess(data.message);
      setForm({ ...form, approximateAmount: '', transactionRef: '', description: '' });
      setFile(null);
      loadReports();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const downloadPdf = async (report) => {
    try {
      const response = await api.get(`/reports/${report.id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `UPI-SHIELD-${report.referenceCode}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <FileWarning className="h-7 w-7 text-amber-400" /> Fraud Incident Documentation
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Organize incident details, attach evidence safely, and export a structured PDF summary for official cybercrime filing.
        </p>
      </div>

      {/* Explicit Legal Disclaimer */}
      <div className="rounded-2xl bg-rose-500/15 border border-rose-400/40 p-4 flex items-start gap-3 text-xs sm:text-sm text-rose-100">
        <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
        <div className="space-y-1">
          <p>
            <strong>Important:</strong> Submitting an incident inside UPI SHIELD does <strong>NOT</strong> automatically lodge an official police or cybercrime complaint. To file officially in India, call{' '}
            <a href="tel:1930" className="underline font-bold">1930</a> and report at{' '}
            <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer" className="underline font-bold">
              https://cybercrime.gov.in/
            </a>.
          </p>
          <p className="text-rose-200/90">
            <strong>Security Rule:</strong> Never enter your UPI PIN, OTP, CVV, or banking passwords anywhere in this form.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="lg:col-span-6 content-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Document a New Incident</h2>
          {error && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{error}</div>}
          {success && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Fraud Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Incident Date</label>
              <input
                type="date"
                required
                value={form.incidentDate}
                onChange={(e) => setForm({ ...form, incidentDate: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Approx. Amount (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.approximateAmount}
                onChange={(e) => setForm({ ...form, approximateAmount: e.target.value })}
                placeholder="e.g., 5000"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Payment Application</label>
              <select
                value={form.paymentApp}
                onChange={(e) => setForm({ ...form, paymentApp: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
              >
                {APPS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Transaction Ref / UTR</label>
              <input
                value={form.transactionRef}
                onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
                placeholder="12-digit UTR (if debited)"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Description (Do NOT include PIN/OTP)</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Briefly describe how the scam occurred, sender phone/UPI ID, and timeline..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Optional Evidence (PNG/JPG/PDF, max 5MB)</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 text-xs font-medium text-slate-600 hover:border-emerald-500">
              <Upload className="h-4 w-4 text-emerald-600" />
              <span>{file ? file.name : 'Click to attach screenshot or PDF receipt'}</span>
              <input
                type="file"
                className="hidden"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? 'Saving summary...' : 'Save Incident Documentation'}
          </button>
        </form>

        {/* Official Filing Guidance & Previous Reports */}
        <div className="lg:col-span-6 space-y-5">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-emerald-400" /> Official Reporting Steps (India)
            </h3>
            <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-200">
              <li>Inform your bank & UPI app support immediately to raise a dispute/lien.</li>
              <li>Call the National Cyber Crime Helpline <strong>1930</strong> right away.</li>
              <li>Download your PDF summary below and file officially on <strong>cybercrime.gov.in</strong>.</li>
              <li>Keep all original SMS alerts, UTR numbers, call logs, and chat screenshots intact.</li>
            </ol>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400"
            >
              Open Official Portal <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="content-card p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">Your Previous Documented Reports</h2>
            {reports.length > 0 ? (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {reports.map((r) => (
                  <div key={r.id} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-emerald-700">{r.referenceCode}</p>
                        <p className="text-sm font-bold text-slate-900">{r.category}</p>
                      </div>
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                        {r.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {r.incidentDate} • {r.paymentApp} • ₹{Number(r.approximateAmount || 0).toLocaleString('en-IN')}
                      {r.transactionRef ? ` • UTR: ${r.transactionRef}` : ''}
                    </p>
                    <p className="text-xs text-slate-700 line-clamp-2">{r.description}</p>
                    {r.adminNotes && (
                      <p className="text-[11px] bg-amber-50 border border-amber-200 rounded-lg p-2 text-amber-900">
                        <strong>Internal Note:</strong> {r.adminNotes}
                      </p>
                    )}
                    <button
                      onClick={() => downloadPdf(r)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 transition"
                    >
                      <Download className="h-3.5 w-3.5" /> Download PDF Summary
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No incident reports documented yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
