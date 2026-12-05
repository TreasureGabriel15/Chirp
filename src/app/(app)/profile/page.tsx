"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Mic, Percent, Settings as Cog } from "lucide-react";
import AudioControls from "@/components/AudioControls";
import { useSettings } from "@/components/SettingsProvider";
import { createClient } from "@/lib/supabase/client";

type Profile = { streak_days: number; last_active_date: string | null; total_seconds_spoken: number; avg_igbo_ratio: number };
type Word = { id: string; word: string; meaning: string | null; usage_count: number; status: "new" | "practicing" | "mastered" };

const FILTERS = [
  { id: "all", label: "All" }, { id: "new", label: "New" }, { id: "practicing", label: "Practicing" }, { id: "mastered", label: "Mastered" },
] as const;

export default function ProfilePage() {
  const { settings } = useSettings();
  const supabase = useMemo(() => createClient(), []);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [p, w] = await Promise.all([
        supabase.from("users_profile").select("streak_days,last_active_date,total_seconds_spoken,avg_igbo_ratio").maybeSingle(),
        supabase.from("vocabulary_tracker").select("id,word,meaning,usage_count,status").order("last_seen", { ascending: false }),
      ]);
      setProfile((p.data as Profile) ?? null);
      setWords((w.data as Word[]) ?? []);
      setLoading(false);
    })();
  }, [supabase]);

  // A streak only counts if the learner was active today or yesterday
  const streak = useMemo(() => {
    if (!profile?.last_active_date) return 0;
    const diff = (Date.now() - new Date(profile.last_active_date + "T00:00:00Z").getTime()) / 86400000;
    return diff < 2 ? profile.streak_days : 0;
  }, [profile]);

  const minutes = Math.round((profile?.total_seconds_spoken ?? 0) / 60);
  const ratio = Math.round(Number(profile?.avg_igbo_ratio ?? 0) * 100);
  const counts = { new: 0, practicing: 0, mastered: 0 };
  words.forEach((w) => counts[w.status]++);
  const shown = filter === "all" ? words : words.filter((w) => w.status === filter);

  const stats = [
    { icon: Flame, label: "Day streak", value: String(streak) },
    { icon: Mic, label: "Minutes spoken in Igbo", value: String(minutes) },
    { icon: Percent, label: "Average Igbo share of your messages", value: `${ratio}%` },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Profile</h1>
        <Link href="/settings" className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-muted hover:text-ink"><Cog size={15} /> Settings</Link>
      </div>
      <p className="mt-1 text-sm text-muted">Tracked automatically from your chats. Nothing to log.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border border-line bg-surface p-4">
            <Icon size={18} className="text-brand" />
            <p className="mt-2 font-display text-4xl font-bold">{loading ? "-" : value}</p>
            <p className="mt-1 text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="font-display text-lg font-bold">Vocabulary bank</h2>
        <p className="text-sm text-muted">New: 1 to 2 uses. Practicing: 3 to 9. Mastered: 10 or more.</p>
        <div role="tablist" className="mt-3 inline-flex flex-wrap rounded-xl bg-raised p-1">
          {FILTERS.map((f) => (
            <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium ${filter === f.id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
              {f.label}{f.id !== "all" && <span className="ml-1.5 text-xs text-muted">{counts[f.id]}</span>}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            {words.length === 0 ? "No words yet. Chat in Igbo and the words you use will collect here." : "No words in this group yet."}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
            {shown.map((w) => (
              <li key={w.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="igbo font-semibold">{w.word}</p>
                  <p className="truncate text-sm text-muted">{w.meaning}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-raised px-2.5 py-0.5 text-xs text-muted">{w.status} · {w.usage_count}x</span>
                  <AudioControls text={w.word} defaultRate={settings.voice_speed} size="sm" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
