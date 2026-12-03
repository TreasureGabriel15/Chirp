"use client";
import { useState } from "react";
import { Lightbulb } from "lucide-react";
import AudioControls from "./AudioControls";
import { useSettings } from "./SettingsProvider";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  english?: string;
  hint?: string | null;
};

export default function ChatBubble({ m }: { m: ChatMessage }) {
  const { settings } = useSettings();
  const [reveal, setReveal] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);

  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="igbo max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-relaxed text-bg">{m.text}</p>
      </div>
    );
  }

  const showEnglish = settings.show_translations === "always" || reveal;
  return (
    <div className="flex">
      <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3">
        <p className="igbo text-[17px] leading-relaxed">{m.text}</p>
        {showEnglish && m.english && <p className="mt-1.5 text-sm leading-relaxed text-muted">{m.english}</p>}
        {hintOpen && m.hint && <p className="mt-2 rounded-lg bg-brand/15 px-3 py-2 text-sm">{m.hint}</p>}
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <AudioControls text={m.text} defaultRate={settings.voice_speed} size="sm" />
          {settings.show_translations === "tap" && (
            <button onClick={() => setReveal((v) => !v)} className="rounded-full bg-raised px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink">
              {reveal ? "Hide English" : "Show English"}
            </button>
          )}
          {m.hint && (
            <button onClick={() => setHintOpen((v) => !v)} aria-label="Coach hint" aria-expanded={hintOpen}
              className="grid h-8 w-8 place-items-center rounded-full text-brand hover:bg-brand/15">
              <Lightbulb size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
