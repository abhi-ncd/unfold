import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { fetchFeedPosts, fetchSignals } from '@/lib/api'
import type { SkillPost } from '@/lib/learning'
import { EMPTY_SIGNALS, matchesQuery, rankPosts, type RankingSignals } from '@/lib/ranking'
import { useCallback, useMemo } from 'react'
import { useLoader } from './useLoader'

type FeedData = { posts: SkillPost[]; signals: RankingSignals }

/** Last loaded feed per user, so reels and other screens open instantly while it refreshes. */
const cache = new Map<string, FeedData>()

/**
 * The ranked feed. `tag` filters to one skill ('all' for everything), `query`
 * filters by user, caption or skill. Never substitutes sample posts for real ones.
 */
export function useFeed(tag: string | 'all' = 'all', query = '') {
  const { userId } = useAuth()
  const { labelForSlug } = useSkills()

  const load = useCallback(async (): Promise<FeedData> => {
    const [posts, signals] = await Promise.all([fetchFeedPosts(), fetchSignals(userId).catch(() => EMPTY_SIGNALS)])
    const data = { posts: rankPosts(posts, signals), signals }
    cache.set(userId ?? 'anon', data)
    return data
  }, [userId])

  const cached = cache.get(userId ?? 'anon')

  const { data, loading, error, refresh } = useLoader<FeedData>(load, cached ?? { posts: [], signals: EMPTY_SIGNALS }, ['posts'], false)

  const posts = useMemo(
    () =>
      data.posts.filter(
        (p) => (tag === 'all' || p.tags.includes(tag)) && matchesQuery(p, query, labelForSlug)
      ),
    [data.posts, tag, query, labelForSlug]
  )

  return { posts, allPosts: data.posts, signals: data.signals, loading: loading && !cached, error, refresh }
}
