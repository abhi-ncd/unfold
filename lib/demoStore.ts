import { DEMO_COMMENTS, DEMO_POSTS, DEMO_USER_ID } from './demoData'
import type { LearningLog, PostComment, SkillPost } from './learning'
import { safeStorage } from './safeStorage'

/**
 * Everything the user does in demo mode lives here and is saved on the device,
 * so the app feels real without a backend.
 */
export type DemoState = {
  profile: {
    username: string
    bio: string
    avatarUrl: string
    interestsPrimary: string[]
    interestsExplore: string[]
    onboarded: boolean
    plusUntil: string | null
  }
  likes: string[]
  saves: string[]
  follows: string[]
  comments: Record<string, PostComment[]>
  views: Record<string, number>
  logs: LearningLog[]
  myPosts: SkillPost[]
  progress: Record<string, string[]>
  certificates: Record<string, { score: number; code: string; issuedAt: string }>
}

const KEY = 'unfold.demo.v2'

const initial = (): DemoState => ({
  profile: {
    username: 'you',
    bio: '',
    avatarUrl: '',
    interestsPrimary: [],
    interestsExplore: [],
    onboarded: false,
    plusUntil: null,
  },
  likes: [],
  saves: [],
  follows: [],
  comments: {},
  views: {},
  logs: [],
  myPosts: [],
  progress: {},
  certificates: {},
})

let state: DemoState = initial()
let loaded = false
const listeners = new Set<() => void>()

export async function loadDemo() {
  if (loaded) return state
  try {
    const raw = await safeStorage.getItem(KEY)
    if (raw) state = { ...initial(), ...JSON.parse(raw) }
  } catch {
    state = initial()
  }
  loaded = true
  return state
}

export const demo = () => state

/** `silent` skips notifying screens (used for watch time, which changes constantly). */
export function updateDemo(fn: (s: DemoState) => DemoState, opts?: { silent?: boolean }) {
  state = fn(state)
  if (!opts?.silent) listeners.forEach((l) => l())
  void safeStorage.setItem(KEY, JSON.stringify(state))
}

export function subscribeDemo(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export async function resetDemo() {
  state = initial()
  await safeStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

export function demoPosts(): SkillPost[] {
  const s = state
  const posts = [...s.myPosts, ...DEMO_POSTS]
  return posts.map((p) => {
    const extraComments = s.comments[p.id]?.length ?? 0
    return {
      ...p,
      likes: p.likes + (s.likes.includes(p.id) ? 1 : 0),
      comments: p.comments + extraComments,
    }
  })
}

export function demoComments(videoId: string): PostComment[] {
  return [...(state.comments[videoId] ?? []), ...(DEMO_COMMENTS[videoId] ?? [])]
}

export const isDemoUser = (id?: string) => id === DEMO_USER_ID
