/**
 * Skill display helpers. Canonical data lives in Supabase `public.skills` (id, slug, name, color).
 * Use `useSkills()` for the catalog; pass `skills` into these helpers when outside React.
 */

export type SkillTag = string

export type SkillRow = {
  id: string
  slug: string
  name: string
  color: string | null
}

function titleCaseSlug(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Human-readable label; uses catalog name when present. */
export function skillLabelForSlug(slug: string, catalog?: SkillRow[] | null): string {
  const hit = catalog?.find((s) => s.slug === slug)
  if (hit) return hit.name
  return titleCaseSlug(slug)
}

/** Compact hashtag text from label (e.g. "Music production" → "Musicproduction"). */
export function skillHashtagLabel(slug: string, catalog?: SkillRow[] | null): string {
  return skillLabelForSlug(slug, catalog).replace(/[^a-zA-Z0-9]+/g, '')
}

export function skillColorForSlug(
  slug: string,
  catalog?: SkillRow[] | null,
  fallback = '#999999'
): string {
  const hit = catalog?.find((s) => s.slug === slug)
  return hit?.color ?? fallback
}
