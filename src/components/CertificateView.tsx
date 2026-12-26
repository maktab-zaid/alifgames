import React, { useRef, useState } from 'react';
import { ArrowLeft, Award, Download, Heart, Pencil, Printer, Star, Trophy } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { LearningMode, StudentProgress, UserProfile } from '../types/qaidah';
import { SupportModal } from './SupportModal';

interface CertificateViewProps {
  user: UserProfile;
  learningMode?: LearningMode;
  progress: StudentProgress;
  onBack: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  user,
  learningMode = 'kids',
  progress,
  onBack,
}) => {
  const [supportOpen, setSupportOpen] = useState(false);
  const [editableName, setEditableName] = useState(user.fullName?.trim() || 'Student');
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef<HTMLDivElement | null>(null);

  const completedLevelNumbers: number[] = [];
  if (progress.finalTestResult?.passed) completedLevelNumbers.push(1);
  for (let n = 2; n <= 50; n++) {
    const id = `level-${String(n).padStart(2, '0')}`;
    if (progress.levelsProgress?.[id]?.finalTestResult?.passed) {
      completedLevelNumbers.push(n);
    }
  }
  const modeLabel =
    learningMode === 'advanced'
      ? 'Advanced Mode'
      : learningMode === 'standard'
      ? 'Standard Mode'
      : 'Kids Mode';

  const displayName = editableName.trim() || 'Student';
  const today = new Date().toLocaleDateString();

  const handleDownloadA4Pdf = async () => {
    if (!certRef.current || downloading) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
      const imgW = canvas.width * ratio;
      const imgH = canvas.height * ratio;
      const offsetX = (pageWidth - imgW) / 2;
      const offsetY = (pageHeight - imgH) / 2;
      pdf.addImage(imgData, 'PNG', offsetX, offsetY, imgW, imgH);
      const safeFile = displayName.replace(/[^a-zA-Z0-9_-]+/g, '-');
      pdf.save(`Qaidah-Perfect-Certificate-${safeFile}.pdf`);
    } catch {
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 py-3">
      {/* Top Controls + Editable Name */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
        <button
          onClick={onBack}
          className="btn-3d w-8 h-8 rounded-full bg-white/95 hover:bg-amber-50 text-[#103B2E] border-2 border-[#D6AD55] border-b-[#8b6819] flex items-center justify-center shrink-0 self-start sm:self-auto"
          title="Back to Achievements"
          aria-label="Back to Achievements"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 bg-[#F7F9F6] border border-slate-200 rounded-xl px-2.5 py-1.5">
            <Pencil className="w-3.5 h-3.5 text-[#145A42]" />
            <input
              type="text"
              value={editableName}
              onChange={(e) => setEditableName(e.target.value)}
              placeholder="Certificate Name"
              aria-label="Edit Certificate Name"
              className="text-xs font-bold text-[#103B2E] bg-transparent focus:outline-none w-36 sm:w-44"
            />
          </div>

          <button
            type="button"
            onClick={handleDownloadA4Pdf}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 bg-[#145A42] hover:bg-[#103B2E] text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow transition disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? 'Generating PDF...' : 'Download A4 PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#103B2E] text-xs font-bold px-3 py-2 rounded-xl"
            title="Print"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Royal A4 Landscape Emerald & Gold Certificate */}
      <div
        ref={certRef}
        className="bg-white rounded-3xl border-[6px] border-[#D6AD55] shadow-xl overflow-hidden relative p-3 sm:p-5"
      >
        <div className="border-2 border-[#145A42]/40 rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#103B2E] via-[#145A42] to-[#103B2E] text-white px-6 py-6 text-center relative">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border-2 border-[#D6AD55] flex items-center justify-center mx-auto mb-2.5">
              <Award className="w-8 h-8 text-[#D6AD55]" />
            </div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#D6AD55]">
              Qaidah Perfect • Qurani Qaidah
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold mt-1 tracking-tight">
              Certificate of Achievement
            </h1>
          </div>

          <div className="bg-gradient-to-b from-white to-[#f7faf7] px-6 py-7 sm:px-10 sm:py-8 text-center space-y-5">
            <p className="text-xs sm:text-sm text-slate-600 font-semibold uppercase tracking-widest">
              This Certificate is Proudly Presented To
            </p>

            <div className="text-3xl sm:text-5xl font-extrabold text-[#103B2E] border-b-2 border-[#D6AD55] inline-block pb-2 px-8">
              {displayName}
            </div>

            <p className="text-xs sm:text-base text-slate-700 max-w-2xl mx-auto leading-relaxed">
              For dedication, effort, and earning{' '}
              <strong className="text-[#145A42]">{progress.stars} Stars ⭐</strong> in the{' '}
              <strong>Qaidah Perfect – {modeLabel} (Levels 01–50)</strong> learning program.
            </p>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto pt-1">
              <div className="bg-white border border-[#D6AD55]/50 rounded-2xl p-3 sm:p-4 shadow-sm">
                <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-[#145A42]" /> Levels Completed
                </div>
                <div className="text-base sm:text-xl font-extrabold text-[#103B2E] mt-1">
                  {completedLevelNumbers.length > 0
                    ? `${completedLevelNumbers.length} / 50`
                    : 'Level 01'}
                </div>
                {completedLevelNumbers.length > 0 && (
                  <div className="text-[10px] font-bold text-[#145A42] mt-0.5 truncate">
                    #{completedLevelNumbers.map((n) => String(n).padStart(2, '0')).join(', ')}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#D6AD55]/50 rounded-2xl p-3 sm:p-4 shadow-sm">
                <div className="text-[11px] text-slate-500 font-semibold flex items-center justify-center gap-1">
                  <Star className="w-3.5 h-3.5 text-[#D6AD55] fill-current" /> Stars Earned
                </div>
                <div className="text-base sm:text-xl font-extrabold text-[#D6AD55] mt-1">
                  {progress.stars} ⭐
                </div>
              </div>

              <div className="bg-white border border-[#D6AD55]/50 rounded-2xl p-3 sm:p-4 shadow-sm">
                <div className="text-[11px] text-slate-500 font-semibold">Total Points</div>
                <div className="text-base sm:text-xl font-extrabold text-[#145A42] mt-1">
                  {progress.totalPoints} pts
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{today}</div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-500">
              <span>Issued by Qaidah Perfect • https://alif.webnora.online</span>
              <span className="font-bold text-[#145A42]">
                Designed &amp; Developed by Qureshi Mohammad Arbaz
              </span>
            </div>
          </div>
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
