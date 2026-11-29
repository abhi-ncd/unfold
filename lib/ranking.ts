import type { SkillPost } from './learning'

/** Skills that sit close to each other, used to nudge the feed toward adjacent topics. */
export const NEARBY_SKILLS: Record<string, string[]> = {
  drums: ['guitar', 'bass', 'piano', 'music-production', 'beatboxing'],
  guitar: ['drums', 'bass', 'piano', 'songwriting', 'music-production'],
  bass: ['guitar', 'drums', 'music-production'],
  piano: ['guitar', 'singing', 'music-production', 'songwriting'],
  singing: ['piano', 'songwriting', 'acting', 'public-speaking'],
  'music-production': ['dj', 'piano', 'drums', 'podcasting'],
  dj: ['music-production', 'dance'],
  songwriting: ['guitar', 'piano', 'singing', 'writing'],
  coding: ['data-analysis', 'machine-learning', 'ui-ux', 'product-management', 'electronics'],
  'machine-learning': ['coding', 'data-analysis'],
  'data-analysis': ['coding', 'machine-learning', 'product-management'],
  'ui-ux': ['design', 'coding', 'product-management'],
  design: ['ui-ux', 'drawing', 'interior-design', 'animation'],
  drawing: ['design', 'animation', '3d-modeling', 'calligraphy'],
  animation: ['drawing', '3d-modeling', 'video-editing'],
  '3d-modeling': ['animation', 'design', 'woodworking'],
  photography: ['video-editing', 'design', 'drawing'],
  'video-editing': ['photography', 'animation', 'podcasting'],
  skateboarding: ['parkour', 'climbing', 'photography'],
  parkour: ['skateboarding', 'calisthenics', 'climbing'],
  basketball: ['running', 'weightlifting', 'football'],
  football: ['running', 'basketball'],
  running: ['cycling', 'swimming', 'nutrition'],
  cycling: ['running', 'swimming'],
  swimming: ['running', 'cycling'],
  calisthenics: ['weightlifting', 'parkour', 'yoga'],
  weightlifting: ['calisthenics', 'nutrition'],
  yoga: ['meditation', 'pilates', 'calisthenics'],
  meditation: ['yoga', 'time-management'],
  pilates: ['yoga'],
  boxing: ['martial-arts', 'running'],
  'martial-arts': ['boxing', 'yoga'],
  tennis: ['badminton', 'table-tennis'],
  badminton: ['tennis', 'table-tennis'],
  'table-tennis': ['tennis', 'badminton'],
  cooking: ['baking', 'nutrition', 'gardening'],
  baking: ['cooking'],
  nutrition: ['cooking', 'running', 'weightlifting'],
  gardening: ['cooking', 'woodworking'],
  woodworking: ['carpentry', 'electronics', '3d-modeling'],
  carpentry: ['woodworking', 'interior-design'],
  writing: ['copywriting', 'songwriting', 'public-speaking'],
  copywriting: ['writing', 'entrepreneurship'],
  'public-speaking': ['leadership', 'negotiation', 'acting'],
  leadership: ['public-speaking', 'negotiation', 'product-management'],
  negotiation: ['leadership', 'entrepreneurship'],
  entrepreneurship: ['product-management', 'negotiation', 'copywriting'],
  'product-management': ['ui-ux', 'leadership', 'data-analysis'],
  chess: ['time-management', 'meditation'],
  dance: ['acting', 'yoga', 'dj'],
  acting: ['public-speaking', 'dance', 'singing'],
  sewing: ['knitting', 'design'],
  knitting: ['sewing', 'origami'],
  ceramics: ['drawing', 'woodworking'],
  calligraphy: ['drawing', 'origami'],
  languages: ['writing', 'public-speaking'],
}

export type RankingSignals = {
  likedIds: string[]
  commentedIds: string[]
  savedIds: string[]
  /** Seconds watched per video id. */
  watchSeconds: Record<string, number>
  /** Tags of the posts the user interacted with, by video id. */
  tagsByVideo: Record<string, string[]>
  primaryInterests: string[]
  exploreInterests: string[]
}

