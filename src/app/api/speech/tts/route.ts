import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateAudio } from "@/lib/audioCache";

// Returns { audioUrl } (a cached file in Supabase Storage) or { audioUrl: null, mock: true }
// when no TTS endpoint is configured, in which case the client falls back to browser speech.
export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { text } = (await req.json()) as { text?: string };
  if (!text?.trim()) return NextResponse.json({ error: "No text." }, { status: 400 });

  // TODO: CONNECT YOUR SMARTWATCH AI/VOICE ENDPOINT HERE (TTS). The wrapper lives in src/lib/ai.ts (AI_TTS_URL).
  try {
    const { url, cached } = await getOrCreateAudio(supabase, text);
    return NextResponse.json({ audioUrl: url, cached, mock: !process.env.AI_TTS_URL });
  } catch (e) {
    return NextResponse.json({ audioUrl: null, error: e instanceof Error ? e.message : "TTS failed" });
  }
}
