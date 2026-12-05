"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Logo from "@/components/Logo";
import { LEVELS } from "@/data/levels";
import { createClient } from "@/lib/supabase/client";
import type { Level } from "@/lib/types";

const GOALS = ["Family or heritage", "Visiting or living in Nigeria", "Friends or partner", "Just curious"];

export default function WelcomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [level, setLevel] = useState<Level | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function finish() {
    if (!level) return setError("Pick a level to continue. You can change it later in Settings.");
    setBusy(true); setError(null);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.replace("/login");
    const patch: Record<string, unknown> = { id: user.id, level, goal, onboarded: true };
    if (name.trim()) patch.display_name = name.trim();
    const { error } = await supabase.from("users_profile").upsert(patch);
    if (error) { setBusy(false); return setError(error.message); }
    router.replace("/chat");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <Logo />
      <h1 className="mt-8 font-display text-3xl font-bold">Ndewo! Let's set you up.</h1>
      <p className="mt-1 text-muted">Three quick questions so Chirp talks at the right pace for you.</p>

      <label className="mt-8 block">
        <span className="text-sm font-semibold">What should Chirp call you?</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name (optional)" autoComplete="given-name"
          className="mt-2 h-12 w-full rounded-xl border border-line bg-surface px-4 outline-none focus:border-brand" />
      </label>

      <fieldset className="mt-8">
        <legend className="text-sm font-semibold">Where are you with Igbo?</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-3" role="radiogroup">
          {LEVELS.map((l) => (
            <button key={l.id} role="radio" aria-checked={level === l.id} onClick={() => setLevel(l.id)}
              className={`rounded-2xl border-2 p-4 text-left transition-colors ${level === l.id ? "border-brand bg-brand/15" : "border-line bg-surface hover:bg-raised"}`}>
              <p className="font-display text-lg font-bold">{l.title}</p>
              <p className="mt-1 text-sm text-muted">{l.blurb}</p>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-8">
        <legend className="text-sm font-semibold">Why are you learning? <span className="font-normal text-muted">(optional)</span></legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <button key={g} aria-pressed={goal === g} onClick={() => setGoal(goal === g ? null : g)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${goal === g ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface text-muted hover:text-ink"}`}>{g}</button>
          ))}
        </div>
      </fieldset>

      {error && <p role="alert" className="mt-5 text-sm text-alert">{error}</p>}
      <button onClick={finish} disabled={busy} className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand font-semibold text-brand-ink disabled:opacity-60">
        {busy && <Loader2 size={17} className="animate-spin" />} Start learning
      </button>
    </main>
  );
}
