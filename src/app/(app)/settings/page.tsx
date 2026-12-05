"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import Segmented from "@/components/Segmented";
import { useSettings } from "@/components/SettingsProvider";
import { createClient } from "@/lib/supabase/client";

function Row({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-sm"><p className="font-semibold">{title}</p><p className="text-sm text-muted">{hint}</p></div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { settings, update } = useSettings();
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-muted">Changes save automatically.</p>
      <section className="mt-4 rounded-2xl border border-line bg-surface px-5">
        <Row title="Your level" hint="Sets how simple or natural Chirp's replies are in chat.">
          <Segmented label="Level" value={settings.level} onChange={(v) => update({ level: v })}
            options={[{ value: "beginner", label: "Beginner" }, { value: "intermediate", label: "Intermediate" }, { value: "advanced", label: "Advanced" }]} />
        </Row>
        <Row title="AI voice speed" hint="Use slow while you are still catching individual sounds.">
          <Segmented label="Voice speed" value={settings.voice_speed} onChange={(v) => update({ voice_speed: v })}
            options={[{ value: 0.75, label: "0.75x Slow" }, { value: 1, label: "1.0x Normal" }]} />
        </Row>
        <Row title="Auto-play AI replies" hint="Chirp speaks each reply out loud as soon as it arrives.">
          <Segmented label="Auto-play" value={settings.autoplay} onChange={(v) => update({ autoplay: v })}
            options={[{ value: true, label: "On" }, { value: false, label: "Off" }]} />
        </Row>
        <Row title="English translations" hint="Show them under every reply, or keep them hidden until you tap.">
          <Segmented label="Translations" value={settings.show_translations} onChange={(v) => update({ show_translations: v })}
            options={[{ value: "tap", label: "Hidden until tapped" }, { value: "always", label: "Always visible" }]} />
        </Row>
        <Row title="Microphone mode" hint="Hold the mic while you talk, or tap once and let Chirp send when you pause.">
          <Segmented label="Microphone mode" value={settings.mic_mode} onChange={(v) => update({ mic_mode: v })}
            options={[{ value: "push", label: "Push-to-Talk" }, { value: "auto", label: "Auto-Send on Silence" }]} />
        </Row>
      </section>
      <button onClick={signOut} className="mt-6 flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-muted hover:text-ink">
        <LogOut size={16} /> Sign out
      </button>
    </div>
  );
}
