-- Follows + feed_view video_path (append column order to avoid PG view rename errors)

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create index if not exists follows_following_idx on public.follows (following_id);

alter table public.follows enable row level security;

create policy "follows are viewable by everyone"
  on public.follows for select using (true);

create policy "users follow as themselves"
  on public.follows for insert with check (auth.uid() = follower_id);

create policy "users unfollow their follows"
  on public.follows for delete using (auth.uid() = follower_id);

-- Ensure feed_view includes video_path at end (safe replace)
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

insert into public.skills (slug, name, color)
values
  ('piano', 'Piano', '#A569BD'),
  ('singing', 'Singing', '#F1948A'),
  ('music-production', 'Music production', '#5D6D7E'),
  ('dj', 'DJ', '#1ABC9C'),
  ('bass', 'Bass', '#2ECC71'),
  ('violin', 'Violin', '#E74C3C'),
  ('cello', 'Cello', '#8E44AD'),
  ('saxophone', 'Saxophone', '#D35400'),
  ('trumpet', 'Trumpet', '#F1C40F'),
  ('running', 'Running', '#16A085'),
  ('cycling', 'Cycling', '#3498DB'),
  ('yoga', 'Yoga', '#AF7AC5'),
  ('calisthenics', 'Calisthenics', '#2E86C1'),
  ('weightlifting', 'Weightlifting', '#B7950B'),
  ('martial-arts', 'Martial arts', '#C0392B'),
  ('boxing', 'Boxing', '#E67E22'),
  ('basketball', 'Basketball', '#E59866'),
  ('football', 'Football', '#7DCEA0'),
  ('tennis', 'Tennis', '#48C9B0'),
  ('cooking', 'Cooking', '#F5B041'),
  ('baking', 'Baking', '#F8C471'),
  ('languages', 'Languages', '#5DADE2'),
  ('public-speaking', 'Public speaking', '#85929E'),
  ('writing', 'Writing', '#AAB7B8'),
  ('design', 'Design', '#EC7063'),
  ('ui-ux', 'UI/UX', '#5DADE2'),
  ('3d-modeling', '3D modeling', '#5499C7'),
  ('animation', 'Animation', '#F4D03F'),
  ('video-editing', 'Video editing', '#A569BD'),
  ('woodworking', 'Woodworking', '#A0522D'),
  ('electronics', 'Electronics', '#2E86C1'),
  ('sewing', 'Sewing', '#D98880'),
  ('makeup', 'Makeup', '#F1948A'),
  ('hair', 'Hair', '#BB8FCE')
on conflict (slug) do nothing;
