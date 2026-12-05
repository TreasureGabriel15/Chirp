// Loads an Igbo dictionary JSON file into Supabase.
// Usage: npm run import:dictionary -- path/to/ig-en_expanded.json
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (run it on your own computer only).
// The input format is detected loosely; the script prints a sample entry so you can check it looks right.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const file = process.argv[2];
if (!file) { console.error("Give the path to the dictionary JSON file."); process.exit(1); }
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local"); process.exit(1); }

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const text = (v) => (typeof v === "string" ? v : v?.text ?? v?.definition ?? v?.igbo ?? "");
const raw = JSON.parse(readFileSync(file, "utf8"));
const flat = [];
const walk = (v) => {
  if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === "object") {
    if (typeof (v.word ?? v.headword) === "string") flat.push(v);
    else Object.values(v).forEach(walk);
  }
};
walk(raw);

const rows = flat.map((e) => {
  const word = (e.word ?? e.headword).normalize("NFC").trim();
  const defs = (Array.isArray(e.definitions) ? e.definitions : e.definition ? [e.definition] : []).flatMap((d) => (Array.isArray(d?.definitions) ? d.definitions : [d])).map(text).filter(Boolean);
  const examples = (Array.isArray(e.examples) ? e.examples : []).map((x) => ({ igbo: text(x.igbo ?? x.source ?? x.text ?? x), english: text(x.english ?? x.translation ?? x.meaning ?? "") })).filter((x) => x.igbo);
  const dialects = (Array.isArray(e.variations) ? e.variations : Array.isArray(e.dialects) ? e.dialects : []).map(text).filter(Boolean);
  return {
    word, word_normalized: norm(word), word_class: e.wordClass ?? e.word_class ?? null, definitions: defs,
    definitions_text: defs.join(" ; "), examples, dialects, audio_url: e.pronunciation && /^https?:/.test(e.pronunciation) ? e.pronunciation : null,
  };
}).filter((r) => r.word && r.definitions.length);

console.log(`Found ${rows.length} usable entries. Sample:`, JSON.stringify(rows[0], null, 2));
if (!rows.length) { console.error("No entries recognised. Send me the first 30 lines of the file and I will adjust the importer."); process.exit(1); }

const supabase = createClient(url, key);
for (let i = 0; i < rows.length; i += 400) {
  const { error } = await supabase.from("dictionary_entries").insert(rows.slice(i, i + 400));
  if (error) { console.error("Insert failed:", error.message); process.exit(1); }
  console.log(`Inserted ${Math.min(i + 400, rows.length)} / ${rows.length}`);
}
console.log("Done.");
