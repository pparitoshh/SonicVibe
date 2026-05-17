"use client";

import type { Tab } from "@/types/curriculum";

interface Props {
  tab: Tab;
  missingNotes: string[];
}

export default function NoteChart({ tab, missingNotes }: Props) {
  const missedSet = new Set(missingNotes);
  const beats = tab.measures.flatMap((m) => m.beats);

  const BAR_W = 30;
  const BAR_H = 34;
  const CENTER_Y = BAR_H + 4;
  const LABEL_Y = CENTER_Y + BAR_H + 14;
  const svgH = LABEL_Y + 4;
  const svgW = beats.length * BAR_W + 4;

  return (
    <div className="mt-4 pt-4 border-t border-gray-800 overflow-x-auto">
      <p className="text-xs text-gray-500 mb-2">Note breakdown — ↑ hit &nbsp; ↓ missed</p>
      <svg width={svgW} height={svgH} style={{ fontFamily: "monospace" }}>
        {/* Zero line */}
        <line x1={0} y1={CENTER_Y} x2={svgW} y2={CENTER_Y} stroke="#374151" strokeWidth={1} />

        {beats.map((b, i) => {
          const missed = missedSet.has(b.note);
          const cx = i * BAR_W + BAR_W / 2 + 2;
          const bw = 16;
          return (
            <g key={i}>
              {missed ? (
                <rect
                  x={cx - bw / 2}
                  y={CENTER_Y + 1}
                  width={bw}
                  height={BAR_H - 2}
                  fill="#EF4444"
                  opacity={0.9}
                  rx={2}
                />
              ) : (
                <rect
                  x={cx - bw / 2}
                  y={CENTER_Y - BAR_H + 1}
                  width={bw}
                  height={BAR_H - 2}
                  fill="#22C55E"
                  opacity={0.85}
                  rx={2}
                />
              )}
              <text
                x={cx}
                y={LABEL_Y}
                textAnchor="middle"
                fontSize={8}
                fill={missed ? "#F87171" : "#6B7280"}
              >
                {b.note.replace("#", "♯")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
