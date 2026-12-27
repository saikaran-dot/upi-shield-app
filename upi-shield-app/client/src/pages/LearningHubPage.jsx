import React, { useEffect, useState } from 'react';
import { BookOpen, Search, CheckCircle2, ExternalLink, Clock, ArrowRight, PlayCircle, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LearningHubPage() {
  const { refreshUser } = useAuth();
  const [topics, setTopics] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [progress, setProgress] = useState({ completed: 0, total: 13, percent: 0 });
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  const loadTopics = async (q = search, cat = category) => {
    try {
      const { data } = await api.get(`/learning?q=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}`);
      setTopics(data.topics || []);
      setCategories(data.categories || ['All']);
      setProgress({ completed: data.completedCount, total: data.totalCount, percent: data.progressPercent });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTopics(search, category);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const handleComplete = async (lessonId) => {
    setCompleting(true);
    try {
      await api.post(`/learning/${lessonId}/complete`);
      await refreshUser();
      await loadTopics(search, category);
      setActiveLesson((prev) => (prev && prev.id === lessonId ? { ...prev, completed: true } : prev));
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <BookOpen className="h-7 w-7 text-emerald-400" /> Digital Payment Learning Hub
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Interactive articles, visual flow infographics, key takeaways, and official awareness resources.
          </p>
        </div>
        <div className="glass-panel rounded-xl px-4 py-2.5 min-w-[210px]">
          <div className="flex justify-between text-xs font-semibold text-emerald-300 mb-1">
            <span>Progress</span>
            <span>{progress.completed}/{progress.total} ({progress.percent}%)</span>
          </div>
          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              loadTopics(e.target.value, category);
            }}
            placeholder="Search topics (e.g., QR, OTP, SIM swap, KYC)..."
            className="w-full rounded-xl border border-slate-700 bg-[#0f223d] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === c
                  ? 'bg-emerald-500 text-[#071120]'
                  : 'bg-[#0f223d] text-slate-300 border border-slate-700 hover:border-emerald-500/60'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => <div key={i} className="h-44 rounded-2xl bg-slate-800/60 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <div key={topic.id} className="content-card p-5 flex flex-col justify-between gap-4 hover:shadow-xl transition">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    {topic.category}
                  </span>
                  {topic.completed ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" /> {topic.duration}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">{topic.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{topic.summary}</p>
              </div>
              <button
                onClick={() => setActiveLesson(topic)}
                className="inline-flex items-center justify-between rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition"
              >
                <span>Open Interactive Lesson</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Lesson Reader Modal */}
      {activeLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="content-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 relative animate-fade-in">
            <button
              onClick={() => setActiveLesson(null)}
              className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close lesson"
            >
              <X className="h-5 w-5" />
            </button>
            <div>
              <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-800">
                {activeLesson.category} • {activeLesson.level} • {activeLesson.duration}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 pr-8">{activeLesson.title}</h2>
            </div>

            {/* Visual Flow Infographic */}
            <div className="rounded-2xl bg-[#0b192c] p-4 text-white">
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-3">Quick Visual Infographic</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {activeLesson.infographic.map((step, i) => (
                  <div key={i} className="rounded-xl bg-white/10 border border-white/10 p-3 text-xs font-medium text-center">
                    <span className="block text-[10px] font-bold text-emerald-300 mb-1">0{i + 1}</span>
                    {step}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">{activeLesson.content}</p>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Key Safety Takeaways</h3>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                {activeLesson.keyPoints.map((kp, i) => (
                  <li key={i}>{kp}</li>
                ))}
              </ul>
            </div>

            <a
              href={activeLesson.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl bg-slate-100 border border-slate-200 p-3.5 text-xs font-semibold text-slate-800 hover:border-emerald-500 transition"
            >
              <span className="inline-flex items-center gap-2">
                <PlayCircle className="h-5 w-5 text-emerald-600" />
                {activeLesson.videoTitle}
              </span>
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </a>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
              {activeLesson.completed ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600">
                  <CheckCircle2 className="h-5 w-5" /> Completed (+25 pts awarded)
                </span>
              ) : (
                <button
                  disabled={completing}
                  onClick={() => handleComplete(activeLesson.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completing ? 'Saving...' : 'Mark Lesson Complete (+25 pts)'}
                </button>
              )}
              <button
                onClick={() => setActiveLesson(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
