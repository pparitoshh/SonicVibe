"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { Curriculum, Lesson, Chapter } from "@/types/curriculum";
import TabViewer from "@/components/TabViewer/TabViewer";
import ChordDiagram from "@/components/ChordDiagram/ChordDiagram";
import AudioRecorder from "@/components/AudioRecorder/AudioRecorder";
import FeedbackCard from "@/components/FeedbackCard/FeedbackCard";


export default function LessonPage() {
  const params = useParams();
  const chapterId = Number(params.chapterId);
  const lessonId = params.lessonId as string;

  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [missingNotes, setMissingNotes] = useState<string[]>([]);

  useEffect(() => {
    fetch("/curriculum.json")
      .then((r) => r.json())
      .then((data: Curriculum) => {
        setCurriculum(data);
        const ch = data.chapters.find((c) => c.id === chapterId);
        setChapter(ch ?? null);
        setLesson(ch?.lessons.find((l) => l.id === lessonId) ?? null);
      });
  }, [chapterId, lessonId]);

  async function handleRecordingComplete(detectedMidi: number[]) {
    if (!lesson) return;
    setLoading(true);
    setFeedback(null);
    setScore(null);
    setMissingNotes([]);

    const expectedMidi = lesson.tab?.measures.flatMap((m) => m.beats.map((b) => b.midi)) ?? [];
    const detectedNotes = detectedMidi.map(midiToNote);
    const expectedNotes = expectedMidi.map(midiToNote);

    const accuracy = expectedMidi.length > 0
      ? Math.max(0, Math.round((1 - editDist(expectedMidi, detectedMidi) / Math.max(expectedMidi.length, detectedMidi.length)) * 100))
      : 0;
    setScore(accuracy);

    const expectedSet = new Set(expectedNotes);
    const detectedSet = new Set(detectedNotes);
    const missingNotes = expectedNotes.filter((n) => !detectedSet.has(n));
    const extraNotes = detectedNotes.filter((n) => !expectedSet.has(n));
    setMissingNotes([...new Set(missingNotes)]);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonName: lesson.title,
          expectedNotes,
          detectedNotes,
          missingNotes: [...new Set(missingNotes)],
          extraNotes: [...new Set(extraNotes)],
          score: accuracy,
        }),
      });
      const data = await res.json();
      setFeedback(data.feedback);
    } catch {
      setFeedback("Great effort! Keep practicing.");
    } finally {
      setLoading(false);
    }
  }

  if (!lesson || !curriculum) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-400 animate-pulse">Loading lesson...</div>
      </div>
    );
  }

  const chordNames = lesson.progression
    ? Object.values(lesson.progression.sections).flatMap((s) => s.chords)
    : [];
  const uniqueChords = [...new Set(chordNames)];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-8 text-sm text-gray-500">
        <Link href="/dashboard" className="hover:text-gray-300 transition-colors">Lessons</Link>
        <span>/</span>
        <span className="text-gray-300">Ch.{chapterId} — {lesson.title}</span>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">
          {lesson.type === "theory" ? "📖" : lesson.type === "exercise" ? "🏋️" : "🎵"}
        </span>
        <div>
          <h1 className="text-2xl font-bold">{lesson.title}</h1>
          <span className="text-xs text-violet-400 capitalize">{lesson.type}</span>
        </div>
      </div>

      {lesson.content && (
        <div className="mb-8 space-y-4">
          {Object.entries(lesson.content).map(([key, value]) => (
            <div key={key}>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2 capitalize">
                {key.replace(/([A-Z])/g, " $1").trim()}
              </h2>
              {typeof value === "string" && (
                <p className="text-gray-300 leading-relaxed">{value}</p>
              )}
              {Array.isArray(value) && (
                <ul className="space-y-1">
                  {value.map((item, i) => (
                    <li key={i} className="text-gray-300 flex gap-2">
                      <span className="text-violet-400">•</span>
                      <span>
                        {typeof item === "string"
                          ? item
                          : typeof item === "object" && item !== null
                          ? Object.entries(item as Record<string, unknown>)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(" | ")
                          : String(item)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {lesson.referenceUrl && (
        <a
          href={lesson.referenceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 mb-6 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
        >
          ▶ Watch Reference Video
        </a>
      )}

      {lesson.tab && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Tablature</h2>
          <TabViewer tab={lesson.tab} />
        </div>
      )}

      {lesson.progression && (
        <div className="mb-8 bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Chord Progression</h2>
          {Object.entries(lesson.progression.sections).map(([name, section]) => (
            <div key={name} className="mb-3">
              <span className="text-xs text-violet-400 uppercase">{name}</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {section.chords.map((chord, i) => (
                  <span key={i} className="px-3 py-1 bg-gray-800 rounded-lg text-sm font-mono font-semibold">
                    {chord}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {lesson.progression.strumPattern && (
            <p className="text-sm text-gray-400 mt-2">
              Strum: <span className="font-mono text-yellow-400">{lesson.progression.strumPattern}</span>
            </p>
          )}
        </div>
      )}

      {uniqueChords.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Chord Shapes</h2>
          <div className="flex flex-wrap gap-4">
            {uniqueChords.map((name) => {
              const shape = curriculum.chords[name];
              if (!shape) return null;
              return <ChordDiagram key={name} name={name} shape={shape} />;
            })}
          </div>
        </div>
      )}

      {lesson.tab && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Practice</h2>
          <AudioRecorder
            onComplete={handleRecordingComplete}
            defaultBpm={lesson.tab?.bpm ?? 60}
            defaultBeats={parseInt(lesson.tab?.timeSignature?.split("/")[0] ?? "4")}
          />
        </div>
      )}

      {(score !== null || loading) && (
        <FeedbackCard score={score} feedback={feedback} loading={loading} tab={lesson.tab} missingNotes={missingNotes} />
      )}

      <div className="flex justify-between mt-10 pt-6 border-t border-gray-800">
        <LessonNav chapter={chapter} currentLessonId={lessonId} direction="prev" />
        <LessonNav chapter={chapter} currentLessonId={lessonId} direction="next" />
      </div>
    </div>
  );
}

function midiToNote(midi: number): string {
  const names = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  return names[midi % 12] + Math.floor(midi / 12 - 1);
}

function editDist(a: number[], b: number[]): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

function LessonNav({
  chapter,
  currentLessonId,
  direction,
}: {
  chapter: Chapter | null;
  currentLessonId: string;
  direction: "prev" | "next";
}) {
  if (!chapter) return <div />;
  const idx = chapter.lessons.findIndex((l) => l.id === currentLessonId);
  const target = direction === "prev" ? chapter.lessons[idx - 1] : chapter.lessons[idx + 1];
  if (!target) return <div />;
  return (
    <Link
      href={`/lessons/${chapter.id}/${target.id}`}
      className="text-sm text-violet-400 hover:text-violet-300 transition-colors"
    >
      {direction === "prev" ? "← " : ""}{target.title}{direction === "next" ? " →" : ""}
    </Link>
  );
}
