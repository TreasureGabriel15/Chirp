// Conversation level only. It tunes how simple Chirp's replies are in chat; there are no lessons.
import type { Level } from "@/lib/types";

export const LEVELS: { id: Level; title: string; blurb: string }[] = [
  { id: "beginner", title: "Beginner", blurb: "Short, simple replies with everyday words." },
  { id: "intermediate", title: "Intermediate", blurb: "Full sentences, past and future, follow-up questions." },
  { id: "advanced", title: "Advanced", blurb: "Natural pace, proverbs and opinions." },
];
