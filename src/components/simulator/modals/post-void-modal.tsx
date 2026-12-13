"use client";

import React, { useState, useEffect, useMemo } from "react";
import { formatCurrency } from "@/lib/utils";

export interface PostVoidTransactionOption {
  trxNumber: string;
  dateStr: string;
  timeStr?: string;
  regNo: string;
  clerkName: string;
  totalAmount: number;
  tenderAmount?: number;
  changeAmount?: number;
  tenderMethod?: string;
  items?: Array<{
    sku: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
}

interface PostVoidModalProps {
  currentOrNumber: string;
  clerkName?: string;
  terminalId?: string;
  branchCode?: string;
  completedTransactions?: PostVoidTransactionOption[];
  onAuthorizeOverride?: () => void;
  onConfirm: (data: { orNumber: string; reason: string }) => void;
  onCancel: () => void;
}

const POST_VOID_REASONS = [
  "Wrong price",
  "Wrong Author",
  "Wrong size",
  "Exchange",
  "Wrong product",
  "Changed Mind",
  "Double Purchase",
  "Wrong color",
  "Wrong edition",
  "Wrong title",
];

export function PostVoidModal({
  currentOrNumber,
  clerkName = "Cashier",
  terminalId = "0003",
  branchCode = "2999",
  completedTransactions = [],
  onAuthorizeOverride,
  onConfirm,
  onCancel,
}: PostVoidModalProps) {
  const [step, setStep] = useState<"OVERRIDE" | "SELECT_OR" | "CONFIRM_REASON">("OVERRIDE");
  const [managerUsername, setManagerUsername] = useState("admin");
  const [managerPassword, setManagerPassword] = useState("1234");
  const [authError, setAuthError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedReason, setSelectedReason] = useState("Wrong product");

  const todayInfo = useMemo(() => {
    const today = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const headerDate = `${today.getFullYear()}-${months[today.getMonth()]}-${String(today.getDate()).padStart(2, "0")}`;
    const isoDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const timeStr = today.toLocaleTimeString("en-GB", { hour12: false });
    return { headerDate, isoDate, timeStr };
  }, []);

  const txList: PostVoidTransactionOption[] = useMemo(() => {
    if (completedTransactions.length > 0) return completedTransactions;
    return [
      {
        trxNumber: currentOrNumber || "0216202629990003000654",
        dateStr: todayInfo.isoDate,
        timeStr: todayInfo.timeStr,
        regNo: terminalId,
        clerkName,
        totalAmount: 2990.0,
        tenderAmount: 3000.0,
        changeAmount: 10.0,
        tenderMethod: "Cash",
        items: [
          {
            sku: "585",
            description: "PHO PRKR RBALL POINT",
            quantity: 1,
            unitPrice: 2990.0,
            total: 2990.0,
          },
        ],
      },
    ];
  }, [completedTransactions, currentOrNumber, todayInfo, terminalId, clerkName]);

  const activeTx = txList[selectedIndex] || txList[0];

  const handleOverrideSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (managerPassword === "9999" || managerPassword === "1234" || managerPassword.length >= 4) {
      setAuthError("");
      onAuthorizeOverride?.();
      setStep("SELECT_OR");
    } else {
      setAuthError("Invalid Manager credentials.");
    }
  };

  const handleSelectOrProceed = () => {
    if (!activeTx) return;
    setStep("CONFIRM_REASON");
  };

