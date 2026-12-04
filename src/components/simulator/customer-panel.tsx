import React, { useMemo } from "react";
import { PracticalExamCase, ExamCustomerEvent } from "@/data/practical-exam";
import { ScrollableTray } from "./scrollable-tray";
import {
  User,
  Clock,
  AlertTriangle,
  Banknote,
  CreditCard,
  QrCode,
  ShoppingBag,
  Info,
  Coins,
  MessageSquare,
} from "lucide-react";

interface ActionLogEntry {
  action: string;
  data?: string | number;
  timestamp: number;
}

interface CustomerPanelProps {
  currentCase: PracticalExamCase;
  caseIndex: number;
  totalCases: number;
  remainingSeconds: number | null;
  onFinishCase?: () => void;
  canFinishCase?: boolean;
  hasSuspendedTrx?: boolean;
  isKeyboardOpen?: boolean;
  actionLog?: ActionLogEntry[];
  isTouchDevice?: boolean;
}

// Event Trigger Aliases
const TRIGGER_ALIASES: Record<string, string[]> = {
  CONFIRM_SUSPEND: ["CONFIRM_SUSPEND", "SUSPEND"],
  SDV_CHECK: ["SDV_CHECK", "TRIGGER_SDV", "CLOSE_SDV"],
  READING_Y: ["READING_Y", "TRIGGER_Y_READING", "PRINT_Y_READING"],
  READING_Z: ["READING_Z", "TRIGGER_Z_READING", "PRINT_Z_READING"],
  SCAN_VOID_SKU: ["SCAN_VOID_SKU", "CONFIRM_VOID_ITEM", "VOID_ITEM_CONFIRMED"],
};

function isEventUnlocked(
  ev: ExamCustomerEvent,
  actionLog: ActionLogEntry[],
  hasSuspendedTrx?: boolean
): boolean {
  if (!ev.triggerAfterAction) return true;
  if (ev.triggerAfterAction === "CONFIRM_SUSPEND" && hasSuspendedTrx) {
    return true;
  }
  const allowed = TRIGGER_ALIASES[ev.triggerAfterAction] || [ev.triggerAfterAction];
  const requiredCount = ev.triggerAfterCount ?? 1;
  const matchedCount = actionLog.filter((entry) => allowed.includes(entry.action)).length;
  return matchedCount >= requiredCount;
}

