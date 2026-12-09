"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { useAuth } from "@/lib/auth/auth-context";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Certificate } from "@/components/certificates/certificate";
import { TRAINING_MODULES } from "@/data/modules";
import { Button } from "@/components/ui/button";
import {
  getLocalProgress,
  UserProgress,
} from "@/lib/progress/progress-store";
import { ArrowLeft, Download, Award, AlertCircle, CheckCircle2, Circle, Monitor } from "lucide-react";

export default function CertificatePage() {
  const { user, isLoading } = useAuth();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const certificateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProgress(getLocalProgress());
  }, []);

  if (isLoading || progress === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center font-mono text-sm text-gray-500">
          Loading certificate...
        </div>
      </div>
    );
  }

  const totalLessons = TRAINING_MODULES.reduce(
    (total, module) => total + module.lessons.length,
    0
  );
  const allLessonsCompleted =
    totalLessons > 0 && progress.completedLessons.length >= totalLessons;
  const practicalExamPassed = progress.scenarioAttempts.some(
    (attempt) =>
      attempt.scenarioId === "exam-practical" && attempt.passed
  );
  const isCertified = allLessonsCompleted && practicalExamPassed;

  if (!isCertified) {
    const completedLessonsCount = progress.completedLessons.length;
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <DashboardHeader />
        <main className="flex-1 mx-auto max-w-2xl w-full p-6 sm:p-8 flex flex-col items-center justify-center">
          <div className="w-full bg-white border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="text-center">
              <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-3 border border-amber-200">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-black text-gray-900">
                Certificate Not Unlocked Yet
              </h1>
              <p className="mt-1.5 text-sm text-gray-600 max-w-md mx-auto">
                Finish the two requirements below to unlock and download your Official National Book Store Cashier Certificate.
              </p>
            </div>

            {/* Certification Requirements Checklist */}
            <div className="space-y-3">
              <div
                className={`p-4 border rounded-lg flex items-center justify-between gap-3 ${
                  allLessonsCompleted
                    ? "bg-emerald-50 border-emerald-200"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  {allLessonsCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400 shrink-0" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-gray-900">
                      1. Complete Modules 1 to 9
                    </div>
                    <div className="text-xs text-gray-600">
                      {completedLessonsCount} of {totalLessons} lessons completed
                    </div>
                  </div>
                </div>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded ${
                    allLessonsCompleted
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {allLessonsCompleted ? "Done" : "In Progress"}
                </span>
              </div>

              <div
                className={`p-4 border rounded-lg flex items-center justify-between gap-3 ${
                  practicalExamPassed
                    ? "bg-emerald-50 border-emerald-200"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  {practicalExamPassed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400 shrink-0" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-gray-900">
                      2. Pass the Final Practical Exam
                    </div>
                    <div className="text-xs text-gray-600">
                      Requires ≥ 70% overall score and ≥ 5 of 7 customer cases passed
                    </div>
                  </div>
                </div>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded ${
                    practicalExamPassed
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {practicalExamPassed ? "Passed" : "Pending"}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              {allLessonsCompleted && !practicalExamPassed ? (
                <Link href="/simulator?exam=practical" className="w-full sm:w-auto">
                  <Button variant="primary" className="w-full sm:w-auto font-bold flex items-center justify-center gap-1.5">
                    <Monitor className="w-4 h-4" />
                    <span>Take Practical Exam</span>
                  </Button>
                </Link>
              ) : (
                <Link href="/dashboard" className="w-full sm:w-auto">
                  <Button variant="primary" className="w-full sm:w-auto font-bold">
                    Continue Training on Dashboard
                  </Button>
                </Link>
              )}
              <Link href="/dashboard" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto font-bold">
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const completionDate = new Date(
    progress.certificationCompletedAt || Date.now()
  ).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });


  const downloadCertificate = async () => {
    if (!certificateRef.current) {
      setDownloadError("The certificate is not ready to download. Please try again.");
      return;
    }

    setIsDownloading(true);
    setDownloadError(null);

    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        onclone: (clonedDocument) => {
          const date = clonedDocument.querySelector<HTMLElement>(
            "[data-certificate-date]"
          );
          if (date) {
            date.style.top = "59%";
          }
        },
      });
      const image = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imageRatio = canvas.width / canvas.height;
      const pdfImageWidth = Math.min(pageWidth, pageHeight * imageRatio);
      const pdfImageHeight = pdfImageWidth / imageRatio;
      const left = (pageWidth - pdfImageWidth) / 2;
      const top = (pageHeight - pdfImageHeight) / 2;

      pdf.addImage(image, "PNG", left, top, pdfImageWidth, pdfImageHeight);
      pdf.save("cashier-training-certificate.pdf");
    } catch (error) {
      console.error("Failed to generate certificate PDF", error);
      setDownloadError("Unable to create the PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <DashboardHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full space-y-6 p-4 sm:p-8">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </Link>
        </div>

        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between bg-white border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-red-50 text-[#E4002B] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Official Completion Certificate
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                Awarded for completing all National Book Store POS Cashier Newbie Training modules.
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={downloadCertificate}
            disabled={isDownloading}
            variant="primary"
            className="w-full sm:w-auto"
          >
            <Download className="w-4 h-4 mr-2" />
            {isDownloading ? "Generating PDF..." : "Download Certificate (PDF)"}
          </Button>
        </div>

        {downloadError && (
          <div role="alert" className="p-3 bg-red-50 border border-red-200 text-sm text-red-700 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{downloadError}</span>
          </div>
        )}

        <div ref={certificateRef} className="border border-gray-300 shadow-md">
          <Certificate
            name={user?.name || "Maria Santos"}
            completionDate={completionDate}
            certificateId={progress.certificateId ?? ""}
          />
        </div>
      </main>
    </div>
  );
}
