// Pluggable AI service wrappers (LLM / STT / TTS).
// Point AI_LLM_URL, AI_STT_URL and AI_TTS_URL at your smartwatch (ECHO) pipeline.
// With no URLs set, deterministic demo handlers run so the whole app works out of the box.

import type { ChatReply, Msg, TranslateResult } from "./types";

const auth = (): Record<string, string> => (process.env.AI_API_KEY ? { Authorization: `Bearer ${process.env.AI_API_KEY}` } : {});

/** Anthropic requires the first message to be from the user and roles to alternate. */
function normalizeMessages(messages: Msg[]): Msg[] {
  const out: Msg[] = [];
  for (const m of messages) {
    if (!m.content?.trim()) continue;
    if (out.length === 0 && m.role !== "user") continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += "\n" + m.content;
    else out.push({ role: m.role, content: m.content });
  }
  return out;
}

/**
 * Order of preference:
 * 1. AI_LLM_URL (your own endpoint): POST { system, messages, response_format:"json" } -> { text }
 * 2. ANTHROPIC_API_KEY (Claude API)
 * 3. null -> built-in demo handlers
 */
async function callLLM(system: string, messages: Msg[]): Promise<string | null> {
  const url = process.env.AI_LLM_URL;
  if (url) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth() },
      body: JSON.stringify({ system, messages, response_format: "json" }),
    });
    if (!res.ok) throw new Error(`LLM endpoint returned ${res.status}`);
    const data = await res.json();
    return typeof data === "string" ? data : data.text ?? data.output ?? JSON.stringify(data);
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (key) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
        max_tokens: 800,
        system,
        messages: normalizeMessages(messages),
      }),
    });
    if (!res.ok) {
      const hint = res.status === 401 ? "the API key was rejected" : res.status === 429 ? "rate limit or credit balance reached" : `status ${res.status}`;
      throw new Error(`The AI service is unavailable (${hint}).`);
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    return (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
  }
  return null;
}

