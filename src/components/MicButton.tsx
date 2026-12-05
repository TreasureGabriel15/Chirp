"use client";
import { useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { useRecorder } from "@/lib/useRecorder";
import { useSettings } from "./SettingsProvider";

type Props = { onTranscript: (text: string, seconds: number, mock: boolean) => void; disabled?: boolean };

function MicInner({ onTranscript, disabled }: Props) {
  const { settings } = useSettings();
  const { recording, level, start, stop } = useRecorder();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wantStop = useRef(false);
  const auto = settings.mic_mode === "auto";

  async function handleDone({ blob, seconds }: { blob: Blob; seconds: number }) {
    if (seconds < 0.4) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.append("audio", blob, "speech.webm");
      const res = await fetch("/api/speech/stt", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Transcription failed");
      if (data.text) onTranscript(data.text, seconds, !!data.mock);
      else setError("Couldn't hear anything. Try again a little closer to the mic.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Transcription failed");
    } finally {
      setBusy(false);
    }
  }

  async function begin() {
    if (disabled || busy || recording) return;
    setError(null);
    wantStop.current = false;
    try {
      await start(handleDone, auto);
      if (wantStop.current && !auto) stop();
    } catch {
      setError("Microphone blocked. Allow mic access in your browser to speak.");
    }
  }
  function end() {
    wantStop.current = true;
    if (!auto) stop();
  }

  const handlers = auto
    ? { onClick: () => (recording ? stop() : begin()) }
    : { onPointerDown: begin, onPointerUp: end, onPointerLeave: () => recording && end(), onPointerCancel: end };

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        {recording && <span className="pulse-ring absolute inset-0 rounded-full bg-brand" aria-hidden />}
        <button {...handlers} disabled={disabled || busy} aria-pressed={recording}
          aria-label={auto ? (recording ? "Stop recording" : "Start recording") : "Hold to talk"}
          className={`relative grid h-14 w-14 touch-none select-none place-items-center rounded-full transition-colors disabled:opacity-50 ${recording ? "bg-alert text-white" : "bg-brand text-brand-ink hover:brightness-105"}`}>
          {busy ? <Loader2 className="animate-spin" size={22} /> : recording ? <Square size={20} fill="currentColor" /> : <Mic size={24} />}
        </button>
      </div>
      <Waveform level={level} active={recording} />
      {error && <p role="alert" className="max-w-[16rem] text-center text-xs text-alert">{error}</p>}
    </div>
  );
}

function Waveform({ level, active }: { level: number; active: boolean }) {
  const shape = [0.45, 0.8, 1, 0.7, 0.9, 0.55, 0.35];
  return (
    <div className="flex h-5 items-center gap-[3px]" aria-hidden>
      {shape.map((s, i) => (
        <span key={i} className="w-[3px] rounded-full bg-brand transition-[height] duration-75"
          style={{ height: active ? `${4 + level * 16 * s}px` : "4px", opacity: active ? 1 : 0.35 }} />
      ))}
    </div>
  );
}

export default function MicButton(props: Props) {
  // Set NEXT_PUBLIC_VOICE_INPUT=on once an Igbo speech-to-text endpoint is connected.
  return process.env.NEXT_PUBLIC_VOICE_INPUT === "on" ? <MicInner {...props} /> : null;
}
