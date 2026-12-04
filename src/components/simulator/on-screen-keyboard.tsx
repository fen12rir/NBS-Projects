"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ArrowBigUp, ArrowBigUpDash, ChevronDown, CornerDownLeft, Delete } from "lucide-react";

// In-App On-Screen Keyboard

type EditableEl = HTMLInputElement | HTMLTextAreaElement;

const NON_TEXT_INPUT_TYPES = new Set([
  "checkbox",
  "radio",
  "range",
  "file",
  "button",
  "submit",
  "reset",
  "hidden",
  "color",
  "image",
  "date",
  "datetime-local",
  "month",
  "time",
  "week",
]);

export function isTextEditable(el: Element | null): el is EditableEl {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
  if (el instanceof HTMLInputElement) {
    return !NON_TEXT_INPUT_TYPES.has((el.type || "text").toLowerCase()) && !el.readOnly && !el.disabled;
  }
  return false;
}

function getActiveEditable(): EditableEl | null {
  if (typeof document === "undefined") return null;
  const el = document.activeElement;
  return isTextEditable(el) ? el : null;
}

function setNativeValue(el: EditableEl, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (setter) {
    setter.call(el, value);
  } else {
    el.value = value;
  }
  // Dispatch Input Event
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

function getSelectionRange(el: EditableEl): [number, number] {
  try {
    const s = el.selectionStart;
    const e = el.selectionEnd;
    if (s === null || e === null) throw new Error("no selection");
    return [s, e];
  } catch {
    return [el.value.length, el.value.length];
  }
}

function setCaret(el: EditableEl, pos: number) {
  try {
    el.setSelectionRange(pos, pos);
  } catch {
    // Selection Fallback
  }
}

// Keydown Event Dispatcher
function fireKeyDown(el: Element, key: string): boolean {
  const evt = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  el.dispatchEvent(evt);
  return !evt.defaultPrevented;
}

function insertText(text: string) {
  const el = getActiveEditable();
  if (!el) return;
  if (!fireKeyDown(el, text)) return;
  const [s, e] = getSelectionRange(el);
  const next = el.value.slice(0, s) + text + el.value.slice(e);
  if (el.maxLength > 0 && next.length > el.maxLength) return;
  const isNumericOnly =
    el instanceof HTMLInputElement &&
    (el.type === "number" || el.getAttribute("data-osk-numeric") === "true");
  if (isNumericOnly && !/^-?\d*\.?\d*$/.test(next)) return;
  setNativeValue(el, next);
  setCaret(el, s + text.length);
}

function backspace() {
  const el = getActiveEditable();
  if (!el) return;
  if (!fireKeyDown(el, "Backspace")) return;
  const [s, e] = getSelectionRange(el);
  if (s === 0 && e === 0) return;
  const from = s === e ? s - 1 : s;
  const next = el.value.slice(0, from) + el.value.slice(e);
  setNativeValue(el, next);
  setCaret(el, from);
}

function pressEnter() {
  const el = getActiveEditable();
  if (!el) return;
  if (!fireKeyDown(el, "Enter")) return;
  if (el instanceof HTMLTextAreaElement) {
    insertText("\n");
    return;
  }
  // Form Submission
  const form = el.form;
  if (form) {
    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else form.submit();
  }
}

function focusNextField() {
  const el = getActiveEditable();
  if (!el) return;
  if (!fireKeyDown(el, "Tab")) return;
  const fields = Array.from(document.querySelectorAll<HTMLElement>("input, textarea")).filter(
    (f) => isTextEditable(f) && f.offsetParent !== null
  );
  const idx = fields.indexOf(el);
  const next = fields[idx + 1] || fields[0];
  if (next && next !== el) next.focus();
}

function pressFunctionKey(fKey: string) {
  const target: EventTarget = getActiveEditable() || document.activeElement || window;
  const evt = new KeyboardEvent("keydown", {
    key: fKey,
    code: fKey,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(evt);
}

const FUNCTION_KEYS = [
  "F1",
  "F2",
  "F3",
  "F4",
  "F5",
  "F6",
  "F7",
  "F8",
  "F9",
  "F10",
  "F11",
  "F12",
];
const LETTER_ROWS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
const SYMBOL_ROWS = ["1234567890", "@#₱&*()-+/", ".,:;'\"!?_=", "%$<>[]"];

export interface OnScreenKeyboardProps {
  compact?: boolean;
  activeField?: HTMLInputElement | HTMLTextAreaElement | null;
  onHide: () => void;
}

export interface OnScreenKeyboardHandle {
  getHeight: () => number;
}

function getFieldLabel(el: HTMLInputElement | HTMLTextAreaElement | null | undefined): string {
  if (!el) return "Input";
  const ph = el.getAttribute("placeholder");
  if (ph) {
    return ph.replace(/\s*\(.*?\)\s*/g, "").trim() || "Input";
  }
  const aria = el.getAttribute("aria-label");
  if (aria) return aria;
  return "Input";
}

export const OnScreenKeyboard = forwardRef<OnScreenKeyboardHandle, OnScreenKeyboardProps>(function OnScreenKeyboard(
  { compact = false, activeField = null, onHide },
  ref
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [layer, setLayer] = useState<"letters" | "symbols">("letters");
  const [shift, setShift] = useState<"off" | "on" | "lock">("off");
  const [previewValue, setPreviewValue] = useState("");
  const shiftRef = useRef(shift);
  shiftRef.current = shift;
  const actionsRef = useRef({ onHide });
  actionsRef.current = { onHide };

  useEffect(() => {
    const syncVal = () => {
      const el = activeField || getActiveEditable();
      if (!el) {
        setPreviewValue("");
        return;
      }
      if (el instanceof HTMLInputElement && el.type === "password") {
        setPreviewValue("•".repeat(el.value.length));
      } else {
        setPreviewValue(el.value);
      }
    };
    syncVal();
    window.addEventListener("input", syncVal, true);
    window.addEventListener("focusin", syncVal, true);
    return () => {
      window.removeEventListener("input", syncVal, true);
      window.removeEventListener("focusin", syncVal, true);
    };
  }, [activeField]);

  useImperativeHandle(ref, () => ({
    getHeight: () => rootRef.current?.offsetHeight ?? 0,
  }));

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let repeatDelay: ReturnType<typeof setTimeout> | null = null;
    let repeatTimer: ReturnType<typeof setInterval> | null = null;

    const stopRepeat = () => {
      if (repeatDelay) clearTimeout(repeatDelay);
      if (repeatTimer) clearInterval(repeatTimer);
      repeatDelay = null;
      repeatTimer = null;
    };

    const runKey = (key: string) => {
      switch (key) {
        case "__shift":
          setShift((s) => (s === "off" ? "on" : s === "on" ? "lock" : "off"));
          return;
        case "__layer":
          setLayer((l) => (l === "letters" ? "symbols" : "letters"));
          return;
        case "__back":
          backspace();
          return;
        case "__enter":
          pressEnter();
          return;
        case "__tab":
          focusNextField();
          return;
        case "__space":
          insertText(" ");
          return;
        case "__hide":
          actionsRef.current.onHide();
          return;
        default: {
          if (key.startsWith("__fn:")) {
            pressFunctionKey(key.slice(5));
            return;
          }
          const upper = shiftRef.current !== "off";
          insertText(upper ? key.toUpperCase() : key);
          if (shiftRef.current === "on") setShift("off");
        }
      }
    };

    // Pointer Down Handler
    const handlePointerDown = (e: PointerEvent) => {
      e.preventDefault();
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-osk-key]");
      if (!btn) return;
      const key = btn.dataset.oskKey || "";
      btn.dataset.pressed = "true";
      runKey(key);
      if (key === "__back") {
        repeatDelay = setTimeout(() => {
          repeatTimer = setInterval(backspace, 70);
        }, 420);
      }
    };
    const handlePointerUp = () => {
      stopRepeat();
      root.querySelectorAll<HTMLElement>("[data-pressed]").forEach((b) => delete b.dataset.pressed);
    };
    const preventDefault = (e: Event) => e.preventDefault();

    root.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    root.addEventListener("touchstart", preventDefault, { passive: false });
    root.addEventListener("touchend", preventDefault, { passive: false });
    root.addEventListener("mousedown", preventDefault);
    root.addEventListener("contextmenu", preventDefault);
    return () => {
      stopRepeat();
      root.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      root.removeEventListener("touchstart", preventDefault);
      root.removeEventListener("touchend", preventDefault);
      root.removeEventListener("mousedown", preventDefault);
      root.removeEventListener("contextmenu", preventDefault);
    };
  }, []);

  const rows = layer === "letters" ? LETTER_ROWS : SYMBOL_ROWS;
  const upper = shift !== "off" && layer === "letters";
  const keyH = compact ? "h-[26px]" : "h-10";
  const keyText = compact ? "text-[13px]" : "text-base";
  const base = `${keyH} ${keyText} rounded-md font-semibold flex items-center justify-center select-none touch-none transition-colors data-[pressed=true]:bg-emerald-600 data-[pressed=true]:text-white`;
  const charKey = `${base} flex-1 min-w-0 bg-[#3a3f47] text-white shadow-[0_1px_0_#111]`;
  const fnKey = `${base} bg-[#23272e] text-gray-200 shadow-[0_1px_0_#111]`;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label="On-screen keyboard"
      className={`w-full bg-[#14171c] border-t border-emerald-800/70 shadow-[0_-6px_18px_rgba(0,0,0,0.6)] select-none touch-none ${
        compact ? "px-2 pt-1 pb-1" : "px-1.5 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))]"
      }`}
      style={{ WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
    >
      <div className={`mx-auto flex flex-col w-full ${compact ? "gap-[3px] max-w-full" : "gap-1.5 max-w-[640px]"}`}>
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-gray-400">
          <button
            type="button"
            data-osk-key="__tab"
            className="px-2.5 py-0.5 rounded bg-[#23272e] text-gray-200 font-bold shrink-0"
          >
            TAB ⇥
          </button>
          <div className="flex items-center gap-1.5 min-w-0 flex-1 justify-center bg-[#0b0d10] border border-emerald-700/70 rounded px-2.5 py-0.5 text-[11px] font-mono">
            <span className="text-emerald-400 font-bold shrink-0">
              {getFieldLabel(activeField)}:
            </span>
            <span className="text-white font-bold truncate">
              {previewValue || <span className="text-gray-500 italic font-normal">(empty)</span>}
            </span>
            <span className="w-1.5 h-3.5 bg-emerald-400 animate-pulse shrink-0" />
          </div>
          <button
            type="button"
            data-osk-key="__hide"
            className="px-2.5 py-0.5 rounded bg-[#23272e] text-gray-200 flex items-center gap-1 font-bold shrink-0"
            aria-label="Hide keyboard"
          >
            Hide <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Function Keys Row */}
        <div className={`grid grid-cols-12 ${compact ? "gap-[2px]" : "gap-[3px]"}`}>
          {FUNCTION_KEYS.map((fk) => (
            <button
              key={fk}
              type="button"
              data-osk-key={`__fn:${fk}`}
              aria-label={fk}
              className={`${
                compact ? "h-[22px] text-[10px]" : "h-7 text-[11px]"
              } rounded font-mono font-bold flex items-center justify-center select-none touch-none transition-colors bg-[#1f2937] text-amber-300 border border-slate-700 shadow-[0_1px_0_#111] data-[pressed=true]:bg-emerald-600 data-[pressed=true]:text-white`}
            >
              {fk}
            </button>
          ))}
        </div>

        {rows.slice(0, 3).map((row, i) => (
          <div key={`${layer}-${i}`} className={`flex ${compact ? "gap-[3px]" : "gap-[5px]"} ${i === 2 && layer === "letters" ? "px-[5%]" : ""}`}>
            {row.split("").map((ch) => (
              <button key={ch} type="button" data-osk-key={ch} className={charKey}>
                {upper ? ch.toUpperCase() : ch}
              </button>
            ))}
          </div>
        ))}

        <div className={`flex ${compact ? "gap-[3px]" : "gap-[5px]"}`}>
          {layer === "letters" ? (
            <button
              type="button"
              data-osk-key="__shift"
              aria-label="Shift"
              className={`${fnKey} w-[13%] ${shift !== "off" ? "!bg-gray-100 !text-gray-900" : ""}`}
            >
              {shift === "lock" ? <ArrowBigUpDash className="w-4 h-4" /> : <ArrowBigUp className="w-4 h-4" />}
            </button>
          ) : (
            <span className="w-[13%]" />
          )}
          {rows[3].split("").map((ch) => (
            <button key={ch} type="button" data-osk-key={ch} className={charKey}>
              {upper ? ch.toUpperCase() : ch}
            </button>
          ))}
          <button type="button" data-osk-key="__back" aria-label="Backspace" className={`${fnKey} w-[13%]`}>
            <Delete className="w-4 h-4" />
          </button>
        </div>

        <div className={`flex ${compact ? "gap-[3px]" : "gap-[5px]"}`}>
          <button type="button" data-osk-key="__layer" className={`${fnKey} w-[15%] text-xs`}>
            {layer === "letters" ? "?123" : "ABC"}
          </button>
          <button type="button" data-osk-key="-" className={`${fnKey} w-[8%]`}>
            -
          </button>
          <button type="button" data-osk-key="__space" aria-label="Space" className={`${charKey} text-xs text-gray-300`}>
            space
          </button>
          <button type="button" data-osk-key="." className={`${fnKey} w-[8%]`}>
            .
          </button>
          <button
            type="button"
            data-osk-key="__enter"
            aria-label="Enter"
            className={`${base} w-[22%] bg-emerald-700 text-white font-bold gap-1 text-xs`}
          >
            ENTER <CornerDownLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
});
