"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Mail,
  X,
  Calendar,
  Send,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  Users,
  Clock,
} from "lucide-react";

interface ReportParticipant {
  attemptId: string;
  userId: string;
  participantName: string;
  email: string;
  branchCode: string;
  branchName: string;
  branchAssigned: string;
  dateDisplay: string;
  attemptTimeDisplay: string;
  scoreDisplay: string;
  ratingDisplay: string;
  score: number;
  passed: boolean;
}

interface LastSentInfo {
  sentAt: string;
  actorName: string;
  recipientCount: number;
  traineeCount: number;
}

interface SendHrReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBranches?: string[];
  initialDateFrom?: string;
  initialDateTo?: string;
}

function getTodayManilaIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function shiftDateIso(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 4, 0, 0));
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dt);
}

function formatIsoDateLong(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(dt);
}

const EMPTY_BRANCHES: string[] = [];

export function SendHrReportModal({
  isOpen,
  onClose,
  selectedBranches = EMPTY_BRANCHES,
  initialDateFrom,
  initialDateTo,
}: SendHrReportModalProps) {
  const branchesKey = selectedBranches.join(",");
  const [dateFrom, setDateFrom] = useState<string>(
    () => initialDateFrom || getTodayManilaIso()
  );
  const [dateTo, setDateTo] = useState<string>(
    () => initialDateTo || initialDateFrom || getTodayManilaIso()
  );
  const [reportDate, setReportDate] = useState<string>("");
  const [useAllBranches, setUseAllBranches] = useState<boolean>(
    selectedBranches.length === 0
  );
  const [attemptMode, setAttemptMode] = useState<"best" | "latest" | "all">("best");
  const [statusFilter, setStatusFilter] = useState<"all" | "passed" | "failed">("all");

  useEffect(() => {
    if (isOpen) {
      if (initialDateFrom) setDateFrom(initialDateFrom);
      if (initialDateTo || initialDateFrom) {
        setDateTo(initialDateTo || initialDateFrom || getTodayManilaIso());
      }
      setUseAllBranches(!branchesKey);
    }
  }, [isOpen, initialDateFrom, initialDateTo, branchesKey]);

  const [participants, setParticipants] = useState<ReportParticipant[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dateFormatted, setDateFormatted] = useState<string>("");
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [lastSentReport, setLastSentReport] = useState<LastSentInfo | null>(null);
  const [smtpConfigured, setSmtpConfigured] = useState<boolean>(true);
  const [isDemo, setIsDemo] = useState<boolean>(false);

  // Email Form State
  const [recipients, setRecipients] = useState("");
  const [cc, setCc] = useState("");
  const [timeSlot, setTimeSlot] = useState("1PM-3PM");
  const [trainorName, setTrainorName] = useState("");
  const [greeting, setGreeting] = useState("Good day, Ms. Hya and Team!");
  const [customNote, setCustomNote] = useState("");
  const [signatureName, setSignatureName] = useState("");
  const [signatureTitle, setSignatureTitle] = useState("IT Training & LMS Consultant");
  const [attachCsv, setAttachCsv] = useState(true);
  const [saveDefaults, setSaveDefaults] = useState(true);
  const defaultsLoadedRef = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchReportPreview = useCallback(async () => {
    if (!isOpen) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const params = new URLSearchParams({
        dateFrom,
        dateTo,
        mode: attemptMode,
      });
      if (!useAllBranches && branchesKey) {
        params.set("branches", branchesKey);
      }
      const res = await fetch(`/api/admin/reports/exam-results?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load exam results.");
      }

      const list: ReportParticipant[] = data.participants || [];
      setParticipants(list);
      setSelectedIds(new Set(list.map((p) => p.attemptId)));
      setDateFormatted(data.dateFormatted || dateFrom);
      setAvailableDates(data.availableDates || []);
      setLastSentReport(data.lastSentReport || null);
      setSmtpConfigured(Boolean(data.smtpConfigured));
      setIsDemo(Boolean(data.isDemo));

      if (!defaultsLoadedRef.current && data.defaults) {
        setRecipients(data.defaults.recipients || "");
        setCc(data.defaults.cc || "");
        setGreeting(data.defaults.greeting || "Good day, Ms. Hya and Team!");
        setTrainorName(data.defaults.trainorName || "");
        setSignatureName(data.defaults.signatureName || "");
        setSignatureTitle(
          data.defaults.signatureTitle ?? "IT Training & LMS Consultant"
        );
        defaultsLoadedRef.current = true;
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Unable to fetch exam results.");
    } finally {
      setIsLoading(false);
    }
  }, [isOpen, dateFrom, dateTo, attemptMode, useAllBranches, branchesKey]);

  useEffect(() => {
    if (isOpen) {
      setSuccessMessage(null);
      fetchReportPreview();
    }
  }, [isOpen, fetchReportPreview]);

  const filteredParticipants = useMemo(() => {
    if (statusFilter === "passed") return participants.filter((p) => p.passed);
    if (statusFilter === "failed") return participants.filter((p) => !p.passed);
    return participants;
  }, [participants, statusFilter]);

  const includedRows = useMemo(
    () => filteredParticipants.filter((p) => selectedIds.has(p.attemptId)),
    [filteredParticipants, selectedIds]
  );

  const summaryText = useMemo(() => {
    const total = includedRows.length;
    const passedCount = includedRows.filter((r) => r.passed).length;
    const failedCount = total - passedCount;
    if (total === 0) return "No trainee results selected.";
    if (failedCount === 0) return "All trainees successfully passed the exam.";
    if (passedCount === 0) {
      return `0 out of ${total} trainee${total === 1 ? "" : "s"} passed the exam (${failedCount} did not pass).`;
    }
    return `${passedCount} out of ${total} trainee${total === 1 ? "" : "s"} successfully passed the exam (${failedCount} did not pass).`;
  }, [includedRows]);

  const toggleAttempt = (attemptId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(attemptId)) {
        next.delete(attemptId);
      } else {
        next.add(attemptId);
      }
      return next;
    });
  };

  const toggleAllVisible = () => {
    const allSelected =
      filteredParticipants.length > 0 &&
      filteredParticipants.every((p) => selectedIds.has(p.attemptId));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const p of filteredParticipants) {
        if (allSelected) {
          next.delete(p.attemptId);
        } else {
          next.add(p.attemptId);
        }
      }
      return next;
    });
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!recipients.trim()) {
      setErrorMessage("Please enter at least one HR recipient email address.");
      return;
    }
    if (includedRows.length === 0) {
      setErrorMessage("Please select at least one trainee result to send.");
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch("/api/admin/reports/exam-results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dateFrom,
          dateTo,
          reportDate: reportDate || undefined,
          recipients,
          cc,
          timeSlot: timeSlot.trim() || "1PM-3PM",
          trainorName: trainorName.trim() || "Admin",
          greeting,
          customNote,
          signatureName,
          signatureTitle,
          attachCsv,
          saveDefaults,
          rows: includedRows.map((r) => ({
            participantName: r.participantName,
            branchAssigned: r.branchAssigned,
            dateDisplay: r.dateDisplay,
            timeDisplay: timeSlot.trim() || "1PM-3PM",
            scoreDisplay: r.scoreDisplay,
            ratingDisplay: r.ratingDisplay,
            passed: r.passed,
            trainorName: trainorName.trim() || "Admin",
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send HR exam report.");
      }

      setSuccessMessage(data.message || "HR exam report sent successfully.");
      fetchReportPreview();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to send HR exam report.");
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  const passedCount = includedRows.filter((r) => r.passed).length;
  const failedCount = includedRows.length - passedCount;
  const effectiveDateFormatted = reportDate
    ? formatIsoDateLong(reportDate)
    : dateFormatted;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 sm:p-6 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94dvh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-4 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#E4002B] flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">
                Send HR Practical Exam Report
              </h2>
              <p className="text-[11px] text-slate-300">
                Select a training date, review Practical Exam results, and email the summary table to HR
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSendEmail} className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 sm:space-y-5">
          {/* Alerts */}
          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">{successMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessMessage(null)}
                className="text-emerald-700 font-bold px-1"
              >
                ×
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-rose-700 font-bold px-1"
              >
                ×
              </button>
            </div>
          )}

          {!smtpConfigured && !isDemo && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">SMTP Not Configured:</span> Set{" "}
                <code className="font-mono bg-amber-100 px-1 rounded">SMTP_HOST</code>,{" "}
                <code className="font-mono bg-amber-100 px-1 rounded">SMTP_USER</code>, and{" "}
                <code className="font-mono bg-amber-100 px-1 rounded">SMTP_PASS</code> in your server environment to send live emails.
              </div>
            </div>
          )}

          {lastSentReport && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  A report for <strong>{dateFormatted}</strong> was already sent by{" "}
                  <strong>{lastSentReport.actorName}</strong> on{" "}
                  {new Date(lastSentReport.sentAt).toLocaleString()} ({lastSentReport.traineeCount} trainees).
                </span>
              </div>
            </div>
          )}

          {/* Query Controls */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Exam Date From
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDateFrom(val);
                      if (val && dateTo && val > dateTo) setDateTo(val);
                    }}
                    className="pl-9 text-xs h-9 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Exam Date To
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDateTo(val);
                      if (val && dateFrom && val < dateFrom) setDateFrom(val);
                    }}
                    className="pl-9 text-xs h-9 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Multiple Attempts
                </label>
                <select
                  value={attemptMode}
                  onChange={(e) => setAttemptMode(e.target.value as any)}
                  className="w-full h-9 text-xs border border-slate-300 rounded-lg bg-white px-3 text-slate-800 font-medium focus:outline-none focus:border-[#E4002B]"
                >
                  <option value="best">Best Attempt per Trainee</option>
                  <option value="latest">Latest Attempt per Trainee</option>
                  <option value="all">Show All Attempts</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Result Filter
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="w-full h-9 text-xs border border-slate-300 rounded-lg bg-white px-3 text-slate-800 font-medium focus:outline-none focus:border-[#E4002B]"
                >
                  <option value="all">Passed &amp; Failed</option>
                  <option value="passed">Passed Only</option>
                  <option value="failed">Failed Only</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500 mr-1">
                  Quick range:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const t = getTodayManilaIso();
                    setDateFrom(t);
                    setDateTo(t);
                  }}
                  className="px-2 py-0.5 rounded text-[11px] bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 font-semibold"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const t = getTodayManilaIso();
                    setDateFrom(shiftDateIso(t, -2));
                    setDateTo(t);
                  }}
                  className="px-2 py-0.5 rounded text-[11px] bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 font-semibold"
                >
                  Last 3 Days
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const t = getTodayManilaIso();
                    setDateFrom(shiftDateIso(t, -6));
                    setDateTo(t);
                  }}
                  className="px-2 py-0.5 rounded text-[11px] bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 font-semibold"
                >
                  Last 7 Days
                </button>
                {availableDates.slice(0, 6).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setDateFrom(d);
                      setDateTo(d);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-colors ${
                      d === dateFrom && d === dateTo
                        ? "bg-[#E4002B] text-white border-[#E4002B] font-bold"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              {selectedBranches.length > 0 && (
                <label className="flex items-center space-x-1.5 text-[11px] text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useAllBranches}
                    onChange={(e) => setUseAllBranches(e.target.checked)}
                    className="rounded border-slate-300 text-[#E4002B]"
                  />
                  <span>
                    Include all branches (ignoring {selectedBranches.length} branch filter
                    {selectedBranches.length === 1 ? "" : "s"})
                  </span>
                </label>
              )}
            </div>

            {/* Training Date Override for Subject & Body */}
            <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <label className="text-[11px] font-bold text-slate-700 uppercase shrink-0">
                Training Date (Subject &amp; Body)
              </label>
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative w-full sm:w-44">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <Input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="pl-9 text-xs h-9 bg-white"
                  />
                </div>
                {dateFrom !== dateTo && reportDate !== dateFrom && (
                  <button
                    type="button"
                    onClick={() => setReportDate(dateFrom)}
                    className="px-2.5 py-1 rounded text-[11px] bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 font-semibold"
                  >
                    Use {dateFrom}
                  </button>
                )}
                {reportDate ? (
                  <button
                    type="button"
                    onClick={() => setReportDate("")}
                    className="px-2.5 py-1 rounded text-[11px] bg-slate-200 text-slate-700 hover:bg-slate-300 font-semibold"
                  >
                    Use Exam Date Range
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    Optional - select a single training date to display in the email subject &amp; body while keeping the Exam Date filter range above.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Recipients & Session Details */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  HR Team Recipients (To) <span className="text-[#E4002B]">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="hya@nationalbookstore.com.ph, jason@nationalbookstore.com.ph, ..."
                  value={recipients}
                  onChange={(e) => setRecipients(e.target.value)}
                  className="text-xs h-9"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Separate multiple email addresses with commas.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  CC (Optional - Branch Managers / Partners)
                </label>
                <Input
                  type="text"
                  placeholder="manager.branch@nationalbookstore.com.ph"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Email Greeting
                  </label>
                  <Input
                    type="text"
                    value={greeting}
                    onChange={(e) => setGreeting(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Optional Note
                  </label>
                  <Input
                    type="text"
                    placeholder="Optional message below pass/fail summary..."
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
              </div>
            </div>

            <div className="md:col-span-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Session Time
                  </label>
                  <Input
                    type="text"
                    placeholder="1PM-3PM"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Trainor Column
                  </label>
                  <Input
                    type="text"
                    placeholder="Andrei"
                    value={trainorName}
                    onChange={(e) => setTrainorName(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Signature Name
                  </label>
                  <Input
                    type="text"
                    value={signatureName}
                    onChange={(e) => setSignatureName(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Signature Title
                  </label>
                  <Input
                    type="text"
                    value={signatureTitle}
                    onChange={(e) => setSignatureTitle(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
              </div>

              <div className="pt-1 space-y-2">
                <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={attachCsv}
                    onChange={(e) => setAttachCsv(e.target.checked)}
                    className="rounded border-slate-300 text-[#E4002B] focus:ring-[#E4002B]"
                  />
                  <span>Attach Excel-ready CSV file (<code className="font-mono text-[11px]">.csv</code>)</span>
                </label>

                <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveDefaults}
                    onChange={(e) => setSaveDefaults(e.target.checked)}
                    className="rounded border-slate-300 text-[#E4002B] focus:ring-[#E4002B]"
                  />
                  <span>Remember recipients, greeting, trainor &amp; signature</span>
                </label>
              </div>
            </div>
          </div>

          {/* Email & Table Live Preview */}
          <div className="border border-slate-300 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100 border-b border-slate-300 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                <span className="font-bold text-slate-700">Subject Preview: </span>
                <span className="font-semibold text-slate-900">
                  POS Cashier Newbie Training Result {effectiveDateFormatted}
                </span>
              </div>
              <div className="flex items-center space-x-2 text-[11px] font-bold">
                <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded">
                  Selected: {includedRows.length}
                </span>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                  Passed: {passedCount}
                </span>
                <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded">
                  Failed: {failedCount}
                </span>
              </div>
            </div>

            <div className="p-4 space-y-3 text-xs text-slate-800">
              <div className="space-y-1.5 text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <p>{greeting || "Good day, Ms. Hya and Team!"}</p>
                <p>
                  Here are the results of the POS Cashier Newbie Exam conducted on{" "}
                  <strong>{effectiveDateFormatted}</strong>.
                </p>
                <p className="font-semibold text-slate-900">{summaryText}</p>
                {customNote.trim() && <p>{customNote.trim()}</p>}
                <p>
                  Please see the summary table below
                  {attachCsv ? " and the attached CSV file" : ""} for your reference.
                </p>
              </div>

              {isLoading ? (
                <div className="py-10 text-center text-slate-500 flex items-center justify-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#E4002B]" />
                  <span>Loading Practical Exam results for {dateFrom === dateTo ? dateFrom : `${dateFrom} to ${dateTo}`}...</span>
                </div>
              ) : filteredParticipants.length === 0 ? (
                <div className="py-10 text-center text-slate-400 border border-dashed border-slate-200 rounded-lg">
                  <Users className="w-7 h-7 mx-auto mb-1.5 opacity-50" />
                  <div className="font-bold text-slate-600">
                    No Practical Exam completions found on {dateFormatted}
                  </div>
                  <div className="text-[11px] mt-0.5">
                    Pick another training date above (or click one of the recent exam dates).
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-200 text-slate-900 font-bold uppercase text-[11px]">
                        <th className="border border-slate-400 px-2.5 py-2 text-center w-9">
                          <input
                            type="checkbox"
                            checked={
                              filteredParticipants.length > 0 &&
                              filteredParticipants.every((p) =>
                                selectedIds.has(p.attemptId)
                              )
                            }
                            onChange={toggleAllVisible}
                            aria-label="Select all trainees"
                          />
                        </th>
                        <th className="border border-slate-400 px-3 py-2 text-left">
                          PARTICIPANTS
                        </th>
                        <th className="border border-slate-400 px-3 py-2 text-left">
                          BRANCH ASSIGNED
                        </th>
                        <th className="border border-slate-400 px-3 py-2 text-center">
                          DATE
                        </th>
                        <th className="border border-slate-400 px-3 py-2 text-center">
                          TIME
                        </th>
                        <th className="border border-slate-400 px-3 py-2 text-right">
                          SCORE
                        </th>
                        <th className="border border-slate-400 px-3 py-2 text-right">
                          RATING
                        </th>
                        <th className="border border-slate-400 px-3 py-2 text-center">
                          STATUS
                        </th>
                        <th className="border border-slate-400 px-3 py-2 text-center">
                          TRAINOR
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredParticipants.map((p) => {
                        const checked = selectedIds.has(p.attemptId);
                        return (
                          <tr
                            key={p.attemptId}
                            onClick={() => toggleAttempt(p.attemptId)}
                            className={`cursor-pointer transition-colors ${
                              checked ? "bg-white hover:bg-slate-50" : "bg-slate-100/70 opacity-50"
                            }`}
                          >
                            <td
                              className="border border-slate-400 px-2.5 py-1.5 text-center"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAttempt(p.attemptId)}
                              />
                            </td>
                            <td className="border border-slate-400 px-3 py-1.5 font-medium text-slate-900">
                              <div>{p.participantName}</div>
                              <div className="text-[10px] text-slate-400 font-mono">
                                Finished {p.attemptTimeDisplay}
                              </div>
                            </td>
                            <td className="border border-slate-400 px-3 py-1.5 text-slate-800">
                              {p.branchAssigned}
                            </td>
                            <td className="border border-slate-400 px-3 py-1.5 text-center whitespace-nowrap">
                              {p.dateDisplay}
                            </td>
                            <td className="border border-slate-400 px-3 py-1.5 text-center whitespace-nowrap">
                              {timeSlot.trim() || "1PM-3PM"}
                            </td>
                            <td className="border border-slate-400 px-3 py-1.5 text-right font-mono whitespace-nowrap">
                              {p.scoreDisplay}
                            </td>
                            <td className="border border-slate-400 px-3 py-1.5 text-right font-mono whitespace-nowrap">
                              {p.ratingDisplay}
                            </td>
                            <td
                              className={`border border-slate-400 px-3 py-1.5 text-center font-bold whitespace-nowrap ${
                                p.passed ? "text-blue-700" : "text-rose-600"
                              }`}
                            >
                              {p.passed ? "PASSED" : "FAILED"}
                            </td>
                            <td className="border border-slate-400 px-3 py-1.5 text-center whitespace-nowrap">
                              {trainorName.trim() || "Admin"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="pt-1 text-slate-700">
                <div>Kind Regards,</div>
                <div className="font-bold text-slate-900">{signatureName || "Administrator"}</div>
                {signatureTitle && (
                  <div className="text-[11px] text-slate-500">{signatureTitle}</div>
                )}
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="w-full sm:w-auto text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSending || includedRows.length === 0}
              className="w-full sm:w-auto text-xs font-bold bg-[#E4002B] hover:bg-[#C30024] text-white flex items-center justify-center space-x-1.5 px-4"
            >
              {isSending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Sending Report...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    Send Email to HR ({includedRows.length} Trainee
                    {includedRows.length === 1 ? "" : "s"})
                  </span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
