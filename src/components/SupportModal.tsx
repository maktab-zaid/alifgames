import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Heart, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export const SUPPORT_UPI_ID = '8849100903@kotakbank';
const PAYEE_NAME = 'Qureshi Mohammad Arbaz';

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESET_AMOUNTS = [51, 101, 251, 501];

export const SupportModal: React.FC<SupportModalProps> = ({ open, onClose }) => {
  const [selectedAmount, setSelectedAmount] = useState<number | ''>(101);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const amountParam =
    typeof selectedAmount === 'number' && selectedAmount > 0 ? `&am=${selectedAmount}` : '';
  const upiLink = `upi://pay?pa=${encodeURIComponent(SUPPORT_UPI_ID)}&pn=${encodeURIComponent(
    PAYEE_NAME
  )}&tn=${encodeURIComponent('Qaidah Perfect Project Support')}&cu=INR${amountParam}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_UPI_ID);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border-2 border-[#D6AD55] max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-1">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <h3 className="text-lg font-extrabold text-[#103B2E]">
            Support Qaidah Perfect
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Yeh platform sabhi bacchon ke liye <strong>100% Free &amp; Ad-Free</strong> hai. Aapka
            optional Hadiyah / support server aur naye levels (22–50) banane mein madad karta hai.
          </p>
        </div>

        {/* Amount Presets */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-slate-500 text-center">
            Select Support Amount (Optional)
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {PRESET_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setSelectedAmount(amt)}
                className={`py-1.5 rounded-xl text-xs font-extrabold border transition ${
                  selectedAmount === amt
                    ? 'bg-[#145A42] text-white border-[#145A42]'
                    : 'bg-slate-50 text-[#103B2E] border-slate-200 hover:border-[#145A42]'
                }`}
              >
                ₹{amt}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedAmount('')}
              className={`py-1.5 rounded-xl text-[11px] font-extrabold border transition ${
                selectedAmount === ''
                  ? 'bg-[#145A42] text-white border-[#145A42]'
                  : 'bg-slate-50 text-[#103B2E] border-slate-200 hover:border-[#145A42]'
              }`}
            >
              Any
            </button>
          </div>
        </div>

        {/* QR Code */}
        <div className="bg-[#F7F9F6] rounded-2xl border border-slate-200 p-4 flex flex-col items-center gap-2">
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-sm">
            <QRCodeSVG value={upiLink} size={148} level="M" />
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Scan with GPay, PhonePe, Paytm or any UPI App
          </span>
        </div>

        {/* Copy UPI ID */}
        <div className="flex items-center justify-between gap-2 bg-emerald-50/70 border border-emerald-200 rounded-xl px-3 py-2">
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-[#145A42] uppercase">UPI ID</div>
            <div className="text-xs font-extrabold text-[#103B2E] truncate">{SUPPORT_UPI_ID}</div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 bg-white border border-emerald-300 text-[#145A42] text-xs font-bold px-3 py-1.5 rounded-lg shrink-0 hover:bg-emerald-50"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy
              </>
            )}
          </button>
        </div>

        {/* Direct Mobile UPI App Pay Button */}
        <a
          href={upiLink}
          className="w-full inline-flex items-center justify-center gap-2 bg-[#145A42] hover:bg-[#103B2E] text-white font-extrabold text-sm py-3 rounded-xl shadow transition"
        >
          <span>
            Pay {typeof selectedAmount === 'number' && selectedAmount > 0 ? `₹${selectedAmount} ` : ''}
            via UPI App
          </span>
          <ExternalLink className="w-4 h-4" />
        </a>

        <p className="text-[10px] text-center text-slate-400">
          Voluntary project support to {PAYEE_NAME} • No subscription or forced fee.
        </p>
      </div>
    </div>
  );
};
