"use client";

import { PitchDetector } from "pitchy";

export interface DetectedNote {
  freq: number;
  midi: number;
  note: string;
  clarity: number;
  timestamp: number;
}

const NOTE_NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

export function freqToMidi(freq: number): number {
  return Math.round(12 * Math.log2(freq / 440) + 69);
}

export function midiToNote(midi: number): string {
  return NOTE_NAMES[midi % 12] + Math.floor(midi / 12 - 1);
}

export function freqToNote(freq: number): string {
  return midiToNote(freqToMidi(freq));
}

export function scoreAccuracy(expected: number[], detected: number[]): number {
  if (expected.length === 0) return 0;
  let correct = 0;
  const detectedSet = new Set(detected);
  for (const midi of expected) {
    if (detectedSet.has(midi)) correct++;
  }
  return Math.round((correct / expected.length) * 100);
}

