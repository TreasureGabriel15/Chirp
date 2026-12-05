import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildChatSystem, TOPICS } from "@/lib/prompts";
import { runChat } from "@/lib/ai";
import { dictionaryContext } from "@/lib/dictionary";
import type { Msg } from "@/lib/types";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId, history = [], text = "", topic = "free", seconds = 0, opening = false } = (await req.json()) as {
    conversationId?: string; history?: Msg[]; text?: string; topic?: string; seconds?: number; opening?: boolean;
  };

  const { data: prof } = await supabase.from("users_profile").select("level").eq("id", user.id).maybeSingle();
  const level = prof?.level ?? "beginner";

  const dict = await dictionaryContext(supabase, opening ? "" : text);
  const topicLabel = TOPICS.find((t) => t.id === topic)?.label ?? TOPICS[0].label;
  const turn: Msg = opening
    ? { role: "user", content: `(Begin the conversation now. Scene: ${topicLabel}. Greet me in Igbo and ask one easy opening question.)` }
    : { role: "user", content: text };

  // TODO: CONNECT YOUR SMARTWATCH AI/VOICE ENDPOINT HERE (LLM). The wrapper lives in src/lib/ai.ts (AI_LLM_URL).
  let result;
  try {
    result = await runChat(buildChatSystem(topic, level, dict), [...history.slice(-12), turn], topic, opening);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "AI request failed" }, { status: 502 });
  }
  const { reply, mock } = result;

  // Persist the turn. Failures here never break the chat.
  let cid = conversationId;
  try {
    if (!cid) {
      const { data } = await supabase
        .from("conversations")
        .insert({ user_id: user.id, topic, title: (opening ? topicLabel : text).slice(0, 60) })
        .select("id")
        .single();
      cid = data?.id;
    }
    if (cid) {
      const rows = [];
      if (!opening) rows.push({ conversation_id: cid, user_id: user.id, role: "user", content: text, speaking_seconds: seconds });
      rows.push({
        conversation_id: cid, user_id: user.id, role: "assistant", content: reply.igbo_reply,
        english_translation: reply.english_translation, coach_hint: reply.coach_hint, igbo_ratio: opening ? null : reply.user_igbo_ratio,
      });
      await supabase.from("messages").insert(rows);
    }
    if (!opening) {
      await supabase.rpc("track_turn", {
        p_words: reply.tracked_vocabulary.map((w) => w.word),
        p_meanings: reply.tracked_vocabulary.map((w) => w.meaning),
        p_seconds: Math.round(seconds),
        p_ratio: reply.user_igbo_ratio,
      });
    }
  } catch (e) {
    console.error("chat persistence failed", e);
  }

  return NextResponse.json({ conversationId: cid ?? null, reply, mock });
}