export const EMPTY_SIGNALS: RankingSignals = {
  likedIds: [],
  commentedIds: [],
  savedIds: [],
  watchSeconds: {},
  tagsByVideo: {},
  primaryInterests: [],
  exploreInterests: [],
}

/**
 * Per-skill affinity from what the user did. Saves count most because they show intent
 * to come back; watch time is the "interest detection" signal from the redesign deck
 * (capped so one long video can't dominate).
 */
export function skillAffinity(signals: RankingSignals): Map<string, number> {
  const affinity = new Map<string, number>()
  const bump = (slug: string, amount: number) =>
    affinity.set(slug, (affinity.get(slug) ?? 0) + amount)

  const liked = new Set(signals.likedIds)
  const commented = new Set(signals.commentedIds)
  const saved = new Set(signals.savedIds)
  const ids = new Set([...liked, ...commented, ...saved, ...Object.keys(signals.watchSeconds)])

  ids.forEach((id) => {
    const tags = signals.tagsByVideo[id] ?? []
    const watched = signals.watchSeconds[id] ?? 0
    const weight =
      (liked.has(id) ? 1.4 : 0) +
      (commented.has(id) ? 1.8 : 0) +
      (saved.has(id) ? 2.2 : 0) +
      Math.min(1.5, watched / 20)
    tags.forEach((t) => bump(t, weight))
  })

  signals.primaryInterests.forEach((s) => bump(s, 2.5))
  signals.exploreInterests.forEach((s) => bump(s, 1.2))
  return affinity
}

export function scorePost(post: SkillPost, affinity: Map<string, number>, now = Date.now()): number {
  const ageHours = Math.max(1, (now - new Date(post.createdAt).getTime()) / 3_600_000)
  // Popularity is log-scaled so one viral post can't outrank everything you care about.
  let score = Math.min(2.5, 48 / ageHours) + 0.6 * Math.log10(1 + post.likes) + 0.8 * Math.log10(1 + post.comments)
  post.tags.forEach((tag) => {
    score += affinity.get(tag) ?? 0
    ;(NEARBY_SKILLS[tag] ?? []).forEach((n) => {
      score += (affinity.get(n) ?? 0) * 0.28
    })
  })
  return score
}

export function rankPosts(posts: SkillPost[], signals: RankingSignals, now = Date.now()): SkillPost[] {
  const affinity = skillAffinity(signals)
  return posts
    .map((post) => ({ post, score: scorePost(post, affinity, now) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.post)
}

export function matchesQuery(post: SkillPost, query: string, labelFor?: (slug: string) => string) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = [
    post.user,
    post.caption,
    ...post.tags,
    ...(labelFor ? post.tags.map(labelFor) : []),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(q.replace(/^#/, ''))
}

/**
 * "Learn this next": the skill the user seems drawn to but hasn't practised yet.
 * Uses affinity plus the nearby-skills map so it can suggest adjacent skills.
 */
export function suggestNextSkills(
  signals: RankingSignals,
  practised: string[],
  limit = 3
): Array<{ slug: string; because?: string }> {
  const affinity = skillAffinity(signals)
  // Skip skills you already practise or said you're into: the mentor is for what's next.
  const done = new Set([...practised, ...signals.primaryInterests])
  const scores = new Map<string, { score: number; because?: string }>()
  const add = (slug: string, score: number, because?: string) => {
    if (done.has(slug)) return
    const entry = scores.get(slug) ?? { score: 0, because }
    entry.score += score
    if (!entry.because && because) entry.because = because
    scores.set(slug, entry)
  }
  affinity.forEach((value, slug) => {
    add(slug, value)
    ;(NEARBY_SKILLS[slug] ?? []).forEach((n) => add(n, value * 0.5, slug))
  })
  return Array.from(scores.entries())
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, limit)
    .map(([slug, v]) => ({ slug, because: v.because }))
}
