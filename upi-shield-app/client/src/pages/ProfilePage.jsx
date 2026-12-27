import React, { useState } from 'react';
import { UserCircle, Award, Lock, CheckCircle2, ShieldCheck } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    const { data } = await api.put('/auth/profile', { name, phone });
    setProfileMsg(data.message);
    await refreshUser();
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    try {
      const { data } = await api.put('/auth/change-password', pwForm);
      setPwMsg(data.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwErr(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-5">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-bold text-white shadow-xl"
          style={{ backgroundColor: user?.avatarColor || '#10b981' }}
        >
          {(user?.name || 'U').slice(0, 1).toUpperCase()}
        </div>
        <div className="text-center sm:text-left">
          <h1 className="font-display text-2xl font-bold text-white">{user?.name}</h1>
          <p className="text-sm text-slate-300">{user?.email}</p>
          <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> {user?.role === 'admin' ? 'Administrator' : 'Member'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
              <Award className="h-3.5 w-3.5" /> {user?.points || 0} Points
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={saveProfile} className="content-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-emerald-600" /> Profile Information
          </h2>
          {profileMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4" /> {profileMsg}
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Phone Number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            />
          </div>
          <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
            Save Changes
          </button>
        </form>

        <form onSubmit={changePassword} className="content-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Lock className="h-5 w-5 text-slate-700" /> Change Password
          </h2>
          {pwErr && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{pwErr}</div>}
          {pwMsg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">{pwMsg}</div>}
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-500">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            />
          </div>
          <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800">
            Update Password
          </button>
        </form>
      </div>

      <div className="content-card p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-500" /> Earned Achievement Badges
        </h2>
        {(user?.badges || []).length > 0 ? (
          <div className="flex flex-wrap gap-2.5">
            {user.badges.map((b) => (
              <span key={b} className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-4 py-2 text-xs font-bold text-amber-900">
                <Award className="h-4 w-4 text-amber-500" /> {b}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Complete quizzes, simulations, lessons, or scans to unlock badges.</p>
        )}
      </div>
    </div>
  );
}
