create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  color text,
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  caption text not null default '',
  video_path text not null,
  thumb_path text,
  duration_sec int,
  status text not null default 'processing' check (status in ('processing', 'ready', 'failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.video_skills (
  video_id uuid not null references public.videos(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (video_id, skill_id)
);

create table if not exists public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create table if not exists public.saves (
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_id text not null,
  minutes int not null check (minutes > 0),
  note text,
  created_at timestamptz not null default now()
);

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
  v.video_path
from public.videos v
join public.profiles p on p.id = v.user_id
where v.status = 'ready';

create or replace function public.current_streak(target_user_id uuid)
returns int
language plpgsql
as $$
declare
  streak int := 0;
  check_date date := current_date;
begin
  loop
    if exists (
      select 1
      from public.learning_sessions ls
      where ls.user_id = target_user_id
        and ls.created_at::date = check_date
    ) then
      streak := streak + 1;
      check_date := check_date - interval '1 day';
    else
      exit;
    end if;
  end loop;
  return streak;
end;
$$;

alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.videos enable row level security;
alter table public.video_skills enable row level security;
alter table public.likes enable row level security;
alter table public.saves enable row level security;
alter table public.comments enable row level security;
alter table public.learning_sessions enable row level security;

create policy "profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "users insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "skills are viewable by everyone"
  on public.skills for select using (true);

create policy "videos are viewable by everyone"
  on public.videos for select using (status = 'ready');

create policy "users insert own videos"
  on public.videos for insert with check (auth.uid() = user_id);

create policy "users update own videos"
  on public.videos for update using (auth.uid() = user_id);

create policy "video skills are viewable by everyone"
  on public.video_skills for select using (true);

create policy "users insert video skills for own videos"
  on public.video_skills
  for insert
  with check (
    exists (
      select 1
      from public.videos v
      where v.id = video_id and v.user_id = auth.uid()
    )
  );

create policy "likes are viewable by everyone"
  on public.likes for select using (true);

create policy "users like as themselves"
  on public.likes for insert with check (auth.uid() = user_id);

create policy "users unlike their likes"
  on public.likes for delete using (auth.uid() = user_id);

create policy "saves are private reads"
  on public.saves for select using (auth.uid() = user_id);

create policy "users save as themselves"
  on public.saves for insert with check (auth.uid() = user_id);

create policy "users unsave their saves"
  on public.saves for delete using (auth.uid() = user_id);

create policy "comments are viewable by everyone"
  on public.comments for select using (true);

create policy "users comment as themselves"
  on public.comments for insert with check (auth.uid() = user_id);

create policy "users delete own comments"
  on public.comments for delete using (auth.uid() = user_id);

create policy "learning sessions private to user"
  on public.learning_sessions for select using (auth.uid() = user_id);

create policy "users insert own learning sessions"
  on public.learning_sessions for insert with check (auth.uid() = user_id);

create policy "users update own learning sessions"
  on public.learning_sessions for update using (auth.uid() = user_id);

create policy "users delete own learning sessions"
  on public.learning_sessions for delete using (auth.uid() = user_id);

insert into public.skills (slug, name, color)
values
  ('guitar', 'Guitar', '#4ECDC4'),
  ('drums', 'Drums', '#FF6B6B'),
  ('skateboarding', 'Skateboarding', '#FFD93D'),
  ('drawing', 'Drawing', '#6C5CE7'),
  ('coding', 'Coding', '#5DADE2'),
  ('photography', 'Photography', '#E67E22')
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public)
values ('videos', 'videos', true)
on conflict (id) do nothing;

create policy "videos bucket public read"
  on storage.objects for select
  using (bucket_id = 'videos');

create policy "videos bucket authenticated upload"
  on storage.objects for insert
  with check (
    bucket_id = 'videos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "videos bucket owner update"
  on storage.objects for update
  using (bucket_id = 'videos' and owner_id = auth.uid()::text);

create policy "videos bucket owner delete"
  on storage.objects for delete
  using (bucket_id = 'videos' and owner_id = auth.uid()::text);