function parseJSON<T>(raw: string): T {
  const clean = raw.replace(/```json|```/g, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  return JSON.parse(clean.slice(start, end + 1)) as T;
}

const nfc = (s: string) => s.normalize("NFC");
const stripMarks = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9' ]/g, "").trim();

// ---------------- Chat ----------------

export async function runChat(system: string, history: Msg[], topic: string, opening: boolean) {
  const lastUser = [...history].reverse().find((m) => m.role === "user")?.content ?? "";
  const raw = await callLLM(system, history);
  if (raw === null) return { reply: mockChat(topic, lastUser, opening), mock: true };

  let p: Partial<ChatReply>;
  try {
    p = parseJSON<Partial<ChatReply>>(raw);
  } catch {
    p = { igbo_reply: raw.trim(), english_translation: "", coach_hint: null, user_igbo_ratio: 0, tracked_vocabulary: [] };
  }
  const reply: ChatReply = {
    igbo_reply: nfc(p.igbo_reply ?? ""),
    english_translation: p.english_translation ?? "",
    coach_hint: p.coach_hint && p.coach_hint !== "null" ? p.coach_hint : null,
    user_igbo_ratio: Math.max(0, Math.min(1, Number(p.user_igbo_ratio ?? 0))),
    tracked_vocabulary: (p.tracked_vocabulary ?? [])
      .filter((w) => w && w.word)
      .slice(0, 8)
      .map((w) => ({ word: nfc(w.word).toLowerCase(), meaning: w.meaning ?? "" })),
  };
  return { reply, mock: false };
}

const KNOWN_IGBO = new Set(["ndewo", "nnoo", "kedu", "mere", "dị", "mma", "ọ", "m", "mụ", "gị", "ya", "anyị", "unu", "ha", "na", "ka", "ị", "ahịa", "ọrụ", "nri", "mmiri", "daalụ", "biko", "ee", "mba", "taa", "izu", "ụlọ", "enyi", "chọrọ", "zụta", "eme", "gịnị"]);

function mockChat(topic: string, text: string, opening: boolean): ChatReply {
  const base = { coach_hint: null as string | null, user_igbo_ratio: 0, tracked_vocabulary: [] as ChatReply["tracked_vocabulary"] };
  if (opening) {
    const o: Record<string, [string, string]> = {
      free: ["Ndewo! Kedu ka ị mere taa?", "Hello! How are you today?"],
      friend: ["Ndewo, enyi m! Ọ dịla mgbe anyị hụrụ. Kedu ka ndụ si dị?", "Hello, my friend! It's been a while since we met. How is life?"],
      weekend: ["Ndewo! Ngwụsị izu na-abịa. Gịnị ka ị ga-eme?", "Hello! The weekend is coming. What will you do?"],
      market: ["Nnọọ n'ahịa! Gịnị ka ị chọrọ ịzụta taa?", "Welcome to the market! What do you want to buy today?"],
    };
    const [ig, en] = o[topic] ?? o.free;
    return { ...base, igbo_reply: ig, english_translation: en, tracked_vocabulary: [{ word: "ndewo", meaning: "hello" }] };
  }

  const tokens = text.toLowerCase().normalize("NFC").split(/[^\p{L}']+/u).filter(Boolean);
  const ratio = tokens.length ? tokens.filter((t) => KNOWN_IGBO.has(t)).length / tokens.length : 0;
  const t = stripMarks(text);
  const has = (...k: string[]) => k.some((x) => t.includes(x));

  let ig = "Ọ dị mma! Biko, kọọrọ m ọzọ.";
  let en = "That's good! Please, tell me more.";
  let vocab: ChatReply["tracked_vocabulary"] = [{ word: "biko", meaning: "please" }];

  if (has("ndewo", "hello", "hi ", "kedu")) {
    ig = "Ndewo! Ọ dị m mma. Gịnị ka ị na-eme taa?";
    en = "Hello! I'm fine. What are you doing today?";
    vocab = [{ word: "ndewo", meaning: "hello" }, { word: "taa", meaning: "today" }];
  } else if (has("ahia", "market", "buy", "zuta")) {
    ig = "Ọ dị mma! Ego ole ka ị chọrọ ịkwụ maka ya?";
    en = "Good! How much do you want to pay for it?";
    vocab = [{ word: "ego", meaning: "money" }, { word: "chọrọ", meaning: "want" }];
  } else if (has("weekend", "izu", "saturday", "sunday")) {
    ig = "Ọ dị mma! Ị ga-ahụ enyi gị?";
    en = "Nice! Will you see your friend?";
    vocab = [{ word: "enyi", meaning: "friend" }];
  } else if (has("daalu", "thank")) {
    ig = "Ọ dịghị ihe. Ị nọ nke ọma?";
    en = "You're welcome. Are you well?";
    vocab = [{ word: "daalụ", meaning: "thank you" }];
  }

  const hint = ratio === 0 && tokens.length > 0 ? "Try adding even one Igbo word to your reply, like 'Ndewo' or 'Ọ dị mma'." : null;
  return { igbo_reply: ig, english_translation: en, coach_hint: hint, user_igbo_ratio: Number(ratio.toFixed(2)), tracked_vocabulary: vocab };
}

// ---------------- Translate ----------------

export async function runTranslate(system: string, text: string): Promise<{ result: TranslateResult; mock: boolean }> {
  const raw = await callLLM(system, [{ role: "user", content: text }]);
  if (raw === null) return { result: mockTranslate(text), mock: true };
  const p = parseJSON<TranslateResult>(raw);
  return {
    result: {
      source_lang: p.source_lang === "ig" ? "ig" : "en",
      igbo: nfc(p.igbo),
      english: p.english,
      syllables: nfc(p.syllables ?? ""),
      usage_notes: p.usage_notes ?? "",
    },
    mock: false,
  };
}

const PHRASES: { en: string; ig: string; syl: string; note: string }[] = [
  { en: "hello", ig: "Ndewo", syl: "N-de-wo", note: "A friendly all-purpose greeting, fine at any time of day." },
  { en: "welcome", ig: "Nnọọ", syl: "N-nọọ", note: "Said to someone arriving. Use 'Nnọọ' for one person, 'Unu nnọọ' for several." },
  { en: "thank you", ig: "Daalụ", syl: "Daa-lụ", note: "Add 'ụba' (Daalụ ụba) to say thank you very much." },
  { en: "good morning", ig: "Ụtụtụ ọma", syl: "Ụ-tụ-tụ ọ-ma", note: "Literally 'good morning'; the reply is the same phrase." },
  { en: "how are you", ig: "Kedu ka ị mere", syl: "Ke-du ka ị me-re", note: "Common check-in. A typical answer is 'Ọ dị m mma'." },
  { en: "i love you", ig: "Ahụrụ m gị n'anya", syl: "A-hụ-rụ m gị n'a-nya", note: "Literally 'I love you in the eye'. Warm and sincere; use with care." },
  { en: "water", ig: "Mmiri", syl: "M-mi-ri", note: "Tone-sensitive: with a different tone it can mean rain, depending on context." },
  { en: "good night", ig: "Ka chi fo", syl: "Ka chi fo", note: "Said when parting for the night." },
];

function mockTranslate(text: string): TranslateResult {
  const key = stripMarks(text);
  const hit = PHRASES.find((p) => stripMarks(p.en) === key || stripMarks(p.ig) === key);
  if (hit) {
    const fromIgbo = stripMarks(hit.ig) === key && stripMarks(hit.en) !== key;
    return { source_lang: fromIgbo ? "ig" : "en", igbo: hit.ig, english: hit.en.charAt(0).toUpperCase() + hit.en.slice(1), syllables: hit.syl, usage_notes: hit.note };
  }
  return {
    source_lang: "en",
    igbo: "(demo mode)",
    english: text,
    syllables: "",
    usage_notes: "Demo mode knows only a few phrases (try 'hello', 'thank you', 'water'). Set AI_LLM_URL to translate anything.",
  };
}

// ---------------- Speech ----------------

/** Contract: POST multipart "audio" -> { text } */
export async function runSTT(audio: Blob): Promise<{ text: string; mock: boolean }> {
  const url = process.env.AI_STT_URL;
  if (!url) throw new Error("Voice input is not connected yet. Please type your message.");
  const form = new FormData();
  form.append("audio", audio, "speech.webm");
  const res = await fetch(url, { method: "POST", headers: auth(), body: form });
  if (!res.ok) throw new Error(`STT endpoint returned ${res.status}`);
  const data = await res.json();
  return { text: nfc(String(data.text ?? data.transcript ?? "")), mock: false };
}

/** Contract: POST { text, language:"ig" } -> audio bytes. Returns null when no endpoint is configured. */
export async function runTTS(text: string): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  const url = process.env.AI_TTS_URL;
  if (!url) return null;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...auth() },
    body: JSON.stringify({ text, language: "ig" }),
  });
  if (!res.ok) throw new Error(`TTS endpoint returned ${res.status}`);
  return { bytes: await res.arrayBuffer(), type: res.headers.get("content-type") ?? "audio/mpeg" };
}
