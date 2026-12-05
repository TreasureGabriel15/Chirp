-- Chirp schema. Run in Supabase SQL editor.

create table public.users_profile (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  voice_speed numeric(3,2) not null default 1.00 check (voice_speed in (0.75, 1.00)),
  autoplay boolean not null default false,
  show_translations text not null default 'tap' check (show_translations in ('tap','always')),
  mic_mode text not null default 'push' check (mic_mode in ('push','auto')),
  level text not null default 'beginner' check (level in ('beginner','intermediate','advanced')),
  goal text,
  onboarded boolean not null default false,
  streak_days int not null default 0,
  last_active_date date,
  total_seconds_spoken int not null default 0,
  avg_igbo_ratio numeric(4,3) not null default 0,
  ratio_turns int not null default 0,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null default 'free',
  title text,
  created_at timestamptz not null default now()
);
create index on public.conversations (user_id, created_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  english_translation text,
  coach_hint text,
  igbo_ratio numeric(4,3),
  speaking_seconds numeric(8,2) not null default 0,
  created_at timestamptz not null default now()
);
create index on public.messages (conversation_id, created_at);

create table public.vocabulary_tracker (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  word text not null,
  meaning text,
  usage_count int not null default 1,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  -- New: 1-2 uses, Practicing: 3-9, Mastered: 10+
  status text generated always as (
    case when usage_count >= 10 then 'mastered' when usage_count >= 3 then 'practicing' else 'new' end
  ) stored,
  unique (user_id, word)
);

create table public.saved_translations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_text text not null,
  source_lang text not null check (source_lang in ('en','ig')),
  igbo_text text not null,
  english_text text not null,
  syllables text,
  usage_notes text,
  text_hash text not null,
  audio_path text,
  created_at timestamptz not null default now(),
  unique (user_id, text_hash)
);
create index on public.saved_translations (user_id, created_at desc);

-- Row Level Security
alter table public.users_profile enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.vocabulary_tracker enable row level security;
alter table public.saved_translations enable row level security;

create policy "own profile select" on public.users_profile for select using (auth.uid() = id);
create policy "own profile insert" on public.users_profile for insert with check (auth.uid() = id);
create policy "own profile update" on public.users_profile for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "own conversations" on public.conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own messages" on public.messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own vocabulary" on public.vocabulary_tracker for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own translations" on public.saved_translations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create a profile row on sign-up
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.users_profile (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- One call per chat turn: upsert vocabulary, add speaking time, update streak and running Igbo ratio.
-- security invoker, so RLS applies. Dates use the database's UTC day.
create or replace function public.track_turn(
  p_words text[], p_meanings text[], p_seconds int, p_ratio numeric
) returns void language plpgsql security invoker as $$
declare i int;
begin
  if auth.uid() is null then return; end if;
  for i in 1 .. coalesce(array_length(p_words, 1), 0) loop
    insert into public.vocabulary_tracker (user_id, word, meaning)
    values (auth.uid(), lower(p_words[i]), p_meanings[i])
    on conflict (user_id, word) do update
      set usage_count = vocabulary_tracker.usage_count + 1,
          last_seen = now(),
          meaning = coalesce(vocabulary_tracker.meaning, excluded.meaning);
  end loop;

  insert into public.users_profile (id) values (auth.uid()) on conflict (id) do nothing;

  update public.users_profile set
    streak_days = case
      when last_active_date = current_date then greatest(streak_days, 1)
      when last_active_date = current_date - 1 then streak_days + 1
      else 1 end,
    last_active_date = current_date,
    total_seconds_spoken = total_seconds_spoken + greatest(coalesce(p_seconds, 0), 0),
    avg_igbo_ratio = case when p_ratio is null then avg_igbo_ratio
      else round(((avg_igbo_ratio * ratio_turns) + p_ratio) / (ratio_turns + 1), 3) end,
    ratio_turns = case when p_ratio is null then ratio_turns else ratio_turns + 1 end
  where id = auth.uid();
end $$;

-- Storage: cached Igbo TTS audio, keyed by text hash
insert into storage.buckets (id, name, public) values ('tts-cache', 'tts-cache', true)
on conflict (id) do nothing;

create policy "tts cache read" on storage.objects for select to authenticated using (bucket_id = 'tts-cache');
create policy "tts cache insert" on storage.objects for insert to authenticated with check (bucket_id = 'tts-cache');
create policy "tts cache update" on storage.objects for update to authenticated using (bucket_id = 'tts-cache');

-- ===== Dictionary + permissions (same as migration-02-dictionary.sql, without the ALTERs) =====
create table if not exists public.dictionary_entries (
  id uuid primary key default gen_random_uuid(),
  word text not null,
  word_normalized text not null,
  word_class text,
  definitions text[] not null default '{}',
  definitions_text text not null default '',
  examples jsonb not null default '[]',
  dialects text[] not null default '{}',
  audio_url text,
  created_at timestamptz not null default now()
);
create index if not exists dict_word_norm_idx on public.dictionary_entries (word_normalized);
alter table public.dictionary_entries enable row level security;
drop policy if exists "dictionary read" on public.dictionary_entries;
create policy "dictionary read" on public.dictionary_entries for select to authenticated using (true);

create or replace function public.search_dictionary(q text)
returns setof public.dictionary_entries language sql stable as $$
  select * from public.dictionary_entries
  where word_normalized = lower(q)
     or word_normalized like lower(q) || '%'
     or definitions_text ilike '%' || q || '%'
  order by (word_normalized = lower(q)) desc, (word_normalized like lower(q) || '%') desc, length(word_normalized)
  limit 30;
$$;

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke insert, update, delete on public.dictionary_entries from authenticated;
grant execute on all functions in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
notify pgrst, 'reload schema';
