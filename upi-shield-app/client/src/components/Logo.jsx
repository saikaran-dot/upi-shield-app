import React from 'react';

export default function Logo({ compact = false, light = true }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-700 shadow-lg shadow-emerald-900/40 shrink-0">
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            d="M18 3L5.5 8.2V17.4C5.5 25.2 10.9 31.8 18 33.8C25.1 31.8 30.5 25.2 30.5 17.4V8.2L18 3Z"
            fill="#071120"
            fillOpacity="0.88"
            stroke="#d1fae5"
            strokeWidth="1.6"
          />
          <path
            d="M13 13.5H23M13 17.5H22M19.5 13.5C21.2 13.5 22 14.5 22 15.8C22 17.4 20.7 18.6 18.5 18.6H15L21 25.5"
            stroke="#34d399"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="25.5" cy="11.5" r="2" fill="#34d399" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`font-display text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
            UPI <span className="text-emerald-400">SHIELD</span>
          </div>
          <div className={`text-[10px] font-medium uppercase tracking-[0.18em] ${light ? 'text-slate-400' : 'text-slate-500'}`}>
            Stay Alert. Stay Secure.
          </div>
        </div>
      )}
    </div>
  );
}
