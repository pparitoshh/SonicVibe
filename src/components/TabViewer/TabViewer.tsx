"use client";

import type { Tab, TabNote } from "@/types/curriculum";

const STRING_LABELS = ["A", "E", "C", "G"];
const DURATION_WIDTH: Record<string, number> = {
  whole: 96,
  half: 64,
  quarter: 40,
  eighth: 24,
};

interface Props {
  tab: Tab;
}

export default function TabViewer({ tab }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 overflow-x-auto">
      <div className="flex items-center gap-4 mb-3 text-xs text-gray-500">
        <span>{tab.timeSignature}</span>
        <span>{tab.bpm} BPM</span>
        {tab.description && <span className="italic">{tab.description}</span>}
      </div>

      {tab.measures.map((measure) => (
        <div key={measure.number} className="mb-4">
          <div className="text-xs text-gray-600 mb-1">Bar {measure.number}</div>
          <div className="relative border-l border-gray-700">
            {STRING_LABELS.map((label, si) => {
              const stringNum = si + 1;
              return (
                <div key={stringNum} className="flex items-center h-8 border-b border-gray-800 last:border-b-0">
                  <span className="w-5 text-xs text-gray-500 shrink-0 text-right pr-1">{label}</span>
                  <div className="flex items-center flex-1 border-t border-gray-700 relative h-px">
                    {measure.beats.map((beat, bi) => {
                      const width = DURATION_WIDTH[beat.duration] ?? 40;
                      const isOnString = beat.string === stringNum;
                      return (
                        <div
                          key={bi}
                          style={{ width }}
                          className="relative flex items-center justify-center shrink-0"
                        >
                          {isOnString ? (
                            <span className="absolute bg-gray-900 px-1 text-sm font-mono font-bold text-cyan-300 rounded leading-none">
                              {beat.fret}
                            </span>
                          ) : (
                            <span className="absolute w-full h-px bg-gray-700" />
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
      ))}
    </div>
  );
}
