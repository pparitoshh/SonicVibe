import { NextRequest, NextResponse } from "next/server";
import { generateFeedback } from "@/lib/groq";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { lessonName, expectedNotes, detectedNotes, missingNotes, extraNotes, score } = body;

    if (!lessonName || !expectedNotes || !detectedNotes || score === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const feedback = await generateFeedback({ lessonName, expectedNotes, detectedNotes, missingNotes, extraNotes, score });
    return NextResponse.json({ feedback });
  } catch (err) {
    console.error("Feedback error:", err);
    return NextResponse.json({ error: "Failed to generate feedback" }, { status: 500 });
  }
}
