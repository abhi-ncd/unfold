-- Ensure video posts can attach any app-approved skill slug even if seed migration 002 was not applied.

drop policy if exists "users delete own videos" on public.videos;

create policy "users delete own videos"
  on public.videos for delete
  using (auth.uid() = user_id);

create or replace function public.resolve_skill_ids(p_slugs text[])
returns table (id uuid, slug text)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_slugs is null then
    return;
  end if;
  if coalesce(cardinality(p_slugs), 0) = 0 then
    return;
  end if;

  insert into public.skills (slug, name, color)
  select distinct trim(both from u),
    initcap(replace(trim(both from u), '-', ' ')),
    '#9E9E9E'
  from unnest(p_slugs) as t(u)
  where trim(both from u) <> ''
    and trim(both from u) in (
      select unnest(
        array[
          'guitar',
          'drums',
          'skateboarding',
          'drawing',
          'coding',
          'photography',
          'piano',
          'singing',
          'music-production',
          'dj',
          'bass',
          'violin',
          'cello',
          'saxophone',
          'trumpet',
          'running',
          'cycling',
          'yoga',
          'calisthenics',
          'weightlifting',
          'martial-arts',
          'boxing',
          'basketball',
          'football',
          'tennis',
          'cooking',
          'baking',
          'languages',
          'public-speaking',
          'writing',
          'design',
          'ui-ux',
          '3d-modeling',
          'animation',
          'video-editing',
          'woodworking',
          'electronics',
          'sewing',
          'makeup',
          'hair'
        ]::text[]
      )
    )
    and not exists (select 1 from public.skills s where s.slug = trim(both from u))
  on conflict (slug) do nothing;

  return query
  select s.id, s.slug::text
  from public.skills s
  where s.slug in (select distinct trim(both from u) from unnest(p_slugs) as t(u))
  order by s.slug;
end;
$$;

revoke all on function public.resolve_skill_ids(text[]) from public;
grant execute on function public.resolve_skill_ids(text[]) to authenticated;

comment on function public.resolve_skill_ids(text[]) is
  'Returns skill rows for slugs; inserts approved catalog slugs if missing (for video_skills).';
