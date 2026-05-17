import type { Curriculum, Chapter, Lesson } from "@/types/curriculum";

let cached: Curriculum | null = null;

export async function getCurriculum(): Promise<Curriculum> {
  if (cached) return cached;
  const res = await fetch("/curriculum.json");
  cached = await res.json();
  return cached!;
}

export async function getChapter(id: number): Promise<Chapter | undefined> {
  const c = await getCurriculum();
  return c.chapters.find((ch) => ch.id === id);
}

export async function getLesson(
  chapterId: number,
  lessonId: string
): Promise<Lesson | undefined> {
  const ch = await getChapter(chapterId);
  return ch?.lessons.find((l) => l.id === lessonId);
}

export function getExpectedMidi(lesson: Lesson): number[] {
  if (!lesson.tab) return [];
  return lesson.tab.measures.flatMap((m) => m.beats.map((b) => b.midi));
}
