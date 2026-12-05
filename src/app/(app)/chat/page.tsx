"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import ChatBubble, { type ChatMessage } from "@/components/ChatBubble";
import MicButton from "@/components/MicButton";
import { useSettings } from "@/components/SettingsProvider";
import { speak } from "@/lib/audio";
import { TOPICS } from "@/lib/prompts";
import type { ChatReply } from "@/lib/types";

const uid = () => Math.random().toString(36).slice(2);

export default function ChatPage() {
  const { settings, loaded } = useSettings();
  const [topic, setTopic] = useState<string>("free");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  const call = useCallback(async (opts: { text?: string; seconds?: number; opening?: boolean; topic: string; cid: string | null; history: ChatMessage[] }) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: opts.cid, topic: opts.topic, text: opts.text ?? "", seconds: opts.seconds ?? 0, opening: !!opts.opening,
          history: opts.history.map((m) => ({ role: m.role, content: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      const reply = data.reply as ChatReply;
      setConversationId(data.conversationId);
      setDemo(!!data.mock);
      setMessages((m) => [...m, { id: uid(), role: "assistant", text: reply.igbo_reply, english: reply.english_translation, hint: reply.coach_hint }]);
      if (settings.autoplay) speak(reply.igbo_reply, settings.voice_speed).catch(() => {});
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't reach the AI. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }, [settings.autoplay, settings.voice_speed]);

  // Opening line once settings (autoplay etc.) have loaded
  useEffect(() => {
    if (!loaded || started.current) return;
    started.current = true;
    call({ opening: true, topic: "free", cid: null, history: [] });
  }, [loaded, call]);

  function pickTopic(id: string) {
    if (busy || id === topic) return;
    setTopic(id);
    setMessages([]);
    setConversationId(null);
    call({ opening: true, topic: id, cid: null, history: [] });
  }

  function send(text: string, seconds = 0) {
    const t = text.trim();
    if (!t || busy) return;
    const next = [...messages, { id: uid(), role: "user" as const, text: t }];
    setMessages(next);
    setInput("");
    call({ text: t, seconds, topic, cid: conversationId, history: next.slice(0, -1) });
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-5rem)] max-w-3xl flex-col md:h-dvh">
      <header className="shrink-0 px-4 pt-4 md:pt-6">
        <h1 className="font-display text-2xl font-bold">Chat</h1>
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Conversation starters">
          {TOPICS.map((t) => (
            <button key={t.id} role="tab" aria-selected={t.id === topic} onClick={() => pickTopic(t.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${t.id === topic ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface text-muted hover:text-ink"}`}>
              {t.label}
            </button>
          ))}
        </div>
        {demo && <p className="mt-2 rounded-lg bg-raised px-3 py-1.5 text-xs text-muted">Demo mode: replies come from a small built-in script. Add your LLM endpoint in .env to talk freely.</p>}
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.map((m) => <ChatBubble key={m.id} m={m} />)}
        {busy && <p className="flex items-center gap-2 text-sm text-muted"><Loader2 size={14} className="animate-spin" /> Chirp is typing</p>}
        {error && <p role="alert" className="rounded-lg bg-alert/10 px-3 py-2 text-sm text-alert">{error}</p>}
        <div ref={endRef} />
      </div>

      <footer className="shrink-0 border-t border-line bg-bg px-4 py-3">
        <div className="flex items-end gap-3">
          <MicButton disabled={busy} onTranscript={(text, seconds) => send(text, seconds)} />
          <form className="flex flex-1 items-center gap-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type in Igbo or English" aria-label="Message"
              className="igbo h-12 flex-1 rounded-xl border border-line bg-surface px-4 text-[15px] outline-none placeholder:text-muted focus:border-brand" />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid h-12 w-12 place-items-center rounded-xl bg-ink text-bg disabled:opacity-40">
              <Send size={18} />
            </button>
          </form>
        </div>
        <p className="mt-1.5 text-center text-[11px] text-muted">{process.env.NEXT_PUBLIC_VOICE_INPUT !== "on" ? "Typed chat for now. Voice input is coming." : settings.mic_mode === "push" ? "Hold the mic to talk" : "Tap the mic, speak, and it sends when you pause"}</p>
      </footer>
    </div>
  );
}
