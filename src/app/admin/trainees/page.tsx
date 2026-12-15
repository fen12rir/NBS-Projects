"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { useAuth } from "@/lib/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableBranchSelect } from "@/components/ui/searchable-branch-select";
import { SendHrReportModal } from "@/components/admin/send-hr-report-modal";
import { ActionsDropdown } from "@/components/admin/actions-dropdown";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import { 
  Users, 
  Search, 
  Filter, 
  FileSpreadsheet, 
  Mail,
  Clock, 
  CheckCircle2, 
  XCircle, 
  ShieldAlert, 
  ArrowRight,
  ChevronRight,
  Award,
  AlertTriangle,
  Building2,
  Archive,
  RotateCcw,
  Trash2,
  RefreshCw,
  X
} from "lucide-react";

interface TraineeListItem {
  id: string;
  fullName: string;
  email: string;
  contactNo: string;
  branchCode: string;
  branchName: string;
  branchRegion: string;
  status: "active" | "pending" | "rejected" | "deactivated";
  employeeId?: string | null;
  accessExpiresAt?: string | null;
  isExpired: boolean;
  isExpiringSoon: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  completedLessonsCount: number;
  totalLessonsCount: number;
  progressPercent: number;
  isCertified: boolean;
  certificateId?: string | null;
  examScore?: number | null;
  examPassed: boolean;
  latestExamAt?: string | null;
}

