"use client";
// Client-side playback. Uses cached TTS audio from /api/speech/tts when available,
// otherwise falls back to the browser's built-in speech synthesis (demo mode).

let current: HTMLAudioElement | null = null;
const urlCache = new Map<string, string | null>();

export function stopAudio() {
  current?.pause();
  current = null;
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

export async function getAudioUrl(text: string): Promise<string | null> {
  if (urlCache.has(text)) return urlCache.get(text) ?? null;
  try {
    const res = await fetch("/api/speech/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
    const data = await res.json();
    const url: string | null = data.audioUrl ?? null;
    if (url) urlCache.set(text, url);
    return url;
  } catch {
    return null;
  }
}

export function playUrl(url: string, rate = 1) {
  stopAudio();
  const a = new Audio(url);
  a.playbackRate = rate;
  current = a;
  return a.play();
}

export async function speak(text: string, rate = 1) {
  const url = await getAudioUrl(text);
  if (url) return playUrl(url, rate);
  stopAudio();
  if ("speechSynthesis" in window) {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    window.speechSynthesis.speak(u);
  }
}

export async function downloadAudio(url: string, name: string) {
  const blob = await (await fetch(url)).blob();
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = `${name.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40) || "chirp"}.mp3`;
  a.click();
  URL.revokeObjectURL(href);
}
