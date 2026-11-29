import { useAuth } from '@/context/AuthContext'
import {
  fetchCertificatesFor,
  fetchCreatorStats,
  fetchFollowCounts,
  fetchProfileByUsername,
  fetchSavedPosts,
  fetchUserPosts,
  isFollowing,
  setFollowing,
  type Profile,
} from '@/lib/api'
import { emit } from '@/lib/events'
import type { SkillPost } from '@/lib/learning'
import { useCallback, useState } from 'react'
import { useLoader } from './useLoader'

type ProfileData = {
  profile: Profile | null
  posts: SkillPost[]
  saved: SkillPost[]
  followers: number
  following: number
  isFollowing: boolean
  certificates: Record<string, { score: number; code: string; issuedAt: string }>
  stats: { posts: number; likes: number; comments: number; watchMinutes: number; viewers: number } | null
}

const EMPTY: ProfileData = {
  profile: null,
  posts: [],
  saved: [],
  followers: 0,
  following: 0,
  isFollowing: false,
  certificates: {},
  stats: null,
}

/** Everything a profile screen shows. Pass a username, or nothing for "me". */
export function useProfileData(username?: string) {
  const { userId, profile: me } = useAuth()
  const isMe = !username || username === me?.username

  const load = useCallback(async (): Promise<ProfileData> => {
    const profile = isMe ? me : await fetchProfileByUsername(username!)
    if (!profile) {
      if (isMe) return EMPTY
      throw new Error('That profile does not exist.')
    }
    const [posts, counts, following, certificates, saved] = await Promise.all([
      fetchUserPosts(profile.id, profile.username),
      fetchFollowCounts(profile.id),
      userId && !isMe ? isFollowing(userId, profile.id) : Promise.resolve(false),
      fetchCertificatesFor(profile.id),
      isMe && userId ? fetchSavedPosts(userId) : Promise.resolve([]),
    ])
    const stats = isMe ? await fetchCreatorStats(profile.id, posts) : null
    return { profile, posts, saved, ...counts, isFollowing: following, certificates, stats }
  }, [isMe, me, username, userId])

  const loader = useLoader<ProfileData>(load, EMPTY, ['posts', 'follows', 'paths', 'engagement'])
  const [followBusy, setFollowBusy] = useState(false)

  const toggleFollow = useCallback(async () => {
    const target = loader.data.profile
    if (!userId || !target || isMe) return
    const next = !loader.data.isFollowing
    setFollowBusy(true)
    loader.setData((d) => ({ ...d, isFollowing: next, followers: Math.max(0, d.followers + (next ? 1 : -1)) }))
    try {
      await setFollowing(userId, target.id, next)
      emit('follows')
    } catch (e) {
      loader.setData((d) => ({ ...d, isFollowing: !next, followers: Math.max(0, d.followers + (next ? -1 : 1)) }))
      throw e
    } finally {
      setFollowBusy(false)
    }
  }, [userId, isMe, loader])

  return { ...loader, isMe, toggleFollow, followBusy }
}