export function CustomerPanel({
  currentCase,
  caseIndex,
  totalCases,
  remainingSeconds,
  hasSuspendedTrx,
  isKeyboardOpen = false,
  actionLog = [],
  isTouchDevice = false,
}: CustomerPanelProps) {
  const formatTime = (secs: number | null) => {
    if (secs === null) return "--:--";
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const isTimeCritical = remainingSeconds !== null && remainingSeconds < 120;

  // Progressive Unlocked Events
  const unlockedEvents = useMemo(() => {
    const result: ExamCustomerEvent[] = [];
    for (const ev of currentCase.events) {
      if (isEventUnlocked(ev, actionLog, hasSuspendedTrx)) {
        result.push(ev);
      } else {
        break;
      }
    }
    return result.length > 0 ? result : currentCase.events.slice(0, 1);
  }, [currentCase.events, actionLog, hasSuspendedTrx]);

  const activeEvent = unlockedEvents[unlockedEvents.length - 1] || currentCase.events[0];
  const activeQuote = activeEvent?.say || currentCase.customerQuote;
  const stageNumber = unlockedEvents.length;
  const totalStages = currentCase.events.length;

  const isRedeemingCoins =
    (currentCase.id === "case-sulit-coins" ||
      currentCase.milestones.some((m) => m.action === "REDEEM_SULIT_COINS")) &&
    unlockedEvents.some((ev) => Boolean(ev.tender));

  const handedItems = unlockedEvents.flatMap((ev, evIdx) =>
    (ev.hands || []).map((item, itIdx) => (
      <div
        key={`item-${evIdx}-${itIdx}`}
        className="bg-gray-800 border border-emerald-500/80 rounded px-2 py-0.5 flex items-center gap-x-1.5 text-gray-200 shadow-sm shrink-0 whitespace-nowrap text-[11px] sm:text-xs"
      >
        <ShoppingBag className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="text-emerald-300 font-mono font-bold shrink-0">
          {item.qty}×
        </span>
        <span className="font-semibold text-white max-w-[160px] sm:max-w-none truncate">
          {item.label}
        </span>
        {item.noBarcode ? (
          <span className="bg-red-900 text-red-200 text-[9px] sm:text-[10px] px-1 py-0.2 rounded font-bold flex items-center space-x-1 shrink-0">
            <AlertTriangle className="w-3 h-3 text-red-300 shrink-0" />
            <span>No Barcode</span>
          </span>
        ) : (
          <span className="bg-gray-700 text-yellow-300 font-mono text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded font-bold shrink-0">
            SKU: {item.sku}
          </span>
        )}
        <span className="text-green-400 font-mono font-bold text-[10px] sm:text-[11px] shrink-0">
          ₱{item.unitPrice.toFixed(2)}
        </span>
      </div>
    ))
  );

  const tenderItems = unlockedEvents.flatMap((ev, evIdx) => [
    ...(isRedeemingCoins && ev.tender
      ? [
          <div
            key={`sulit-coins-${evIdx}`}
            className="bg-amber-900 border border-amber-400 rounded px-2 py-0.5 flex items-center gap-x-1.5 text-amber-100 font-sans shadow-sm shrink-0 whitespace-nowrap text-[11px] sm:text-xs"
          >
            <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="font-bold text-yellow-300">Redeem Sulit Coins:</span>
            <span className="font-semibold text-white">₱29.00</span>
          </div>,
        ]
      : []),

    ...(ev.tender
      ? [
          <div
            key={`tender-${evIdx}`}
            className="bg-blue-950 border border-blue-600 rounded px-2 py-0.5 flex items-center gap-x-1.5 text-blue-200 font-sans shadow-sm shrink-0 whitespace-nowrap text-[11px] sm:text-xs"
          >
            <Banknote className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span className="font-bold text-white">
              {isRedeemingCoins ? "Cash Balance:" : "Tender:"}
            </span>
            <span className="text-yellow-300 font-bold">
              {ev.tender.kind === "CASH"
                ? `₱${ev.tender.amount?.toFixed(2) || "Exact"} Cash`
                : ev.tender.kind}
            </span>
            {ev.tender.reference && (
              <span className="text-gray-300 font-mono text-[9px] sm:text-[10px] shrink-0">
                Ref: {ev.tender.reference}
              </span>
            )}
            {ev.tender.slipAuth && (
              <span className="text-emerald-300 font-mono text-[9px] sm:text-[10px] shrink-0">
                Auth: {ev.tender.slipAuth}
              </span>
            )}
            {ev.tender.slipInvoice && (
              <span className="text-cyan-300 font-mono text-[9px] sm:text-[10px] shrink-0">
                Slip #: {ev.tender.slipInvoice}
              </span>
            )}
          </div>,
        ]
      : []),

    ...(ev.shows
      ? [
          <div
            key={`shows-${evIdx}`}
            className="bg-amber-950 border border-amber-600 rounded px-2 py-0.5 flex items-center gap-x-1.5 text-amber-200 font-sans shadow-sm shrink-0 whitespace-nowrap text-[11px] sm:text-xs"
          >
            {ev.shows === "LNQR_QR" ? (
              <QrCode className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            ) : (
              <CreditCard className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            )}
            <span className="font-bold text-yellow-300">Presents:</span>
            <span className="font-medium text-white">
              {ev.shows === "LNC_CARD"
                ? "Physical Laking National Card"
                : ev.shows === "LNQR_QR"
                ? isRedeemingCoins
                  ? "Mobile LNQR (Redeem ₱29 Coins)"
                  : "Mobile LNQR (20221003LN000004)"
                : ev.shows === "PWD_ID"
                ? "PWD ID (#PWD-2024-0091)"
                : ev.shows === "SENIOR_ID"
                ? "Senior Citizen ID"
                : ev.shows === "TIN_INFO"
                ? "Corporate TIN / Billing Card"
                : "Receipt"}
            </span>
          </div>,
        ]
      : []),
  ]);

  const expandDesktop = !isTouchDevice;

  return (
    <div className="w-full bg-[#1F2937] text-white border-b-2 border-yellow-500 shadow-md select-none">
      {/* Row 1: Customer Identity & Active Dialogue */}
      <div
        className={`max-w-[1080px] mx-auto px-2.5 sm:px-4 flex justify-between gap-2 ${
          expandDesktop ? "py-1 lg:py-1.5 items-center lg:items-start" : "py-0.5 items-center"
        }`}
      >
        <ScrollableTray
          contentKey={`${currentCase.id}-${stageNumber}-${isTouchDevice}`}
          alwaysScrollable={isTouchDevice}
          className={`flex items-center gap-x-2 gap-y-1 overflow-x-auto scrollbar-none whitespace-nowrap ${
            expandDesktop ? "lg:flex-wrap lg:overflow-visible lg:whitespace-normal" : ""
          }`}
        >
          <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-yellow-400 text-gray-900 flex items-center justify-center font-bold shadow-inner shrink-0">
            <User className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-900 shrink-0" />
          </div>
          <span className="font-extrabold text-xs sm:text-sm text-yellow-300 shrink-0">
            {currentCase.customerName}
          </span>
          <span className="text-[9px] sm:text-[10px] bg-gray-700 text-gray-300 px-1.5 py-0.2 rounded-full font-mono shrink-0">
            #{caseIndex + 1}/{totalCases}
          </span>
          {totalStages > 1 && (
            <span
              className={`text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded font-bold shrink-0 inline-flex items-center gap-1 ${
                stageNumber > 1
                  ? "bg-amber-500 text-gray-950"
                  : "bg-gray-700 text-gray-200"
              }`}
            >
              <MessageSquare className="w-2.5 h-2.5 shrink-0" />
              <span>
                {stageNumber > 1 ? `Update ${stageNumber}/${totalStages}` : `Part ${stageNumber}/${totalStages}`}
              </span>
            </span>
          )}

          {/* Active Customer Dialogue */}
          <span
            className={`text-[11px] sm:text-xs text-gray-100 italic font-medium shrink-0 ${
              expandDesktop ? "lg:text-[13px] lg:shrink lg:leading-snug" : ""
            }`}
          >
            &ldquo;{activeQuote}&rdquo;
          </span>
        </ScrollableTray>

        {/* Timer */}
        <div className="flex items-center space-x-2 shrink-0">
          <div
            className={`flex items-center space-x-1 px-2 py-0.5 rounded font-mono text-[11px] sm:text-xs font-bold ${
              isTimeCritical
                ? "bg-red-700 text-white animate-pulse"
                : "bg-gray-800 text-yellow-400 border border-gray-600"
            }`}
          >
            <Clock className="w-3 h-3 text-yellow-400 shrink-0" />
            <span>{formatTime(remainingSeconds)}</span>
          </div>
        </div>
      </div>

      {/* Row 2: Progressive Items & Tender Tray */}
      <div
        className={`bg-[#111827] border-t border-gray-700 px-2.5 sm:px-4 text-xs font-sans ${
          isKeyboardOpen || isTouchDevice ? "py-0.5" : "py-1 lg:py-1.5"
        }`}
      >
        <div className="max-w-[1080px] mx-auto flex">
          <ScrollableTray
            contentKey={`${currentCase.id}-tray-${stageNumber}-${handedItems.length}-${tenderItems.length}-${isTouchDevice}`}
            alwaysScrollable={isTouchDevice}
            className={`flex items-center gap-2 overflow-x-auto overflow-y-hidden whitespace-nowrap overscroll-contain scrollbar-none ${
              expandDesktop ? "lg:flex-wrap lg:overflow-visible lg:whitespace-normal" : ""
            }`}
          >
            {handedItems.length > 0 || tenderItems.length > 0 ? (
              <div className={`flex items-center gap-2 shrink-0 ${expandDesktop ? "lg:flex-wrap lg:shrink" : ""}`}>
                {handedItems.length > 0 && (
                  <div className={`flex items-center gap-1.5 shrink-0 ${expandDesktop ? "lg:flex-wrap lg:shrink" : ""}`}>
                    <span className="bg-emerald-900/90 text-emerald-200 border border-emerald-600 text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0">
                      Items:
                    </span>
                    <div className={`flex items-center gap-1.5 shrink-0 ${expandDesktop ? "lg:flex-wrap lg:shrink" : ""}`}>{handedItems}</div>
                  </div>
                )}

                {tenderItems.length > 0 && (
                  <div
                    className={`flex items-center gap-1.5 shrink-0 ${
                      expandDesktop ? "lg:flex-wrap lg:shrink" : ""
                    } ${
                      handedItems.length > 0
                        ? expandDesktop
                          ? "pl-2 border-l border-gray-700 lg:pl-0 lg:border-l-0"
                          : "pl-2 border-l border-gray-700"
                        : ""
                    }`}
                  >
                    <span className="bg-blue-900/90 text-blue-200 border border-blue-600 text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0">
                      Customer Details:
                    </span>
                    <div className={`flex items-center gap-1.5 shrink-0 ${expandDesktop ? "lg:flex-wrap lg:shrink" : ""}`}>{tenderItems}</div>
                  </div>
                )}
              </div>
            ) : (
              <div className={`bg-emerald-950/80 border border-emerald-600 rounded px-2 py-0.5 flex items-center gap-x-1.5 text-emerald-200 font-sans shadow-sm shrink-0 text-[11px] sm:text-xs ${expandDesktop ? "lg:shrink" : ""}`}>
                <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-bold text-white shrink-0">Task:</span>
                <span className={expandDesktop ? "lg:leading-snug" : ""}>{activeEvent?.note || activeQuote}</span>
              </div>
            )}
          </ScrollableTray>
        </div>
      </div>
    </div>
  );
}
