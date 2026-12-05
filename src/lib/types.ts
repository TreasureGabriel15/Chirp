export type Level = "beginner" | "intermediate" | "advanced";

export type Settings = {
  voice_speed: 0.75 | 1;
  autoplay: boolean;
  show_translations: "tap" | "always";
  mic_mode: "push" | "auto";
  level: Level;
};

export type TrackedWord = { word: string; meaning: string };

export type ChatReply = {
  igbo_reply: string;
  english_translation: string;
  coach_hint: string | null;
  user_igbo_ratio: number;
  tracked_vocabulary: TrackedWord[];
};

export type TranslateResult = {
  source_lang: "en" | "ig";
  igbo: string;
  english: string;
  syllables: string;
  usage_notes: string;
};

export type Msg = { role: "user" | "assistant"; content: string };
