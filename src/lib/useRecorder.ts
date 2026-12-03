"use client";
import { useCallback, useRef, useState } from "react";

export type Recording = { blob: Blob; seconds: number };

/** MediaRecorder wrapper with a live input level (for the waveform) and optional auto-stop on silence. */
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef(0);

  const start = useCallback(async (onDone: (r: Recording) => void, autoStop = false) => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const startedAt = Date.now();
    const ac = new AudioContext();
    const analyser = ac.createAnalyser();
    analyser.fftSize = 512;
    ac.createMediaStreamSource(stream).connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    let heard = false;
    let silentSince: number | null = null;

    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.onstop = () => {
      cancelAnimationFrame(rafRef.current);
      stream.getTracks().forEach((t) => t.stop());
      ac.close();
      setLevel(0);
      setRecording(false);
      onDone({ blob: new Blob(chunks, { type: mr.mimeType || "audio/webm" }), seconds: (Date.now() - startedAt) / 1000 });
    };

    const tick = () => {
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) { const d = (v - 128) / 128; sum += d * d; }
      const lv = Math.min(1, Math.sqrt(sum / buf.length) * 4);
      setLevel(lv);
      if (autoStop) {
        if (lv > 0.08) { heard = true; silentSince = null; }
        else if (heard) {
          if (silentSince === null) silentSince = performance.now();
          if (performance.now() - silentSince > 1600 && mr.state === "recording") { mr.stop(); return; }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    recRef.current = mr;
    mr.start();
    setRecording(true);
    tick();
  }, []);

  const stop = useCallback(() => {
    if (recRef.current && recRef.current.state === "recording") recRef.current.stop();
  }, []);

  return { recording, level, start, stop };
}
