"use client";

import FretboardFocus from "@/components/FretboardFocus/FretboardFocus";
import type { Tab } from "@/types/curriculum";

interface Props {
  score: number | null;
  feedback: string | null;
  loading: boolean;
  tab?: Tab | null;
  missingNotes?: string[];
}

export default function FeedbackCard({ score, feedback, loading, tab, missingNotes }: Props) {
  const color =
    score === null ? "gray" :
    score >= 80 ? "green" :
    score >= 50 ? "yellow" : "red";

  const colorMap = {
    gray:   "border-gray-700 bg-gray-900",
    green:  "border-green-800 bg-green-950",
    yellow: "border-yellow-800 bg-yellow-950",
    red:    "border-red-900 bg-red-950",
  };

  const scoreColor = {
    gray:   "text-gray-400",
    green:  "text-green-400",
    yellow: "text-yellow-400",
    red:    "text-red-400",
  };

  return (
    <div className={`rounded-xl border p-5 ${colorMap[color]}`}>
      <div className="flex items-start gap-4">
        <div className="text-3xl">🤖</div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-semibold text-sm">Uku says</span>
            {score !== null && (
              <span className={`text-lg font-bold ${scoreColor[color]}`}>
                {score}%
              </span>
            )}
          </div>

          {loading ? (
            <div className="space-y-1.5">
              <div className="h-3 bg-gray-700 rounded animate-pulse w-3/4" />
              <div className="h-3 bg-gray-700 rounded animate-pulse w-1/2" />
            </div>
          ) : (
            <p className="text-sm text-gray-300 leading-relaxed">
              {feedback ?? "Great effort! Keep practicing."}
            </p>
          )}

          {!loading && tab && (
            <FretboardFocus tab={tab} missingNotes={missingNotes ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
