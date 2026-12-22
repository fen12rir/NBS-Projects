"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { useAuth } from "@/lib/auth/auth-context";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TRAINING_MODULES } from "@/data/modules";
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  ShieldAlert, 
  Award, 
  RotateCcw, 
  LogOut, 
  Check, 
  AlertTriangle,
  History,
  Lock,
  Unlock,
  ChevronDown,
  ChevronUp,
  Trash2,
  Archive
} from "lucide-react";

interface TraineeDossier {
  trainee: {
    id: string;
    fullName: string;
    email: string;
    contactNo: string;
    branchCode: string;
    branchName: string;
    branchRegion: string;
    role: string;
    status: "active" | "pending" | "rejected" | "deactivated";
    rejectionReason?: string | null;
    employeeId?: string | null;
    posUsername?: string | null;
    posPassword?: string | null;
    accessExpiresAt?: string | null;
    disabledReason?: string | null;
    lastLoginAt?: string | null;
    createdAt: string;
  };
  progress: {
    completedLessons: string[];
    completedModules: string[];
    lastActiveLessonId?: string | null;
    lastActiveModuleId?: string | null;
    certificationCompletedAt?: string | null;
    certificateId?: string | null;
  };
  lessonCompletions: Array<{
    lessonId: string;
    moduleId: string;
    completedAt: string;
  }>;
  attempts: Array<{
    id: string;
    scenarioId: string;
    scenarioTitle: string;
    score: number;
    passed: boolean;
    stepsCompleted: number;
    totalSteps: number;
    hintsUsed: number;
    timeSpentSeconds: number;
    mistakes: any[];
    caseResults?: any[] | null;
    timestamp: string;
  }>;
  auditLogs: Array<{
    id: number;
    actorName: string;
    action: string;
    details: any;
    createdAt: string;
  }>;
}

