import React from 'react';

/**
 * Minimal, elegant Footer Credit & Personal Developer Branding.
 * Preserves Qaidah Perfect / QURANI QAIDAH as the primary brand.
 * Uses unaltered original profile image with full-face framing.
 */
export const FooterCredit: React.FC = () => {
  return (
    <footer className="mt-6 border-t border-emeraldBrand/15 bg-white/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Main Brand Attribution (Remains Primary) */}
        <div className="text-left">
          <div className="text-xs font-extrabold tracking-wide text-[#103B2E]">
            Qaidah Perfect <span className="text-[#D6AD55]">•</span> Qurani Qaidah
          </div>
          <p className="text-[11px] text-slate-500">
            Interactive Quranic Arabic Learning Platform
          </p>
        </div>

        {/* Compact Developer Credit Pill on the Side */}
        <div className="flex items-center gap-2.5 bg-[#F7F9F6] border border-[#D6AD55]/45 rounded-full py-1.5 px-3 shadow-sm ml-auto">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-[#D6AD55] bg-white shrink-0">
            <img
              src="/images/developer-arbaz.jpg"
              alt="Qureshi Mohammad Arbaz"
              className="w-full h-full object-cover object-[50%_26%]"
            />
          </div>

          <div className="text-left leading-tight min-w-0">
            <div className="text-[9px] uppercase tracking-wider font-semibold text-[#145A42]">
              Designed &amp; Developed by
            </div>
            <div className="text-xs font-extrabold text-[#103B2E] truncate">
              Qureshi Mohammad Arbaz
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
