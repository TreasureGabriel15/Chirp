"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import AudioControls from "@/components/AudioControls";
import { useSettings } from "@/components/SettingsProvider";
import { speak } from "@/lib/audio";
import { ALPHABET, NUMBERS, RULES, type Letter } from "@/data/igboReference";

const TABS = [
  { id: "alphabet", label: "Alphabet" },
  { id: "numbers", label: "Numbers 1 to 100" },
  { id: "rules", label: "Language rules" },
] as const;

const kindStyle: Record<Letter["kind"], string> = {
  "vowel-light": "border-brand bg-brand/20",
  "vowel-heavy": "border-leaf bg-leaf/15",
  digraph: "border-ink/40 bg-raised",
  consonant: "border-line bg-surface",
};

export default function LearnPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("alphabet");
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Learn</h1>
      <p className="mt-1 text-sm text-muted">Letters, counting and the rules behind the sounds. Everything here loads instantly.</p>
      <div role="tablist" className="mt-4 inline-flex rounded-xl bg-raised p-1">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${tab === t.id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}>{t.label}</button>
        ))}
      </div>
      <div className="mt-5">
        {tab === "alphabet" && <AlphabetTab />}
        {tab === "numbers" && <NumbersTab />}
        {tab === "rules" && <RulesTab />}
      </div>
    </div>
  );
}

function AlphabetTab() {
  const { settings } = useSettings();
  const [sel, setSel] = useState<Letter>(ALPHABET[0]);
  const pick = (l: Letter) => { setSel(l); speak(l.lower, settings.voice_speed).catch(() => {}); };
  return (
    <div className="grid gap-5 md:grid-cols-[1fr_17rem]">
      <div>
        <p className="mb-3 text-sm text-muted">36 letters (Abịdịị Igbo). Tap a letter to hear it.</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {ALPHABET.map((l) => (
            <button key={l.upper} onClick={() => pick(l)} aria-pressed={sel.upper === l.upper}
              className={`igbo rounded-xl border-2 py-3 text-center transition-transform hover:-translate-y-0.5 ${kindStyle[l.kind]} ${sel.upper === l.upper ? "ring-2 ring-ink" : ""}`}>
              <span className="block font-display text-2xl font-bold">{l.upper}</span>
              <span className="block text-sm text-muted">{l.lower}</span>
            </button>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
          <li><span className="mr-1.5 inline-block h-3 w-3 rounded border-2 border-brand bg-brand/20 align-middle" />Light vowels: a, ị, ọ, ụ</li>
          <li><span className="mr-1.5 inline-block h-3 w-3 rounded border-2 border-leaf bg-leaf/15 align-middle" />Heavy vowels: e, i, o, u</li>
          <li><span className="mr-1.5 inline-block h-3 w-3 rounded border-2 border-ink/40 bg-raised align-middle" />Digraphs: ch gb gh gw kp kw nw ny sh</li>
        </ul>
      </div>
      <aside className="h-fit rounded-2xl border border-line bg-surface p-5 md:sticky md:top-6" aria-live="polite">
        <p className="igbo font-display text-5xl font-bold">{sel.upper}<span className="ml-2 text-3xl text-muted">{sel.lower}</span></p>
        <p className="mt-2 text-sm text-muted">{{ "vowel-light": "Light vowel", "vowel-heavy": "Heavy vowel", digraph: "Digraph (one sound)", consonant: "Consonant" }[sel.kind]}</p>
        <p className="mt-3 text-sm">Sounds {sel.phonetic}.</p>
        <div className="mt-4 border-t border-line pt-4">
          <p className="igbo text-xl font-semibold">{sel.example.igbo}</p>
          <p className="text-sm text-muted">{sel.example.english}</p>
          <div className="mt-2"><AudioControls key={sel.upper} text={sel.example.igbo} defaultRate={settings.voice_speed} size="sm" /></div>
        </div>
      </aside>
    </div>
  );
}

function NumbersTab() {
  const { settings } = useSettings();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(NUMBERS[23]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? NUMBERS.filter((n) => String(n.n) === s || n.igbo.toLowerCase().includes(s)) : NUMBERS;
  }, [q]);
  return (
    <div>
      <div className="rounded-2xl border border-line bg-surface p-5" aria-live="polite">
        <p className="text-sm text-muted">{sel.n}</p>
        <p className="igbo font-display text-3xl font-bold">{sel.igbo}</p>
        <p className="mt-1 text-sm">{sel.breakdown}</p>
        <div className="mt-3"><AudioControls key={sel.n} text={sel.igbo} defaultRate={settings.voice_speed} size="sm" /></div>
      </div>
      <label className="relative mt-4 block">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a number or word (24, iri, ise)" aria-label="Search numbers"
          className="h-10 w-full rounded-xl border border-line bg-surface pl-9 pr-3 text-sm outline-none focus:border-brand" />
      </label>
      {list.length === 0 ? <p className="mt-4 text-sm text-muted">No numbers match. Try a digit like 24 or a word like iri.</p> : (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {list.map((n) => (
            <button key={n.n} onClick={() => { setSel(n); speak(n.igbo, settings.voice_speed).catch(() => {}); }} aria-pressed={sel.n === n.n}
              className={`igbo rounded-xl border px-3 py-2.5 text-left transition-colors ${sel.n === n.n ? "border-brand bg-brand/20" : "border-line bg-surface hover:bg-raised"}`}>
              <span className="block text-xs text-muted">{n.n}</span>
              <span className="block text-[15px] font-semibold leading-snug">{n.igbo}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function RulesTab() {
  const { settings } = useSettings();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {RULES.map((r) => (
        <article key={r.id} className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-xl font-bold">{r.title}</h2>
          <p className="igbo text-sm text-brand">{r.igboTitle}</p>
          <p className="mt-2 text-sm leading-relaxed">{r.summary}</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted marker:text-brand">
            {r.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <ul className="mt-4 divide-y divide-line rounded-xl bg-raised">
            {r.examples.map((e) => (
              <li key={e.igbo + e.english} className="flex items-center justify-between gap-3 px-3 py-2">
                <div className="min-w-0">
                  <p className="igbo font-semibold">{e.igbo}</p>
                  <p className="text-sm text-muted">{e.english}</p>
                  {e.note && <p className="mt-0.5 text-xs text-muted">{e.note}</p>}
                </div>
                <AudioControls text={e.igbo} defaultRate={settings.voice_speed} size="sm" />
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
