import React, { useState } from 'react';
import { ArrowLeft, Award, Heart, Printer, Star, Trophy } from 'lucide-react';
import { StudentProgress, UserProfile } from '../types/qaidah';
import { SupportModal } from './SupportModal';

interface CertificateViewProps {
  user: UserProfile;
  progress: StudentProgress;
  onBack: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  user,
  progress,
  onBack,
}) => {
  const [supportOpen, setSupportOpen] = useState(false);
  const completedLevelNumbers: number[] = [];
  if (progress.finalTestResult?.passed) completedLevelNumbers.push(1);
  for (let n = 2; n <= 20; n++) {
    const id = `level-${String(n).padStart(2, '0')}`;
    if (progress.levelsProgress?.[id]?.finalTestResult?.passed) {
      completedLevelNumbers.push(n);
    }
  }

  const studentName = user.fullName?.trim() || 'Student';
  const today = new Date().toLocaleDateString();

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between print:hidden">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#145A42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow"
        >
          <Printer className="w-4 h-4" /> Print / Save PDF
        </button>
      </div>

      {/* Emerald & Gold Certificate Card */}
      <div className="bg-white rounded-3xl border-4 border-[#D6AD55] shadow-xl overflow-hidden">
        <div className="bg-gradient-to-br from-[#145A42] to-[#103B2E] text-white p-8 text-center relative">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border-2 border-[#D6AD55] flex items-center justify-center mx-auto mb-3">
            <Award className="w-9 h-9 text-[#D6AD55]" />
          </div>
          <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#D6AD55]">
            Qaidah Perfect • Qurani Qaidah
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold mt-2">
            Certificate of Achievement
          </h1>
        </div>

        <div className="p-8 sm:p-10 text-center space-y-6">
          <p className="text-sm text-slate-600 font-medium">
            This certificate is proudly awarded to
          </p>

          <div className="text-3xl sm:text-4xl font-extrabold text-[#103B2E] border-b-2 border-[#D6AD55]/60 inline-block pb-2 px-6">
            {studentName}
          </div>

          <p className="text-sm sm:text-base text-slate-700 max-w-xl mx-auto leading-relaxed">
            For dedication, enthusiasm, and achieving{' '}
            <strong className="text-[#145A42]">{progress.stars} Stars ⭐</strong> in the{' '}
            <strong>Qurani Qaidah</strong> interactive learning program.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mx-auto pt-2">
            <div className="bg-[#F7F9F6] border border-emeraldBrand/15 rounded-2xl p-4">
              <div className="text-xs text-slate-500 font-semibold flex items-center justify-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-[#145A42]" /> Levels Completed
              </div>
              <div className="text-lg font-extrabold text-[#103B2E] mt-1">
                {completedLevelNumbers.length > 0
                  ? `${completedLevelNumbers.length} / 20`
                  : 'Level 01 (In Progress)'}
              </div>
              {completedLevelNumbers.length > 0 && (
                <div className="text-[11px] font-bold text-[#145A42] mt-0.5">
                  Levels: {completedLevelNumbers.map((n) => String(n).padStart(2, '0')).join(', ')}
                </div>
              )}
            </div>

            <div className="bg-[#F7F9F6] border border-emeraldBrand/15 rounded-2xl p-4">
              <div className="text-xs text-slate-500 font-semibold flex items-center justify-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#D6AD55] fill-current" /> Stars Earned
              </div>
              <div className="text-lg font-extrabold text-[#D6AD55] mt-1">
                {progress.stars} ⭐
              </div>
            </div>

            <div className="bg-[#F7F9F6] border border-emeraldBrand/15 rounded-2xl p-4">
              <div className="text-xs text-slate-500 font-semibold">Total Points</div>
              <div className="text-lg font-extrabold text-[#145A42] mt-1">
                {progress.totalPoints} pts
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Issued: {today}</div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 pt-4 border-t border-slate-100">
            Note: Practical Quranic reading under a qualified Qaidah teacher remains essential.
          </p>
        </div>
      </div>

      {/* Gentle Optional Parent Support Card (hidden on print) */}
      <div className="print:hidden bg-gradient-to-r from-rose-50 to-amber-50/70 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-center sm:text-left">
          <div className="text-xs font-extrabold text-[#103B2E]">
            MashaAllah! Kya aapke bacche ko Qaidah Perfect pasand aaya?
          </div>
          <p className="text-[11px] text-slate-600 mt-0.5">
            Yeh app 100% Free hai. Agar aap is project ko aage badhane mein madad karna chahein toh optional Hadiyah / UPI support kar sakte hain.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          className="inline-flex items-center gap-1.5 bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-extrabold px-4 py-2.5 rounded-xl shrink-0 shadow-sm"
        >
          <Heart className="w-3.5 h-3.5 fill-current text-rose-300" />
          <span>Support via UPI</span>
        </button>
      </div>

      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  );
};
