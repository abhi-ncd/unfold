alter table public.profiles
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists interests_primary text[] not null default '{}',
  add column if not exists interests_explore text[] not null default '{}';
