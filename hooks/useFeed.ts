import { useCallback, useEffect, useMemo, useState } from 'react'
import { SkillPost, SKILL_FEED, SkillTag } from '../lib/learning'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

type FeedRow = {
  video_id: string
  caption: string
  video_path?: string | null
  thumb_path: string | null
  created_at: string
  username: string
  skill_slugs: string[] | null
  likes_count: number | null
  comments_count: number | null
}

const NEARBY_SKILLS: Record<string, string[]> = {
  drums: ['guitar', 'bass', 'piano', 'music-production'],
  guitar: ['drums', 'bass', 'piano', 'music-production'],
  coding: ['data-analysis', 'machine-learning', 'ui-ux', 'product-management'],
  'machine-learning': ['coding', 'data-analysis'],
  drawing: ['design', 'animation', '3d-modeling'],
  basketball: ['running', 'weightlifting'],
}

export function useFeed(activeTag: SkillTag | 'all', query?: string) {
  const [posts, setPosts] = useState<SkillPost[]>(SKILL_FEED)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (!isSupabaseConfigured) {
        setError(null)
        const normalizedQuery = (query ?? '').trim().toLowerCase()
        const local = SKILL_FEED.filter((post) => {
          const matchesTag = activeTag === 'all' || post.tags.includes(activeTag)
          const matchesQuery =
            normalizedQuery.length === 0 ||
            [post.user, post.caption, ...post.tags].join(' ').toLowerCase().includes(normalizedQuery)
          return matchesTag && matchesQuery
        })
        setPosts(local)
        setLoading(false)
        return
      }

      setError(null)
      const { data, error } = await supabase
        .from('feed_view')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)

      if (error || !data) {
        setPosts(SKILL_FEED)
        setError(error?.message ?? 'Failed to load feed')
        setLoading(false)
        return
      }

      const normalizedQuery = (query ?? '').trim().toLowerCase()
      const mappedBase = (data as FeedRow[]).map((row) => ({
        id: row.video_id,
        user: row.username,
        image: row.thumb_path
          ? supabase.storage.from('videos').getPublicUrl(row.thumb_path).data.publicUrl
          : `https://picsum.photos/800/1000?fallback-${row.video_id}`,
        video: row.video_path
          ? supabase.storage.from('videos').getPublicUrl(row.video_path).data.publicUrl
          : undefined,
        caption: row.caption,
        likes: row.likes_count ?? 0,
        comments: row.comments_count ?? 0,
        tags: ((row.skill_slugs ?? []).filter(Boolean) as SkillTag[]) || [],
        createdAt: row.created_at,
      }))
      const usernames = Array.from(new Set(mappedBase.map((p) => p.user)))
      const { data: avatarRows } =
        usernames.length > 0
          ? await supabase.from('profiles').select('username, avatar_url').in('username', usernames)
          : { data: [] as any[] }
      const avatarByUser = new Map<string, string>()
      ;(avatarRows ?? []).forEach((row: any) => {
        if (row?.username && row?.avatar_url) avatarByUser.set(row.username, row.avatar_url)
      })
      const mapped = mappedBase.map((p) => ({
        ...p,
        avatarUrl: avatarByUser.get(p.user),
      }))

      const {
        data: { session },
      } = await supabase.auth.getSession()

      let ranked = mapped
      if (session?.user?.id) {
        const userId = session.user.id
        const [profileRes, likesRes, commentsRes, savesRes] = await Promise.all([
          supabase
            .from('profiles')
            .select('interests_primary, interests_explore')
            .eq('id', userId)
            .maybeSingle(),
          supabase.from('likes').select('video_id').eq('user_id', userId).limit(200),
          supabase.from('comments').select('video_id').eq('user_id', userId).limit(200),
          supabase.from('saves').select('video_id').eq('user_id', userId).limit(200),
        ])

        const likedIds = (likesRes.data ?? []).map((x: any) => x.video_id)
        const commentedIds = (commentsRes.data ?? []).map((x: any) => x.video_id)
        const savedIds = (savesRes.data ?? []).map((x: any) => x.video_id)
        const interacted = Array.from(new Set([...likedIds, ...commentedIds, ...savedIds]))

        const interactionRows =
          interacted.length > 0
            ? await supabase
                .from('feed_view')
                .select('video_id, skill_slugs')
                .in('video_id', interacted.slice(0, 200))
            : { data: [] as any[] }

        const skillAffinity = new Map<string, number>()
        const bumpSkill = (skill: string, amount: number) =>
          skillAffinity.set(skill, (skillAffinity.get(skill) ?? 0) + amount)

        ;(interactionRows.data ?? []).forEach((row: any) => {
          const tags = row.skill_slugs ?? []
          const weight =
            (likedIds.includes(row.video_id) ? 1.4 : 0) +
            (commentedIds.includes(row.video_id) ? 1.8 : 0) +
            (savedIds.includes(row.video_id) ? 2.2 : 0)
          tags.forEach((tag: string) => bumpSkill(tag, weight))
        })

        const primary = profileRes.data?.interests_primary ?? []
        const explore = profileRes.data?.interests_explore ?? []
        primary.forEach((s) => bumpSkill(s, 2.5))
        explore.forEach((s) => bumpSkill(s, 1.2))

        ranked = mapped
          .map((post) => {
            const ageHours = Math.max(
              1,
              (Date.now() - new Date((post as any).createdAt).getTime()) / (1000 * 60 * 60)
            )
            const recency = Math.min(2.5, 48 / ageHours)
            let score = recency + post.likes * 0.01 + post.comments * 0.015
            post.tags.forEach((tag) => {
              score += skillAffinity.get(tag) ?? 0
              const nearby = NEARBY_SKILLS[tag] ?? []
              nearby.forEach((n) => {
                score += (skillAffinity.get(n) ?? 0) * 0.28
              })
            })
            return { post, score }
          })
          .sort((a, b) => b.score - a.score)
          .map((x) => x.post)
      }

      const filtered = ranked.filter((post) => {
        const matchesTag = activeTag === 'all' || post.tags.includes(activeTag)
        const matchesQuery =
          normalizedQuery.length === 0 ||
          [post.user, post.caption, ...post.tags].join(' ').toLowerCase().includes(normalizedQuery)
        return matchesTag && matchesQuery
      })

      setPosts(filtered.length > 0 ? filtered : SKILL_FEED)
      setError(null)
      setLoading(false)
    } catch (err: any) {
      setPosts(SKILL_FEED)
      setError(err?.message ?? 'Failed to load feed')
      setLoading(false)
    }
  }, [activeTag, query])

  useEffect(() => {
    load()
  }, [load])

  const firstTagCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    posts.forEach((post) => {
      const first = post.tags[0]
      if (!first) return
      counts[first] = (counts[first] ?? 0) + 1
    })
    return counts
  }, [posts])

  return { posts, loading, error, firstTagCounts, refresh: load }
}

