"use client";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import AudioControls from "@/components/AudioControls";
import { useSettings } from "@/components/SettingsProvider";
import { normalize, type DictEntry } from "@/lib/dictionary";
import { createClient } from "@/lib/supabase/client";

export default function DictionaryPage() {
  const { settings } = useSettings();
  const supabase = useMemo(() => createClient(), []);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<DictEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("dictionary_entries").select("id", { count: "exact", head: true }).then(({ count, error }) => {
      if (error) setError("The dictionary isn't set up yet.");
      setLoaded((count ?? 0) > 0);
    });
  }, [supabase]);

  useEffect(() => {
    const term = normalize(q);
    if (!term) { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      const { data, error } = await supabase.rpc("search_dictionary", { q: term });
      if (error) setError("Search failed. Please try again.");
      else { setError(null); setResults((data ?? []) as DictEntry[]); }
      setLoading(false);
    }, 250);
    return () => clearTimeout(t);
  }, [q, supabase]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Dictionary</h1>
      <p className="mt-1 text-sm text-muted">Search in Igbo or English. Diacritics are optional when you type.</p>

      <label className="relative mt-4 block">
        <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try ụlọ, water, or kedu" aria-label="Search the dictionary" autoFocus
          className="igbo h-12 w-full rounded-xl border border-line bg-surface pl-11 pr-4 text-lg outline-none placeholder:text-muted focus:border-brand" />
      </label>

      {error && <p role="alert" className="mt-4 text-sm text-alert">{error}</p>}
      {loaded === false && !error && (
        <p className="mt-4 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">The dictionary hasn't been loaded with words yet.</p>
      )}
      {loaded && q.trim() && !loading && results.length === 0 && !error && <p className="mt-6 text-center text-sm text-muted">No entries for "{q}". Try a shorter spelling or the English meaning.</p>}

      <ul className="mt-4 space-y-3">
        {results.map((r) => (
          <li key={r.id ?? r.word + r.definitions?.[0]} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="igbo font-display text-2xl font-bold">{r.word}</p>
                {r.word_class && <p className="text-xs font-semibold uppercase text-muted">{r.word_class}</p>}
              </div>
              <AudioControls text={r.word} audioUrl={r.audio_url ?? undefined} defaultRate={settings.voice_speed} size="sm" />
            </div>
            <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-[15px]">
              {(r.definitions ?? []).slice(0, 5).map((d, i) => <li key={i}>{d}</li>)}
            </ol>
            {(r.examples ?? []).slice(0, 2).map((e, i) => e.igbo && (
              <div key={i} className="mt-3 rounded-lg bg-raised px-3 py-2">
                <p className="igbo text-[15px] font-medium">{e.igbo}</p>
                {e.english && <p className="text-sm text-muted">{e.english}</p>}
              </div>
            ))}
            {r.dialects && r.dialects.length > 0 && <p className="mt-3 text-xs text-muted">Also heard as: {r.dialects.slice(0, 6).join(", ")}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
