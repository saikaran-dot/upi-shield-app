import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Search,
  Link2,
  MessageSquareWarning,
  Smartphone,
  CreditCard,
  History,
  Info,
} from 'lucide-react';
import api from '../api/client';

const SAMPLE_INPUTS = [
  {
    label: 'Fake KYC SMS',
    sourceType: 'sms',
    text: 'URGENT: Your bank account & UPI will be blocked within 2 hours due to expired KYC. Update immediately at http://bank-kyc-verify.xyz and enter OTP to avoid suspension.',
  },
  {
    label: 'Cashback + PIN Trap',
    sourceType: 'whatsapp',
    text: 'Congrats! You won ₹2,499 cashback scratch card! Approve the collect request and enter your UPI PIN now to receive bonus money. Expires today only!',
  },
  {
    label: 'Screen-Share Fraud',
    sourceType: 'whatsapp',
    text: 'Dear customer, our customer care executive will release your refund. Install AnyDesk QuickSupport app from link https://bit.ly/refund-apk and read out the code.',
  },
  {
    label: 'Suspicious URL',
    sourceType: 'url',
    text: 'http://sbi.co.in.verify-login.top/update-pan',
  },
];

const SOURCE_TYPES = [
  { id: 'sms', label: 'SMS Message', icon: Smartphone },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquareWarning },
  { id: 'payment_request', label: 'Payment Request', icon: CreditCard },
  { id: 'url', label: 'Suspicious URL', icon: Link2 },
];

