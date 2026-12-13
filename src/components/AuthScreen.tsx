import React, { useState } from 'react';
import { ArrowLeft, UserPlus, LogIn, ShieldCheck } from 'lucide-react';
import { LearningMode, UserProfile } from '../types/qaidah';
import {
  loginDemoStudent,
  registerDemoStudent,
} from '../services/storageService';

interface AuthScreenProps {
  initialTab?: 'register' | 'login';
  initialError?: string;
  onSuccess: (user: UserProfile) => void;
  onBack: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  initialTab = 'register',
  initialError = '',
  onSuccess,
  onBack,
}) => {
  const [tab, setTab] = useState<'register' | 'login'>(initialTab);
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [learningMode, setLearningMode] = useState<LearningMode>('standard');
  const [preferredLanguage, setPreferredLanguage] = useState<'Roman Urdu' | 'English' | 'Urdu'>('Roman Urdu');
  const [error, setError] = useState(initialError);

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

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google/start';
  };

  return (
    <div className="max-w-xl mx-auto px-2 py-2">
      <button
        onClick={onBack}
        className="btn-3d inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] px-3.5 py-1.5 rounded-full shadow-md mb-3"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </button>

      <div className="card-3d-bevel bg-gradient-to-b from-[#FFFDF7] to-[#F4ECD8] text-[#103B2E] rounded-3xl shadow-2xl border-2 border-[#D6AD55] p-5 md:p-7 space-y-5">
        {/* Continue with Google (Student & Verified Admin) */}
        <div>
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-[#F7F9F6] text-[#103B2E] border-2 border-[#145A42]/25 hover:border-[#145A42] font-extrabold py-3.5 px-5 rounded-2xl shadow-sm transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
          <p className="text-[11px] text-slate-500 text-center mt-2 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#145A42]" />
            <span>Students &amp; Verified Course Admin automatically redirect by Google role.</span>
          </p>
        </div>

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="shrink mx-3 text-[11px] font-bold uppercase text-slate-400">
            Or Student Account
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        {/* Student Tabs: Register | Student Login */}
        <div className="grid grid-cols-2 gap-2 bg-[#F7F9F6] p-1.5 rounded-2xl">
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
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 text-sm rounded-xl p-3">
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
              Create Account &amp; Continue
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
              Login &amp; Restore Progress
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