export default function TraineeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user: adminUser } = useAuth();
  const isSuper = adminUser?.role === "super_admin";
  const isHr = adminUser?.role === "hr";
  const traineeId = params.id as string;

  const [dossier, setDossier] = useState<TraineeDossier | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Expiry custom state
  const [customExpiryDate, setCustomExpiryDate] = useState<string>("");
  const [isUpdatingExpiry, setIsUpdatingExpiry] = useState<boolean>(false);

  // Employee ID edit
  const [isEditingEmpId, setIsEditingEmpId] = useState(false);
  const [empIdInput, setEmpIdInput] = useState("");

  // Deactivate reason
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);

  // Attempt Detail Expansion
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);
  const [selectedExamAttemptId, setSelectedExamAttemptId] = useState<string | null>(null);
  const [deactivateReason, setDeactivateReason] = useState("");

  const fetchDossier = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
      setErrorMessage(null);
    }
    try {
      const res = await fetch(`/api/admin/trainees/${traineeId}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load trainee dossier");
      const data = await res.json();
      setDossier(data);
      if (data.trainee.employeeId) setEmpIdInput(data.trainee.employeeId);
      if (data.trainee.accessExpiresAt) {
        setCustomExpiryDate(new Date(data.trainee.accessExpiresAt).toISOString().split("T")[0]);
      }
    } catch (err: any) {
      if (!silent) setErrorMessage(err.message || "Failed to load details");
    } finally {
      setIsLoading(false);
    }
  }, [traineeId]);

  useEffect(() => {
    if (traineeId) fetchDossier(false);
  }, [traineeId, fetchDossier]);

  useAutoRefresh(() => {
    if (traineeId) fetchDossier(true);
  }, { intervalMs: 20000 });

  const handlePatch = async (payload: any) => {
    try {
      const res = await fetch(`/api/admin/trainees/${traineeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setFeedback(data.message || "Updated successfully");
      fetchDossier();
    } catch (err: any) {
      setErrorMessage(err.message || "Action failed");
    }
  };

  const handleDeleteTrainee = async () => {
    if (!dossier) return;
    if (
      !confirm(
        `Permanently delete trainee account for ${dossier.trainee.fullName} (${dossier.trainee.email}) and all of their training history? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/trainees/${traineeId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete trainee");
      router.push("/admin/trainees");
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to delete trainee");
    }
  };

  if (isLoading) {
    return (
      <AdminShell>
        <div className="py-16 text-center text-gray-500 font-medium">
          Loading trainee profile and history...
        </div>
      </AdminShell>
    );
  }

  if (!dossier) {
    return (
      <AdminShell>
        <div className="p-8 bg-white border border-gray-300 text-center">
          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <h2 className="text-base font-bold text-gray-900">Trainee Not Found</h2>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            The requested cashier profile does not exist or belongs to another branch.
          </p>
          <Link href="/admin/trainees">
            <Button size="sm" variant="outline">
              Return to Directory
            </Button>
          </Link>
        </div>
      </AdminShell>
    );
  }

  const { trainee, progress, lessonCompletions, attempts, auditLogs } = dossier;

  const totalLessons = TRAINING_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessonsSet = new Set(progress.completedLessons || []);
  const progressPercent = Math.min(100, Math.round((completedLessonsSet.size / totalLessons) * 100));

  const daysRemaining = trainee.accessExpiresAt
    ? Math.ceil((new Date(trainee.accessExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <Link href="/admin/trainees" className="hover:text-[#E4002B] flex items-center space-x-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Trainee Directory</span>
          </Link>
          <span>/</span>
          <span className="font-bold text-gray-800">{trainee.fullName}</span>
        </div>

        {/* Feedback Alerts */}
        {feedback && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{feedback}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-emerald-700 font-bold">×</button>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-300 text-red-700 text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-red-700 font-bold">×</button>
          </div>
        )}

        {/* Trainee Profile & Performance Record Header */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {trainee.fullName}
                </h1>
                <span
                  className={`px-2 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase shrink-0 leading-none inline-flex items-center ${
                    trainee.status === "active"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : trainee.status === "pending"
                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                      : trainee.status === "deactivated"
                      ? "bg-slate-100 text-slate-600 border border-slate-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}
                >
                  {trainee.status}
                </span>
                {progress.certificationCompletedAt && (
                  <span className="bg-[#E4002B] text-white px-2 py-0.5 rounded-none text-[10px] font-bold uppercase flex items-center space-x-1 shrink-0 leading-none">
                    <Award className="w-3.5 h-3.5" />
                    <span>Certified Cashier</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-mono mt-1">
                Trainee ID: {trainee.id}
              </p>
            </div>

            {/* Quick Summary Metrics */}
            <div className="flex items-center space-x-4 text-xs shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 w-full sm:w-auto">
              <div className="text-left sm:text-right">
                <div className="text-gray-400 font-mono text-[10px] uppercase">Progress</div>
                <div className="font-mono font-extrabold text-base text-gray-900">
                  {completedLessonsSet.size} / {totalLessons} ({progressPercent}%)
                </div>
              </div>
              <div className="h-8 w-px bg-gray-200" />
              <div className="text-left sm:text-right">
                <div className="text-gray-400 font-mono text-[10px] uppercase">Access Status</div>
                <div className="font-mono font-bold text-sm">
                  {daysRemaining !== null ? (
                    daysRemaining <= 0 ? (
                      <span className="text-red-600 font-black">EXPIRED</span>
                    ) : daysRemaining <= 7 ? (
                      <span className="text-amber-600 font-black">{daysRemaining} days left</span>
                    ) : (
                      <span className="text-emerald-700">{daysRemaining} days left</span>
                    )
                  ) : (
                    <span className="text-gray-600">No Expiry</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-4 text-xs">
            <div className="min-w-0">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Email Address</span>
              <span className="font-mono font-bold text-gray-800 break-all">{trainee.email}</span>
            </div>
            <div className="min-w-0">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Mobile Number</span>
              <span className="font-mono font-bold text-gray-800">{trainee.contactNo}</span>
            </div>
            <div className="min-w-0">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Branch Assigned</span>
              <span className="font-bold text-gray-800 block truncate" title={`${trainee.branchCode} - ${trainee.branchName}`}>
                {trainee.branchCode} - {trainee.branchName}
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Employee ID</span>
              {isEditingEmpId ? (
                <div className="flex items-center space-x-1 mt-0.5">
                  <Input
                    value={empIdInput}
                    onChange={(e) => setEmpIdInput(e.target.value)}
                    placeholder="e.g. NBS-2026-0891"
                    className="h-6 text-xs font-mono"
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      handlePatch({ action: "update_employee_id", employeeId: empIdInput });
                      setIsEditingEmpId(false);
                    }}
                    className="h-6 px-2 text-[10px]"
                  >
                    Save
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 font-mono text-gray-800">
                  <span>{trainee.employeeId || "Not assigned"}</span>
                  <button
                    onClick={() => setIsEditingEmpId(true)}
                    className="text-[10px] text-[#E4002B] hover:underline"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Registration Date</span>
              <span className="font-mono text-gray-800">{new Date(trainee.createdAt).toLocaleString()}</span>
            </div>
            <div className="min-w-0">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Last Portal Login</span>
              <span className="font-mono text-gray-800">
                {trainee.lastLoginAt ? new Date(trainee.lastLoginAt).toLocaleString() : "Never logged in"}
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Certificate Number</span>
              <span className="font-mono text-[#E4002B] font-bold break-all">
                {progress.certificateId || "Not certified yet"}
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Access Expires On</span>
              <span className="font-mono font-bold text-gray-800">
                {trainee.accessExpiresAt ? new Date(trainee.accessExpiresAt).toLocaleDateString() : "Unlimited"}
              </span>
            </div>
            <div className="min-w-0 sm:col-span-2">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">POS Terminal Login (UserName / Password)</span>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span className="font-mono font-bold text-gray-900 bg-slate-100 border border-slate-200 px-2 py-0.5">
                  User: {trainee.posUsername || "Pending"} &nbsp;|&nbsp; Pass: {trainee.posPassword || "Pending"}
                </span>
                {trainee.status === "active" && (
                  <button
                    type="button"
                    onClick={() => handlePatch({ action: "resend_pos_credentials" })}
                    className="text-[11px] font-semibold text-[#E4002B] hover:underline cursor-pointer"
                  >
                    Email POS Login
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Access Control & Actions Card */}
        {!isHr && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs">
          <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-slate-100">
            <Lock className="w-4 h-4 text-[#E4002B]" />
            <h2 className="text-sm font-bold text-slate-900">
              Account Access &amp; Lifecycle Controls
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Control 1: Account Status */}
            <div className="p-4 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-3">
              <div className="font-bold text-xs text-slate-800 flex items-center justify-between">
                <span>Account Status</span>
                <span className="text-[11px] capitalize font-semibold text-slate-600">
                  {trainee.status === "deactivated" ? "Archived" : trainee.status}
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                Active trainees can access learning modules and simulator. Archiving prevents login while preserving records.
              </p>
              <div className="space-y-2">
                {trainee.status === "active" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowDeactivateModal(true)}
                    className="w-full border-amber-300 text-amber-800 hover:bg-amber-50 text-xs font-bold flex items-center justify-center space-x-1.5"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>Archive / Deactivate Account</span>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => handlePatch({ action: "update_status", status: "active" })}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center space-x-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore / Reactivate Account</span>
                  </Button>
                )}

                {isSuper && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDeleteTrainee}
                    className="w-full border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold flex items-center justify-center space-x-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Account Permanently</span>
                  </Button>
                )}
              </div>
            </div>

            {/* Control 2: Access Expiry Extension */}
            <div className="p-4 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-3">
              <div className="font-bold text-xs text-slate-800 flex items-center justify-between">
                <span>Access Expiry</span>
                <Clock className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <p className="text-[11px] text-gray-500">
                Current: <strong className="text-gray-900">{trainee.accessExpiresAt ? new Date(trainee.accessExpiresAt).toLocaleDateString() : "Unlimited"}</strong>
              </p>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePatch({ action: "update_expiry", daysToAdd: 7 })}
                  className="text-[11px] h-7 border-gray-300"
                >
                  +7 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePatch({ action: "update_expiry", daysToAdd: 30 })}
                  className="text-[11px] h-7 border-gray-300"
                >
                  +30 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePatch({ action: "update_expiry", daysToAdd: 0 })}
                  className="text-[11px] h-7 border-gray-300"
                >
                  No Expiry
                </Button>
              </div>
            </div>

            {/* Control 3: Exam Reset & Security Actions */}
            <div className="p-4 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-3">
              <div className="font-bold text-xs text-slate-800">
                Security &amp; Assessment Actions
              </div>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (confirm("Reset Practical Exam attempts for this trainee? This allows them to retake the exam.")) {
                      handlePatch({ action: "reset_exam_attempts" });
                    }
                  }}
                  className="w-full flex items-center justify-center space-x-1.5 text-xs h-8 border-gray-300 text-gray-700"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                  <span>Reset Exam Attempts</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (confirm("Revoke all active login sessions for this trainee? They will be logged out immediately.")) {
                      handlePatch({ action: "force_logout" });
                    }
                  }}
                  className="w-full flex items-center justify-center space-x-1.5 text-xs h-8 border-gray-300 text-gray-700"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-600" />
                  <span>Force Sign Out All Devices</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Curriculum Progress Matrix */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">
              Module &amp; Lesson Checklist ({completedLessonsSet.size} of {totalLessons} Lessons)
            </h2>
            <div className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-none">
              {progressPercent}% Complete
            </div>
          </div>

          <div className="space-y-4">
            {TRAINING_MODULES.map((module) => {
              const moduleLessonsCompleted = module.lessons.filter((l) =>
                completedLessonsSet.has(l.id)
              );
              const isModuleComplete =
                module.lessons.length > 0 &&
                moduleLessonsCompleted.length === module.lessons.length;

              return (
                <div
                  key={module.id}
                  className="border border-slate-200/80 rounded-xl p-3.5 bg-slate-50/50"
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${isModuleComplete ? "bg-emerald-500" : "bg-amber-400"}`} />
                      <span className="font-bold text-xs text-slate-900">
                        {module.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {moduleLessonsCompleted.length} / {module.lessons.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {module.lessons.map((lesson) => {
                      const isCompleted = completedLessonsSet.has(lesson.id);
                      const completionRecord = lessonCompletions.find((lc) => lc.lessonId === lesson.id);

                      return (
                        <div
                          key={lesson.id}
                          className={`p-2.5 border rounded-lg text-xs flex items-start justify-between gap-2 ${
                            isCompleted
                              ? "bg-emerald-50/80 border-emerald-200 text-emerald-950"
                              : "bg-white border-slate-200 text-slate-500"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-xs leading-snug line-clamp-2" title={lesson.title}>
                              {lesson.title}
                            </div>
                            {completionRecord && (
                              <div className="text-[10px] text-emerald-700 font-mono mt-1">
                                Completed: {new Date(completionRecord.completedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border border-gray-300 shrink-0 mt-0.5" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Practical Exam Case-by-Case Diagnostic Breakdown */}
        {(() => {
          const examAttempts = attempts.filter(
            (a) =>
              (a.scenarioId === "exam-practical" ||
                a.scenarioId === "scen-practical-assessment") &&
              Array.isArray(a.caseResults) &&
              a.caseResults.length > 0
          );
          if (examAttempts.length === 0) return null;

          const activeExam =
            examAttempts.find((a) => a.id === selectedExamAttemptId) ||
            examAttempts[0];
          const cases = Array.isArray(activeExam.caseResults)
            ? activeExam.caseResults
            : [];
          const failedCases = cases.filter((c: any) => !c.passed);
          const passedCases = cases.filter((c: any) => c.passed);

          return (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <AlertTriangle
                      className={`w-4 h-4 ${
                        failedCases.length > 0 ? "text-[#E4002B]" : "text-emerald-600"
                      }`}
                    />
                    <span>Practical Exam Failure &amp; Case Breakdown</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Inspect exact customer cases and missed POS steps for targeted coaching.
                  </p>
                </div>

                {examAttempts.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {examAttempts.slice(0, 5).map((ex, idx) => {
                      const isSelected = ex.id === activeExam.id;
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => setSelectedExamAttemptId(ex.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {idx === 0 ? "Latest" : `Attempt #${examAttempts.length - idx}`} ({ex.score}%)
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Attempt Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`px-2 py-0.5 font-mono font-bold uppercase text-[11px] rounded border ${
                      activeExam.passed
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : "bg-red-100 text-red-800 border-red-300"
                    }`}
                  >
                    {activeExam.passed ? "PASSED" : "FAILED"}
                  </span>
                  <span className="font-bold text-slate-900">
                    Score: <span className="font-mono">{activeExam.score}%</span>
                  </span>
                  <span className="text-slate-600">
                    Cases Passed:{" "}
                    <strong className="font-mono text-slate-900">
                      {passedCases.length} / {cases.length}
                    </strong>
                  </span>
                  <span className="text-slate-600">
                    Time:{" "}
                    <strong className="font-mono text-slate-900">
                      {Math.floor(activeExam.timeSpentSeconds / 60)}m{" "}
                      {activeExam.timeSpentSeconds % 60}s
                    </strong>
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  {new Date(activeExam.timestamp).toLocaleString()}
                </span>
              </div>

              {/* Coaching Summary Banner */}
              {failedCases.length > 0 ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-900">
                  <div className="font-bold text-red-800 flex items-center gap-1.5 mb-1">
                    <XCircle className="w-4 h-4 text-[#E4002B] shrink-0" />
                    <span>
                      Failed in {failedCases.length} of {cases.length} Customer{" "}
                      {failedCases.length === 1 ? "Case" : "Cases"} (Needs Coaching):
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {failedCases.map((fc: any) => (
                      <span
                        key={fc.caseId || fc.caseNumber}
                        className="bg-white border border-red-300 text-red-800 font-semibold px-2 py-0.5 rounded text-[11px]"
                      >
                        Case #{fc.caseNumber}: {fc.title} ({fc.score}%)
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Trainee passed all {cases.length} customer cases on this attempt.</span>
                </div>
              )}

              {/* Per-Case Breakdown Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cases.map((c: any) => (
                  <div
                    key={c.caseId || c.caseNumber}
                    className={`rounded-xl border p-3.5 space-y-2 ${
                      c.passed
                        ? "bg-white border-emerald-200"
                        : "bg-red-50/40 border-red-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        {c.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#E4002B] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                            Case #{c.caseNumber}
                          </div>
                          <div className="text-xs font-bold text-slate-900 leading-snug">
                            {c.title}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-xs font-mono font-bold text-slate-800">
                          {c.score}%
                        </span>
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded ${
                            c.passed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {c.passed ? "PASS" : "FAIL"}
                        </span>
                      </div>
                    </div>

                    {Array.isArray(c.feedback) && c.feedback.length > 0 && (
                      <ul className="space-y-1 pl-6 text-[11px] list-disc text-slate-700">
                        {c.feedback.map((line: string, fIdx: number) => (
                          <li
                            key={fIdx}
                            className={
                              !c.passed &&
                              /miss|fail|wrong|error|incorrect|not /i.test(line)
                                ? "text-red-800 font-semibold"
                                : "text-slate-600"
                            }
                          >
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="pl-6 text-[10px] font-mono text-slate-400">
                      Time spent: {c.timeSpentSeconds ?? 0}s
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Assessment Attempts History */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs">
          <div className="pb-3 mb-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Scenario &amp; Skills Assessment History ({attempts.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b border-gray-200 whitespace-nowrap">
                  <th className="py-2.5 px-3 min-w-[240px]">Scenario / Exam</th>
                  <th className="py-2.5 px-3 min-w-[170px]">Date &amp; Time</th>
                  <th className="py-2.5 px-3 text-center min-w-[70px]">Score</th>
                  <th className="py-2.5 px-3 text-center min-w-[90px]">Outcome</th>
                  <th className="py-2.5 px-3 text-center min-w-[100px]">Steps</th>
                  <th className="py-2.5 px-3 text-center min-w-[80px]">Mistakes</th>
                  <th className="py-2.5 px-3 text-center min-w-[110px]">Time Spent</th>
                  <th className="py-2.5 px-3 text-center min-w-[95px]">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {attempts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-400">
                      No assessment attempts recorded for this trainee yet.
                    </td>
                  </tr>
                ) : (
                  attempts.map((a) => {
                    const hasCases = Array.isArray(a.caseResults) && a.caseResults.length > 0;
                    const hasMistakes = Array.isArray(a.mistakes) && a.mistakes.length > 0;
                    const hasDetails = hasCases || hasMistakes;
                    const isExpanded = expandedAttemptId === a.id;

                    return (
                      <React.Fragment key={a.id}>
                        <tr className="hover:bg-gray-50">
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-gray-900">{a.scenarioTitle}</div>
                            <div className="text-[10px] text-gray-400 font-mono">ID: {a.scenarioId}</div>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-gray-600 whitespace-nowrap">
                            {new Date(a.timestamp).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-sm whitespace-nowrap">
                            {a.score}%
                          </td>
                          <td className="py-2.5 px-3 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold uppercase leading-none whitespace-nowrap ${
                                a.passed
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                  : "bg-red-100 text-red-800 border border-red-300"
                              }`}
                            >
                              {a.passed ? "PASSED" : "FAILED"}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono whitespace-nowrap font-bold text-gray-800">
                            {a.stepsCompleted} / {a.totalSteps}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono text-amber-700 whitespace-nowrap">
                            {a.mistakes?.length || 0}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono text-gray-600 whitespace-nowrap">
                            {Math.floor(a.timeSpentSeconds / 60)}m {a.timeSpentSeconds % 60}s
                          </td>
                          <td className="py-2.5 px-3 text-center whitespace-nowrap">
                            {hasDetails ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedAttemptId(isExpanded ? null : a.id)
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                              >
                                <span>{isExpanded ? "Hide" : "Inspect"}</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3 h-3" />
                                ) : (
                                  <ChevronDown className="w-3 h-3" />
                                )}
                              </button>
                            ) : (
                              <span className="text-[10px] text-gray-400">—</span>
                            )}
                          </td>
                        </tr>

                        {isExpanded && hasDetails && (
                          <tr className="bg-slate-50/90">
                            <td colSpan={8} className="p-4">
                              {hasCases ? (
                                <div className="space-y-2">
                                  <div className="text-[11px] font-bold uppercase text-slate-600">
                                    Per-Case Practical Exam Breakdown
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {a.caseResults!.map((c: any) => (
                                      <div
                                        key={c.caseId || c.caseNumber}
                                        className={`p-2.5 rounded-lg border text-xs ${
                                          c.passed
                                            ? "bg-white border-emerald-200"
                                            : "bg-red-50 border-red-300"
                                        }`}
                                      >
                                        <div className="flex items-center justify-between gap-2 font-bold">
                                          <span className="text-slate-900">
                                            Case #{c.caseNumber}: {c.title}
                                          </span>
                                          <span
                                            className={
                                              c.passed ? "text-emerald-700" : "text-red-700"
                                            }
                                          >
                                            {c.score}% ({c.passed ? "PASS" : "FAIL"})
                                          </span>
                                        </div>
                                        {Array.isArray(c.feedback) && c.feedback.length > 0 && (
                                          <ul className="mt-1 pl-4 list-disc text-[11px] text-slate-600 space-y-0.5">
                                            {c.feedback.map((f: string, idx: number) => (
                                              <li key={idx}>{f}</li>
                                            ))}
                                          </ul>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <div className="text-[11px] font-bold uppercase text-amber-800">
                                    Recorded Mistakes ({a.mistakes.length})
                                  </div>
                                  <div className="space-y-1.5">
                                    {a.mistakes.map((m: any, mIdx: number) => (
                                      <div
                                        key={mIdx}
                                        className="bg-white border border-amber-200 rounded-lg p-2.5 text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                      >
                                        <div>
                                          <span className="font-mono font-bold text-amber-800 mr-2">
                                            Step {m.step}:
                                          </span>
                                          <span className="text-slate-800 font-medium">
                                            {m.feedback || "Incorrect action"}
                                          </span>
                                        </div>
                                        <div className="text-[10px] font-mono text-slate-500 shrink-0">
                                          Tried: <strong>{m.actionAttempted}</strong> • Expected:{" "}
                                          <strong className="text-emerald-700">{m.expected}</strong>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Log Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-xs overflow-hidden">
          <div className="pb-3 mb-4 border-b border-slate-100 flex items-center space-x-2">
            <History className="w-4 h-4 text-slate-500 shrink-0" />
            <h2 className="text-sm font-bold text-slate-900">
              Administrative Audit History
            </h2>
          </div>

          <div className="space-y-2">
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No administrative changes recorded.</p>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 bg-slate-50/80 border border-slate-200/80 rounded-xl text-xs flex flex-col sm:flex-row sm:items-start justify-between gap-2 overflow-hidden"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-semibold text-slate-900 font-mono uppercase">
                        {log.action}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600">by {log.actorName}</span>
                    </div>
                    {log.details && (
                      <div className="text-[11px] text-slate-500 font-mono break-all leading-relaxed bg-white/80 border border-slate-200/70 rounded-lg px-2 py-1">
                        {typeof log.details === "object" && !Array.isArray(log.details)
                          ? Object.entries(log.details)
                              .filter(([, v]) => v !== null && v !== undefined && v !== "")
                              .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
                              .join(" • ")
                          : JSON.stringify(log.details)}
                      </div>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono shrink-0 sm:text-right">
                    {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Deactivate Modal */}
        {showDeactivateModal && (
          <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white max-w-md w-full border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-rose-700">Deactivate Learner Account</h3>
              <p className="text-xs text-slate-600">
                Deactivating <strong className="text-slate-900">{trainee.fullName}</strong> will immediately terminate all active sessions and block sign-in.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for Deactivation
                </label>
                <textarea
                  rows={2}
                  value={deactivateReason}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                  placeholder="e.g. End of employment, transferred branch, disciplinary hold"
                  className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
                />
              </div>
              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-gray-200">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeactivateModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    handlePatch({
                      action: "update_status",
                      status: "deactivated",
                      disabledReason: deactivateReason,
                    });
                    setShowDeactivateModal(false);
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs"
                >
                  Confirm Deactivate
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
