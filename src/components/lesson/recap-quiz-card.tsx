"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, XCircle, HelpCircle, RotateCcw } from "lucide-react";

export interface RecapQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface RecapQuizCardProps {
  questions: RecapQuestion[];
  lessonId?: string;
  lang?: "en" | "tl";
}

export function RecapQuizCard({ questions, lessonId, lang = "en" }: RecapQuizCardProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    setSelectedAnswers({});
  }, [lessonId]);

  if (!questions || questions.length === 0) return null;

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.reduce(
    (acc, q, idx) => (selectedAnswers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleSelect = (qIdx: number, optIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
  };

  return (
    <div className="bg-white border border-gray-200 p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 bg-[#0B192C] text-white flex items-center justify-center flex-shrink-0">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 uppercase tracking-tight leading-tight">
              {lang === "tl" ? "Mabilisang Balik-Aral (F-Key Recap)" : "Quick F-Key Recap Check"}
            </h2>
            <p className="text-xs text-gray-500">
              {lang === "tl"
                ? "Opsyonal na mabilisang tanong mula sa training deck bago mag-practice sa POS."
                : "Optional quick check from the training deck to lock in function keys before POS practice."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-slate-100 border border-slate-300 text-slate-800 px-2.5 py-1 text-xs font-mono font-bold">
            {answeredCount}/{questions.length}{" "}
            {lang === "tl" ? "nasagot" : "answered"}
            {answeredCount > 0 ? ` • ${correctCount} ${lang === "tl" ? "tama" : "correct"}` : ""}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold border border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-700 cursor-pointer"
              title="Reset recap answers"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{lang === "tl" ? "Ulitin" : "Reset"}</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const picked = selectedAnswers[qIdx];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={qIdx} className="border border-gray-200 bg-slate-50/60 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 bg-[#E4002B] text-white font-mono font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <p className="text-sm font-bold text-gray-900 leading-snug">{q.question}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-0 sm:pl-8">
                {q.options.map((opt, optIdx) => {
                  const isThisPicked = picked === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let btnClass =
                    "bg-white border-gray-300 text-gray-800 hover:border-gray-500 hover:bg-gray-50";
                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnClass = "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold";
                    } else if (isThisPicked && !isThisCorrect) {
                      btnClass = "bg-rose-50 border-rose-500 text-rose-900 font-bold";
                    } else {
                      btnClass = "bg-white border-gray-200 text-gray-500";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`text-left px-3 py-2 border text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-between gap-2 ${btnClass}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {isAnswered && isThisPicked && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`sm:ml-8 px-3 py-2 border text-xs font-medium leading-relaxed ${
                    isCorrect
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-amber-50 border-amber-300 text-amber-950"
                  }`}
                >
                  <strong className="font-bold mr-1">
                    {isCorrect
                      ? lang === "tl" ? "Tama!" : "Correct!"
                      : lang === "tl" ? "Paalala:" : "Quick Tip:"}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
