"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ScrollableTrayProps {
  children: React.ReactNode;
  className?: string;
  contentKey?: string | number;
  alwaysScrollable?: boolean;
}

export function ScrollableTray({
  children,
  className = "",
  contentKey,
  alwaysScrollable = false,
}: ScrollableTrayProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkOverflow();
    const raf = requestAnimationFrame(checkOverflow);
    el.addEventListener("scroll", checkOverflow, { passive: true });
    window.addEventListener("resize", checkOverflow);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(checkOverflow);
      ro.observe(el);
    }
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", checkOverflow);
      window.removeEventListener("resize", checkOverflow);
      ro?.disconnect();
    };
  }, [checkOverflow, contentKey]);

  const scrollByAmount = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div className="relative min-w-0 flex-1">
      <div
        ref={scrollRef}
        className={`${className} ${
          canScrollRight ? (alwaysScrollable ? "pr-14" : "pr-14 lg:pr-0") : ""
        } ${
          canScrollLeft ? (alwaysScrollable ? "pl-6" : "pl-6 lg:pl-0") : ""
        }`}
      >
        {children}
      </div>

      {/* Mobile Left Scroll Cue */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByAmount(-160)}
          aria-label="Scroll left"
          className={`${
            alwaysScrollable ? "" : "lg:hidden"
          } absolute left-0 top-1/2 -translate-y-1/2 z-10 h-5 px-1 bg-slate-800 border border-slate-500 text-amber-300 rounded flex items-center justify-center shadow`}
        >
          <ChevronLeft className="w-3 h-3" />
        </button>
      )}

      {/* Mobile Right Scroll Cue */}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByAmount(160)}
          aria-label="Scroll right for more"
          className={`${
            alwaysScrollable ? "" : "lg:hidden"
          } absolute right-0 top-1/2 -translate-y-1/2 z-10 h-5 px-1.5 bg-amber-400 text-slate-950 border border-amber-600 rounded flex items-center gap-0.5 text-[9px] font-extrabold uppercase tracking-tight shadow`}
        >
          <span>More</span>
          <ChevronRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
