import React, { useState } from 'react';
import jsQR from 'jsqr';
import { QrCode, Upload, AlertTriangle, ShieldCheck, Info, CheckCircle2 } from 'lucide-react';

function inspectPayloadLocally(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;

  const warnings = [];
  let type = 'Plain Text';
  let details = {};
  let risk = 'LOW RISK';

  if (/^upi:\/\/pay/i.test(text) || /^upi:\/\//i.test(text)) {
    type = 'UPI Payment Intent URI';
    risk = 'MEDIUM RISK';
    try {
      const qs = text.split('?')[1] || '';
      const params = new URLSearchParams(qs);
      details = {
        payeeVpa: params.get('pa') || 'Not specified',
        payeeName: params.get('pn') || 'Not specified',
        amount: params.get('am') ? `₹${params.get('am')}` : 'User-entered / Not pre-filled',
        note: params.get('tn') || 'None',
      };
      warnings.push('Scanning a UPI payment QR ALWAYS initiates an outgoing payment flow—never an incoming credit.');
      if (params.get('am')) {
        risk = 'HIGH RISK';
        warnings.push(`Pre-filled debit amount detected (${details.amount}). Verify this was NOT sent to you claiming a refund or cashback!`);
      }
      if (/refund|cashback|reward|prize|kyc|claim/i.test(`${details.payeeName} ${details.note} ${details.payeeVpa}`)) {
        risk = 'HIGH RISK';
        warnings.push('Payee label or note mentions refund/cashback/prize/KYC—a major red flag for UPI QR scams.');
      }
    } catch {
      warnings.push('Could not parse all UPI parameters safely.');
    }
  } else if (/^https?:\/\//i.test(text)) {
    type = 'Website URL';
    try {
      const url = new URL(text);
      details = { host: url.hostname, protocol: url.protocol, path: url.pathname };
      if (url.protocol === 'http:') {
        risk = 'MEDIUM RISK';
        warnings.push('Uses insecure HTTP without TLS encryption.');
      }
      if (/\.(xyz|top|tk|ml|ga|cf|click|buzz|icu)$/i.test(url.hostname)) {
        risk = 'HIGH RISK';
        warnings.push('Uses a domain extension commonly abused for phishing.');
      }
      if (/kyc|login|verify|refund|cashback|bank|upi|sbi|hdfc|paytm/i.test(url.hostname + url.pathname)) {
        risk = 'HIGH RISK';
        warnings.push('Contains high-risk banking/action keywords. Do NOT open unsolicited payment or KYC links from QR codes ("quishing").');
      }
      warnings.push('This link was NOT opened automatically. Inspect the hostname carefully before visiting anywhere.');
    } catch {
      risk = 'MEDIUM RISK';
      warnings.push('Malformed URL detected.');
    }
  } else {
    warnings.push('Contains plain text. Still avoid trusting instructions asking for OTPs, PINs, or calls.');
  }

  return { raw: text, type, risk, details, warnings };
}

export default function QrSafetyPage() {
  const [manualInput, setManualInput] = useState('');
  const [inspection, setInspection] = useState(null);
  const [fileError, setFileError] = useState('');

  const handleImageUpload = (e) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height);
        if (decoded?.data) {
          setManualInput(decoded.data);
          setInspection(inspectPayloadLocally(decoded.data));
        } else {
          setFileError('No readable QR code found in this image. Try a clearer crop or paste the QR text directly.');
        }
      };
      img.onerror = () => setFileError('Could not load image file.');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleInspectText = (e) => {
    e.preventDefault();
    setFileError('');
    setInspection(inspectPayloadLocally(manualInput));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <QrCode className="h-7 w-7 text-emerald-400" /> QR Code Safety Checker
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Inspect decoded QR content 100% locally in your browser. UPI SHIELD never auto-opens decoded URLs or triggers payment apps.
        </p>
      </div>

      <div className="rounded-2xl bg-emerald-500/12 border border-emerald-400/35 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-100">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
        <p>
          <strong>Privacy First:</strong> QR image decoding runs locally in your browser—your image is never uploaded to any server. Always verify recipient name & amount inside your official UPI app before authorizing.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <div className="content-card p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">1. Upload QR Image (Decoded Locally)</h2>
            <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/40 transition">
              <Upload className="h-8 w-8 text-emerald-600" />
              <span className="text-sm font-semibold text-slate-700">Choose a QR code screenshot or photo</span>
              <span className="text-xs text-slate-500">PNG, JPG, WEBP • Decoded offline in browser</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
            {fileError && <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{fileError}</p>}

            <div className="border-t border-slate-200 pt-4">
              <h2 className="font-display text-base font-bold text-slate-900 mb-2">2. Or Paste Raw QR Payload</h2>
              <form onSubmit={handleInspectText} className="space-y-3">
                <textarea
                  rows={3}
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="Example: upi://pay?pa=example@psp&pn=RefundDesk&am=4999"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Inspect Locally
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const sample = 'upi://pay?pa=refund-desk@fakepsp&pn=Cashback%20Claim&am=2499&tn=Receive%20Refund';
                      setManualInput(sample);
                      setInspection(inspectPayloadLocally(sample));
                    }}
                    className="rounded-xl bg-slate-100 border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    Load Fake Refund QR Sample
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Inspection Output */}
        <div className="lg:col-span-6 space-y-5">
          {inspection ? (
            <div className="content-card p-6 space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-400">Payload Type</p>
                  <p className="font-display text-lg font-bold text-slate-900">{inspection.type}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    inspection.risk === 'HIGH RISK'
                      ? 'bg-rose-100 text-rose-800'
                      : inspection.risk === 'MEDIUM RISK'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {inspection.risk}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-slate-500 mb-1">Decoded Raw Content (Not Auto-Opened)</p>
                <div className="rounded-xl bg-slate-900 p-3 font-mono text-xs text-emerald-300 break-all">{inspection.raw}</div>
              </div>

              {Object.keys(inspection.details).length > 0 && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(inspection.details).map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <p className="text-[10px] font-bold uppercase text-slate-400">{k}</p>
                      <p className="text-xs font-bold text-slate-900 break-all mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase text-slate-500">Safety Warnings</p>
                {inspection.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="content-card p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <Info className="h-5 w-5 text-emerald-600" /> How QR Payment Fraud Works
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {[
                  'Fraudsters send a payment QR on marketplace chats claiming "Scan to receive money."',
                  'At shops, scammers occasionally stick their own QR sticker over the merchant’s genuine stand.',
                  'Malicious QR codes ("quishing") lead to lookalike bank login pages or `.apk` downloads.',
                  'Always verify the recipient name displayed in your official UPI app before entering your PIN.',
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
