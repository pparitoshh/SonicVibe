"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Curriculum } from "@/types/curriculum";

export default function DashboardPage() {
  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);

  useEffect(() => {
    fetch("/curriculum.json").then((r) => r.json()).then(setCurriculum);
  }, []);

  if (!curriculum) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-400 animate-pulse">Loading curriculum...</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <span className="text-4xl">🎸</span>
        <div>
          <h1 className="text-3xl font-bold">Your Lessons</h1>
          <p className="text-gray-400 text-sm">7 chapters · Ukulele Foundation</p>
        </div>
      </div>

      <div className="space-y-4">
        {curriculum.chapters.map((chapter) => (
          <div key={chapter.id} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
            <div className="px-5 py-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-violet-400 font-semibold uppercase tracking-wider">
                  Chapter {chapter.id}
                </span>
                <h2 className="text-lg font-semibold mt-0.5">{chapter.title}</h2>
                <p className="text-sm text-gray-400 mt-0.5 line-clamp-1">{chapter.description}</p>
              </div>
              <span className="text-gray-500 text-sm shrink-0 ml-4">
                {chapter.lessons.length} lessons
              </span>
            </div>

            <div className="border-t border-gray-800 divide-y divide-gray-800">
              {chapter.lessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  href={`/lessons/${chapter.id}/${lesson.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-gray-800 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">
                      {lesson.type === "theory" ? "📖" : lesson.type === "exercise" ? "🏋️" : "🎵"}
                    </span>
                    <span className="text-sm text-gray-200 group-hover:text-white transition-colors">
                      {lesson.title}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 capitalize">{lesson.type}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
