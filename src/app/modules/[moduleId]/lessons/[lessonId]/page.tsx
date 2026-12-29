"use client";

import React, { useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { LearningShell } from "@/components/layout/learning-shell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TRAINING_MODULES } from "@/data/modules";
import { getScenarioForLesson } from "@/data/scenarios";
import { 
  getLocalProgress, 
  fetchProgressFromMariaDb,
  markLessonAsCompleted, 
  UserProgress,
  isModuleUnlocked,
  getBlockingModuleFor,
} from "@/lib/progress/progress-store";
import { useAuth } from "@/lib/auth/auth-context";
import { getLocalizedLesson, getLocalizedModule, useModuleLanguage } from "@/lib/i18n/module-language";
import { ModuleLanguageToggle } from "@/components/ui/module-language-toggle";
import { useSpeech } from "@/lib/speech/use-speech";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";
import { RecapQuizCard } from "@/components/lesson/recap-quiz-card";
import { 
  ArrowLeft, 
  CheckCircle2, 
  ChevronLeft,
  ChevronRight, 
  Award,
  Monitor, 
  BookOpen, 
  Key, 
  Sparkles,
  Video,
  FileImage,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Volume2,
  VolumeX,
  Settings,
  Globe,
  Lock
} from "lucide-react";

function LessonDetailContent() {
  const params = useParams();
  const { user } = useAuth();
  const isStaff =
    user?.role === "branch_admin" || user?.role === "super_admin" || user?.role === "hr";
  const router = useRouter();
  const searchParams = useSearchParams();
  const moduleId = params.moduleId as string;
  const lessonId = params.lessonId as string;

  const fromPractice = searchParams.get("fromPractice") === "true";
  const scoreParam = searchParams.get("score");
  const practiceScore = scoreParam ? parseInt(scoreParam, 10) : null;

  const [progress, setProgress] = useState<UserProgress>({
    completedLessons: [],
    completedModules: [],
    scenarioAttempts: [],
  });
  const [justCompleted, setJustCompleted] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<Set<number>>(() => new Set([0]));
  const [isSlideLoading, setIsSlideLoading] = useState(false);
  const activeImgRef = useRef<HTMLImageElement>(null);
  const activeVideoRef = useRef<HTMLVideoElement>(null);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt?: string; caption?: string } | null>(null);
  const [imageScale, setImageScale] = useState(1);
  const [imagePan, setImagePan] = useState({ x: 0, y: 0 });
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [isWheelZooming, setIsWheelZooming] = useState(false);
  const lightboxViewportRef = useRef<HTMLDivElement>(null);
  const wheelZoomTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStateRef = useRef<{
    initialDistance: number;
    initialScale: number;
    initialMidpoint: { x: number; y: number };
    initialPan: { x: number; y: number };
  } | null>(null);

  const { lang, setLang } = useModuleLanguage();
  const { speechSupported, hasFilipinoVoice, isSpeaking, speak, stop } = useSpeech();
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const optionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveSlideIndex(0);
    setVisitedSlides(new Set([0]));
    setJustCompleted(false);
  }, [lessonId]);

  useEffect(() => {
    setVisitedSlides((prev) => {
      if (prev.has(activeSlideIndex)) return prev;
      const next = new Set(prev);
      next.add(activeSlideIndex);
      return next;
    });
  }, [activeSlideIndex]);

  useEffect(() => {
    if (!isOptionsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(e.target as Node)) {
        setIsOptionsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOptionsOpen]);

  useLockBodyScroll(Boolean(zoomedImage));

  // Smooth proportional wheel & touchpad pinch-to-zoom (passive: false blocks browser zoom)
  useEffect(() => {
    if (!zoomedImage) return;
    const viewport = lightboxViewportRef.current;
    if (!viewport) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      let rawDelta = e.deltaY;
      if (e.deltaMode === 1) rawDelta *= 24;
      else if (e.deltaMode === 2) rawDelta *= 120;
      if (rawDelta === 0) return;

      const sensitivity = e.ctrlKey ? 0.008 : 0.0018;
      const maxStep = e.ctrlKey ? 40 : 100;
      const clampedDelta = Math.max(-maxStep, Math.min(maxStep, rawDelta));
      const factor = Math.exp(-clampedDelta * sensitivity);

      setIsWheelZooming(true);
      if (wheelZoomTimerRef.current) clearTimeout(wheelZoomTimerRef.current);
      wheelZoomTimerRef.current = setTimeout(() => {
        setIsWheelZooming(false);
      }, 120);

      setImageScale((prev) => {
        const next = Math.min(4, Math.max(0.6, Number((prev * factor).toFixed(3))));
        if (next <= 1) {
          setImagePan({ x: 0, y: 0 });
        }
        return next;
      });
    };

    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", handleWheel);
      if (wheelZoomTimerRef.current) {
        clearTimeout(wheelZoomTimerRef.current);
        wheelZoomTimerRef.current = null;
      }
      setIsWheelZooming(false);
    };
  }, [zoomedImage]);

  const openLightbox = (asset: { src: string; alt?: string; caption?: string }) => {
    setZoomedImage(asset);
    setImageScale(1);
    setImagePan({ x: 0, y: 0 });
    setIsDraggingImage(false);
    dragOriginRef.current = null;
    pinchStateRef.current = null;
  };

  const closeLightbox = () => {
    setZoomedImage(null);
    setImageScale(1);
    setImagePan({ x: 0, y: 0 });
    setIsDraggingImage(false);
    dragOriginRef.current = null;
    pinchStateRef.current = null;
  };

  const updateZoomScale = (nextScale: number) => {
    const clamped = Math.min(4, Math.max(0.6, Number(nextScale.toFixed(2))));
    setImageScale(clamped);
    if (clamped <= 1) {
      setImagePan({ x: 0, y: 0 });
    }
  };

  const currentModuleIndex = TRAINING_MODULES.findIndex((m) => m.id === moduleId);
  const currentModule = currentModuleIndex !== -1 ? TRAINING_MODULES[currentModuleIndex] : undefined;

  const currentLessonIndex = currentModule
    ? currentModule.lessons.findIndex((l) => l.id === lessonId)
    : -1;
  const currentLesson = currentLessonIndex !== -1 && currentModule
    ? currentModule.lessons[currentLessonIndex]
    : undefined;

  const localizedModule = currentModule ? getLocalizedModule(currentModule, lang) : undefined;
  const localizedLesson = currentLesson ? getLocalizedLesson(currentLesson, lang) : undefined;
  const slides =
    localizedLesson?.visualAssets && localizedLesson.visualAssets.length > 0
      ? localizedLesson.visualAssets
      : currentLesson?.visualAsset
      ? [currentLesson.visualAsset]
      : [];
  const safeSlideIndex = Math.min(activeSlideIndex, Math.max(0, slides.length - 1));
  const activeSlide = slides[safeSlideIndex] || null;

  const imageSlideIndices = slides
    .map((s, idx) => (s.src.endsWith(".mp4") ? -1 : idx))
    .filter((idx) => idx !== -1);
  const currentLightboxPos = zoomedImage
    ? imageSlideIndices.findIndex((idx) => slides[idx]?.src === zoomedImage.src)
    : -1;
  const canLightboxPrev = currentLightboxPos > 0;
  const canLightboxNext =
    currentLightboxPos !== -1 && currentLightboxPos < imageSlideIndices.length - 1;

  const navigateLightbox = (delta: -1 | 1) => {
    if (currentLightboxPos === -1) return;
    const nextPos = currentLightboxPos + delta;
    if (nextPos < 0 || nextPos >= imageSlideIndices.length) return;
    const targetIdx = imageSlideIndices[nextPos];
    const targetSlide = slides[targetIdx];
    if (!targetSlide) return;
    setActiveSlideIndex(targetIdx);
    openLightbox(targetSlide);
  };

  // Preload next 2 image slides for instant transitions
  useEffect(() => {
    if (!activeSlide) return;
    if (activeSlide.src.endsWith(".mp4")) {
      setIsSlideLoading(!(activeVideoRef.current && activeVideoRef.current.readyState >= 1));
    } else {
      setIsSlideLoading(!(activeImgRef.current && activeImgRef.current.complete));
    }
    const nextImages = [slides[safeSlideIndex + 1], slides[safeSlideIndex + 2]].filter(
      (s) => s && !s.src.endsWith(".mp4")
    );
    nextImages.forEach((s) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = s.src;
    });
  }, [activeSlide?.src, safeSlideIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (zoomedImage) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeLightbox();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          navigateLightbox(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          navigateLightbox(1);
        }
        return;
      }

      if (slides.length > 1) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setActiveSlideIndex((i) => Math.max(0, i - 1));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1));
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  useEffect(() => {
    setProgress(getLocalProgress());
    fetchProgressFromMariaDb().then((merged) => {
      if (merged) setProgress(merged);
    });
    const handleStorageUpdate = () => setProgress(getLocalProgress());
    window.addEventListener("nbs_progress_updated", handleStorageUpdate);
    return () => window.removeEventListener("nbs_progress_updated", handleStorageUpdate);
  }, []);

  useEffect(() => {
    stop();
  }, [lang, lessonId, stop]);

  const isLastLessonInModule = currentModule
    ? currentLessonIndex === currentModule.lessons.length - 1
    : false;

  const nextLesson = (!isLastLessonInModule && currentModule && currentLessonIndex !== -1)
    ? currentModule.lessons[currentLessonIndex + 1]
    : null;

  const nextModule = (isLastLessonInModule && currentModuleIndex < TRAINING_MODULES.length - 1)
    ? TRAINING_MODULES[currentModuleIndex + 1]
    : null;

  const prevLesson = (currentLessonIndex > 0 && currentModule)
    ? currentModule.lessons[currentLessonIndex - 1]
    : null;

  const isUnlocked = currentModule
    ? isModuleUnlocked(currentModule.id, progress, isStaff)
    : false;
  const lessonScenario = currentLesson ? getScenarioForLesson(currentLesson.id) : null;
  const hasCompletedPractice =
    Boolean(currentLesson) &&
    (!lessonScenario ||
      fromPractice ||
      (Array.isArray(progress.scenarioAttempts) &&
        progress.scenarioAttempts.some(
          (a) => a.scenarioId === lessonScenario.id && a.passed
        )));

  // Auto-mark complete once practice is passed
  useEffect(() => {
    if (
      currentModule &&
      currentLesson &&
      isUnlocked &&
      hasCompletedPractice &&
      !progress.completedLessons.includes(currentLesson.id)
    ) {
      const updated = markLessonAsCompleted(currentLesson.id, currentModule.id);
      setProgress(updated);
      setJustCompleted(true);
    }
  }, [hasCompletedPractice, isUnlocked, currentLesson, currentModule, progress.completedLessons]);

  if (!currentModule || !currentLesson || !localizedModule || !localizedLesson) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <DashboardHeader />
        <div className="max-w-4xl mx-auto py-12 px-4 text-center">
          <h1 className="text-xl font-bold text-gray-900">Lesson Not Found</h1>
          <p className="text-sm text-gray-500 mt-2">The requested lesson does not exist.</p>
          <Link href="/dashboard" className="mt-4 inline-block">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const blockingModule = getBlockingModuleFor(currentModule.id, progress);

  if (!isUnlocked && blockingModule) {
    return (
      <LearningShell currentModuleId={moduleId} currentLessonId={lessonId}>
        <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white border-2 border-amber-300 p-6 sm:p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900">
              Module {currentModule.number} is Locked
            </h1>
            <p className="text-sm text-gray-600 max-w-xl mx-auto leading-relaxed">
              You must complete all lessons in{" "}
              <strong className="text-gray-900">
                Module {blockingModule.number}
              </strong>{" "}
              before continuing to Module {currentModule.number}.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href={`/modules/${blockingModule.id}`}>
                <Button className="bg-[#E4002B] hover:bg-[#C10024] text-white font-bold text-xs px-5 py-2.5">
                  Go to Module {blockingModule.number}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </LearningShell>
    );
  }

  const isCompleted = progress.completedLessons.includes(currentLesson.id) || justCompleted;

  const simulatorUrl = lessonScenario
    ? `/simulator?scenario=${lessonScenario.id}&lesson=${currentLesson.id}&module=${currentModule.id}`
    : `/simulator?module=${currentModule.id}&lesson=${currentLesson.id}`;

  const handleMarkComplete = () => {
    if (!hasCompletedPractice) return;
    const updated = markLessonAsCompleted(currentLesson.id, currentModule.id);
    setProgress(updated);
    setJustCompleted(true);
  };

  const handleReadLesson = () => {
    if (!speechSupported) return;
    if (isSpeaking) {
      stop();
      return;
    }
    const text = [
      localizedLesson.title,
      localizedLesson.objective,
      ...localizedLesson.instructions.map((step, i) => `${lang === "tl" ? "Hakbang" : "Step"} ${i + 1}: ${step}`),
    ].join(". ");
    speak(text, lang === "tl" ? "fil-PH" : "en-US");
  };

  return (
    <LearningShell currentModuleId={moduleId} currentLessonId={lessonId}>
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Navigation Breadcrumb & Settings */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/modules/${currentModule.id}`}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-gray-500 hover:text-[#E4002B] min-w-0 flex-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {lang === "tl" ? `Bumalik sa ${localizedModule.title}` : `Back to ${localizedModule.title}`}
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-mono text-gray-400 hidden sm:inline">
              Source: {localizedLesson.deckSlideRef}
            </span>

            <div ref={optionsRef} className="relative shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsOptionsOpen((prev) => !prev)}
                className="text-xs h-7 px-2.5 flex items-center gap-1.5 border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                title="Lesson Options (Read Lesson & Language)"
                aria-label="Lesson Settings"
                aria-expanded={isOptionsOpen}
              >
                <Settings className="w-3.5 h-3.5 text-[#E4002B] shrink-0" />
                <span className="hidden xs:inline">{lang === "tl" ? "Opsyon" : "Options"}</span>
              </Button>

              {isOptionsOpen && (
                <div className="absolute right-0 top-full mt-1.5 z-50 w-52 bg-white border border-gray-200 rounded-md shadow-xl p-2 flex flex-col gap-2 font-sans text-xs">
                  {speechSupported && (lang === "en" || hasFilipinoVoice) && (
                    <button
                      type="button"
                      onClick={() => {
                        handleReadLesson();
                        setIsOptionsOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded font-bold flex items-center justify-between transition-colors cursor-pointer ${
                        isSpeaking
                          ? "bg-red-50 border border-red-300 text-red-700 hover:bg-red-100"
                          : "bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {isSpeaking ? (
                          <VolumeX className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>
                          {isSpeaking
                            ? lang === "tl"
                              ? "Ihinto ang Pagbasa"
                              : "Stop Reading"
                            : lang === "tl"
                            ? "Basahin ang Aralin"
                            : "Read Lesson"}
                        </span>
                      </span>
                    </button>
                  )}

                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 px-1">
                      <Globe className="w-3 h-3 text-[#E4002B] shrink-0" />
                      <span>{lang === "tl" ? "Wika / Language" : "Language"}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded border border-gray-200">
                      <button
                        type="button"
                        onClick={() => {
                          setLang("en");
                          setIsOptionsOpen(false);
                        }}
                        className={`py-1 px-2 rounded text-xs font-bold transition-colors cursor-pointer ${
                          lang === "en"
                            ? "bg-[#E4002B] text-white shadow-xs"
                            : "text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLang("tl");
                          setIsOptionsOpen(false);
                        }}
                        className={`py-1 px-2 rounded text-xs font-bold transition-colors cursor-pointer ${
                          lang === "tl"
                            ? "bg-[#E4002B] text-white shadow-xs"
                            : "text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        Tagalog
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Returned from Practice Callout Banner */}
        {fromPractice && !isCompleted && (
          <div className="bg-emerald-50 border-2 border-emerald-400 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start space-x-3.5">
              <div className="w-9 h-9 bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-xs uppercase font-extrabold text-emerald-800 tracking-wider">
                    Practice Simulation Completed
                  </span>
                  {practiceScore !== null && (
                    <span className="bg-emerald-200 text-emerald-900 text-[11px] font-mono font-bold px-2 py-0.5 rounded">
                      Score: {practiceScore}%
                    </span>
                  )}
                </div>
                <p className="text-sm text-emerald-900 font-medium leading-snug">
                  Great job practicing this procedure! If you feel confident with the steps, mark this lesson complete to record your progress.
                </p>
              </div>
            </div>

            <Button
              onClick={handleMarkComplete}
              className="w-full sm:w-auto font-bold text-xs bg-[#E4002B] hover:bg-[#C10024] text-white flex items-center justify-center space-x-1.5 shadow whitespace-nowrap px-4 py-2.5 flex-shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark Lesson Complete</span>
            </Button>
          </div>
        )}

        {/* 3-Step Lesson Flow Bar */}
        <div className="bg-white border border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
                hasCompletedPractice
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-red-50 border-red-200 text-[#E4002B]"
              }`}
            >
              {hasCompletedPractice ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span className="font-mono">1.</span>}
              <span>{lang === "tl" ? "Basahin at Tingnan ang Slides" : "Read & View Slides"}</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
                hasCompletedPractice
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-amber-50 border-amber-300 text-amber-800"
              }`}
            >
              {hasCompletedPractice ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span className="font-mono">2.</span>}
              <span>{lang === "tl" ? "Mag-practice sa POS" : "Practice in POS"}</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
                hasCompletedPractice
                  ? "bg-[#E4002B] border-[#E4002B] text-white"
                  : "bg-gray-50 border-gray-200 text-gray-500"
              }`}
            >
              <span className="font-mono">3.</span>
              <span>
                {nextLesson
                  ? lang === "tl" ? "Susunod na Aralin" : "Next Lesson"
                  : nextModule
                  ? `Module ${nextModule.number}`
                  : lang === "tl" ? "Final Practical Exam" : "Final Practical Exam"}
              </span>
            </span>
          </div>

          {!hasCompletedPractice && (
            <Link href={simulatorUrl}>
              <Button size="sm" className="bg-[#E4002B] hover:bg-[#C10024] text-white font-bold text-xs px-3 py-1.5 h-auto">
                <Monitor className="w-3.5 h-3.5 mr-1.5" />
                <span>{lang === "tl" ? "Mag-practice Ngayon" : "Jump to Practice"}</span>
              </Button>
            </Link>
          )}
        </div>

        {/* Lesson Title & Objective Card */}
        <div className="bg-white border border-gray-200 p-6 sm:p-8 space-y-4">
          <div className="flex items-center space-x-2">
            <Badge variant="default">Module {localizedModule.number}</Badge>
            <Badge variant="secondary">{lang === "tl" ? "Pamamaraan ng Aralin" : "Lesson Procedure"}</Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            {localizedLesson.title}
          </h1>

          <div className="bg-red-50/60 border-l-4 border-[#E4002B] p-4 text-sm text-gray-800">
            <strong className="text-[#E4002B] font-bold block mb-1">
              {lang === "tl" ? "Layunin ng Aralin:" : "Learning Objective:"}
            </strong>
            {localizedLesson.objective}
          </div>
        </div>

        {/* Function Key Callouts */}
        {localizedLesson.keyCallouts && localizedLesson.keyCallouts.length > 0 && (
          <div className="bg-[#0B192C] text-white p-5 border border-gray-800 space-y-2">
            <div className="flex items-center space-x-2 text-blue-300 font-bold text-xs uppercase tracking-wider">
              <Key className="w-4 h-4" />
              <span>{lang === "tl" ? "Mga Mahalagang POS Function Key sa Araling Ito" : "Key POS Function Callouts For This Lesson"}</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {localizedLesson.keyCallouts.map((keyStr, idx) => (
                <span
                  key={idx}
                  className="bg-blue-900/80 border border-blue-600 px-3 py-1 font-mono text-xs font-bold text-blue-200"
                >
                  {keyStr}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Visual-First Canva Slide & Video Presentation Deck */}
        {activeSlide ? (
          <div className="bg-white border border-gray-200 p-5 sm:p-6 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-bold text-gray-600 border-b border-gray-200 pb-2">
              <span className="uppercase text-[#E4002B]">
                {lang === "tl" ? "Opisyal na Gabay at Demonstrasyon" : "Official Deck Visual References & Demonstrations"}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-slate-100 border border-slate-300 text-slate-700 px-2 py-0.5 text-[11px] font-mono">
                  {lang === "tl"
                    ? `Natapos: ${Math.min(visitedSlides.size, slides.length)}/${slides.length}`
                    : `Viewed ${Math.min(visitedSlides.size, slides.length)} of ${slides.length} slides`}
                </span>
                <span className="text-gray-500">
                  {lang === "tl" ? `Slide ${safeSlideIndex + 1} sa ${slides.length}` : `Slide ${safeSlideIndex + 1} of ${slides.length}`}
                  {localizedLesson.deckSlideRef ? ` • ${localizedLesson.deckSlideRef}` : ""}
                </span>
              </div>
            </div>

            <div className="border border-gray-300 bg-white p-3 space-y-3 shadow-sm">
              {/* Slide Toolbar */}
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center text-[11px] font-mono font-bold">
                  {activeSlide.src.endsWith(".mp4") ? (
                    <>
                      <Video className="w-3.5 h-3.5 text-blue-600 mr-1.5" />
                      <span className="bg-blue-600 text-white px-2 py-0.5 rounded uppercase text-[10px]">
                        ▶ Video Walkthrough
                      </span>
                    </>
                  ) : (
                    <>
                      <FileImage className="w-3.5 h-3.5 text-gray-500 mr-1.5" />
                      <span className="text-gray-600 uppercase">
                        {lang === "tl" ? `Larawan ${safeSlideIndex + 1}` : `Visual Reference ${safeSlideIndex + 1}`}
                      </span>
                    </>
                  )}
                </span>

                {slides.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                      disabled={safeSlideIndex === 0}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-800 rounded disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>{lang === "tl" ? "Nakaraan" : "Prev"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
                      disabled={safeSlideIndex >= slides.length - 1}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border border-gray-800 bg-gray-900 hover:bg-gray-800 text-white rounded disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>{lang === "tl" ? "Susunod" : "Next"}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Active Slide Frame */}
              <div className="relative overflow-hidden bg-black border border-gray-300 flex items-center justify-center min-h-[200px]">
                {isSlideLoading && (
                  <div className="pointer-events-none absolute top-2 left-2 z-10 bg-black/75 text-white text-[10px] font-mono font-bold px-2 py-1 rounded">
                    {lang === "tl" ? "Naglo-load..." : "Loading..."}
                  </div>
                )}
                {activeSlide.src.endsWith(".mp4") ? (
                  <video
                    ref={activeVideoRef}
                    key={activeSlide.src}
                    controls
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={() => setIsSlideLoading(false)}
                    onCanPlay={() => setIsSlideLoading(false)}
                    onError={() => setIsSlideLoading(false)}
                    className="w-full max-h-[460px] bg-black"
                    src={activeSlide.src}
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <div
                    onClick={() => openLightbox(activeSlide)}
                    className="relative group cursor-zoom-in w-full flex items-center justify-center bg-gray-950"
                    title="Click to view enlarged image"
                  >
                    <img
                      ref={activeImgRef}
                      key={activeSlide.src}
                      src={activeSlide.src}
                      alt={activeSlide.alt}
                      decoding="async"
                      onLoad={() => setIsSlideLoading(false)}
                      onError={() => setIsSlideLoading(false)}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      className="w-full h-auto object-contain max-h-[460px] transition-transform duration-200 group-hover:scale-[1.01] select-none"
                    />
                    <div className="absolute top-2 right-2 bg-black/75 text-white text-[10px] font-bold px-2 py-1 rounded flex items-center space-x-1 opacity-85 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3 h-3" />
                      <span>{lang === "tl" ? "Palakihin" : "Enlarge"}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Slide Caption */}
              <p className="text-xs sm:text-sm text-gray-800 font-sans text-center pt-1 font-semibold">
                {activeSlide.caption}
              </p>

              {/* Quick Slide Jump Pills */}
              {slides.length > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2 border-t border-gray-200">
                  {slides.map((s, idx) => {
                    const isVid = s.src.endsWith(".mp4");
                    const isActive = idx === safeSlideIndex;
                    const isSeen = visitedSlides.has(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlideIndex(idx)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                          isActive
                            ? isVid
                              ? "bg-blue-700 text-white border-blue-800"
                              : "bg-[#E4002B] text-white border-[#E4002B]"
                            : isVid
                            ? "bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100"
                            : isSeen
                            ? "bg-emerald-50/70 text-emerald-900 border-emerald-200 hover:bg-emerald-100"
                            : "bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100"
                        }`}
                      >
                        {isVid && <Video className="w-3 h-3" />}
                        <span>{isVid ? "▶ Video" : `${idx + 1}`}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="border border-dashed border-gray-300 bg-gray-50 p-6 text-center space-y-2">
            <div className="text-xs font-mono font-bold text-gray-500 uppercase">
              Visual Reference Placeholder: {currentLesson.deckSlideRef}
            </div>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              Terminal layout and procedure screenshots correspond to {currentLesson.deckSlideRef} in the official cashier training deck.
            </p>
          </div>
        )}

        {/* Ordered Step-by-Step Instructions */}
        <div className="bg-white border border-gray-200 p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-gray-900 uppercase tracking-tight border-b pb-2">
            {lang === "tl" ? "Pamantayang Hakbang ng Cashier (SOP)" : "Standard Cashier Operating Procedure"}
          </h2>

          <div className="space-y-4">
            {localizedLesson.instructions.map((step, idx) => (
              <div key={idx} className="flex items-start space-x-4">
                <div className="w-7 h-7 bg-[#E4002B] text-white font-black text-xs flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </div>
                <div className="text-sm text-gray-800 pt-0.5 leading-relaxed">
                  {step}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Canva Quick F-Key Recap Check */}
        {currentLesson.recapQuestions && currentLesson.recapQuestions.length > 0 && (
          <RecapQuizCard
            questions={currentLesson.recapQuestions}
            lessonId={currentLesson.id}
            lang={lang}
          />
        )}

        {/* Sticky Clear Next-Step Action Bar */}
        <div className="sticky bottom-0 z-20 bg-white border-t-2 sm:border-2 border-gray-300 shadow-lg px-3 py-2.5 sm:p-4 pb-[calc(0.625rem+env(safe-area-inset-bottom))] sm:pb-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {prevLesson ? (
              <Link
                href={`/modules/${currentModule.id}/lessons/${prevLesson.id}`}
                className="w-full sm:w-auto"
              >
                <Button
                  variant="outline"
                  className="w-full sm:w-auto font-bold text-xs flex items-center justify-center space-x-1 border-gray-300 text-gray-700 hover:text-[#E4002B]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{lang === "tl" ? "Nakaraang Aralin" : "Previous Lesson"}</span>
                </Button>
              </Link>
            ) : (
              <Link href={`/modules/${currentModule.id}`} className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto font-bold text-xs flex items-center justify-center space-x-1 border-gray-300 text-gray-700 hover:text-[#E4002B]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{lang === "tl" ? "Module Overview" : "Module Overview"}</span>
                </Button>
              </Link>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto justify-end">
            {!hasCompletedPractice ? (
              <Link href={simulatorUrl} className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-[#E4002B] hover:bg-[#C10024] text-white font-black text-sm flex items-center justify-center space-x-2 px-6 py-2.5 shadow-sm"
                >
                  <Monitor className="w-4 h-4" />
                  <span>{lang === "tl" ? "Mag-practice sa POS" : "Practice This Lesson in POS"}</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href={simulatorUrl} className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto font-bold text-xs flex items-center justify-center space-x-1.5 border-gray-300 text-gray-700"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>{lang === "tl" ? "Ulitin ang Practice" : "Practice Again"}</span>
                  </Button>
                </Link>

                {nextLesson ? (
                  <Link
                    href={`/modules/${currentModule.id}/lessons/${nextLesson.id}`}
                    className="w-full sm:w-auto"
                  >
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center space-x-2 px-6 py-2.5 shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{lang === "tl" ? "Susunod na Aralin" : "Continue to Next Lesson"}</span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                ) : nextModule ? (
                  <Link
                    href={`/modules/${nextModule.id}`}
                    className="w-full sm:w-auto"
                  >
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center space-x-2 px-6 py-2.5 shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {lang === "tl"
                          ? `Magpatuloy sa Module ${nextModule.number}`
                          : `Continue to Module ${nextModule.number}`}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                ) : (
                  <Link
                    href="/simulator?exam=practical"
                    className="w-full sm:w-auto"
                  >
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-[#E4002B] hover:bg-[#C10024] text-white font-black text-sm flex items-center justify-center space-x-2 px-6 py-2.5 shadow-sm"
                    >
                      <Award className="w-4 h-4" />
                      <span>{lang === "tl" ? "Simulan ang Final Practical Exam" : "Start Final Practical Exam"}</span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Image Lightbox Modal */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xs flex flex-col items-center justify-between p-3 sm:p-6 animate-in fade-in duration-150 overscroll-none touch-none select-none"
          onClick={closeLightbox}
        >
          {/* Top Bar with Controls */}
          <div
            className="w-full max-w-5xl flex items-center justify-between gap-2 text-white pb-2 sm:pb-3 shrink-0 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center space-x-1.5 sm:space-x-2 text-xs font-mono font-bold text-gray-300 min-w-0 flex-1">
              <FileImage className="w-4 h-4 text-[#E4002B] shrink-0" />
              {imageSlideIndices.length > 1 && currentLightboxPos !== -1 && (
                <span className="bg-gray-800 border border-gray-700 text-yellow-300 px-1.5 py-0.5 rounded text-[11px] shrink-0">
                  {currentLightboxPos + 1} / {imageSlideIndices.length}
                </span>
              )}
              <span className="truncate">{zoomedImage.alt || "Visual Reference"}</span>
            </div>

            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
              <div className="flex items-center bg-gray-800 rounded px-1.5 sm:px-2 py-1 border border-gray-700 space-x-0.5 sm:space-x-1 shrink-0">
                <button
                  type="button"
                  onClick={() => updateZoomScale(imageScale - 0.25)}
                  className="p-1 hover:bg-gray-700 text-gray-200 rounded cursor-pointer shrink-0"
                  title="Zoom Out"
                  aria-label="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4 shrink-0" />
                </button>
                <span className="text-[11px] sm:text-xs font-mono font-bold text-gray-300 px-1 min-w-[38px] text-center select-none">
                  {Math.round(imageScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => updateZoomScale(imageScale + 0.25)}
                  className="p-1 hover:bg-gray-700 text-gray-200 rounded cursor-pointer shrink-0"
                  title="Zoom In"
                  aria-label="Zoom In"
                >
                  <ZoomIn className="w-4 h-4 shrink-0" />
                </button>
                {(imageScale !== 1 || imagePan.x !== 0 || imagePan.y !== 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setImageScale(1);
                      setImagePan({ x: 0, y: 0 });
                    }}
                    className="p-1 hover:bg-gray-700 text-yellow-400 rounded cursor-pointer ml-0.5 shrink-0"
                    title="Reset Zoom"
                    aria-label="Reset Zoom"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 bg-gray-800 hover:bg-red-600 active:bg-red-700 text-white rounded-full border border-gray-600 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
                title="Close (Esc)"
                aria-label="Close enlarged image"
              >
                <X className="w-5 h-5 shrink-0" />
              </button>
            </div>
          </div>

          {/* Zoomable Image Viewport */}
          <div
            ref={lightboxViewportRef}
            className={`flex-1 w-full max-w-5xl flex items-center justify-center overflow-hidden p-2 relative touch-none ${
              imageScale > 1
                ? isDraggingImage
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : "cursor-zoom-in"
            }`}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => {
              e.stopPropagation();
              if (imageScale > 1.05) {
                setImageScale(1);
                setImagePan({ x: 0, y: 0 });
              } else {
                setImageScale(2);
              }
            }}
            onMouseDown={(e) => {
              if (e.button !== 0 || imageScale <= 1) return;
              e.preventDefault();
              setIsDraggingImage(true);
              dragOriginRef.current = {
                x: e.clientX - imagePan.x,
                y: e.clientY - imagePan.y,
              };
            }}
            onMouseMove={(e) => {
              if (!isDraggingImage || !dragOriginRef.current || imageScale <= 1) return;
              e.preventDefault();
              setImagePan({
                x: e.clientX - dragOriginRef.current.x,
                y: e.clientY - dragOriginRef.current.y,
              });
            }}
            onMouseUp={() => {
              setIsDraggingImage(false);
              dragOriginRef.current = null;
            }}
            onMouseLeave={() => {
              setIsDraggingImage(false);
              dragOriginRef.current = null;
            }}
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                const t1 = e.touches[0];
                const t2 = e.touches[1];
                const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
                const midX = (t1.clientX + t2.clientX) / 2;
                const midY = (t1.clientY + t2.clientY) / 2;
                pinchStateRef.current = {
                  initialDistance: Math.max(1, dist),
                  initialScale: imageScale,
                  initialMidpoint: { x: midX, y: midY },
                  initialPan: { ...imagePan },
                };
                dragOriginRef.current = null;
                setIsDraggingImage(true);
              } else if (e.touches.length === 1 && imageScale > 1) {
                const t1 = e.touches[0];
                dragOriginRef.current = {
                  x: t1.clientX - imagePan.x,
                  y: t1.clientY - imagePan.y,
                };
                setIsDraggingImage(true);
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && pinchStateRef.current) {
                const t1 = e.touches[0];
                const t2 = e.touches[1];
                const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
                const midX = (t1.clientX + t2.clientX) / 2;
                const midY = (t1.clientY + t2.clientY) / 2;
                const ratio = dist / pinchStateRef.current.initialDistance;
                const nextScale = Math.min(
                  4,
                  Math.max(0.6, Number((pinchStateRef.current.initialScale * ratio).toFixed(2)))
                );
                setImageScale(nextScale);
                if (nextScale > 1) {
                  setImagePan({
                    x: pinchStateRef.current.initialPan.x + (midX - pinchStateRef.current.initialMidpoint.x),
                    y: pinchStateRef.current.initialPan.y + (midY - pinchStateRef.current.initialMidpoint.y),
                  });
                } else {
                  setImagePan({ x: 0, y: 0 });
                }
              } else if (e.touches.length === 1 && dragOriginRef.current && imageScale > 1) {
                const t1 = e.touches[0];
                setImagePan({
                  x: t1.clientX - dragOriginRef.current.x,
                  y: t1.clientY - dragOriginRef.current.y,
                });
              }
            }}
            onTouchEnd={(e) => {
              if (e.touches.length < 2) {
                pinchStateRef.current = null;
              }
              if (e.touches.length === 1 && imageScale > 1) {
                const t1 = e.touches[0];
                dragOriginRef.current = {
                  x: t1.clientX - imagePan.x,
                  y: t1.clientY - imagePan.y,
                };
              } else if (e.touches.length === 0) {
                dragOriginRef.current = null;
                setIsDraggingImage(false);
              }
            }}
          >
            {imageSlideIndices.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateLightbox(-1);
                  }}
                  disabled={!canLightboxPrev}
                  aria-label="Previous slide"
                  title="Previous slide (Left Arrow)"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gray-900/90 hover:bg-[#E4002B] text-white border border-gray-600 flex items-center justify-center shadow-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-gray-900/90 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateLightbox(1);
                  }}
                  disabled={!canLightboxNext}
                  aria-label="Next slide"
                  title="Next slide (Right Arrow)"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gray-900/90 hover:bg-[#E4002B] text-white border border-gray-600 flex items-center justify-center shadow-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-gray-900/90 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <img
              src={zoomedImage.src}
              alt={zoomedImage.alt}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              style={{
                transform: `translate3d(${imagePan.x}px, ${imagePan.y}px, 0) scale(${imageScale})`,
                transformOrigin: "center center",
                maxHeight: "76vh",
                maxWidth: "100%",
              }}
              className={`w-auto h-auto object-contain select-none pointer-events-none shadow-2xl rounded will-change-transform ${
                isDraggingImage || isWheelZooming ? "" : "transition-transform duration-150 ease-out"
              }`}
            />
          </div>

          {/* Bottom Caption Bar */}
          {zoomedImage.caption && (
            <div
              className="w-full max-w-3xl text-center bg-gray-900/90 text-gray-200 text-xs sm:text-sm py-2 px-4 rounded border border-gray-800 mt-2 shrink-0 z-20"
              onClick={(e) => e.stopPropagation()}
            >
              {zoomedImage.caption}
            </div>
          )}
        </div>
      )}
    </LearningShell>
  );
}

export default function LessonDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center font-mono text-sm text-gray-500">
          Loading lesson details...
        </div>
      }
    >
      <LessonDetailContent />
    </Suspense>
  );
}