-- Run once in the Supabase SQL editor. Safe to run more than once, and safe whether or not you ran an earlier migration.

alter table public.users_profile
  add column if not exists level text not null default 'beginner' check (level in ('beginner','intermediate','advanced')),
  add column if not exists goal text,
  add column if not exists onboarded boolean not null default false;
alter table public.users_profile alter column autoplay set default false;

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
