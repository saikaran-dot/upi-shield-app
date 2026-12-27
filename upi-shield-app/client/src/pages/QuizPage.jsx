import React, { useEffect, useState, useRef } from 'react';
import {
  GraduationCap,
  Clock,
  Trophy,
  Award,
  CheckCircle2,
  XCircle,
  Download,
  History,
  Play,
  RotateCcw,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function QuizPage() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState('quiz');
  const [difficulty, setDifficulty] = useState('All');
  const [limit, setLimit] = useState(10);
  const [timedMode, setTimedMode] = useState(true);

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState('setup'); // setup | active | result
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [startTime, setStartTime] = useState(null);
  const [result, setResult] = useState(null);
  const [totalInBank, setTotalInBank] = useState(55);

  const [leaderboard, setLeaderboard] = useState([]);
  const [history, setHistory] = useState([]);
  const timerRef = useRef(null);

  const loadMeta = () => {
    api.get('/quiz/leaderboard').then((r) => setLeaderboard(r.data.leaderboard || [])).catch(() => {});
    api.get('/quiz/history').then((r) => setHistory(r.data.history || [])).catch(() => {});
  };

  useEffect(() => {
    loadMeta();
  }, []);

  useEffect(() => {
    if (phase === 'active' && timedMode) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            submitQuiz(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timedMode]);

  const startQuiz = async () => {
    const { data } = await api.get(`/quiz/questions?difficulty=${encodeURIComponent(difficulty)}&limit=${limit}`);
    setQuestions(data.questions || []);
    setTotalInBank(data.totalInBank || 55);
    setAnswers({});
    setCurrentIdx(0);
    setResult(null);
    setStartTime(Date.now());
    setSecondsLeft((data.questions?.length || 10) * 20);
    setPhase('active');
  };

  const submitQuiz = async () => {
    clearInterval(timerRef.current);
    const timeTakenSeconds = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
    const payload = {
      difficulty,
      timedMode,
      timeTakenSeconds,
      answers: questions.map((q) => ({
        qid: q.qid,
        selectedIndex: answers[q.qid] ?? -1,
      })),
    };
    const { data } = await api.post('/quiz/submit', payload);
    setResult(data);
    setPhase('result');
    await refreshUser();
    loadMeta();
  };

  const downloadCertificate = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 820;
    const ctx = canvas.getContext('2d');

    // Deep navy background
    ctx.fillStyle = '#071120';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Borders
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, canvas.width - 108, canvas.height - 108);

    // Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('UPI SHIELD  •  DIGITAL PAYMENT GUARDIAN', 600, 145);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px serif';
    ctx.fillText('Certificate of Completion', 600, 235);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '24px sans-serif';
    ctx.fillText('This proudly certifies that', 600, 315);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(user?.name || 'UPI SHIELD Learner', 600, 395);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '24px sans-serif';
    ctx.fillText(`successfully completed the Cybersecurity Awareness Quiz (${difficulty} Level)`, 600, 465);
    ctx.fillText(`with a score of ${result?.scorePercent ?? 0}% (${result?.correctAnswers ?? 0}/${result?.totalQuestions ?? 0} correct)`, 600, 505);

    if (result?.badgeEarned) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`Badge Earned: ${result.badgeEarned}`, 600, 575);
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px sans-serif';
    ctx.fillText(`Issued on ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 600, 675);
    ctx.fillText('Stay Alert. Stay Secure.  •  Educational Completion Certificate', 600, 710);

    const link = document.createElement('a');
    link.download = `UPI-SHIELD-Certificate-${(user?.name || 'learner').replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const currentQ = questions[currentIdx];
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <GraduationCap className="h-7 w-7 text-emerald-400" /> Cybersecurity Awareness Quiz
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Randomized questions from our {totalInBank}-question database covering UPI PIN, QR, OTP, KYC, phishing, and emergency response.
          </p>
        </div>
        <div className="flex gap-1.5 rounded-xl bg-slate-900/80 border border-slate-700 p-1">
          {[
            { id: 'quiz', label: 'Take Quiz', icon: GraduationCap },
            { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
            { id: 'history', label: 'My History', icon: History },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === id ? 'bg-emerald-500 text-[#071120]' : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'quiz' && phase === 'setup' && (
        <div className="content-card p-6 sm:p-8 max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <h2 className="font-display text-2xl font-bold text-slate-900">Configure Your Challenge</h2>
            <p className="text-sm text-slate-500">Score 60% or higher to unlock a downloadable completion certificate.</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Difficulty Level</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['All', 'Beginner', 'Intermediate', 'Advanced'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                      difficulty === d
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Number of Questions</label>
                <select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800"
                >
                  <option value={5}>5 Questions (Quick)</option>
                  <option value={10}>10 Questions (Standard)</option>
                  <option value={15}>15 Questions (Challenge)</option>
                  <option value={20}>20 Questions (Deep Dive)</option>
                </select>
              </div>
              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={timedMode}
                    onChange={(e) => setTimedMode(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Enable Timer</p>
                    <p className="text-[11px] text-slate-500">20 seconds per question</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
          <button
            onClick={startQuiz}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-emerald-700 transition"
          >
            <Play className="h-4 w-4" /> Start Randomized Quiz
          </button>
        </div>
      )}

      {tab === 'quiz' && phase === 'active' && currentQ && (
        <div className="content-card p-6 sm:p-8 max-w-3xl mx-auto space-y-5 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                Q {currentIdx + 1} / {questions.length}
              </span>
              <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                {currentQ.category} • {currentQ.difficulty}
              </span>
            </div>
            {timedMode && (
              <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${secondsLeft < 30 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
                <Clock className="h-3.5 w-3.5" /> {mins}:{secs}
              </div>
            )}
          </div>

          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>

          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">{currentQ.question}</h2>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const selected = answers[currentQ.qid] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setAnswers({ ...answers, [currentQ.qid]: idx })}
                  className={`w-full text-left rounded-xl border p-4 text-sm font-medium transition flex items-center gap-3 ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 text-slate-900 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      selected ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300 text-slate-500'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3">
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
            >
              ← Previous
            </button>
            {currentIdx < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Next Question →
              </button>
            ) : (
              <button
                onClick={submitQuiz}
                className="rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-lg"
              >
                Submit & Grade Quiz
              </button>
            )}
          </div>
        </div>
      )}

      {tab === 'quiz' && phase === 'result' && result && (
        <div className="space-y-6 animate-fade-in">
          <div className="content-card p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <Award className="h-9 w-9" />
            </div>
            <h2 className="font-display text-3xl font-bold text-slate-900">
              You scored {result.scorePercent}% ({result.correctAnswers}/{result.totalQuestions})
            </h2>
            <p className="text-sm text-slate-600">
              +{result.pointsAwarded} Guardian Points awarded
              {result.badgeEarned ? ` • Badge Earned: ${result.badgeEarned}` : ''}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {result.certificateEligible && (
                <button
                  onClick={downloadCertificate}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 shadow-lg"
                >
                  <Download className="h-4 w-4" /> Download Completion Certificate
                </button>
              )}
              <button
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" /> Take Another Quiz
              </button>
            </div>
          </div>

          <div className="content-card p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">Answer Review & Explanations</h3>
            <div className="space-y-3">
              {result.breakdown.map((b, i) => (
                <div
                  key={b.qid}
                  className={`rounded-xl border p-4 space-y-1.5 ${
                    b.isCorrect ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50/70 border-rose-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {b.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <p className="text-sm font-bold text-slate-900">
                      {i + 1}. {b.question}
                    </p>
                  </div>
                  <p className="text-xs text-slate-700 pl-7">
                    Correct Answer: <strong className="text-emerald-800">{b.options[b.correctIndex]}</strong>
                  </p>
                  <p className="text-xs text-slate-600 pl-7">{b.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'leaderboard' && (
        <div className="content-card p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Trophy className="h-5 w-5 text-amber-500" /> Top Digital Payment Guardians
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-3">Rank</th>
                  <th className="py-2 pr-3">Guardian</th>
                  <th className="py-2 pr-3">Difficulty</th>
                  <th className="py-2 pr-3">Score</th>
                  <th className="py-2 pr-3">Points</th>
                  <th className="py-2">Badge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaderboard.map((entry, idx) => (
                  <tr key={idx}>
                    <td className="py-3 pr-3 font-bold text-slate-700">#{idx + 1}</td>
                    <td className="py-3 pr-3 font-semibold text-slate-900">{entry.userName}</td>
                    <td className="py-3 pr-3 text-slate-600">{entry.difficulty}</td>
                    <td className="py-3 pr-3 font-bold text-emerald-700">{entry.scorePercent}%</td>
                    <td className="py-3 pr-3 font-semibold text-slate-800">{entry.pointsAwarded}</td>
                    <td className="py-3">
                      {entry.badgeEarned ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                          {entry.badgeEarned}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="content-card p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Your Quiz History</h2>
          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Difficulty</th>
                    <th className="py-2 pr-3">Correct</th>
                    <th className="py-2 pr-3">Score</th>
                    <th className="py-2 pr-3">Points</th>
                    <th className="py-2">Badge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td className="py-3 pr-3 text-slate-600">{new Date(h.createdAt).toLocaleDateString('en-IN')}</td>
                      <td className="py-3 pr-3 font-medium text-slate-800">{h.difficulty}</td>
                      <td className="py-3 pr-3 text-slate-700">{h.correctAnswers}/{h.totalQuestions}</td>
                      <td className="py-3 pr-3 font-bold text-emerald-700">{h.scorePercent}%</td>
                      <td className="py-3 pr-3 text-slate-800">+{h.pointsAwarded}</td>
                      <td className="py-3 text-xs font-semibold text-amber-700">{h.badgeEarned || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500">You haven’t taken any quizzes yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
