import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, ShieldCheck, User } from 'lucide-react';
import api from '../api/client';

const QUICK_PROMPTS = [
  'What should I do if I shared my OTP?',
  'How do I identify fake cashback messages?',
  'Can someone steal money using my QR code?',
  'What should I do after an unauthorized UPI transaction?',
  'How can I stay safe from screen-sharing scams?',
  'What is a fake KYC update message?',
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hello! I am the **UPI SHIELD Safety Assistant**. Ask me about OTP leaks, QR code scams, fake cashback messages, screen-sharing traps, or what to do after an unauthorized debit.\n\n*Never paste your real OTP, UPI PIN, or banking password here.*',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (textToSend) => {
    const clean = String(textToSend ?? input).trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/chatbot/ask', { message: clean });
      setMessages((prev) => [...prev, { role: 'bot', text: data.reply, disclaimer: data.disclaimer }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: 'Sorry, I could not reach the assistant right now. For urgent fraud in India, call **1930** or visit https://cybercrime.gov.in/.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderText = (raw) => {
    const parts = raw.split(/(\*\*.*?\*\*)/g);
    return parts.map((p, idx) =>
      p.startsWith('**') && p.endsWith('**') ? (
        <strong key={idx} className="font-bold">
          {p.slice(2, -2)}
        </strong>
      ) : (
        <span key={idx}>{p}</span>
      )
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <Bot className="h-7 w-7 text-emerald-400" /> UPI Safety AI Assistant
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Get instant, safety-first guidance on digital payment scams, recovery steps, and prevention habits.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8 content-card flex flex-col h-[560px] overflow-hidden">
          <div className="flex items-center gap-2.5 border-b border-slate-200 bg-slate-50 px-5 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Guardian Safety Bot</p>
              <p className="text-[11px] text-emerald-600 font-medium">Online • Educational Guidance</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'bot' && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 mt-0.5">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-sm'
                      : 'bg-slate-100 text-slate-800 border border-slate-200 rounded-tl-sm'
                  }`}
                >
                  {renderText(m.text)}
                  {m.disclaimer && <p className="mt-2 pt-2 border-t border-slate-300/60 text-[10px] text-slate-500">{m.disclaimer}</p>}
                </div>
                {m.role === 'user' && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white mt-0.5">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="text-xs text-slate-400 italic pl-9">Thinking safely...</div>}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-slate-200 bg-slate-50 p-3 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a UPI safety question..."
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-400">Common Questions</h2>
            <div className="space-y-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="w-full text-left rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5 text-xs font-medium text-slate-100 hover:border-emerald-400/60 hover:bg-emerald-500/15 transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-rose-500/15 border border-rose-500/30 p-4 text-xs text-rose-100">
            <strong>Emergency?</strong> If money was already debited without authorization, call{' '}
            <a href="tel:1930" className="underline font-bold">1930</a> immediately and visit{' '}
            <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer" className="underline font-bold">
              cybercrime.gov.in
            </a>.
          </div>
        </div>
      </div>
    </div>
  );
}
