import type { SupabaseClient } from "@supabase/supabase-js";

export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export type DictEntry = {
  id?: string;
  word: string;
  word_class: string | null;
  definitions: string[];
  examples: { igbo: string; english: string }[];
  dialects?: string[];
  audio_url?: string | null;
};

/** Finds dictionary entries relevant to some text and formats them for the AI prompt. Returns "" if none (or table empty). */
export async function dictionaryContext(supabase: SupabaseClient, text: string, max = 8): Promise<string> {
  try {
    const tokens = [...new Set(normalize(text).split(/[^a-z0-9']+/).filter((t) => t.length >= 2))].slice(0, 12);
    if (!tokens.length) return "";
    const { data } = await supabase.from("dictionary_entries").select("word,word_class,definitions,examples").in("word_normalized", tokens).limit(max * 2);
    let rows = (data ?? []) as DictEntry[];
    if (rows.length < 3) {
      // Probably English input: look words up by meaning
      for (const t of [...tokens].sort((a, b) => b.length - a.length).slice(0, 3)) {
        const { data: d } = await supabase.rpc("search_dictionary", { q: t });
        rows = rows.concat(((d ?? []) as DictEntry[]).slice(0, 3));
      }
    }
    const seen = new Set<string>();
    rows = rows.filter((r) => { const k = r.word + "|" + (r.definitions?.[0] ?? ""); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, max);
    if (!rows.length) return "";
    const lines = rows.map((r) => {
      const ex = r.examples?.[0];
      return `- ${r.word}${r.word_class ? ` (${r.word_class})` : ""}: ${(r.definitions ?? []).slice(0, 2).join("; ")}${ex?.igbo ? ` | e.g. ${ex.igbo}${ex.english ? ` = ${ex.english}` : ""}` : ""}`;
    });
    return `\n\nDICTIONARY ENTRIES (verified reference. Trust them over your own memory for spelling and meaning. If you need a word that is not listed and you are unsure of it, use a simpler word you are sure of instead of guessing):\n${lines.join("\n")}`;
  } catch {
    return "";
  }
}
