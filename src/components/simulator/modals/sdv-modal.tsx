"use client";

import React, { useEffect } from "react";

interface SdvModalProps {
  onClose: () => void;
  onPrintSlip?: () => void;
  saleshdr?: string;
  salesdtl?: string;
  paydtl?: string;
  clerkName?: string;
  terminalId?: string;
  branchCode?: string;
  trxNumber?: string;
  dateLabel?: string;
  showGuidedCue?: boolean;
}

export function SdvModal({
  onClose,
  saleshdr = "7,973.61",
  salesdtl = "7,973.61",
  paydtl = "7,973.61",
  clerkName = "Jan Angela",
  terminalId = "0004",
  branchCode = "2999",
  trxNumber = "0511202629990004002820",
  dateLabel,
  showGuidedCue = false,
}: SdvModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || (e.altKey && (e.key === "b" || e.key === "B"))) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const resolvedDate =
    dateLabel ||
    new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });

  return (
    <div className="w-full flex-1 flex flex-col font-sans bg-white min-h-[500px] select-none">
      {/* 1. POS HEADER BAR */}
      <div className="bg-[#BCC4CC] border-b border-gray-400 px-4 py-1 flex items-center justify-between text-[11px] font-mono text-gray-900 border-t border-t-white flex-shrink-0 h-7 select-none w-full">
        <span><span className="font-bold">Trx.:</span> {trxNumber}</span>
        <span><span className="font-bold">Clerk:</span> {clerkName}</span>
        <span><span className="font-bold">Str No.:</span> {branchCode}</span>
        <span><span className="font-bold">Reg No.:</span> {terminalId}</span>
        <span className="font-bold">{resolvedDate}</span>
      </div>

      {/* 2. YELLOW BANNER */}
      <div className="bg-[#FFF275] border-b-2 border-gray-500 py-1.5 text-center font-bold text-lg text-gray-900 tracking-wider">
        Sales Data Verification
      </div>

      {/* 3. GREY TOTALS BAR */}
      <div className="bg-[#BCC4CC] border-b border-gray-400 py-1.5 text-center font-bold text-base text-black font-mono flex items-center justify-center flex-wrap">
        <span>Saleshdr = {saleshdr}&nbsp;&nbsp;Salesdtl = {salesdtl}&nbsp;&nbsp;Paydtl = {paydtl}</span>
        <span className="bg-emerald-700 text-white text-[11px] font-sans font-bold px-2 py-0.5 rounded uppercase ml-3">
          TALLY
        </span>
      </div>

      {/* 4. LIGHT CYAN TABLE HEADERS */}
      <div className="bg-[#67B8DE] border-b border-gray-400 px-6 py-1 text-xs font-bold text-gray-900 grid grid-cols-3 text-center uppercase tracking-wide">
        <span>Sales Header</span>
        <span>Sales Detail</span>
        <span>Pay Detail</span>
      </div>

      {/* 5. WHITE BODY WITH RED NOTIFICATION TEXT */}
      <div className="flex-1 bg-white flex flex-col items-center justify-center p-8">
        <div className="text-center font-bold text-red-600 text-lg leading-relaxed max-w-md">
          There&apos;s no missing OR. Please perform<br />
          Terminal/Z Reading.
        </div>
      </div>

      {/* 6. GREEN BOTTOM TOOLBAR */}
      <div className="bg-[#388E3C] border-t-2 border-black px-4 py-2 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className={`min-w-[130px] px-6 py-1.5 bg-[#D4D0C8] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] text-blue-900 font-extrabold text-xs shadow flex flex-col items-center cursor-pointer active:border-t-[#404040] active:border-l-[#404040] active:border-r-white active:border-b-white ${
            showGuidedCue ? "ring-4 ring-amber-400 animate-pulse" : ""
          }`}
        >
          <span className="font-black text-sm">CANCEL</span>
          <span className="text-[10px] text-gray-900">&lt;Alt-B&gt;</span>
        </button>
        {showGuidedCue && (
          <span className="bg-amber-300 text-slate-950 text-[11px] font-bold px-2.5 py-1 rounded border border-amber-500 shadow-sm">
            Press Alt+B / ESC
          </span>
        )}
      </div>
    </div>
  );
}
