-- Optional: replace resolve_skill_ids with a simple lookup (skills are managed only in public.skills).
-- Safe to run after 003; app no longer depends on this RPC for publishing.

create or replace function public.resolve_skill_ids(p_slugs text[])
returns table (id uuid, slug text)
language sql
stable
security invoker
set search_path = public
as $$
  select s.id, s.slug::text
  from public.skills s
  where s.slug in (select distinct trim(both from u) from unnest(p_slugs) as t(u));
$$;

revoke all on function public.resolve_skill_ids(text[]) from public;
grant execute on function public.resolve_skill_ids(text[]) to authenticated;

comment on function public.resolve_skill_ids(text[]) is
  'Returns id+slug for slugs that exist in public.skills (no inserts).';
