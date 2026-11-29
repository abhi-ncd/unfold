-- Unfold: learning paths, watch-time signal, certificates, Plus flag and automatic profiles.
-- Safe to run more than once.

-- 1. Profiles are created automatically for every new auth user, so sign-up never
--    leaves a user without a profile row (onboarding then fills it in).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base text;
  candidate text;
  n int := 0;
begin
  base := lower(regexp_replace(split_part(coalesce(new.email, 'learner'), '@', 1), '[^a-z0-9_.]', '', 'gi'));
  if length(base) < 3 then
    base := 'learner';
  end if;
  base := left(base, 20);
  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    n := n + 1;
    candidate := base || n::text;
  end loop;

  insert into public.profiles (id, username)
  values (new.id, candidate)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill users who signed up before this trigger existed.
insert into public.profiles (id, username)
select u.id, 'learner_' || substr(replace(u.id::text, '-', ''), 1, 8)
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;

-- 2. Unfold Plus (premium) flag. There is no payment integration yet; the app offers
--    a free trial that sets this date.
alter table public.profiles
  add column if not exists plus_until timestamptz;

-- 3. Watch time, used for "interest detection" in feed ranking and creator stats.
create table if not exists public.video_views (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  seconds int not null check (seconds > 0 and seconds <= 3600),
  created_at timestamptz not null default now()
);

create index if not exists video_views_user_idx on public.video_views (user_id, created_at desc);
create index if not exists video_views_video_idx on public.video_views (video_id);

alter table public.video_views enable row level security;

drop policy if exists "users record own views" on public.video_views;
create policy "users record own views"
  on public.video_views for insert with check (auth.uid() = user_id);

drop policy if exists "users read own views" on public.video_views;
create policy "users read own views"
  on public.video_views for select using (auth.uid() = user_id);

drop policy if exists "creators read views of their videos" on public.video_views;
create policy "creators read views of their videos"
  on public.video_views for select using (
    exists (select 1 from public.videos v where v.id = video_id and v.user_id = auth.uid())
  );

-- 4. Learning path progress. Path and lesson ids come from the app's curated catalog.
create table if not exists public.path_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  path_id text not null,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, path_id, lesson_id)
);

alter table public.path_progress enable row level security;

drop policy if exists "path progress private to user" on public.path_progress;
create policy "path progress private to user"
  on public.path_progress for select using (auth.uid() = user_id);

drop policy if exists "users insert own path progress" on public.path_progress;
create policy "users insert own path progress"
  on public.path_progress for insert with check (auth.uid() = user_id);

drop policy if exists "users delete own path progress" on public.path_progress;
create policy "users delete own path progress"
  on public.path_progress for delete using (auth.uid() = user_id);

-- 5. Skill certificates, issued after every lesson is done and the quiz is passed.
--    Readable by everyone so a certificate code can be verified on a public profile.
create table if not exists public.certificates (
  user_id uuid not null references public.profiles(id) on delete cascade,
  path_id text not null,
  score numeric not null check (score >= 0 and score <= 1),
  code text not null unique,
  issued_at timestamptz not null default now(),
  primary key (user_id, path_id)
);

alter table public.certificates enable row level security;

drop policy if exists "certificates are viewable by everyone" on public.certificates;
create policy "certificates are viewable by everyone"
  on public.certificates for select using (true);

drop policy if exists "users earn own certificates" on public.certificates;
create policy "users earn own certificates"
  on public.certificates for insert with check (auth.uid() = user_id);

drop policy if exists "users update own certificates" on public.certificates;
create policy "users update own certificates"
  on public.certificates for update using (auth.uid() = user_id);

-- 6. Learning sessions: users can delete their own journal entries (policy already
--    exists in 001). Add an index for the insights screen.
create index if not exists learning_sessions_user_idx
  on public.learning_sessions (user_id, created_at desc);

-- 7. Feed view: expose the author's id and avatar so the app needs one query, not two.
--    New columns are appended to keep "create or replace view" valid.
create or replace view public.feed_view as
select
  v.id as video_id,
  v.caption,
  v.thumb_path,
  v.created_at,
  p.username,
  coalesce(
    (
      select array_agg(s.slug order by s.slug)
      from public.video_skills vs
      join public.skills s on s.id = vs.skill_id
      where vs.video_id = v.id
    ),
    '{}'
  ) as skill_slugs,
  (select count(*)::int from public.likes l where l.video_id = v.id) as likes_count,
  (select count(*)::int from public.comments c where c.video_id = v.id) as comments_count,
  v.video_path,
  v.user_id,
  p.avatar_url
from public.videos v
join public.profiles p on p.id = v.user_id
where v.status = 'ready';
