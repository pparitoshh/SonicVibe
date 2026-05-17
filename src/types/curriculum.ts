export interface TabNote {
  string: 1 | 2 | 3 | 4;
  fret: number;
  note: string;
  midi: number;
  duration: "whole" | "half" | "quarter" | "eighth";
}

export interface TabMeasure {
  number: number;
  beats: TabNote[];
}

export interface Tab {
  timeSignature: string;
  bpm: number;
  description?: string;
  measures: TabMeasure[];
}

export interface ChordShape {
  frets: [number, number, number, number];
  fingers: [number, number, number, number];
  notes: string[];
  description?: string;
}

export interface ChordProgression {
  timeSignature: string;
  bpm: number;
  sections: Record<string, { chords: string[]; beatsEach: number }>;
  strumPattern?: string;
  tip?: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: "theory" | "exercise" | "song";
  content?: Record<string, unknown>;
  tab?: Tab | null;
  progression?: ChordProgression;
  referenceUrl?: string;
  artist?: string;
  practiceMinutes?: number;
  note?: string;
}

export interface Chapter {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
  practiceRoutine?: string;
  note?: string;
}

export interface Curriculum {
  metadata: {
    source: string;
    tuning: string;
    stringMap: Record<string, string>;
    noteMap: Record<string, { note: string; midi: number; freq: number }>;
  };
  chords: Record<string, ChordShape>;
  chapters: Chapter[];
}
