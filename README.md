# Chirp

AI conversational learning for Central Igbo (Igbo Izugbe), Ọnwụ orthography.

## Run it
1. `npm install`
2. Create a Supabase project, run `schema.sql` in the SQL editor.
3. Auth > Providers: enable Email and Google. Add `http://localhost:3000/auth/callback` to the redirect URLs.
4. `cp .env.example .env.local` and fill in the two Supabase values.
5. `npm run dev` and open http://localhost:3000

With no `AI_*_URL` set, built-in demo handlers answer (small script, a few translations, browser voice).

## Plug in your ECHO pipeline
Set `AI_LLM_URL`, `AI_STT_URL`, `AI_TTS_URL` in `.env.local`. Contracts are documented in `.env.example`
and implemented in `src/lib/ai.ts`. Each route has a `TODO: CONNECT YOUR SMARTWATCH AI/VOICE ENDPOINT HERE` marker.
Generated Igbo audio is cached in the `tts-cache` Storage bucket by text hash.
