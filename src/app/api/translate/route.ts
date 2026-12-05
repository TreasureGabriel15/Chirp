import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TRANSLATE_SYSTEM } from "@/lib/prompts";
import { runTranslate } from "@/lib/ai";
import { dictionaryContext } from "@/lib/dictionary";
import { getOrCreateAudio, hashText } from "@/lib/audioCache";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { text } = (await req.json()) as { text?: string };
  const input = (text ?? "").trim();
  if (!input) return NextResponse.json({ error: "Enter some text first." }, { status: 400 });

  // TODO: CONNECT YOUR SMARTWATCH AI/VOICE ENDPOINT HERE (LLM). The wrapper lives in src/lib/ai.ts (AI_LLM_URL).
  let out;
  try {
    out = await runTranslate(TRANSLATE_SYSTEM + (await dictionaryContext(supabase, input)), input);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Translation failed" }, { status: 502 });
  }
  const { result, mock } = out;
  const demoMiss = mock && result.igbo === "(demo mode)";

  // Audio: check Storage by text hash first, call TTS only on a miss.
  let audio = { path: null as string | null, url: null as string | null };
  if (!demoMiss) {
    try {
      audio = await getOrCreateAudio(supabase, result.igbo);
    } catch (e) {
      console.error("audio cache failed", e);
    }
  }

  let saved = null;
  if (!demoMiss) {
    const { data } = await supabase
      .from("saved_translations")
      .upsert(
        {
          user_id: user.id, source_text: input, source_lang: result.source_lang, igbo_text: result.igbo, english_text: result.english,
          syllables: result.syllables, usage_notes: result.usage_notes, text_hash: hashText(result.igbo), audio_path: audio.path,
        },
        { onConflict: "user_id,text_hash" },
      )
      .select()
      .single();
    saved = data;
  }

  return NextResponse.json({ result, audioUrl: audio.url, saved, mock });
}
