import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { runSTT } from "@/lib/ai";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const audio = form.get("audio");
  if (!(audio instanceof Blob)) return NextResponse.json({ error: "No audio received." }, { status: 400 });

  // TODO: CONNECT YOUR SMARTWATCH AI/VOICE ENDPOINT HERE (STT). The wrapper lives in src/lib/ai.ts (AI_STT_URL).
  try {
    const { text, mock } = await runSTT(audio);
    return NextResponse.json({ text, mock });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Transcription failed" }, { status: 502 });
  }
}
