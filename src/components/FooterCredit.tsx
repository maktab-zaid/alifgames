import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { SupportModal } from './SupportModal';

/**
 * Minimal, centered Footer Credit & Personal Developer Branding + Optional UPI Support.
 */
export const FooterCredit: React.FC = () => {
  const [supportOpen, setSupportOpen] = useState(false);

  return (
    <>
      <footer className="mt-4 border-t border-emeraldBrand/15 bg-white/95 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-col items-center justify-center text-center gap-2">
          {/* Main Brand Attribution (Centered) */}
          <div>
            <div className="text-xs font-extrabold tracking-wide text-[#103B2E]">
              Qaidah Perfect <span className="text-[#D6AD55]">•</span> Qurani Qaidah
            </div>
            <p className="text-[10px] text-slate-500">
              Interactive Quranic Arabic Learning Platform
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {/* Compact Centered Developer Credit Pill with Full-Face+Hair Circular Photo */}
            <div className="inline-flex items-center gap-2.5 bg-[#F7F9F6] border border-[#D6AD55]/45 rounded-full py-1 px-3 shadow-sm">
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#D6AD55] bg-white shrink-0 flex items-center justify-center">
                <img
                  src="/images/developer-arbaz.jpg"
                  alt="Qureshi Mohammad Arbaz"
                  className="w-full h-full object-contain object-top"
                />
              </div>

              <div className="text-left leading-tight">
                <div className="text-[9px] uppercase tracking-wider font-semibold text-[#145A42]">
                  Designed &amp; Developed by
                </div>
                <div className="text-[11px] font-extrabold text-[#103B2E]">
                  Qureshi Mohammad Arbaz
                </div>
              </div>
            </div>

            {/* Optional Voluntary UPI Support Button */}
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-full py-1.5 px-3 text-[11px] font-extrabold shadow-sm transition"
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>Support Project (UPI)</span>
            </button>
          </div>
        </div>
      </footer>

      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
    </>
  );
};
