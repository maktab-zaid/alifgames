import React from 'react';
import { Eye, Volume2, VolumeX, Type, Sparkles } from 'lucide-react';
import { AccessibilitySettings } from '../types/qaidah';

interface AccessibilityBarProps {
  settings: AccessibilitySettings;
  onChange: (next: AccessibilitySettings) => void;
}

export const AccessibilityBar: React.FC<AccessibilityBarProps> = ({ settings, onChange }) => {
  return (
    <div className="bg-white rounded-2xl border border-emeraldBrand/15 px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
      <div className="flex items-center gap-2">
        <Type className="w-4 h-4 text-[#145A42]" />
        <span className="font-bold text-[#103B2E]">Arabic Size:</span>
        <input
          type="range"
          min={0.85}
          max={1.35}
          step={0.05}
          value={settings.arabicScale}
          onChange={(e) => onChange({ ...settings, arabicScale: parseFloat(e.target.value) })}
          className="accent-[#145A42] w-24"
          aria-label="Arabic letter size"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange({ ...settings, muted: !settings.muted })}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border transition ${
            settings.muted
              ? 'bg-amber-50 text-amber-800 border-amber-300'
              : 'bg-[#E9F5EE] text-[#145A42] border-[#145A42]/30'
          }`}
        >
          {settings.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span>{settings.muted ? 'Muted' : 'Voice ON'}</span>
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.volume}
          onChange={(e) => onChange({ ...settings, volume: parseFloat(e.target.value) })}
          className="accent-[#145A42] w-20"
          aria-label="Audio volume"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange({ ...settings, highContrast: !settings.highContrast })}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border transition ${
            settings.highContrast
              ? 'bg-[#103B2E] text-white border-[#103B2E]'
              : 'bg-[#F7F9F6] text-[#202A25] border-slate-200'
          }`}
        >
          <Eye className="w-3.5 h-3.5" /> High Contrast
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...settings, reducedMotion: !settings.reducedMotion })}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border transition ${
            settings.reducedMotion
              ? 'bg-[#103B2E] text-white border-[#103B2E]'
              : 'bg-[#F7F9F6] text-[#202A25] border-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Reduced Motion
        </button>
      </div>
    </div>
  );
};
