"use client";

import type { Tab } from "@/types/curriculum";

const STRING_LABELS = ["A", "E", "C", "G"];

interface FretboardProps {
  tab: Tab;
  label: string;
  highlightNotes: string[];
  dotColor: string;
  dotStroke: string;
  dimOthers?: boolean;
}

function Fretboard({ tab, label, highlightNotes, dotColor, dotStroke, dimOthers = true }: FretboardProps) {
  const highlightSet = new Set(highlightNotes);

  const seen = new Set<string>();
  const positions = tab.measures
    .flatMap((m) => m.beats)
    .filter((b) => {
      const key = `${b.string}-${b.fret}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((b) => ({ string: b.string, fret: b.fret, note: b.note, highlighted: highlightSet.has(b.note) }));

  const maxFret = Math.max(...positions.map((p) => p.fret), 3);
  const fretCount = maxFret + 1;

  const S = 28;
  const F = 50;
  const PL = 36;
  const PT = 16;
  const svgW = PL + fretCount * F + 24;
  const svgH = PT + 3 * S + 28;

  const sy = (s: number) => PT + (s - 1) * S;
  const fx = (f: number) => PL + f * F + F / 2;

  return (
    <div>
      <p className="text-xs text-gray-500 mb-2">{label}</p>
      <svg width={svgW} height={svgH} style={{ fontFamily: "monospace", overflow: "visible" }}>
        {[1, 2, 3, 4].map((s) => (
          <line key={s} x1={PL} y1={sy(s)} x2={PL + fretCount * F} y2={sy(s)} stroke="#374151" strokeWidth={1.5} />
        ))}
        <line x1={PL} y1={sy(1)} x2={PL} y2={sy(4)} stroke="#6B7280" strokeWidth={3} />
        {Array.from({ length: fretCount }).map((_, f) => (
          <line key={f} x1={PL + (f + 1) * F} y1={sy(1)} x2={PL + (f + 1) * F} y2={sy(4)} stroke="#374151" strokeWidth={1} />
        ))}
        {Array.from({ length: fretCount }).map((_, f) => (
          <text key={f} x={fx(f)} y={svgH - 4} textAnchor="middle" fontSize={10} fill="#6B7280">{f}</text>
        ))}
        {[1, 2, 3, 4].map((s) => (
          <text key={s} x={PL - 8} y={sy(s) + 4} textAnchor="middle" fontSize={10} fill="#6B7280">
            {STRING_LABELS[s - 1]}
          </text>
        ))}
        {positions.map((p, i) => {
          const active = p.highlighted;
          const show = !dimOthers || active;
          return (
            <g key={i} opacity={show ? 1 : 0.25}>
              <circle
                cx={fx(p.fret)}
                cy={sy(p.string)}
                r={10}
                fill={active ? dotColor : "#1F2937"}
                stroke={active ? dotStroke : "#4B5563"}
                strokeWidth={1.5}
              />
              <text x={fx(p.fret)} y={sy(p.string) + 4} textAnchor="middle" fontSize={8} fill={active ? "white" : "#6B7280"}>
                {p.note.replace("#", "♯")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface Props {
  tab: Tab;
  missingNotes: string[];
}

export default function FretboardFocus({ tab, missingNotes }: Props) {
  if (missingNotes.length === 0) return null;

  return (
    <div className="mt-4 pt-4 border-t border-gray-800">
      <Fretboard
        tab={tab}
        label="Missed notes — fix these"
        highlightNotes={missingNotes}
        dotColor="#EF4444"
        dotStroke="#F87171"
        dimOthers={true}
      />
    </div>
  );
}
