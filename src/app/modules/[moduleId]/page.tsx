"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { LearningShell } from "@/components/layout/learning-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TRAINING_MODULES } from "@/data/modules";
import { getScenarioForLesson, getScenarioForModule } from "@/data/scenarios";
import {
  getLocalProgress,
  fetchProgressFromMariaDb,
  UserProgress,
  hasPassedModuleAssessment,
  isModuleUnlocked,
  getBlockingModuleFor,
} from "@/lib/progress/progress-store";
import { useAuth } from "@/lib/auth/auth-context";
import { getLocalizedLesson, getLocalizedModule, useModuleLanguage } from "@/lib/i18n/module-language";
import { ModuleLanguageToggle } from "@/components/ui/module-language-toggle";
import { 
  ArrowLeft, 
  CheckCircle2, 
  Circle, 
  ChevronRight, 
  Monitor, 
  FileText,
  Award,
  Clock,
  Lock
} from "lucide-react";

export default function ModuleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = params.moduleId as string;

  const [progress, setProgress] = useState<UserProgress>({
    completedLessons: [],
    completedModules: [],
    scenarioAttempts: [],
  });
  const { user } = useAuth();
  const isStaff =
    user?.role === "branch_admin" || user?.role === "super_admin" || user?.role === "hr";
  const { lang, setLang } = useModuleLanguage();

  useEffect(() => {
    setProgress(getLocalProgress());
    fetchProgressFromMariaDb().then((serverProg) => {
      if (serverProg) setProgress(serverProg);
    });
    const handleUpdate = () => setProgress(getLocalProgress());
    window.addEventListener("nbs_progress_updated", handleUpdate);
    return () => window.removeEventListener("nbs_progress_updated", handleUpdate);
  }, []);

  const currentModuleIndex = TRAINING_MODULES.findIndex((m) => m.id === moduleId);
  const currentModule = currentModuleIndex !== -1 ? TRAINING_MODULES[currentModuleIndex] : undefined;

  if (!currentModule) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <DashboardHeader />
        <div className="max-w-4xl mx-auto py-12 px-4 text-center">
          <h1 className="text-xl font-bold text-gray-900">Module Not Found</h1>
          <p className="text-sm text-gray-500 mt-2">The requested training module does not exist.</p>
          <Link href="/dashboard" className="mt-4 inline-block">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const prevModule = currentModuleIndex > 0 ? TRAINING_MODULES[currentModuleIndex - 1] : null;
  const nextModule = (currentModuleIndex !== -1 && currentModuleIndex < TRAINING_MODULES.length - 1)
    ? TRAINING_MODULES[currentModuleIndex + 1]
    : null;

  const completedInMod = currentModule.lessons.filter((l) =>
    progress.completedLessons.includes(l.id)
  ).length;
  const isAllComplete = completedInMod === currentModule.lessons.length;
  const moduleAssessment = getScenarioForModule(currentModule.id);
  const hasPassedAssessment = hasPassedModuleAssessment(currentModule.id, progress);
  const isUnlocked = isModuleUnlocked(currentModule.id, progress, isStaff);
  const blockingModule = getBlockingModuleFor(currentModule.id, progress);

  const localizedModule = getLocalizedModule(currentModule, lang);

  if (!isUnlocked && blockingModule) {
    return (
      <LearningShell currentModuleId={moduleId}>
        <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white border-2 border-amber-300 p-6 sm:p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900">
              Module {currentModule.number} is Locked
            </h1>
            <p className="text-sm text-gray-600 max-w-xl mx-auto leading-relaxed">
              You must complete and pass the{" "}
              <strong className="text-gray-900">
                Module {blockingModule.number} Practical Assessment
              </strong>{" "}
              before continuing to Module {currentModule.number}.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href={`/simulator?module=${blockingModule.id}`}>
                <Button className="bg-[#E4002B] hover:bg-[#C10024] text-white font-bold text-xs px-5 py-2.5">
                  Take Module {blockingModule.number} Assessment
                </Button>
              </Link>
              <Link href={`/modules/${blockingModule.id}`}>
                <Button variant="outline" className="font-bold text-xs px-5 py-2.5">
                  Go to Module {blockingModule.number}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </LearningShell>
    );
  }

  return (
    <LearningShell currentModuleId={moduleId}>
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Navigation Breadcrumb & Language Toggle */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-1 text-xs font-semibold text-gray-500 hover:text-[#E4002B] min-w-0 flex-1"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{lang === "tl" ? "Bumalik sa Dashboard" : "Back to Dashboard"}</span>
          </Link>
          <div className="shrink-0">
            <ModuleLanguageToggle lang={lang} onChange={setLang} />
          </div>
        </div>

        {/* Module Header Card */}
        <div className="bg-white border border-gray-200 p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="default">Module {localizedModule.number}</Badge>
            <span className="text-xs font-mono text-gray-500">
              Source: {localizedModule.deckPages}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            {localizedModule.title}
          </h1>

          <p className="text-sm text-gray-600 leading-relaxed max-w-3xl">
            {localizedModule.shortDesc}
          </p>

          <div className="pt-2 flex items-center space-x-4 text-xs font-medium text-gray-500">
            <span>{localizedModule.lessons.length} {localizedModule.lessons.length === 1 ? "Lesson" : "Lessons"}</span>
            <span>•</span>
            <span>
              Status:{" "}
              {isAllComplete && hasPassedAssessment ? (
                <strong className="text-emerald-600">{lang === "tl" ? "Pasado at Kumpleto" : "Completed & Passed"}</strong>
              ) : isAllComplete ? (
                <strong className="text-amber-600">{lang === "tl" ? "Handa na sa Assessment" : "Lessons Done • Take Assessment"}</strong>
              ) : (
                <strong className="text-amber-600">
                  {completedInMod}/{localizedModule.lessons.length} {lang === "tl" ? "Tapos" : "Done"}
                </strong>
              )}
            </span>
          </div>
        </div>

        {/* Lessons List */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-900 uppercase tracking-tight">
            {lang === "tl" ? "Mga Aralin sa Module" : "Module Lessons"}
          </h2>

          <div className="space-y-3">
            {(() => {
              const firstIncompleteId = currentModule.lessons.find(
                (l) => !progress.completedLessons.includes(l.id)
              )?.id;
              return localizedModule.lessons.map((rawLesson, idx) => {
                const lesson = getLocalizedLesson(rawLesson, lang);
                const isCompleted = progress.completedLessons.includes(lesson.id);
                const isNextUp = lesson.id === firstIncompleteId;
                const lessonScenario = getScenarioForLesson(lesson.id);
                const isPracticePassed = Boolean(
                  lessonScenario &&
                    progress.scenarioAttempts.some(
                      (a) => a.scenarioId === lessonScenario.id && a.passed
                    )
                );

                return (
                  <Card
                    key={lesson.id}
                    className={`p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${
                      isNextUp
                        ? "border-2 border-[#E4002B]/70 bg-white shadow-sm"
                        : "hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start space-x-4">
                      <div className="mt-1">
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Circle className={`w-5 h-5 ${isNextUp ? "text-[#E4002B]" : "text-gray-300"}`} />
                        )}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-gray-400">
                          <span>Lesson {idx + 1} • {lesson.deckSlideRef}</span>
                          {lessonScenario && (
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-sans font-bold rounded ${
                                isPracticePassed
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border border-amber-200"
                              }`}
                            >
                              {isPracticePassed
                                ? lang === "tl" ? "Practice Pasado" : "Practice Passed"
                                : lang === "tl" ? "Practice Pending" : "Practice Pending"}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-gray-900">
                          {lesson.title}
                        </h3>
                        <p className="text-xs text-gray-600 mt-1 max-w-xl">
                          {lesson.objective}
                        </p>
                        {(lesson.visualAsset || (lesson.visualAssets && lesson.visualAssets.length > 0)) && (
                          <div className="mt-2.5 flex items-center space-x-2 text-xs text-[#E4002B] font-semibold">
                            <FileText className="w-3.5 h-3.5" />
                            <span>
                              Includes Official Visual Reference: {lesson.deckSlideRef}
                              {lesson.visualAssets?.some((a) => a.src.endsWith(".mp4")) ? " • Video Walkthrough" : ""}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center w-full sm:w-auto shrink-0">
                      <Link href={`/modules/${currentModule.id}/lessons/${lesson.id}`} className="w-full sm:w-auto">
                        <Button
                          variant={isNextUp ? "primary" : "outline"}
                          size="sm"
                          className="w-full sm:w-auto font-bold text-xs flex items-center justify-center space-x-1 px-4"
                        >
                          <span>
                            {isCompleted
                              ? lang === "tl" ? "Balikan ang Aralin" : "Review Lesson"
                              : isNextUp
                              ? lang === "tl" ? "Simulan ang Aralin" : "Start Lesson"
                              : lang === "tl" ? "Buksan ang Aralin" : "Open Lesson"}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              });
            })()}
          </div>
        </div>

        {/* End-of-Module Practical Assessment */}
        {isAllComplete || isStaff ? (
          <div className="border-2 border-[#0B192C] bg-[#0B192C] text-white p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start sm:items-center space-x-3.5">
              <div className={`w-11 h-11 rounded flex items-center justify-center flex-shrink-0 shadow-sm ${hasPassedAssessment ? "bg-emerald-600" : "bg-[#E4002B]"}`}>
                <Award className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-yellow-400/20 text-yellow-300 border border-yellow-400/40">
                    End-of-Module Test
                  </span>
                  {hasPassedAssessment ? (
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                      Passed
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-red-500/25 text-red-200 border border-red-400/50">
                      Required to Unlock Next Module
                    </span>
                  )}
                  <h3 className="text-sm font-black text-white uppercase tracking-wide">
                    {hasPassedAssessment
                      ? "Module Practical Assessment Passed!"
                      : "Ready for the Module Practical Assessment?"}
                  </h3>
                </div>
                <p className="text-xs text-gray-200 leading-relaxed max-w-2xl">
                  Put everything you learned across all lessons in this module to the test. You will handle a combined real-world cashier scenario to verify your mastery.
                </p>
              </div>
            </div>
            <div className="w-full sm:w-auto flex-shrink-0 flex flex-col items-center gap-1.5">
              <Link href={`/simulator?module=${currentModule.id}`} className="w-full sm:w-auto">
                <Button
                  size="sm"
                  variant={hasPassedAssessment ? "outline" : "primary"}
                  className={
                    hasPassedAssessment
                      ? "w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border-white/30 font-bold text-xs whitespace-nowrap px-4 py-2.5"
                      : "w-full sm:w-auto bg-[#E4002B] hover:bg-[#C10024] text-white font-bold text-xs whitespace-nowrap px-4 py-2.5 shadow-sm"
                  }
                >
                  {hasPassedAssessment ? "Retake Assessment" : "Take Module Assessment"}
                </Button>
              </Link>
              {moduleAssessment?.timeLimitSeconds && (
                <span className="inline-flex items-center justify-center space-x-1 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-red-500/20 text-red-200 border border-red-400/40">
                  <Clock className="w-3 h-3" />
                  <span>Time Limit: {Math.floor(moduleAssessment.timeLimitSeconds / 60)} Mins</span>
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="border border-gray-300 bg-gray-100 text-gray-700 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-start sm:items-center space-x-3.5">
              <div className="w-10 h-10 rounded bg-gray-200 text-gray-500 flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-gray-200 text-gray-600 border border-gray-300">
                    Step 2 • End-of-Module Test
                  </span>
                  <h3 className="text-sm font-black text-gray-800 uppercase tracking-wide">
                    Module Practical Assessment (Locked)
                  </h3>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed max-w-2xl">
                  {lang === "tl"
                    ? "Tapusin muna ang lahat ng aralin sa itaas upang mabuksan ang Module Practical Assessment."
                    : "Complete all lessons above first to unlock the Module Practical Assessment."}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              disabled
              className="w-full sm:w-auto bg-gray-300 text-gray-600 font-bold text-xs whitespace-nowrap px-4 py-2.5 cursor-not-allowed"
            >
              <Lock className="w-3.5 h-3.5 mr-1.5" />
              <span>{lang === "tl" ? "Tapusin Muna ang Aralin" : "Complete Lessons First"}</span>
            </Button>
          </div>
        )}

        {/* Sticky Module Navigation Footer */}
        <div className="sticky bottom-0 z-20 bg-white border-t-2 sm:border-2 border-gray-300 shadow-lg px-3 py-2.5 sm:p-4 pb-[calc(0.625rem+env(safe-area-inset-bottom))] sm:pb-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
          {prevModule ? (
            <Link href={`/modules/${prevModule.id}`} className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="w-full sm:w-auto font-bold text-xs flex items-center justify-center space-x-1 border-gray-300 text-gray-700 hover:text-[#E4002B]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{lang === "tl" ? "Nakaraang Module" : "Previous Module"}</span>
              </Button>
            </Link>
          ) : (
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="w-full sm:w-auto font-bold text-xs flex items-center justify-center space-x-1 border-gray-300 text-gray-700 hover:text-[#E4002B]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{lang === "tl" ? "Bumalik sa Dashboard" : "Back to Dashboard"}</span>
              </Button>
            </Link>
          )}

          <div className="w-full sm:w-auto flex flex-col sm:items-end gap-1">
            {(() => {
              const firstIncompleteIdx = currentModule.lessons.findIndex(
                (l) => !progress.completedLessons.includes(l.id)
              );
              const firstIncompleteLesson =
                firstIncompleteIdx !== -1 ? currentModule.lessons[firstIncompleteIdx] : null;

              if (hasPassedAssessment || isStaff) {
                if (nextModule) {
                  return (
                    <Link href={`/modules/${nextModule.id}`} className="w-full sm:w-auto">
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
                  );
                }
                return (
                  <Link href="/simulator?exam=practical" className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-[#E4002B] hover:bg-[#C10024] text-white font-black text-sm flex items-center justify-center space-x-2 px-6 py-2.5 shadow-sm"
                    >
                      <Award className="w-4 h-4" />
                      <span>{lang === "tl" ? "Simulan ang Final Practical Exam" : "Start Final Practical Exam"}</span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                );
              }

              if (firstIncompleteLesson) {
                return (
                  <div className="w-full sm:w-auto flex flex-col sm:items-end gap-1">
                    <span className="text-[11px] font-semibold text-gray-600 text-center sm:text-right">
                      {lang === "tl"
                        ? `Susunod na Hakbang: Tapusin ang Aralin ${firstIncompleteIdx + 1}`
                        : `Next Step: Complete Lesson ${firstIncompleteIdx + 1} first`}
                    </span>
                    <Link
                      href={`/modules/${currentModule.id}/lessons/${firstIncompleteLesson.id}`}
                      className="w-full sm:w-auto"
                    >
                      <Button
                        size="lg"
                        className="w-full sm:w-auto bg-[#E4002B] hover:bg-[#C10024] text-white font-black text-sm flex items-center justify-center space-x-2 px-6 py-2.5 shadow-sm"
                      >
                        <span>
                          {lang === "tl"
                            ? `Simulan ang Aralin ${firstIncompleteIdx + 1}`
                            : `Go to Lesson ${firstIncompleteIdx + 1}`}
                        </span>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                );
              }

              return (
                <div className="w-full sm:w-auto flex flex-col sm:items-end gap-1">
                  <span className="text-[11px] font-semibold text-amber-700 text-center sm:text-right">
                    {lang === "tl"
                      ? nextModule
                        ? `Susunod na Hakbang: Ipasa ang Module ${currentModule.number} Assessment para mabuksan ang Module ${nextModule.number}`
                        : `Susunod na Hakbang: Ipasa ang Module ${currentModule.number} Assessment`
                      : nextModule
                      ? `Next Step: Pass Module ${currentModule.number} Assessment to unlock Module ${nextModule.number}`
                      : `Next Step: Pass Module ${currentModule.number} Assessment`}
                  </span>
                  <Link href={`/simulator?module=${currentModule.id}`} className="w-full sm:w-auto">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-[#E4002B] hover:bg-[#C10024] text-white font-black text-sm flex items-center justify-center space-x-2 px-6 py-2.5 shadow-sm"
                    >
                      <Award className="w-4 h-4" />
                      <span>
                        {lang === "tl"
                          ? `Kumuha ng Module ${currentModule.number} Assessment`
                          : `Take Module ${currentModule.number} Assessment`}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </LearningShell>
  );
}
