# Chirp

AI conversation partner for Central Igbo (Igbo Izugbe), with translate, dictionary and reference tools.
To rename the app, edit `src/lib/brand.ts`.

## 1. Run locally
1. `npm install`
2. Supabase: SQL Editor -> run `schema.sql` (fresh project) or `migration-02-dictionary.sql` (existing project).
3. Supabase: Authentication -> Sign In / Providers -> Email. Turn off "Confirm email" while testing.
4. `cp .env.example .env.local` (or create the file) and fill in the Supabase URL and anon key, and `ANTHROPIC_API_KEY`.
5. `npm run dev` -> http://localhost:3000

Without `ANTHROPIC_API_KEY` the chat and translate run on a small demo script.

## 2. Dictionary (optional, after you check the licence)
Download the dictionary JSON from the IgboAPI repository (`src/dictionaries/ig-en/ig-en_expanded.json`), read its LICENSE,
put `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`, then:
`npm run import:dictionary -- path/to/ig-en_expanded.json`
Until then the dictionary page says it hasn't been loaded and chat works without it.

## 3. Put it online (Vercel)
1. Push to GitHub (never commit `.env.local`; `.gitignore` already excludes it).
2. vercel.com -> Add New -> Project -> import the repo.
3. Environment Variables: add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ANTHROPIC_API_KEY`. Do NOT add the service role key.
4. Deploy. Copy your live address (https://something.vercel.app).
5. Supabase -> Authentication -> URL Configuration: set Site URL to the live address and add `https://YOUR-ADDRESS/auth/callback` to Redirect URLs.
6. Google sign-in (optional): Google Cloud Console -> create OAuth client (Web) -> add Supabase's callback URL; paste the client ID and secret in Supabase -> Authentication -> Providers -> Google.

## Voice
Igbo speech-to-text and text-to-speech are not connected. The mic is hidden and playback uses the browser voice, which does not pronounce Igbo well.
When you have endpoints, set `AI_STT_URL` / `AI_TTS_URL` (formats in `.env.example` comments and `src/lib/ai.ts`) and `NEXT_PUBLIC_VOICE_INPUT=on`.
