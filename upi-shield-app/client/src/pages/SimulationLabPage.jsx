import React, { useEffect, useState } from 'react';
import { Gamepad2, CheckCircle2, AlertTriangle, Award, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SimulationLabPage() {
  const { refreshUser } = useAuth();
  const [scenarios, setScenarios] = useState([]);
  const [selected, setSelected] = useState(null);
  const [chosenOption, setChosenOption] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [progress, setProgress] = useState({ completed: 0, total: 10 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadScenarios = async () => {
    try {
      const { data } = await api.get('/simulations');
      setScenarios(data.scenarios || []);
      setProgress({ completed: data.completedCount, total: data.totalCount });
      if (!selected && data.scenarios?.length) {
        setSelected(data.scenarios[0]);
      } else if (selected) {
        const refreshed = data.scenarios.find((s) => s.id === selected.id);
        if (refreshed) setSelected(refreshed);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScenarios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectScenario = (s) => {
    setSelected(s);
    setChosenOption('');
    setFeedback(null);
  };

  const handleSubmit = async () => {
    if (!selected || !chosenOption) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/simulations/${selected.id}/submit`, { optionId: chosenOption });
      setFeedback(data);
      setProgress({ completed: data.completedCount, total: data.totalCount });
      await refreshUser();
      await loadScenarios();
    } finally {
      setSubmitting(false);
    }
  };

  const nextScenario = () => {
    const idx = scenarios.findIndex((s) => s.id === selected?.id);
    const next = scenarios[(idx + 1) % scenarios.length];
    if (next) handleSelectScenario(next);
  };

  if (loading) {
    return <div className="h-96 rounded-3xl bg-slate-800/60 animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <Gamepad2 className="h-7 w-7 text-emerald-400" /> Interactive Scam Simulation Lab
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Practice real-world fictional UPI scam situations safely—no real money or payment systems are ever connected.
          </p>
        </div>
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-4 py-2 text-sm font-bold text-emerald-300">
          Mastered: {progress.completed} / {progress.total}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Scenario Picker */}
        <div className="lg:col-span-4 space-y-2.5 max-h-[650px] overflow-y-auto pr-1">
          {scenarios.map((s) => {
            const active = selected?.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => handleSelectScenario(s)}
                className={`w-full text-left rounded-2xl border p-3.5 transition ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg'
                    : 'bg-[#0f223d]/80 border-slate-700/70 text-slate-200 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">{s.category}</span>
                  {s.completed ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Safe
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-slate-400">{s.difficulty}</span>
                  )}
                </div>
                <p className="mt-1 text-sm font-bold leading-snug">{s.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">Channel: {s.channel}</p>
              </button>
            );
          })}
        </div>

        {/* Interactive Stage */}
        <div className="lg:col-span-8">
          {selected && (
            <div className="content-card p-6 sm:p-7 space-y-5 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                    {selected.category} • {selected.difficulty}
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">{selected.title}</h2>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  Educational Simulation Only
                </span>
              </div>

              {/* Fictional Incoming Message Card */}
              <div className="rounded-2xl bg-[#0b192c] text-slate-100 p-5 space-y-2 shadow-inner">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Via: <strong className="text-emerald-400">{selected.channel}</strong></span>
                  <span>From: {selected.sender}</span>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-white">{selected.scenario}</p>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs text-sky-900">
                <Info className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" />
                <span><strong>Red-Flag Hint:</strong> {selected.visualCue}</span>
              </div>

              {/* Action Choices */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">What would you do?</p>
                {selected.options.map((opt) => {
                  const picked = chosenOption === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => setChosenOption(opt.id)}
                      className={`w-full text-left rounded-xl border p-4 text-sm transition flex items-start gap-3 ${
                        picked
                          ? 'border-emerald-600 bg-emerald-50 text-slate-900 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                      } disabled:cursor-default`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                          picked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white text-slate-500'
                        }`}
                      >
                        {opt.id.toUpperCase()}
                      </span>
                      <span className="font-medium leading-snug">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {!feedback ? (
                <button
                  onClick={handleSubmit}
                  disabled={!chosenOption || submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {submitting ? 'Evaluating...' : 'Submit Decision'}
                </button>
              ) : (
                <div
                  className={`rounded-2xl border p-5 space-y-3 animate-fade-in ${
                    feedback.isSafe ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-rose-50 border-rose-300 text-rose-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-display text-lg font-bold">
                      {feedback.isSafe ? (
                        <>
                          <CheckCircle2 className="h-6 w-6 text-emerald-600" /> Safe Decision!
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-6 w-6 text-rose-600" /> Risky Choice — Scam Triggered (Simulation)
                        </>
                      )}
                    </div>
                    {feedback.pointsAwarded > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-800">
                        <Award className="h-3.5 w-3.5" /> +{feedback.pointsAwarded} pts
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed">{feedback.outcome}</p>
                  {!feedback.isSafe && (
                    <p className="text-xs font-semibold text-slate-800 bg-white/70 rounded-lg p-2.5">
                      Safer Choice: {feedback.recommendedAction}
                    </p>
                  )}
                  <p className="text-xs font-medium border-t border-current/15 pt-2">
                    <strong>Key Takeaway:</strong> {feedback.takeaway}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {!feedback.isSafe && (
                      <button
                        onClick={() => {
                          setFeedback(null);
                          setChosenOption('');
                        }}
                        className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        Retry Scenario
                      </button>
                    )}
                    <button
                      onClick={nextScenario}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      Next Scenario <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
