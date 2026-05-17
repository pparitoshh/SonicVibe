import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export interface FeedbackParams {
  lessonName: string;
  expectedNotes: string[];
  detectedNotes: string[];
  missingNotes?: string[];
  extraNotes?: string[];
  score: number;
}

export async function generateFeedback(params: FeedbackParams): Promise<string> {
  const { lessonName, expectedNotes, detectedNotes, missingNotes = [], extraNotes = [], score } = params;

  const diffLines = [
    missingNotes.length > 0 ? `Notes you missed: ${missingNotes.join(", ")}` : "No missing notes",
    extraNotes.length > 0 ? `Extra notes played: ${extraNotes.join(", ")}` : "No extra notes",
  ].join("\n");

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      {
        role: "user",
        content: `You are Uku, a ukulele tutor. Give blunt, direct feedback. No filler, no praise openers, no "great job" warmups.
Student played "${lessonName}". Score: ${score}%.
${diffLines}

Rules:
- Start immediately with what to fix, not a compliment
- 1-2 sentences max
- Only mention notes listed above — never invent mistakes
- If score >= 80%: one specific thing to tighten up
- If score < 80%: the single most important fix, stated plainly
- No "you're doing great", no "keep it up", no filler`,
      },
    ],
    max_tokens: 150,
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content ?? "Keep practicing — you're doing great!";
}
