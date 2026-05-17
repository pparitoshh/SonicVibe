import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export interface ProgressRecord {
  user_id: string;
  chapter_id: number;
  lesson_id: string;
  score: number;
  attempts: number;
  completed_at: string;
}

export async function saveProgress(record: Omit<ProgressRecord, "completed_at">) {
  if (!supabase) return { error: null };
  return supabase.from("progress").upsert({
    ...record,
    completed_at: new Date().toISOString(),
  });
}

export async function getUserProgress(userId: string) {
  if (!supabase) return { data: [], error: null };
  return supabase
    .from("progress")
    .select("*")
    .eq("user_id", userId)
    .order("completed_at", { ascending: false });
}