export default function ScamDetectorPage() {
  const [sourceType, setSourceType] = useState('sms');
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchHistory = () => {
    api
      .get('/detect/history')
      .then((res) => setHistory(res.data.history || []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    if (!text.trim()) return setError('Please paste a message, payment request, or URL first.');
    setLoading(true);
    try {
      const { data } = await api.post('/detect/analyze', { text, sourceType });
      setResult(data);
      fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const badgeClass = (level) => {
    if (level === 'HIGH RISK') return 'bg-rose-100 text-rose-800 border-rose-300';
    if (level === 'MEDIUM RISK') return 'bg-amber-100 text-amber-800 border-amber-300';
    return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  };

  const barColor = (level) => {
    if (level === 'HIGH RISK') return 'bg-rose-500';
    if (level === 'MEDIUM RISK') return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <ShieldAlert className="h-7 w-7 text-emerald-400" /> AI-Powered UPI Scam Detector
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Analyze suspicious SMS, WhatsApp messages, payment requests, and URLs across 12 Indian UPI fraud patterns.
        </p>
      </div>

      {/* Mandatory Advisory Banner */}
      <div className="rounded-2xl bg-amber-500/12 border border-amber-400/35 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-100">
        <Info className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
        <p>
          <strong>Advisory Notice:</strong> Automated scam detection is advisory only and is <strong>not a guarantee of safety</strong>. Even if a result says{' '}
          <em>LOW RISK – No obvious indicators detected</em>, never assume a message or URL is guaranteed safe—always verify independently via your official bank or UPI app.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Form */}
        <div className="lg:col-span-6 space-y-5">
          <form onSubmit={handleAnalyze} className="content-card p-5 sm:p-6 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Input Source</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SOURCE_TYPES.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSourceType(id)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-xs font-semibold transition ${
                      sourceType === id
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Paste Message, Payment Request, or URL
              </label>
              <textarea
                rows={6}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste suspicious text here... (Never paste your real UPI PIN, OTP, or banking password!)"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {error && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-700">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
            >
              <Search className="h-4 w-4" />
              {loading ? 'Analyzing indicators...' : 'Run Advisory Scam Check'}
            </button>

            <div className="pt-2">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Try Sample Scenarios</p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_INPUTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setSourceType(sample.sourceType);
                      setText(sample.text);
                    }}
                    className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 transition"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* 12 Categories Covered */}
          <div className="glass-panel rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">12 Scam Patterns Checked</p>
            <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-200">
              {[
                'Fake Cashback',
                'Lottery Fraud',
                'Fake Customer Care',
                'OTP Theft',
                'UPI PIN Requests',
                'QR Code Scams',
                'Phishing Links',
                'KYC Update Fraud',
                'Screen-Sharing Fraud',
                'Fake Payment Screenshots',
                'Collect Request Scams',
                'Impersonation Fraud',
              ].map((cat) => (
                <span key={cat} className="rounded-md bg-white/8 px-2 py-1 border border-white/10">
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-6">
          {result ? (
            <div className="content-card p-6 space-y-5 animate-fade-in">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeClass(result.riskLevel)}`}>
                    {result.riskLevel === 'HIGH RISK' ? (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    ) : result.riskLevel === 'MEDIUM RISK' ? (
                      <ShieldAlert className="h-3.5 w-3.5" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    )}
                    {result.riskLevel}
                  </span>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {result.riskLevel === 'HIGH RISK'
                      ? 'Multiple strong scam indicators identified.'
                      : result.riskLevel === 'MEDIUM RISK'
                        ? 'Suspicious indicators identified—verify carefully.'
                        : 'No obvious indicators detected (still verify independently).'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Risk Score</p>
                  <p className="font-display text-3xl font-bold text-slate-900">{result.riskScore}%</p>
                </div>
              </div>

              <div>
                <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${barColor(result.riskLevel)}`} style={{ width: `${result.riskScore}%` }} />
                </div>
              </div>

              {result.detectedCategories?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Detected Scam Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.detectedCategories.map((c) => (
                      <span key={c} className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.suspiciousKeywords?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Flagged Keywords & Phrases</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {result.suspiciousKeywords.map((kw) => (
                      <code key={kw} className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-800">
                        {kw}
                      </code>
                    ))}
                  </div>
                </div>
              )}

              {result.urlAnalysis?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">URL / Deep-Link Inspection</h3>
                  <div className="space-y-2">
                    {result.urlAnalysis.map((u, i) => (
                      <div key={i} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                        <p className="font-mono font-bold text-slate-800 break-all">{u.host}</p>
                        <ul className="mt-1 list-disc pl-4 space-y-0.5 text-slate-600">
                          {u.flags.map((f, idx) => (
                            <li key={idx}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Why This Was Flagged</h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {result.explanations?.map((ex, i) => (
                    <li key={i} className="rounded-lg bg-slate-50 border border-slate-100 p-2.5 text-xs leading-relaxed">
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">Recommended Next Steps</h3>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                  {result.recommendedSteps?.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-slate-100 p-3 text-[11px] text-slate-600">{result.advisoryDisclaimer}</div>
            </div>
          ) : (
            <div className="content-card p-10 h-full flex flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4">
                <ShieldCheck className="h-9 w-9" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">Ready to Inspect</h3>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                Paste a suspicious SMS, WhatsApp text, payment request, or URL—or pick a sample scenario—to see detailed risk indicators.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Scan History */}
      <div className="content-card p-5">
        <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
          <History className="h-4 w-4 text-emerald-600" /> Recent Scan History
        </h2>
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2 pr-3">Source</th>
                  <th className="py-2 pr-3">Snippet</th>
                  <th className="py-2 pr-3">Risk Level</th>
                  <th className="py-2 pr-3">Score</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.slice(0, 8).map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-3 font-semibold uppercase text-slate-600">{item.sourceType}</td>
                    <td className="py-2.5 pr-3 text-slate-700 max-w-xs truncate">{item.inputSnippet}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 font-bold ${badgeClass(item.riskLevel)}`}>
                        {item.riskLevel}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-slate-800">{item.riskScore}%</td>
                    <td className="py-2.5 text-slate-400">{new Date(item.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500">No scans recorded yet.</p>
        )}
      </div>
    </div>
  );
}