  const handleFinalConfirm = () => {
    if (!activeTx) return;
    onConfirm({
      orNumber: activeTx.trxNumber,
      reason: selectedReason || "Wrong product",
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || (e.altKey && e.key.toLowerCase() === "b")) {
        e.preventDefault();
        if (step === "CONFIRM_REASON") {
          setStep("SELECT_OR");
        } else {
          onCancel();
        }
        return;
      }

      if (step === "SELECT_OR") {
        if (e.key === "ArrowDown" || e.key === "F12") {
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, txList.length - 1));
        } else if (e.key === "ArrowUp" || e.key === "F11") {
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
        } else if ((e.altKey && e.key === "Enter") || e.key === "Enter") {
          e.preventDefault();
          handleSelectOrProceed();
        }
      } else if (step === "CONFIRM_REASON") {
        if ((e.altKey && e.key === "Enter") || (e.key === "Enter" && (e.target as HTMLElement)?.tagName !== "SELECT")) {
          e.preventDefault();
          handleFinalConfirm();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <div className="flex min-h-0 w-full flex-1 select-none flex-col overflow-hidden bg-white font-sans">
      {/* Dynamic POS Header */}
      <div className="bg-[#BCC4CC] border-b border-gray-400 px-4 py-1 flex items-center justify-between text-[11px] font-mono text-gray-900 border-t border-t-white flex-shrink-0 h-7 w-full">
        <span><span className="font-bold">Trx.:</span> {currentOrNumber}</span>
        <span><span className="font-bold">Clerk:</span> {clerkName}</span>
        <span><span className="font-bold">Str No.:</span> {branchCode}</span>
        <span><span className="font-bold">Reg No.:</span> {terminalId}</span>
        <span className="font-bold">{todayInfo.headerDate}</span>
      </div>

      {/* STEP 1: IN-PLACE MANAGER OVERRIDE */}
      {step === "OVERRIDE" && (
        <>
          <div className="bg-[#FFF275] h-7 w-full border-b border-gray-400 flex-shrink-0" />
          <div className="flex-1 flex items-center justify-center bg-[#ECE9D8] p-4">
            <form
              onSubmit={handleOverrideSubmit}
              className="w-[340px] bg-[#D4D0C8] border-4 border-[#228B22] shadow-xl font-sans"
            >
              <div className="bg-[#228B22] text-white py-1 px-3 text-center font-bold text-sm uppercase tracking-wide">
                MANAGER OVERRIDE
              </div>
              <div className="p-4 space-y-2.5 text-center">
                <p className="text-[11px] text-gray-800 font-semibold leading-snug">
                  Sorry, you dont have permission to do this operation. Please perform Manager Override
                </p>
                <div>
                  <input
                    type="text"
                    value={managerUsername}
                    onChange={(e) => setManagerUsername(e.target.value)}
                    className="w-full bg-white border border-gray-500 px-2 py-1 text-center font-mono font-bold text-xs text-gray-900 shadow-inner focus:outline-none focus:ring-1 focus:ring-green-600"
                  />
                  <div className="text-[11px] text-gray-700 mt-0.5">Username</div>
                </div>
                <div>
                  <input
                    type="text"
                    style={{ WebkitTextSecurity: "disc" } as React.CSSProperties}
                    autoComplete="off"
                    value={managerPassword}
                    onChange={(e) => setManagerPassword(e.target.value)}
                    autoFocus
                    className="w-full bg-white border border-gray-500 px-2 py-1 text-center font-mono font-bold text-xs text-gray-900 shadow-inner focus:outline-none focus:ring-1 focus:ring-green-600"
                  />
                  <div className="text-[11px] text-gray-700 mt-0.5">Password</div>
                </div>
                {authError && (
                  <div className="text-[11px] font-bold text-red-700">{authError}</div>
                )}
                <div className="grid grid-cols-2 gap-1 pt-1">
                  <button
                    type="submit"
                    className="py-1 bg-[#D4D0C8] hover:bg-[#E2E0DC] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] text-black font-bold text-xs cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={onCancel}
                    className="py-1 bg-[#D4D0C8] hover:bg-[#E2E0DC] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] text-black font-bold text-xs cursor-pointer"
                  >
                    No
                  </button>
                </div>
              </div>
            </form>
          </div>
          <div className="h-6 bg-[#388E3C] border-t-2 border-black flex-shrink-0" />
        </>
      )}

      {/* STEP 2: POST VOID - SELECT TRANSACTION */}
      {step === "SELECT_OR" && (
        <>
          <div className="bg-[#FFF275] border-b-2 border-gray-500 py-1 text-center font-sans text-sm font-black uppercase tracking-wide text-gray-900 flex-shrink-0">
            POST VOID
          </div>

          <div className="flex h-[46px] flex-shrink-0 items-stretch border-b-2 border-gray-400 bg-[#C2CAD0]">
            <div className="flex items-stretch border-r border-gray-400">
              <button
                type="button"
                onClick={() => setSelectedIndex((prev) => Math.max(0, prev - 1))}
                className="flex w-[54px] flex-col items-center justify-center border-r border-gray-400 bg-[#D2D7DF] p-1 hover:bg-[#E2E6EC] cursor-pointer"
              >
                <span className="mb-0.5 h-0 w-0 border-x-[7px] border-b-[10px] border-x-transparent border-b-[#16A34A]" />
                <span className="text-[10px] font-bold text-gray-900">F11</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedIndex((prev) => Math.min(txList.length - 1, prev + 1))}
                className="flex w-[54px] flex-col items-center justify-center border-r border-gray-400 bg-[#D2D7DF] p-1 hover:bg-[#E2E6EC] cursor-pointer"
              >
                <span className="mb-0.5 h-0 w-0 border-x-[7px] border-t-[10px] border-x-transparent border-t-[#16A34A]" />
                <span className="text-[10px] font-bold text-gray-900">F12</span>
              </button>
              <div className="flex w-[54px] flex-col items-center justify-center border-r border-gray-400 bg-[#D2D7DF] p-1 opacity-60">
                <span className="text-[10px] font-bold text-gray-900">Help</span>
                <span className="text-[9px] font-mono text-gray-700">F1</span>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center px-4">
              <span className="text-sm font-bold text-gray-900">Select transaction:</span>
            </div>
          </div>

          {/* Transaction Table */}
          <div className="grid grid-cols-12 border-b border-gray-400 bg-[#B8C2CC] px-2 py-1 text-[11px] font-bold text-gray-900 flex-shrink-0">
            <span className="col-span-1">LN</span>
            <span className="col-span-2">Date</span>
            <span className="col-span-2 text-center">Reg No.</span>
            <span className="col-span-3">Trx No.</span>
            <span className="col-span-2">Clerk</span>
            <span className="col-span-2 text-right">Total</span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto bg-white font-mono text-xs">
            {txList.map((tx, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={tx.trxNumber + idx}
                  onClick={() => setSelectedIndex(idx)}
                  onDoubleClick={() => {
                    setSelectedIndex(idx);
                    setStep("CONFIRM_REASON");
                  }}
                  className={`grid grid-cols-12 px-2 py-1.5 cursor-pointer border-b border-gray-200 font-bold ${
                    isSelected
                      ? "bg-[#9ACD32] text-[#CC0000]"
                      : "text-gray-900 hover:bg-blue-50"
                  }`}
                >
                  <span className="col-span-1">{idx + 1}</span>
                  <span className="col-span-2">{tx.dateStr}</span>
                  <span className="col-span-2 text-center">{tx.regNo}</span>
                  <span className="col-span-3 truncate">{tx.trxNumber}</span>
                  <span className="col-span-2 truncate">{tx.clerkName}</span>
                  <span className="col-span-2 text-right">
                    {tx.totalAmount.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Green Bottom Bar */}
          <div className="flex flex-shrink-0 items-center justify-center gap-4 border-t-2 border-black bg-[#388E3C] px-4 py-2">
            <button
              type="button"
              onClick={handleSelectOrProceed}
              className="min-w-[140px] cursor-pointer border-2 border-b-[#404040] border-l-white border-r-[#404040] border-t-white bg-[#D4D0C8] px-4 py-1 text-xs font-extrabold text-black shadow hover:bg-[#E2E0DC]"
            >
              OK &lt;Alt-Enter&gt;
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="min-w-[140px] cursor-pointer border-2 border-b-[#404040] border-l-white border-r-[#404040] border-t-white bg-[#D4D0C8] px-4 py-1 text-xs font-extrabold text-black shadow hover:bg-[#E2E0DC]"
            >
              CANCEL &lt;Alt-B&gt;
            </button>
          </div>
        </>
      )}

      {/* STEP 3: SELECT REASON & RECEIPT PREVIEW SPLIT SCREEN */}
      {step === "CONFIRM_REASON" && activeTx && (
        <>
          <div className="bg-[#FFF275] h-7 w-full border-b border-gray-400 flex-shrink-0" />
          <div className="flex-1 min-h-0 grid grid-cols-12 overflow-hidden">
            {/* Left Sky-Blue Reason & Confirmation Panel */}
            <div className="col-span-6 bg-[#66CCFF] p-5 flex flex-col items-center justify-center gap-6 border-r-2 border-gray-400">
              <div className="flex items-center gap-3 w-full max-w-[290px]">
                <label className="text-xs font-bold text-gray-900 whitespace-nowrap">
                  Select a Reason
                </label>
                <select
                  value={selectedReason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                  className="flex-1 bg-white border border-gray-600 px-2 py-1 text-xs font-semibold text-gray-900 shadow-inner focus:outline-none focus:ring-1 focus:ring-blue-700"
                >
                  {POST_VOID_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="w-full max-w-[290px] space-y-3">
                <div className="bg-[#C0C4C8] border border-gray-500 p-5 text-center shadow-inner">
                  <p className="text-xs font-extrabold text-gray-900 leading-snug">
                    Are you sure you want to Void this Transaction?
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleFinalConfirm}
                    className="py-1.5 bg-[#D4D0C8] hover:bg-[#E2E0DC] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] text-black font-bold text-xs cursor-pointer shadow"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("SELECT_OR")}
                    className="py-1.5 bg-[#D4D0C8] hover:bg-[#E2E0DC] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] text-black font-bold text-xs cursor-pointer shadow"
                  >
                    No
                  </button>
                </div>
              </div>
            </div>

            {/* Right Official Receipt Preview */}
            <div className="col-span-6 bg-white p-4 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto border-2 border-gray-400 bg-white p-4 font-mono text-[11px] text-gray-900 leading-relaxed shadow-inner">
                <div className="text-center space-y-0.5 mb-3">
                  <div className="font-bold">NATIONAL BOOK STORE EXPRESS</div>
                  <div>NBS BOOK EXPRESS, INC.</div>
                  <div>Store Branch: {branchCode}</div>
                  <div>VAT Registered TIN: 000-299-299-212</div>
                </div>
                <div className="flex justify-between text-[10px] border-t border-dashed border-gray-400 pt-1">
                  <span>{activeTx.dateStr}</span>
                  <span>{activeTx.timeStr || todayInfo.timeStr}</span>
                </div>
                <div className="text-[10px] space-y-0.5 mb-2">
                  <div>TrxNo : {activeTx.trxNumber}</div>
                  <div className="flex justify-between">
                    <span>Clerk : {activeTx.clerkName}</span>
                    <span>Term. No.: {activeTx.regNo}</span>
                  </div>
                </div>
                <div className="border-t border-dashed border-gray-400 py-1.5 space-y-1 text-[10px]">
                  {(activeTx.items || []).map((it, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between">
                        <span>
                          {it.quantity}  {it.sku} @ {it.unitPrice.toFixed(2)}
                        </span>
                        <span>{formatCurrency(it.total)} V</span>
                      </div>
                      <div className="pl-3 text-gray-700">{it.description}</div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-dashed border-gray-400 pt-1.5 space-y-0.5 text-[10px]">
                  <div className="flex justify-between">
                    <span>No. of Items</span>
                    <span>{(activeTx.items || []).reduce((s, i) => s + i.quantity, 0) || 1}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Amount Due</span>
                    <span>{formatCurrency(activeTx.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Change -&gt; {formatCurrency(activeTx.changeAmount ?? 0)}</span>
                    <span />
                  </div>
                  <div className="flex justify-between">
                    <span>{activeTx.tenderMethod || "Cash"}</span>
                    <span>{formatCurrency(activeTx.tenderAmount ?? activeTx.totalAmount)}</span>
                  </div>
                </div>
                <div className="text-center text-[10px] text-gray-600 mt-3 border-t border-dashed border-gray-400 pt-2">
                  Join Laking National for free!
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
