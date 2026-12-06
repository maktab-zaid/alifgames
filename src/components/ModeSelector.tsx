import React from 'react';
import { Sparkles, BookOpen, Zap, Check } from 'lucide-react';
import { LearningMode } from '../types/qaidah';

interface ModeSelectorProps {
  currentMode: LearningMode;
  onSelectMode: (mode: LearningMode) => void;
}

const MODES: Array<{
  id: LearningMode;
  title: string;
  audience: string;
  description: string;
  badge: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'kids',
    title: 'Kids Mode',
    audience: 'Colorful, Animated & Friendly',
    description: 'Bade huruf, pyare visual hints, aur khushgawar animations ke saath aasaan seekh.',
    badge: 'Playful UI',
    icon: <Sparkles className="w-6 h-6 text-[#D6AD55]" />,
  },
  {
    id: 'standard',
    title: 'Standard Mode',
    audience: 'Clean & Balanced Interface',
    description: 'Har umr ke liye saaf-suthra aur mutawazan Qurani Qaidah learning experience.',
    badge: 'Recommended',
    icon: <BookOpen className="w-6 h-6 text-[#145A42]" />,
  },
  {
    id: 'advanced',
    title: 'Advanced Practice Mode',
    audience: 'Minimal Animation • Faster Pace',
    description: 'Kam hints, tez practice, aur focused revision—teens aur adults ke liye behtareen.',
    badge: 'Focused',
    icon: <Zap className="w-6 h-6 text-[#103B2E]" />,
  },
];

export const ModeSelector: React.FC<ModeSelectorProps> = ({ currentMode, onSelectMode }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {MODES.map((m) => {
        const active = currentMode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectMode(m.id)}
            className={`text-left rounded-2xl p-5 border-2 transition-all relative ${
              active
                ? 'bg-[#E9F5EE] border-[#145A42] shadow-md'
                : 'bg-white border-slate-200 hover:border-[#D6AD55]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                {m.icon}
              </div>
              <span
                className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                  active ? 'bg-[#145A42] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {active ? (
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3 h-3" /> Selected
                  </span>
                ) : (
                  m.badge
                )}
              </span>
            </div>
            <h3 className="font-extrabold text-base text-[#103B2E]">{m.title}</h3>
            <p className="text-xs font-semibold text-[#145A42] mt-0.5">{m.audience}</p>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">{m.description}</p>
          </button>
        );
      })}
    </div>
  );
};
