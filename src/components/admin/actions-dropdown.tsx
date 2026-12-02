"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

export interface ActionMenuItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  href?: string;
  target?: string;
  disabled?: boolean;
  tone?: "default" | "primary" | "emerald" | "amber";
}

interface ActionsDropdownProps {
  items: ActionMenuItem[];
  label?: string;
}

export function ActionsDropdown({ items, label = "Actions" }: ActionsDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Outside Click Close
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  const toneClasses = (tone?: ActionMenuItem["tone"]) => {
    switch (tone) {
      case "primary":
        return "text-[#E4002B] hover:bg-red-50 font-semibold";
      case "emerald":
        return "text-emerald-700 hover:bg-emerald-50 font-semibold";
      case "amber":
        return "text-amber-800 hover:bg-amber-50 font-semibold";
      default:
        return "text-slate-700 hover:bg-slate-100 font-medium";
    }
  };

  return (
    <div ref={containerRef} className="relative xl:hidden shrink-0">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen((prev) => !prev)}
        className="font-semibold flex items-center space-x-1.5 text-xs bg-white border-slate-300 text-slate-800"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span>{label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50"
        >
          {items.map((item, idx) => {
            const Icon = item.icon;
            const classes = `w-full px-3.5 py-2 text-left text-xs flex items-center space-x-2.5 transition-colors disabled:opacity-50 ${toneClasses(
              item.tone
            )}`;

            if (item.href) {
              return (
                <Link
                  key={`${item.label}-${idx}`}
                  href={item.href}
                  target={item.target}
                  onClick={() => setOpen(false)}
                  className={classes}
                  role="menuitem"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
                className={classes}
                role="menuitem"
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
