import React, { useState } from 'react';
import { PhoneCall, ExternalLink, CheckSquare, Square, Building2, Smartphone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const CHECKLIST_ITEMS = [
  { id: 'c1', title: 'Contact your bank immediately', desc: 'Use your official bank app or verified card-back number to block/freeze affected accounts, UPI, or cards.' },
  { id: 'c2', title: 'Report unauthorized transactions in your UPI app', desc: 'Open GPay / PhonePe / Paytm / BHIM transaction history → select the debit → Raise Dispute / Report Fraud.' },
  { id: 'c3', title: 'Call National Cyber Crime Helpline: 1930', desc: 'Available 24×7 across India. Calling immediately during the golden hour maximizes chance of freezing stolen funds.' },
  { id: 'c4', title: 'File an official complaint on cybercrime.gov.in', desc: 'Submit bank details, 12-digit UTR/RRN, exact date/time, amount, and screenshots.' },
  { id: 'c5', title: 'Preserve all transaction evidence', desc: 'Save unedited SMS alerts, emails, payment receipts, caller numbers, URLs, and chat screenshots before blocking.' },
  { id: 'c6', title: 'Secure compromised accounts and devices', desc: 'Reset UPI PIN & net-banking passwords, revoke unknown AutoPay mandates, and uninstall AnyDesk/TeamViewer/unknown APKs.' },
];

const APP_SUPPORT = [
  { name: 'National Cyber Crime Portal', url: 'https://cybercrime.gov.in/', desc: 'Official Govt. of India online reporting & complaint tracking.' },
  { name: 'NPCI UPI Safety & Complaints', url: 'https://www.npci.org.in/what-we-do/upi/dispute-redressal-mechanism', desc: 'Official NPCI dispute redressal guidance for UPI payments.' },
  { name: 'RBI Sachet & CMS Portal', url: 'https://cms.rbi.org.in/', desc: 'Escalate unresolved bank/payment complaints to the RBI Ombudsman.' },
  { name: 'CERT-In Cyber Advisories', url: 'https://www.cert-in.org.in/', desc: 'National alerts on malware, phishing, and mobile security threats.' },
];

export default function EmergencyPage() {
  const [checked, setChecked] = useState({});
  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <PhoneCall className="h-7 w-7 text-rose-400" /> Emergency Help Center
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Immediate official contacts and step-by-step response guidance for unauthorized UPI transactions or compromised accounts.
        </p>
      </div>

      {/* Primary SOS Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl bg-gradient-to-br from-rose-600 to-rose-800 p-6 sm:p-7 text-white shadow-2xl space-y-4">
          <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">
            24×7 Financial Cyber Fraud Helpline (India)
          </span>
          <p className="font-display text-5xl sm:text-6xl font-bold tracking-tight">1930</p>
          <p className="text-sm text-rose-100 leading-relaxed">
            Call immediately after noticing an unauthorized UPI debit. Keep your bank account number, debited amount, timestamp, and 12-digit UTR ready.
          </p>
          <a
            href="tel:1930"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-rose-700 hover:bg-rose-50 transition"
          >
            <PhoneCall className="h-4 w-4" /> Dial 1930 Now
          </a>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-[#0f223d] to-[#0a192f] border border-emerald-500/40 p-6 sm:p-7 text-white shadow-2xl space-y-4">
          <span className="inline-flex rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
            Official Reporting Portal
          </span>
          <p className="font-display text-2xl sm:text-3xl font-bold text-white">cybercrime.gov.in</p>
          <p className="text-sm text-slate-300 leading-relaxed">
            Submit an official cybercrime complaint online and track status directly through the Ministry of Home Affairs portal.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#071120] hover:bg-emerald-400 transition"
            >
              Open cybercrime.gov.in <ExternalLink className="h-4 w-4" />
            </a>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-500 px-4 py-3 text-sm font-semibold text-white hover:border-emerald-400 transition"
            >
              Prepare PDF Summary
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Emergency Checklist */}
      <div className="content-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">Emergency Action Checklist</h2>
            <p className="text-xs text-slate-500">Check off each step as you respond to protect your funds and evidence.</p>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            {completedCount} / {CHECKLIST_ITEMS.length} Completed
          </span>
        </div>
        <div className="space-y-2.5">
          {CHECKLIST_ITEMS.map((item) => {
            const isDone = Boolean(checked[item.id]);
            return (
              <button
                key={item.id}
                onClick={() => setChecked({ ...checked, [item.id]: !isDone })}
                className={`w-full text-left flex items-start gap-3 rounded-xl border p-4 transition ${
                  isDone ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200 hover:bg-white'
                }`}
              >
                {isDone ? (
                  <CheckSquare className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 shrink-0 text-slate-400 mt-0.5" />
                )}
                <div>
                  <p className={`text-sm font-bold ${isDone ? 'text-emerald-900 line-through' : 'text-slate-900'}`}>{item.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bank & App Support Guidance */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="content-card p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-emerald-600" /> Bank Customer Support Guidance
          </h3>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>Use ONLY the toll-free number printed on the back of your debit/credit card or inside your official bank app.</li>
            <li>Ask to immediately <strong>block UPI access / freeze outgoing transfers</strong> if your credentials or phone are compromised.</li>
            <li>Note down your written complaint / ticket reference number from the bank for escalation.</li>
          </ul>
        </div>

        <div className="content-card p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-sky-600" /> UPI Application Support Guidance
          </h3>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>Open your official app → <strong>Transaction History → Select disputed transaction → Help / Report Problem</strong>.</li>
            <li>Check <strong>AutoPay / Mandates</strong> and cancel any unauthorized recurring payment requests.</li>
            <li>Never dial "helpline numbers" sent via SMS, WhatsApp, or random social media replies.</li>
          </ul>
        </div>
      </div>

      {/* Verified External Portals */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-400" /> Verified Official Resources
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {APP_SUPPORT.map((item) => (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-start justify-between gap-3 rounded-xl bg-white/6 border border-white/10 p-4 hover:border-emerald-400/60 transition"
            >
              <div>
                <p className="text-sm font-bold text-white">{item.name}</p>
                <p className="text-xs text-slate-300 mt-0.5">{item.desc}</p>
              </div>
              <ExternalLink className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
