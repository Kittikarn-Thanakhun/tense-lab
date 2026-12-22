create table if not exists public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('detective', 'builder')),
  question_id text not null,
  tense_id text not null,
  is_correct boolean not null,
  used_hint boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_practice_attempts_user_created
  on public.practice_attempts(user_id, created_at desc);

create index if not exists idx_practice_attempts_user_mode_tense
  on public.practice_attempts(user_id, mode, tense_id);

alter table public.practice_attempts enable row level security;

drop policy if exists "Users can view own attempts" on public.practice_attempts;
create policy "Users can view own attempts"
  on public.practice_attempts for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own attempts" on public.practice_attempts;
create policy "Users can insert own attempts"
  on public.practice_attempts for insert with check (auth.uid() = user_id);

drop policy if exists "Users can delete own attempts" on public.practice_attempts;
create policy "Users can delete own attempts"
  on public.practice_attempts for delete using (auth.uid() = user_id);

create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  streak_count integer not null default 0,
  last_practiced_date date,
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

drop policy if exists "Users can manage own profile" on public.user_profiles;
create policy "Users can manage own profile"
  on public.user_profiles for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
