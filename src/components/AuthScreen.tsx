import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, UserPlus, LogIn, AlertCircle } from 'lucide-react';
import { LearningMode, UserProfile } from '../types/qaidah';
import {
  isAdminAuthConfigured,
  loginAdminDemo,
  loginDemoStudent,
  registerDemoStudent,
} from '../services/storageService';
import { isSupabaseConfigured } from '../lib/supabase';

interface AuthScreenProps {
  initialTab?: 'register' | 'login' | 'admin';
  onSuccess: (user: UserProfile) => void;
  onBack: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  initialTab = 'register',
  onSuccess,
  onBack,
}) => {
  const [tab, setTab] = useState<'register' | 'login' | 'admin'>(initialTab);
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [learningMode, setLearningMode] = useState<LearningMode>('standard');
  const [preferredLanguage, setPreferredLanguage] = useState<'Roman Urdu' | 'English' | 'Urdu'>('Roman Urdu');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [error, setError] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError('Barah-e-karam apna naam darj karein.');
      return;
    }
    if (learningMode !== 'kids' && !contact.trim()) {
      setError('Mobile number ya email darj karein.');
      return;
    }
    const user = registerDemoStudent({
      fullName,
      contact: contact || `kids_${Date.now()}`,
      learningMode,
      preferredLanguage,
    });
    onSuccess(user);
  };

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!contact.trim()) {
      setError('Apna registered naam, mobile ya email likhein.');
      return;
    }
    const found = loginDemoStudent(contact);
    if (!found) {
      setError('Account nahi mila. Barah-e-karam naya student account banayein.');
      return;
    }
    onSuccess(found);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isAdminAuthConfigured()) {
      setError('Admin access is protected. Configure VITE_ADMIN_PASSCODE or Supabase Admin Auth.');
      return;
    }
    const admin = loginAdminDemo(adminPasscode);
    if (!admin) {
      setError('Invalid Admin Passcode.');
      return;
    }
    onSuccess(admin);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#145A42] hover:underline mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Welcome
      </button>

      <div className="bg-white rounded-3xl shadow-lg border border-emeraldBrand/15 p-6 md:p-8">
        {!isSupabaseConfigured && (
          <div className="mb-5 flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3.5 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Demo Mode Active:</strong> Supabase backend `.env` abhi configure nahi hai. Aapka progress aur audio uploads is browser mein locally save honge (real cloud account ke liye Supabase keys add karein).
            </div>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 gap-2 bg-[#F7F9F6] p-1.5 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => { setTab('register'); setError(''); }}
            className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'register' ? 'bg-[#145A42] text-white shadow' : 'text-[#202A25]'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Register
          </button>
          <button
            type="button"
            onClick={() => { setTab('login'); setError(''); }}
            className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'login' ? 'bg-[#145A42] text-white shadow' : 'text-[#202A25]'
            }`}
          >
            <LogIn className="w-4 h-4" /> Student Login
          </button>
          <button
            type="button"
            onClick={() => { setTab('admin'); setError(''); }}
            className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'admin' ? 'bg-[#103B2E] text-[#D6AD55] shadow' : 'text-[#202A25]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> Admin
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-xl p-3">
            {error}
          </div>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#103B2E]">Student Registration</h2>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Zaid Khan"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#145A42]"
              />
            </div>

            {learningMode !== 'kids' && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Mobile Number or Email
                </label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g., student@example.com or 9876543210"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#145A42]"
                />
              </div>
            )}

            {isSupabaseConfigured && (
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#145A42]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Learning Mode</label>
                <select
                  value={learningMode}
                  onChange={(e) => setLearningMode(e.target.value as LearningMode)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#145A42]"
                >
                  <option value="kids">Kids Mode (No PII needed)</option>
                  <option value="standard">Standard Mode</option>
                  <option value="advanced">Advanced Practice Mode</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Preferred Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) =>
                    setPreferredLanguage(e.target.value as 'Roman Urdu' | 'English' | 'Urdu')
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#145A42]"
                >
                  <option value="Roman Urdu">Roman Urdu</option>
                  <option value="English">English</option>
                  <option value="Urdu">Urdu</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#145A42] hover:bg-[#103B2E] text-white font-bold py-3.5 rounded-xl shadow transition"
            >
              Create Account & Continue
            </button>
          </form>
        )}

        {tab === 'login' && (
          <form onSubmit={handleStudentLogin} className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#103B2E]">Student Login</h2>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Name, Mobile Number, or Email
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Enter registered name or contact"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#145A42]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#145A42] hover:bg-[#103B2E] text-white font-bold py-3.5 rounded-xl shadow transition"
            >
              Login & Restore Progress
            </button>
          </form>
        )}

        {tab === 'admin' && (
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#103B2E]">Protected Admin Login</h2>
            <p className="text-xs text-slate-600">
              Students cannot access Admin Dashboard or Audio Upload tools. Enter Admin Passcode to continue.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Admin Passcode</label>
              <input
                type="password"
                value={adminPasscode}
                onChange={(e) => setAdminPasscode(e.target.value)}
                placeholder="Enter admin passcode"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#145A42]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#103B2E] hover:bg-[#145A42] text-[#D6AD55] font-bold py-3.5 rounded-xl shadow transition"
            >
              Open Admin Dashboard
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
