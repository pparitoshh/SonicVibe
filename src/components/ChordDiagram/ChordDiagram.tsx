"use client";

import type { ChordShape } from "@/types/curriculum";

interface Props {
  name: string;
  shape: ChordShape;
}

const FRETS = 4;
const STRINGS = 4;

export default function ChordDiagram({ name, shape }: Props) {
  const maxFret = Math.max(...shape.frets.filter((f) => f > 0));
  const minFret = Math.min(...shape.frets.filter((f) => f > 0));
  const offset = minFret > 1 ? minFret - 1 : 0;

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex flex-col items-center w-28">
      <span className="text-sm font-bold mb-3 text-white">{name}</span>

      <svg width="80" height="88" viewBox="0 0 80 88">
        {/* Nut or fret position indicator */}
        {offset === 0 ? (
          <rect x="8" y="8" width="64" height="4" fill="#9ca3af" rx="1" />
        ) : (
          <text x="74" y="22" fontSize="9" fill="#9ca3af" textAnchor="start">{minFret}fr</text>
        )}

        {/* Strings (vertical) */}
        {Array.from({ length: STRINGS }).map((_, i) => (
          <line
            key={i}
            x1={8 + i * (64 / 3)}
            y1={12}
            x2={8 + i * (64 / 3)}
            y2={84}
            stroke="#4b5563"
            strokeWidth="1"
          />
        ))}

        {/* Frets (horizontal) */}
        {Array.from({ length: FRETS + 1 }).map((_, i) => (
          <line
            key={i}
            x1="8"
            y1={12 + i * 18}
            x2="72"
            y2={12 + i * 18}
            stroke="#4b5563"
            strokeWidth="1"
          />
        ))}

        {/* Finger dots — frets order: [G, C, E, A] = strings [4,3,2,1] */}
        {shape.frets.map((fret, i) => {
          const stringIndex = 3 - i;
          const x = 8 + stringIndex * (64 / 3);
          if (fret === 0) {
            return (
              <text key={i} x={x} y={7} fontSize="9" textAnchor="middle" fill="#6b7280">O</text>
            );
          }
          const row = fret - offset;
          const y = 12 + (row - 0.5) * 18;
          return (
            <circle key={i} cx={x} cy={y} r="7" fill="#7c3aed" />
          );
        })}
      </svg>

      <div className="flex gap-1 mt-1">
        {["G","C","E","A"].map((s) => (
          <span key={s} className="text-xs text-gray-500 w-5 text-center">{s}</span>
        ))}
      </div>
    </div>
  );
}
