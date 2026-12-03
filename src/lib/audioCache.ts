import { createHash } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { runTTS } from "./ai";

const BUCKET = "tts-cache";

export const hashText = (text: string) =>
  createHash("sha256").update(text.normalize("NFC").trim().toLowerCase()).digest("hex");

/** Look up cached audio by text hash; call TTS and cache it only on a miss. */
export async function getOrCreateAudio(supabase: SupabaseClient, text: string) {
  const hash = hashText(text);
  const path = `${hash}.mp3`;
  const bucket = supabase.storage.from(BUCKET);
  const publicUrl = () => bucket.getPublicUrl(path).data.publicUrl;

  const { data: found } = await bucket.list("", { search: hash, limit: 1 });
  if (found && found.length > 0) return { hash, path, url: publicUrl(), cached: true };

  // TODO: CONNECT YOUR SMARTWATCH AI/VOICE ENDPOINT HERE (TTS), see runTTS in src/lib/ai.ts
  const audio = await runTTS(text);
  if (!audio) return { hash, path: null as string | null, url: null as string | null, cached: false };

  const { error } = await bucket.upload(path, audio.bytes, { contentType: audio.type, upsert: true });
  if (error) return { hash, path: null as string | null, url: null as string | null, cached: false };
  return { hash, path, url: publicUrl(), cached: false };
}