export default function AdminTraineesPage() {
  const { user } = useAuth();
  const isSuper = user?.role === "super_admin";
  const isHr = user?.role === "hr";
  const hasGlobalScope = isSuper || isHr;

  const [trainees, setTrainees] = useState<TraineeListItem[]>([]);
  const [branches, setBranches] = useState<Array<{ code: string; name: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [examFrom, setExamFrom] = useState("");
  const [examTo, setExamTo] = useState("");
  const [isHrReportOpen, setIsHrReportOpen] = useState(false);

  // Load branches
  useEffect(() => {
    fetch("/api/branches")
      .then((res) => res.json())
      .then((data) => {
        if (data.branches) setBranches(data.branches);
      })
      .catch(() => {});
  }, []);

  const fetchTrainees = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.set("search", searchTerm);
      if (selectedBranches.length > 0) params.set("branches", selectedBranches.join(","));
      if (selectedStatus !== "all") params.set("status", selectedStatus);
      if (examFrom) params.set("examFrom", examFrom);
      if (examTo) params.set("examTo", examTo);

      const res = await fetch(`/api/admin/trainees?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load trainees");
      const data = await res.json();
      setTrainees(data.trainees || []);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } catch {
      // Handled
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [searchTerm, selectedBranches, selectedStatus, examFrom, examTo]);

  useEffect(() => {
    fetchTrainees(false);
  }, [fetchTrainees]);

  useAutoRefresh(() => fetchTrainees(true), { intervalMs: 20000 });

  const handleAddBranchFilter = (code: string) => {
    if (code === "all") {
      setSelectedBranches([]);
      return;
    }
    setSelectedBranches((prev) => (prev.includes(code) ? prev : [...prev, code]));
  };

  const handleRemoveBranchFilter = (code: string) => {
    setSelectedBranches((prev) => prev.filter((c) => c !== code));
  };

  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (searchTerm) params.set("search", searchTerm);
    if (selectedBranches.length > 0) params.set("branches", selectedBranches.join(","));
    if (selectedStatus !== "all") params.set("status", selectedStatus);
    if (examFrom) params.set("examFrom", examFrom);
    if (examTo) params.set("examTo", examTo);
    params.set("export", "csv");
    window.open(`/api/admin/trainees?${params.toString()}`, "_blank");
  };

  const handleArchiveToggle = async (trainee: TraineeListItem) => {
    const isArchived = trainee.status === "deactivated";
    const nextStatus = isArchived ? "active" : "deactivated";
    const actionLabel = isArchived ? "Restore" : "Archive";
    if (!confirm(`${actionLabel} trainee account for ${trainee.fullName} (${trainee.email})?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/trainees/${trainee.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_status",
          status: nextStatus,
          disabledReason: isArchived ? null : "Archived by administrator",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed to ${actionLabel.toLowerCase()} trainee`);
      setTrainees((prev) =>
        prev.map((t) => (t.id === trainee.id ? { ...t, status: nextStatus } : t))
      );
    } catch (err: any) {
      alert(err.message || "Failed to update trainee status");
    }
  };

  const handleDeleteTrainee = async (trainee: TraineeListItem) => {
    if (
      !confirm(
        `Permanently delete trainee account for ${trainee.fullName} (${trainee.email}) and all training records? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/trainees/${trainee.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete trainee");
      setTrainees((prev) => prev.filter((t) => t.id !== trainee.id));
    } catch (err: any) {
      alert(err.message || "Failed to delete trainee");
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Trainee List
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Check trainee lesson progress, practical exam scores, and account expiry dates
              {lastUpdated && (
                <span className="ml-2 text-slate-400">· Updated {lastUpdated}</span>
              )}
            </p>
          </div>

          {/* Mobile Actions Dropdown */}
          <ActionsDropdown
            items={[
              {
                label: isRefreshing ? "Refreshing..." : "Refresh",
                icon: RefreshCw,
                onClick: () => fetchTrainees(true),
                disabled: isRefreshing,
              },
              ...(!isHr
                ? [
                    {
                      label: "Send HR Exam Report",
                      icon: Mail,
                      onClick: () => setIsHrReportOpen(true),
                      tone: "primary" as const,
                    },
                  ]
                : []),
              {
                label: "Export to CSV",
                icon: FileSpreadsheet,
                onClick: handleExportCsv,
                tone: "emerald",
              },
            ]}
          />

          {/* Desktop Action Buttons */}
          <div className="hidden xl:flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchTrainees(true)}
              disabled={isRefreshing}
              className="font-semibold flex items-center space-x-1.5 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </Button>
            {!isHr && (
              <Button
                size="sm"
                onClick={() => setIsHrReportOpen(true)}
                className="font-semibold flex items-center space-x-1.5 text-xs bg-[#E4002B] hover:bg-[#C30024] text-white"
              >
                <Mail className="w-4 h-4" />
                <span>Send HR Exam Report</span>
              </Button>
            )}
            <Button
              size="sm"
              onClick={handleExportCsv}
              className="font-semibold flex items-center space-x-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export to CSV</span>
            </Button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <Input
                placeholder="Search by full name, email, or mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 text-xs h-9"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
              {/* Multi-Branch Picker */}
              {hasGlobalScope && (
                <div className="w-full sm:w-auto">
                  <SearchableBranchSelect
                    branches={branches}
                    value="all"
                    onChange={handleAddBranchFilter}
                    placeholder="Add branch filter..."
                    allLabel={
                      selectedBranches.length > 0
                        ? `All Branches (${selectedBranches.length} selected)`
                        : `All Branches (${branches.length || 275})`
                    }
                  />
                </div>
              )}

              {/* Status Filter */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full sm:w-auto text-xs h-9 border border-slate-300 rounded-lg bg-white px-3 py-1.5 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#E4002B]/20 focus:border-[#E4002B]"
              >
                <option value="all">All Account Statuses</option>
                <option value="active">Active Accounts</option>
                <option value="pending">Pending Approval</option>
                <option value="expiring_soon">Expiring This Week</option>
                <option value="expired">Expired Access</option>
                <option value="deactivated">Archived / Deactivated</option>
              </select>

              {/* Exam Date Range */}
              <div className="grid grid-cols-[auto_1fr_auto_1fr] sm:flex items-center gap-1.5 text-xs">
                <span className="text-[11px] font-semibold text-slate-500">Exam:</span>
                <Input
                  type="date"
                  value={examFrom}
                  onChange={(e) => setExamFrom(e.target.value)}
                  title="Practical Exam From Date"
                  className="text-xs h-9 w-full sm:w-[135px] min-w-0"
                />
                <span className="text-slate-400">-</span>
                <Input
                  type="date"
                  value={examTo}
                  onChange={(e) => setExamTo(e.target.value)}
                  title="Practical Exam To Date"
                  className="text-xs h-9 w-full sm:w-[135px] min-w-0"
                />
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedBranches([]);
                  setSelectedStatus("all");
                  setExamFrom("");
                  setExamTo("");
                }}
                className="text-xs h-9 w-full sm:w-auto"
              >
                Reset
              </Button>
            </div>
          </div>

          {/* Selected Branch Chips */}
          {hasGlobalScope && selectedBranches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">
                Filtered Branches ({selectedBranches.length}):
              </span>
              {selectedBranches.map((code) => {
                const match = branches.find((b) => b.code === code);
                return (
                  <span
                    key={code}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-[#E4002B] border border-red-200 rounded text-[11px] font-semibold"
                  >
                    <span>{match ? `${match.code} - ${match.name}` : code}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBranchFilter(code)}
                      className="hover:text-slate-900"
                      aria-label={`Remove branch ${code}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedBranches([])}
                className="text-[11px] text-slate-500 hover:text-[#E4002B] underline ml-1"
              >
                Clear branches
              </button>
            </div>
          )}
        </div>

        {/* Trainees Table Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-slate-200">
            {isLoading ? (
              <div className="py-8 text-center text-xs text-gray-400">
                Loading trainee records...
              </div>
            ) : trainees.length === 0 ? (
              <div className="py-12 px-4 text-center text-gray-400">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <div className="font-bold text-gray-700 text-sm">No trainees found matching criteria</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  Try clearing search terms or selecting another branch.
                </div>
              </div>
            ) : (
              trainees.map((t) => (
                <div key={t.id} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/trainees/${t.id}`}
                        className="font-bold text-slate-900 hover:text-[#E4002B] text-sm block truncate"
                      >
                        {t.fullName}
                      </Link>
                      <div className="text-[11px] text-slate-500 font-mono break-all">
                        {t.email}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        <span className="font-semibold">{t.branchName}</span>{" "}
                        <span className="text-slate-400 font-mono">({t.branchCode})</span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center justify-center px-2 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase leading-none ${
                        t.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : t.status === "pending"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : t.status === "deactivated"
                          ? "bg-slate-100 text-slate-600 border border-slate-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {t.status === "deactivated" ? "ARCHIVED" : t.status}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-semibold text-slate-700">
                        {t.completedLessonsCount} / {t.totalLessonsCount} lessons
                      </span>
                      <span className="text-slate-500 font-semibold">{t.progressPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          t.progressPercent === 100 ? "bg-emerald-500" : "bg-[#E4002B]"
                        }`}
                        style={{ width: `${t.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Exam & Expiry Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      {t.examPassed ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Passed ({t.examScore}%)</span>
                        </span>
                      ) : t.examScore !== null && t.examScore !== undefined ? (
                        <span className="text-rose-600 font-semibold">
                          Failed ({t.examScore}%)
                        </span>
                      ) : (
                        <span className="text-slate-400">Exam: Not taken</span>
                      )}
                      {t.isCertified && (
                        <span className="inline-flex items-center space-x-0.5 text-[9px] font-bold uppercase text-[#E4002B] bg-red-50 px-1.5 py-0.5 border border-red-200 leading-none">
                          <Award className="w-3 h-3 shrink-0" />
                          <span>Certified</span>
                        </span>
                      )}
                    </div>
                    <div className="text-slate-500">
                      {t.isExpired ? (
                        <span className="text-rose-700 font-bold">Expired</span>
                      ) : t.isExpiringSoon ? (
                        <span className="text-amber-700 font-bold">Expiring Soon</span>
                      ) : t.accessExpiresAt ? (
                        <span>Exp: {new Date(t.accessExpiresAt).toLocaleDateString()}</span>
                      ) : (
                        <span>No Expiry</span>
                      )}
                    </div>
                  </div>

                  {/* Mobile Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <Link href={`/admin/trainees/${t.id}`} className="flex-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs h-8 border-slate-300 font-bold hover:text-[#E4002B] hover:border-[#E4002B]"
                      >
                        <span>View Record</span>
                        <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                      </Button>
                    </Link>
                    {!isHr && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleArchiveToggle(t)}
                        title={t.status === "deactivated" ? "Restore Trainee" : "Archive Trainee"}
                        className="h-8 px-2.5 text-xs font-semibold border-slate-300"
                      >
                        {t.status === "deactivated" ? (
                          <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Archive className="w-3.5 h-3.5 text-amber-600" />
                        )}
                      </Button>
                    )}
                    {isSuper && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteTrainee(t)}
                        title="Delete Trainee Permanently"
                        className="h-8 px-2.5 text-xs font-semibold border-rose-200 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 whitespace-nowrap">
                  <th className="py-3 px-4 min-w-[200px]">Trainee</th>
                  <th className="py-3 px-3 min-w-[170px]">Branch</th>
                  <th className="py-3 px-3 text-center min-w-[90px]">Status</th>
                  <th className="py-3 px-3 min-w-[150px]">Lesson Progress</th>
                  <th className="py-3 px-3 text-center min-w-[140px]">Practical Exam</th>
                  <th className="py-3 px-3 min-w-[120px]">Access Expiry</th>
                  <th className="py-3 px-4 text-right min-w-[120px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400">
                      Loading trainee records...
                    </td>
                  </tr>
                ) : trainees.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">
                      <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <div className="font-bold text-gray-700">No trainees found matching criteria</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        Try clearing search terms or selecting another branch.
                      </div>
                    </td>
                  </tr>
                ) : (
                  trainees.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                      {/* Name & Contact */}
                      <td className="py-3 px-3">
                        <Link
                          href={`/admin/trainees/${t.id}`}
                          className="font-bold text-gray-900 hover:text-[#E4002B] text-sm block"
                        >
                          {t.fullName}
                        </Link>
                        <div className="text-[11px] text-gray-500 font-mono">
                          {t.email} • {t.contactNo}
                        </div>
                      </td>

                      {/* Branch */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-gray-800">{t.branchName}</div>
                        <div className="text-[10px] text-gray-500 font-mono">
                          {t.branchCode} • {t.branchRegion}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center px-2 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase leading-none ${
                            t.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : t.status === "pending"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : t.status === "deactivated"
                              ? "bg-slate-100 text-slate-600 border border-slate-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {t.status === "deactivated" ? "ARCHIVED" : t.status}
                        </span>
                      </td>

                      {/* Progress */}
                      <td className="py-3 px-3 min-w-[150px]">
                        <div className="flex items-center justify-between text-[11px] mb-1.5 gap-2">
                          <span className="font-semibold text-slate-700 whitespace-nowrap">
                            {t.completedLessonsCount} / {t.totalLessonsCount} lessons
                          </span>
                          <span className="text-slate-500 font-semibold whitespace-nowrap">{t.progressPercent}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              t.progressPercent === 100 ? "bg-emerald-500" : "bg-[#E4002B]"
                            }`}
                            style={{ width: `${t.progressPercent}%` }}
                          />
                        </div>
                      </td>

                      {/* Practical Exam */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="flex flex-col items-center justify-center gap-1">
                          {t.examPassed ? (
                            <div className="inline-flex items-center space-x-1 text-emerald-700 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span className="text-xs">Passed ({t.examScore}%)</span>
                            </div>
                          ) : t.examScore !== null && t.examScore !== undefined ? (
                            <div className="text-rose-600 font-semibold text-xs">
                              Failed ({t.examScore}%)
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px]">Not taken</span>
                          )}
                          {t.isCertified && (
                            <span className="inline-flex items-center space-x-1 text-[9px] font-bold uppercase text-[#E4002B] bg-red-50 px-1.5 py-0.5 rounded-none border border-red-200 leading-none">
                              <Award className="w-3 h-3 shrink-0" />
                              <span>Certified</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Expiry */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        {t.isExpired ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-none text-[10px] font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200 leading-none">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span>Expired</span>
                          </span>
                        ) : t.isExpiringSoon ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-none text-[10px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200 leading-none">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>Expiring Soon</span>
                          </span>
                        ) : t.accessExpiresAt ? (
                          <div className="text-slate-700 text-[11px] font-medium">
                            {new Date(t.accessExpiresAt).toLocaleDateString()}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">No Expiry</span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center space-x-1.5">
                          <Link href={`/admin/trainees/${t.id}`}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs h-7 px-2.5 border-gray-300 font-bold hover:text-[#E4002B] hover:border-[#E4002B]"
                            >
                              <span>View Record</span>
                              <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                            </Button>
                          </Link>

                          {!isHr && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleArchiveToggle(t)}
                              title={t.status === "deactivated" ? "Restore Trainee" : "Archive Trainee"}
                              className="h-7 px-2 text-[11px] font-semibold border-gray-300"
                            >
                              {t.status === "deactivated" ? (
                                <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Archive className="w-3.5 h-3.5 text-amber-600" />
                              )}
                            </Button>
                          )}

                          {isSuper && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteTrainee(t)}
                              title="Delete Trainee Permanently"
                              className="h-7 px-2 text-[11px] font-semibold border-rose-200 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {!isHr && (
        <SendHrReportModal
          isOpen={isHrReportOpen}
          onClose={() => setIsHrReportOpen(false)}
          selectedBranches={selectedBranches}
          initialDateFrom={examFrom || undefined}
          initialDateTo={examTo || undefined}
        />
      )}
    </AdminShell>
  );
}
