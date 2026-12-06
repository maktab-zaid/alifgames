import React from 'react';

/**
 * Minimal, elegant Footer Credit & Personal Developer Branding.
 * Preserves Qaidah Perfect / QURANI QAIDAH as the primary brand.
 * Uses unaltered original profile image with full-face framing.
 */
export const FooterCredit: React.FC = () => {
  return (
    <footer className="mt-10 border-t border-emeraldBrand/15 bg-white/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Main Brand Attribution (Remains Primary) */}
        <div className="text-center sm:text-left">
          <div className="text-xs font-extrabold tracking-wide text-[#103B2E]">
            Qaidah Perfect <span className="text-[#D6AD55]">•</span> Qurani Qaidah
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Interactive Quranic Arabic Learning Platform
          </p>
        </div>

        {/* Developer Credit Section */}
        <div className="flex items-center gap-3 bg-[#F7F9F6] border border-[#D6AD55]/45 rounded-2xl py-2 px-3.5 shadow-sm max-w-full">
          {/* Original Unaltered Circular Profile Photo with Full Face & Beard Framing */}
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-[#D6AD55] bg-white shrink-0 shadow-sm">
            <img
              src="/images/developer-arbaz.jpg"
              alt="Qureshi Mohammad Arbaz"
              className="w-full h-full object-cover object-[50%_26%]"
            />
          </div>

          {/* Elegant Personal Brand Initials Logo (QMA) */}
          <div
            className="w-8 h-8 rounded-lg bg-[#103B2E] border border-[#D6AD55]/80 flex items-center justify-center shrink-0 shadow-inner"
            title="QMA"
            aria-hidden="true"
          >
            <svg viewBox="0 0 32 32" className="w-5 h-5">
              <polygon
                points="16,2 26,6 30,16 26,26 16,30 6,26 2,16 6,6"
                fill="none"
                stroke="#D6AD55"
                strokeWidth="1.5"
              />
              <text
                x="16"
                y="19.5"
                textAnchor="middle"
                fill="#D6AD55"
                fontSize="9.5"
                fontWeight="800"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                QMA
              </text>
            </svg>
          </div>

          {/* Credit Text */}
          <div className="text-left leading-tight min-w-0">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-[#145A42]">
              Designed &amp; Developed by
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-[#103B2E] truncate">
              Qureshi Mohammad Arbaz
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
