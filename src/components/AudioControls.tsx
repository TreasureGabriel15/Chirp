"use client";
import { useState } from "react";
import { Download, Loader2, Volume2 } from "lucide-react";
import { downloadAudio, getAudioUrl, playUrl, speak } from "@/lib/audio";

type Props = {
  text: string;
  audioUrl?: string | null; // if known (already cached), plays instantly
  defaultRate?: 0.75 | 1;
  allowDownload?: boolean;
  size?: "sm" | "md";
};

export default function AudioControls({ text, audioUrl, defaultRate = 1, allowDownload = false, size = "md" }: Props) {
  const [rate, setRate] = useState<0.75 | 1>(defaultRate);
  const [busy, setBusy] = useState(false);
  const [downloadable, setDownloadable] = useState<string | null>(audioUrl ?? null);

  async function play() {
    setBusy(true);
    try {
      if (audioUrl) await playUrl(audioUrl, rate);
      else await speak(text, rate);
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    const url = downloadable ?? (await getAudioUrl(text));
    if (url) {
      setDownloadable(url);
      await downloadAudio(url, text);
    }
  }

  const dim = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <div className="flex items-center gap-1.5">
      <button onClick={play} aria-label={`Play audio at ${rate}x`} className={`grid ${dim} place-items-center rounded-full bg-raised text-ink transition-colors hover:bg-brand hover:text-brand-ink`}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Volume2 size={16} />}
      </button>
      <button onClick={() => setRate(rate === 1 ? 0.75 : 1)} aria-label="Toggle playback speed" className="rounded-full bg-raised px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink">
        {rate === 1 ? "1.0x" : "0.75x"}
      </button>
      {allowDownload && (
        <button onClick={download} aria-label="Download audio" className={`grid ${dim} place-items-center rounded-full bg-raised text-ink hover:bg-brand hover:text-brand-ink`}>
          <Download size={16} />
        </button>
      )}
    </div>
  );
}
