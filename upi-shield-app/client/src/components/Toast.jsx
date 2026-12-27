import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const styles = {
    success: 'bg-emerald-600 text-white border-emerald-400/50',
    error: 'bg-rose-600 text-white border-rose-400/50',
    info: 'bg-slate-900 text-white border-slate-700',
  };
  const Icon = toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertTriangle : Info;
  return (
    <div className="fixed bottom-5 right-5 z-50 animate-fade-in">
      <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-2xl ${styles[toast.type] || styles.info}`}>
        <Icon className="h-5 w-5 shrink-0" />
        <p className="text-sm font-medium max-w-xs">{toast.message}</p>
        <button onClick={onClose} className="ml-1 rounded-lg p-1 hover:bg-white/15" aria-label="Close notification">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
