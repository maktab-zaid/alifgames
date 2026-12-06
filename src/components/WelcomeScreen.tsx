import React from 'react';
import { BookOpen, Compass, LogIn, Sparkles, Play } from 'lucide-react';
import { COURSE_METADATA } from '../data/curriculum';

interface WelcomeScreenProps {
  onStartLearning: () => void;
  onLogin: () => void;
  onExploreCourse: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStartLearning,
  onLogin,
  onExploreCourse,
}) => {
  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-10">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-xl border border-emeraldBrand/15 overflow-hidden">
        <div className="bg-gradient-to-br from-[#145A42] to-[#103B2E] text-white px-6 py-10 md:px-12 md:py-14 relative overflow-hidden">
          {/* Subtle geometric accent */}
          <div className="absolute -right-12 -top-12 w-52 h-52 rounded-full border-4 border-[#D6AD55]/20 pointer-events-none" />
          <div className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full border-4 border-[#D6AD55]/15 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            {/* Original Islamic Learning Emblem / Mascot */}
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-[#103B2E] border-2 border-[#D6AD55]/60 flex flex-col items-center justify-center shadow-lg shrink-0">
              <span className="font-arabic text-6xl md:text-7xl text-[#D6AD55] leading-none select-none">
                ا
              </span>
              <span className="text-[11px] uppercase tracking-widest text-emerald-100 mt-1 font-semibold">
                Alif Explorer
              </span>
            </div>

            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-[#D6AD55]/40 text-[#D6AD55] text-xs font-bold px-3 py-1 rounded-full mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>LEVEL 01 PROTOTYPE • TAKHTI 1</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                QURANI QAIDAH
              </h1>
              <p className="text-emerald-100 text-lg md:text-xl font-medium mt-2">
                {COURSE_METADATA.subtitle}
              </p>
              <p className="mt-3 text-sm md:text-base font-bold tracking-wide text-[#D6AD55]">
                {COURSE_METADATA.tagline}
              </p>
            </div>
          </div>
        </div>

        {/* Action Section */}
        <div className="p-6 md:p-10 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={onStartLearning}
              className="flex items-center justify-center gap-2.5 bg-[#145A42] hover:bg-[#103B2E] text-white font-bold py-4 px-6 rounded-2xl shadow-md transition-all active:scale-[0.98]"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Start Learning</span>
            </button>

            <button
              onClick={onLogin}
              className="flex items-center justify-center gap-2.5 bg-[#E9F5EE] hover:bg-[#d7efe1] text-[#103B2E] border border-[#145A42]/20 font-bold py-4 px-6 rounded-2xl transition-all"
            >
              <LogIn className="w-5 h-5" />
              <span>Login</span>
            </button>

            <button
              onClick={onExploreCourse}
              className="flex items-center justify-center gap-2.5 bg-white hover:bg-[#F7F9F6] text-[#202A25] border-2 border-[#D6AD55]/60 font-bold py-4 px-6 rounded-2xl transition-all"
            >
              <Compass className="w-5 h-5 text-[#145A42]" />
              <span>Explore Course</span>
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              { step: '1–2', label: 'Dekho & Suno' },
              { step: '3–4', label: 'Pehchano & Khelo' },
              { step: '5–6', label: 'Samjho & Practice' },
              { step: '7–8', label: 'Test Do & Reward Pao' },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-[#F7F9F6] rounded-xl p-3 border border-emeraldBrand/10"
              >
                <div className="text-xs font-bold text-[#D6AD55]">{item.step}</div>
                <div className="text-xs sm:text-sm font-semibold text-[#103B2E] mt-0.5">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
            <BookOpen className="w-4 h-4 text-[#145A42]" />
            <span>
              Designed for Kids, Teens & Adults • 3 Adaptive Learning Modes
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
