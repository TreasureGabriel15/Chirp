"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Loader2, Search } from "lucide-react";
import AudioControls from "@/components/AudioControls";
import MicButton from "@/components/MicButton";
import { useSettings } from "@/components/SettingsProvider";
import { createClient } from "@/lib/supabase/client";
import type { TranslateResult } from "@/lib/types";

type Saved = {
  id: string; source_text: string; source_lang: "en" | "ig"; igbo_text: string; english_text: string;
  syllables: string | null; usage_notes: string | null; audio_path: string | null; created_at: string;
};

export default function TranslatePage() {
  const { settings } = useSettings();
  const supabase = useMemo(() => createClient(), []);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [out, setOut] = useState<{ result: TranslateResult; audioUrl: string | null; mock: boolean } | null>(null);
  const [history, setHistory] = useState<Saved[]>([]);
  const [query, setQuery] = useState("");

  const loadHistory = useCallback(async () => {
    const { data } = await supabase.from("saved_translations").select("*").order("created_at", { ascending: false }).limit(200);
    setHistory((data as Saved[]) ?? []);
  }, [supabase]);
  useEffect(() => { loadHistory(); }, [loadHistory]);

  const audioFor = (path: string | null) => (path ? supabase.storage.from("tts-cache").getPublicUrl(path).data.publicUrl : null);

  async function translate(input = text) {
    const t = input.trim();
    if (!t || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: t }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Translation failed");
      setOut(data);
      loadHistory();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Translation failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const filtered = history.filter((h) => {
    const q = query.trim().toLowerCase();
    return !q || [h.source_text, h.igbo_text, h.english_text].some((s) => s.toLowerCase().includes(q));
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Translate</h1>
      <p className="mt-1 text-sm text-muted">Type or speak English or Central Igbo. Chirp detects the language and translates the other way.</p>

      <section className="mt-5 rounded-2xl border border-line bg-surface p-4">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Text to translate" placeholder="e.g. Good morning, or Ndewo"
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) translate(); }}
          className="igbo w-full resize-none bg-transparent text-lg outline-none placeholder:text-muted" />
        <div className="mt-3 flex items-center justify-between gap-3">
          <MicButton disabled={busy} onTranscript={(t) => { setText(t); translate(t); }} />
          <button onClick={() => translate()} disabled={busy || !text.trim()}
            className="flex h-11 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-brand-ink disabled:opacity-40">
            {busy ? <Loader2 size={17} className="animate-spin" /> : <ArrowRightLeft size={17} />} Translate
          </button>
        </div>
      </section>

      {error && <p role="alert" className="mt-4 rounded-lg bg-alert/10 px-3 py-2 text-sm text-alert">{error}</p>}

      {out && (
        <section className="mt-4 rounded-2xl border border-line bg-surface p-5" aria-live="polite">
          <p className="text-xs font-semibold text-muted">{out.result.source_lang === "en" ? "English to Central Igbo" : "Central Igbo to English"}</p>
          <p className="igbo mt-2 font-display text-3xl font-bold leading-tight">{out.result.igbo}</p>
          <p className="mt-1 text-muted">{out.result.english}</p>
          {out.result.syllables && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-muted">Spelling by syllable</p>
              <p className="igbo mt-1 text-xl tracking-wide">{out.result.syllables}</p>
            </div>
          )}
          {out.result.usage_notes && <p className="mt-3 text-sm leading-relaxed">{out.result.usage_notes}</p>}
          {out.result.igbo !== "(demo mode)" && (
            <div className="mt-4">
              <AudioControls key={out.result.igbo} text={out.result.igbo} audioUrl={out.audioUrl} defaultRate={settings.voice_speed} allowDownload />
              {!out.audioUrl && <p className="mt-2 text-xs text-muted">No TTS endpoint connected yet, so playback uses your browser's voice and download is unavailable.</p>}
            </div>
          )}
        </section>
      )}

      <section className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">Saved &amp; recent translations</h2>
          <label className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search saved translations"
              className="h-9 w-40 rounded-lg border border-line bg-surface pl-8 pr-2 text-sm outline-none focus:border-brand sm:w-56" />
          </label>
        </div>
        {filtered.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            {history.length === 0 ? "Your translations will appear here. Translate a phrase above to start your list." : "No matches. Try a different word."}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
            {filtered.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <button className="min-w-0 flex-1 text-left" onClick={() => setOut({ result: { source_lang: h.source_lang, igbo: h.igbo_text, english: h.english_text, syllables: h.syllables ?? "", usage_notes: h.usage_notes ?? "" }, audioUrl: audioFor(h.audio_path), mock: false })}>
                  <p className="igbo truncate font-semibold">{h.igbo_text}</p>
                  <p className="truncate text-sm text-muted">{h.english_text}</p>
                </button>
                <AudioControls text={h.igbo_text} audioUrl={audioFor(h.audio_path)} defaultRate={settings.voice_speed} size="sm" allowDownload />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
