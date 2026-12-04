"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_CONFIG } from "@/lib/constants";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";
import { 
  BookOpen, 
  Monitor, 
  Award, 
  ShieldCheck, 
  ChevronRight, 
  LogIn, 
  Sparkles, 
  ArrowRight, 
  GraduationCap,
  Lock,
  X
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const { user, signInWithGoogle, enterDemoMode } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [demoAccessEnabled, setDemoAccessEnabled] = useState(false);
  const lastScrollY = useRef(0);

  useLockBodyScroll(showAuthModal);

  useEffect(() => {
    fetch("/api/settings/public")
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.demoAccessEnabled === "boolean") {
          setDemoAccessEnabled(data.demoAccessEnabled);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY <= 40) {
        setIsNavVisible(true);
      } else if (currentScrollY > lastScrollY.current + 8) {
        setIsNavVisible(false);
      } else if (currentScrollY < lastScrollY.current - 8) {
        setIsNavVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleDemoEntry = async () => {
    await enterDemoMode("trainee");
    window.location.href = "/dashboard";
  };

  const handleLaunchClick = () => {
    if (user) {
      router.push("/simulator");
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Top Corporate Bar */}
      <div className="bg-slate-900 text-slate-300 py-1.5 px-4 text-center text-[11px] sm:text-xs font-medium tracking-wide border-b border-slate-800">
        National Book Store • Cashier POS Training &amp; Practice Portal
      </div>

      {/* Main Navigation Header */}
      <header
        className={`border-b border-slate-200 bg-white/95 backdrop-blur-xs sticky top-0 z-50 transition-transform duration-300 ease-in-out ${
          isNavVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-[#E4002B] text-white px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-none font-heading font-extrabold text-lg sm:text-2xl tracking-tighter shadow-xs">
              NBS
            </div>
            <div>
              <div className="font-bold text-slate-900 tracking-tight text-sm sm:text-lg leading-tight">
                National Book Store
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 font-medium hidden xs:block">
                Cashier POS Training &amp; Simulator
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {user ? (
              <Link href="/dashboard">
                <Button className="font-bold flex items-center space-x-1.5 text-xs sm:text-sm px-3 sm:px-4">
                  <span>Go to Dashboard</span>
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Button>
              </Link>
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/signup">
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden sm:inline-flex border-gray-300 font-bold text-gray-700 h-9 px-3.5 text-xs sm:text-sm"
                  >
                    Register
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    size="sm"
                    className="font-bold flex items-center space-x-1.5 h-9 px-3.5 text-xs sm:text-sm bg-[#E4002B] hover:bg-[#C10024] text-white"
                  >
                    <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Sign In</span>
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Safety Alert Banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-3 sm:px-4 py-2 sm:py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-[11px] sm:text-sm text-amber-900">
          <div className="relative flex-1 overflow-hidden">
            {/* Subtle edge fade masks */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-amber-50 to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-amber-50 to-transparent z-10" />

            <div className="animate-nbs-marquee whitespace-nowrap font-medium">
              <span className="inline-flex items-center pr-12">
                <strong className="mr-1.5">Training Sandbox:</strong>
                {APP_CONFIG.safetyDisclaimer}
                <span className="ml-12 text-amber-400">•</span>
              </span>
              <span className="inline-flex items-center pr-12" aria-hidden="true">
                <strong className="mr-1.5">Training Sandbox:</strong>
                {APP_CONFIG.safetyDisclaimer}
                <span className="ml-12 text-amber-400">•</span>
              </span>
            </div>
          </div>
          <Badge variant="warning" className="hidden md:inline-flex items-center shrink-0">
            Safe Environment
          </Badge>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white py-8 sm:py-20 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
            
            {/* Left Hero Description */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-6">
              <Badge variant="default" className="text-[10px] sm:text-xs tracking-wider">
                Official Newbie Cashier Curriculum
              </Badge>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-gray-900 tracking-tight leading-tight">
                Master the POS. <br />
                <span className="text-[#E4002B]">Zero Risk.</span> Real Confidence.
              </h1>
              <p className="text-sm sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
                <span className="sm:hidden">
                  Hands-on interactive POS simulator replicating actual NBS cashier workflows, barcode scanning, discounts, and card payments.
                </span>
                <span className="hidden sm:inline">
                  Step-by-step cashier procedures mirroring the 120-slide NBS Cashier Training Deck. Practice lookup, quantity multipliers, manager overrides, and tenders on a high-fidelity interactive terminal simulator.
                </span>
              </p>

              <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-stretch sm:items-center space-y-2.5 sm:space-y-0 sm:space-x-4">
                <Button
                  size="lg"
                  onClick={handleLaunchClick}
                  className="font-bold text-sm sm:text-base px-6 sm:px-8 py-3 sm:py-4 flex items-center justify-center space-x-2 bg-[#E4002B] hover:bg-[#C10024] shadow-md"
                >
                  <span>Launch Training Simulator</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>

                <Link href="/login" className="flex">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full border-gray-300 font-bold text-sm sm:text-base px-5 sm:px-6 py-3 sm:py-4 flex items-center justify-center space-x-2"
                  >
                    <LogIn className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                    <span>Staff Sign In</span>
                  </Button>
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 text-[11px] sm:text-xs text-gray-500 font-medium">
                <div className="flex items-center space-x-1.5 whitespace-nowrap">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E4002B] shrink-0" />
                  <span>9 Structured Modules</span>
                </div>
                <div className="flex items-center space-x-1.5 whitespace-nowrap">
                  <Monitor className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E4002B] shrink-0" />
                  <span>5-Screen POS Terminal</span>
                </div>
                <div className="flex items-center space-x-1.5 whitespace-nowrap">
                  <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E4002B] shrink-0" />
                  <span>Automated Grading</span>
                </div>
              </div>
            </div>

            {/* Right Hero: POS SCREEN DETAILS  */}
            <div className="lg:col-span-6 flex justify-center w-full">
              <div
                onClick={handleLaunchClick}
                className="w-full max-w-[560px] bg-[#D4D0C8] border-2 sm:border-4 border-[#7A8A99] shadow-2xl flex flex-col font-sans overflow-hidden hover:ring-4 hover:ring-[#E4002B]/40 transition-all cursor-pointer group"
              >
                {/* 1. Header Bar */}
                <div className="bg-[#D4D0C8] border-b border-gray-500 px-1.5 sm:px-3 py-1 flex items-center justify-between gap-1 text-[8px] sm:text-[11px] font-bold text-gray-900 font-mono tracking-tight select-none whitespace-nowrap">
                  <div className="truncate">
                    Trx.:{" "}
                    <span className="font-normal font-mono sm:hidden">02122026...0592</span>
                    <span className="font-normal font-mono hidden sm:inline">0212202629990003000592</span>
                  </div>
                  <div className="shrink-0">Clerk: <span className="font-normal">Jan Angela</span></div>
                  <div className="shrink-0">Str No.: <span className="font-normal">2999</span></div>
                  <div className="shrink-0">Reg No.: <span className="font-normal">0003</span></div>
                </div>

                {/* 2. Main Terminal Body */}
                <div className="grid grid-cols-12 bg-white min-h-[250px] sm:min-h-[320px] select-none">
                  
                  {/* Left 10 Columns: Scanner, Display, Top Keys, Line Item Table */}
                  <div className="col-span-10 flex flex-col border-r-2 border-gray-400 min-w-0">
                    
                    {/* Top Row: Yellow UPC Input + Black LED Display */}
                    <div className="grid grid-cols-12 border-b-2 border-gray-400">
                      
                      {/* Left 6 cols: Yellow Barcode Box + 4 Function Buttons */}
                      <div className="col-span-6 border-r-2 border-gray-400 flex flex-col justify-between min-w-0">
                        <div className="bg-[#FFF275] p-1.5 sm:p-2 flex flex-col justify-center flex-1">
                          <div className="text-center font-bold text-[8.5px] sm:text-[10px] text-gray-900 tracking-wide mb-1 font-sans whitespace-nowrap">
                            Scan or Enter UPC
                          </div>
                          <div className="w-full bg-white border border-gray-500 px-1.5 sm:px-2 py-0.5 text-xs font-mono font-bold text-gray-900 shadow-inner h-5 sm:h-6 flex items-center" />
                        </div>

                        {/* 4 HORIZONTAL FUNCTION BUTTONS (F11, F12, F10, F2) */}
                        <div className="grid grid-cols-4 bg-[#C2CAD0] border-t-2 border-gray-400 text-center font-sans h-[36px] sm:h-[42px]">
                          {/* F11 (Up Arrow) */}
                          <div className="border-r border-gray-400 bg-[#D2D7DF] flex flex-col items-center justify-center p-0.5 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-sm">
                            <div className="w-0 h-0 border-x-[4px] sm:border-x-[5px] border-x-transparent border-b-[6px] sm:border-b-[8px] border-b-[#16A34A] mb-0.5" />
                            <span className="text-[7.5px] sm:text-[9px] font-bold text-gray-900 leading-none">F11</span>
                          </div>

                          {/* F12 (Down Arrow) */}
                          <div className="border-r border-gray-400 bg-[#D2D7DF] flex flex-col items-center justify-center p-0.5 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-sm">
                            <div className="w-0 h-0 border-x-[4px] sm:border-x-[5px] border-x-transparent border-t-[6px] sm:border-t-[8px] border-t-[#16A34A] mb-0.5" />
                            <span className="text-[7.5px] sm:text-[9px] font-bold text-gray-900 leading-none">F12</span>
                          </div>

                          {/* F10 (CSA ON/OFF) */}
                          <div className="border-r border-gray-400 bg-[#D2D7DF] flex flex-col items-center justify-center p-0.5 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-sm">
                            <span className="text-[7px] sm:text-[8px] font-bold text-gray-900 leading-none">CSA</span>
                            <span className="text-[6px] sm:text-[7px] font-bold text-gray-700 leading-none">ON/OFF</span>
                            <span className="text-[7.5px] sm:text-[9px] font-extrabold text-[#1D4ED8] leading-none mt-0.5">F10</span>
                          </div>

                          {/* F2 (Lookup) */}
                          <div className="bg-[#D2D7DF] flex flex-col items-center justify-center p-0.5 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-sm">
                            <span className="text-[7px] sm:text-[9px] font-bold text-gray-900 leading-none">Lookup</span>
                            <span className="text-[7.5px] sm:text-[9px] font-extrabold text-[#1D4ED8] leading-none mt-0.5">F2</span>
                          </div>
                        </div>
                      </div>

                      {/* Right 6 cols: Black LED Display */}
                      <div className="col-span-6 bg-black text-white p-1.5 sm:p-2 font-mono flex flex-col justify-between min-w-0">
                        <div className="text-[8.5px] sm:text-[10px] leading-tight space-y-0.5">
                          <div className="flex items-center justify-between gap-1 text-[#38BDF8] font-bold whitespace-nowrap">
                            <span>SubTotal:</span>
                            <span>0.00</span>
                          </div>
                          <div className="flex items-center justify-between gap-1 text-white font-bold whitespace-nowrap">
                            <span>Quantity:</span>
                            <span>0</span>
                          </div>
                          <div className="flex items-center justify-between gap-1 text-[#4ADE80] font-bold whitespace-nowrap">
                            <span>Unit Price:</span>
                            <span>0.00</span>
                          </div>
                        </div>

                        {/* Huge Bright Green LED Amount */}
                        <div className="text-right text-2xl sm:text-4xl font-mono font-bold text-[#00FF66] tracking-wider pt-1 leading-none">
                          0.00
                        </div>
                      </div>
                    </div>

                    {/* Table Headers */}
                    <div className="bg-[#B8C2CC] border-b border-gray-400 px-1.5 sm:px-2 py-0.5 text-[7px] sm:text-[9px] font-bold text-gray-800 grid grid-cols-12 items-center uppercase tracking-tight whitespace-nowrap">
                      <span className="col-span-1 text-left">LN</span>
                      <span className="col-span-2 sm:col-span-3 text-left">UPC</span>
                      <span className="col-span-4 sm:col-span-3 text-left truncate">Description</span>
                      <span className="col-span-1 text-center">Qty</span>
                      <span className="col-span-1 sm:col-span-2 text-right pr-1">SRP</span>
                      <span className="col-span-2 sm:col-span-1 text-right pr-1">Amt</span>
                      <span className="col-span-1 text-right">Type</span>
                    </div>

                    {/* Line Item Screen Page (Empty Ready State) */}
                    <div className="flex-1 bg-white overflow-hidden p-2 font-mono text-[9px] sm:text-[10px] min-h-[115px] sm:min-h-[140px] flex items-center justify-center">
                      <span className="text-gray-400 italic text-center">
                        Line item screen page (Scan or Enter UPC above)
                      </span>
                    </div>
                  </div>

                  {/* Right 2 Columns: Red and Silver Function Buttons Column */}
                  <div className="col-span-2 bg-[#9AA5B1] p-0.5 sm:p-1 flex flex-col justify-between border-l border-gray-400 space-y-0.5 sm:space-y-1 min-w-0">
                    <div className="w-full flex-1 p-0.5 sm:p-1 flex flex-col items-center justify-center text-center bg-[#D2D7DF] text-gray-900 border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-sm">
                      <span className="text-[7px] sm:text-[9px] font-bold leading-tight uppercase">Quantity</span>
                      <span className="text-[7.5px] sm:text-[9px] font-extrabold text-[#1D4ED8] leading-none">F3</span>
                    </div>

                    <div className="w-full flex-1 p-0.5 sm:p-1 flex flex-col items-center justify-center text-center bg-[#E4002B] text-white border-2 border-t-[#FF6680] border-l-[#FF6680] border-r-[#800010] border-b-[#800010] shadow-sm">
                      <span className="text-[7px] sm:text-[9px] font-bold leading-tight uppercase">Payment</span>
                      <span className="text-[7.5px] sm:text-[9px] font-extrabold text-yellow-300 leading-none">F4</span>
                    </div>

                    <div className="w-full flex-1 p-0.5 sm:p-1 flex flex-col items-center justify-center text-center bg-[#D2D7DF] text-gray-900 border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-sm">
                      <span className="text-[7px] sm:text-[9px] font-bold leading-tight uppercase">Option</span>
                      <span className="text-[7.5px] sm:text-[9px] font-extrabold text-[#1D4ED8] leading-none">F5</span>
                    </div>

                    <div className="w-full flex-1 p-0.5 sm:p-1 flex flex-col items-center justify-center text-center bg-[#D2D7DF] text-gray-900 border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-sm">
                      <span className="text-[7px] sm:text-[9px] font-bold leading-tight uppercase">Non Mdse</span>
                      <span className="text-[7.5px] sm:text-[9px] font-extrabold text-[#1D4ED8] leading-none">F6</span>
                    </div>

                    <div className="w-full flex-1 p-0.5 sm:p-1 flex flex-col items-center justify-center text-center bg-[#E4002B] text-white border-2 border-t-[#FF6680] border-l-[#FF6680] border-r-[#800010] border-b-[#800010] shadow-sm">
                      <span className="text-[7px] sm:text-[9px] font-bold leading-tight uppercase">Item Void</span>
                      <span className="text-[7.5px] sm:text-[9px] font-extrabold text-yellow-300 leading-none">F7</span>
                    </div>

                    <div className="w-full flex-1 p-0.5 sm:p-1 flex flex-col items-center justify-center text-center bg-[#E4002B] text-white border-2 border-t-[#FF6680] border-l-[#FF6680] border-r-[#800010] border-b-[#800010] shadow-sm">
                      <span className="text-[7px] sm:text-[9px] font-bold leading-tight uppercase">Trx Void</span>
                      <span className="text-[7.5px] sm:text-[9px] font-extrabold text-yellow-300 leading-none">F8</span>
                    </div>

                    <div className="w-full flex-1 p-0.5 sm:p-1 flex flex-col items-center justify-center text-center bg-[#E4002B] text-white border-2 border-t-[#FF6680] border-l-[#FF6680] border-r-[#800010] border-b-[#800010] shadow-sm">
                      <span className="text-[7px] sm:text-[9px] font-bold leading-tight uppercase">Suspend</span>
                      <span className="text-[7.5px] sm:text-[9px] font-extrabold text-yellow-300 leading-none">F9</span>
                    </div>

                    <div className="text-center font-mono text-[7px] sm:text-[8px] text-gray-700 pt-0.5 border-t border-gray-400 whitespace-nowrap">
                      Page: 0/0
                    </div>
                  </div>
                </div>

                {/* 3. Bottom Footer Bar */}
                <div className="bg-[#D4D0C8] border-t-2 border-gray-500 grid grid-cols-12 text-xs font-sans items-stretch select-none whitespace-nowrap">
                  <div className="col-span-4 bg-[#FFF275] border-r-2 border-gray-500 px-1.5 sm:px-2 py-1 flex items-center justify-between gap-1">
                    <span className="font-bold text-gray-900 text-[8px] sm:text-[10px]">Total Qty</span>
                    <span className="font-mono font-bold text-[10px] sm:text-xs bg-white px-1.5 sm:px-2 py-0.5 border border-gray-400 text-gray-900 shadow-inner">
                      0
                    </span>
                  </div>

                  <div className="col-span-4 bg-[#16A34A] border-r-2 border-gray-500 px-1.5 sm:px-2 py-1 flex items-center justify-between gap-1 text-white">
                    <span className="font-bold text-[8px] sm:text-[10px]">Total Sales:</span>
                    <span className="font-mono font-bold text-[10px] sm:text-xs bg-white px-1.5 sm:px-2 py-0.5 border border-gray-400 text-gray-900 shadow-inner">
                      0.00
                    </span>
                  </div>

                  <div className="col-span-2 bg-[#C2CAD0] border-r border-gray-500 px-0.5 sm:px-1 py-1 flex items-center justify-center font-bold text-gray-800 text-[7px] sm:text-[9px] font-mono">
                    2026-Feb-12
                  </div>

                  <div className="col-span-2 bg-[#C2CAD0] px-0.5 sm:px-1 py-1 flex items-center justify-center font-bold text-gray-800 text-[7px] sm:text-[9px] font-mono">
                    09:04:03 AM
                  </div>
                </div>

                {/* Overlay Prompt on Hover */}
                <div className="bg-gray-900 text-white py-2 px-3 sm:px-4 text-center text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 sm:space-x-2 group-hover:bg-[#E4002B] transition-colors">
                  {user ? (
                    <>
                      <Monitor className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      <span>Click to Open Interactive POS Simulator</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
                      <span>Cashier Login Required to Open Terminal</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pillars Section */}
      <section className="py-10 sm:py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            <h2 className="text-xl sm:text-3xl font-black text-gray-900 uppercase tracking-tight">
              Three-Step Employee Mastery Path
            </h2>
            <p className="mt-1 sm:mt-2 text-xs sm:text-base text-gray-600">
              Fast onboarding for branch cashiers without risking live inventory or financial records.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
            <div className="border border-gray-200 p-4 sm:p-6 space-y-2 sm:space-y-4 hover:border-[#E4002B] transition-colors">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-50 text-[#E4002B] flex items-center justify-center font-bold rounded">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 uppercase">1. Study Lessons</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                <span className="sm:hidden">Learn official SOPs from the 120-slide curriculum with exact POS keyboard callouts.</span>
                <span className="hidden sm:inline">Learn official procedures from the 120-slide cashier curriculum. Step-by-step instructions, slide references, and exact keyboard callouts.</span>
              </p>
            </div>

            <div className="border border-gray-200 p-4 sm:p-6 space-y-2 sm:space-y-4 hover:border-[#E4002B] transition-colors">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-50 text-[#E4002B] flex items-center justify-center font-bold rounded">
                <Monitor className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 uppercase">2. Practice Simulator</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                <span className="sm:hidden">Hands-on terminal practice across all screens with synthetic products and real barcode scans.</span>
                <span className="hidden sm:inline">Interact with the full POS keyboard and on-screen function buttons across Main, 2nd, 3rd, 4th, and Payment screens with synthetic products.</span>
              </p>
            </div>

            <div className="border border-gray-200 p-4 sm:p-6 space-y-2 sm:space-y-4 hover:border-[#E4002B] transition-colors">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-50 text-[#E4002B] flex items-center justify-center font-bold rounded">
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 uppercase">3. Practical Assessment</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                <span className="sm:hidden">Complete realistic retail shifts against automated checks to unlock official NBS certification.</span>
                <span className="hidden sm:inline">Complete realistic retail transactions against automated step checks. Track mistakes, view instant feedback, and certify cashier readiness.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-gray-900 text-white py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-400 space-y-4 md:space-y-0">
          <div className="flex items-center space-x-3">
            <span className="font-extrabold text-white text-base">NATIONAL BOOK STORE</span>
            <span>• Employee Training Portal</span>
          </div>
          <div>
            Isolated Synthetic Sandbox • For Training & Onboarding Purposes Only
          </div>
        </div>
      </footer>

      {/* Cashier Authentication Required Modal */}
      {showAuthModal && (
        <div
          onClick={() => setShowAuthModal(false)}
          className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overscroll-none touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-md w-full max-h-[90dvh] overflow-y-auto border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xl relative"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E4002B] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                    Cashier Sign In Required
                  </h3>
                  <p className="text-xs text-slate-500">NBS POS Training Portal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                aria-label="Close modal"
                title="Close"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-sm text-slate-600 leading-relaxed">
              Access to the interactive POS Terminal Simulator is for registered NBS cashiers and trainees. Please sign in or create your trainee account.
            </p>

            <div className="space-y-3 pt-1">
              <Link href="/login" className="block">
                <Button
                  className="w-full py-2.5 bg-[#E4002B] hover:bg-[#C10024] text-white font-semibold flex items-center justify-center space-x-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In with Account</span>
                </Button>
              </Link>

              <Link href="/signup" className="block">
                <Button
                  variant="outline"
                  className="w-full py-2.5 font-semibold flex items-center justify-center space-x-2"
                >
                  <span>Register as New Trainee</span>
                </Button>
              </Link>

              {demoAccessEnabled && (
                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      await enterDemoMode("admin");
                      setShowAuthModal(false);
                      window.location.href = "/admin";
                    }}
                    className="w-full py-2.5 text-xs font-semibold flex items-center justify-center space-x-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Admin Demo</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={async () => {
                      await enterDemoMode("trainee");
                      setShowAuthModal(false);
                      window.location.href = "/dashboard";
                    }}
                    className="w-full py-2.5 text-xs font-semibold flex items-center justify-center space-x-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#E4002B]" />
                    <span>Trainee Demo</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
