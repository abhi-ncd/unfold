/**
 * One place for every read and write the app makes. Each call works in both modes:
 * live (Supabase) and demo (local data from demoStore). Screens and hooks never talk
 * to Supabase directly.
 */
import { File as ExpoFile } from 'expo-file-system'
import * as VideoThumbnails from 'expo-video-thumbnails'
import { isLive } from './backend'
import { startOfToday } from './dates'
import { DEMO_CREATORS, DEMO_FOLLOWER_COUNTS, DEMO_USER_ID } from './demoData'
import { demo, demoComments, demoPosts, updateDemo } from './demoStore'
import type { LearningLog, PostComment, SkillPost } from './learning'
import { certificateCode } from './paths'
import { EMPTY_SIGNALS, type RankingSignals } from './ranking'
import { safeStorage } from './safeStorage'
import { supabase } from './supabase'

const BUCKET = 'videos'
const publicUrl = (path: string) => supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl

const fail = (error: { message?: string } | null | undefined, fallback: string) => {
  if (error) throw new Error(error.message || fallback)
}

/* ------------------------------------------------------------------ posts */

type FeedRow = {
  video_id: string
  caption: string
  video_path: string | null
  thumb_path: string | null
  created_at: string
  username: string
  skill_slugs: string[] | null
  likes_count: number | null
  comments_count: number | null
  user_id?: string | null
  avatar_url?: string | null
}

async function mapFeedRows(rows: FeedRow[]): Promise<SkillPost[]> {
  const posts: SkillPost[] = rows.map((row) => ({
    id: row.video_id,
    userId: row.user_id ?? undefined,
    user: row.username,
    avatarUrl: row.avatar_url ?? undefined,
    image: row.thumb_path ? publicUrl(row.thumb_path) : `https://picsum.photos/seed/${row.video_id}/800/1000`,
    video: row.video_path ? publicUrl(row.video_path) : undefined,
    videoPath: row.video_path ?? undefined,
    thumbPath: row.thumb_path,
    caption: row.caption,
    likes: row.likes_count ?? 0,
    comments: row.comments_count ?? 0,
    tags: (row.skill_slugs ?? []).filter(Boolean),
    createdAt: row.created_at,
  }))

  // Older databases (before migration 008) don't expose avatar/user id in the view.
  const missing = Array.from(new Set(posts.filter((p) => !p.userId).map((p) => p.user)))
  if (missing.length > 0) {
    const { data } = await supabase.from('profiles').select('id, username, avatar_url').in('username', missing)
    const byName = new Map((data ?? []).map((r) => [r.username, r]))
    posts.forEach((p) => {
      const hit = byName.get(p.user)
      if (!hit) return
      p.userId = hit.id
      p.avatarUrl = p.avatarUrl ?? hit.avatar_url ?? undefined
    })
  }
  return posts
}

export async function fetchFeedPosts(limit = 50): Promise<SkillPost[]> {
  if (!isLive()) return demoPosts()
  const { data, error } = await supabase
    .from('feed_view')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  fail(error, 'Could not load the feed')
  return mapFeedRows((data ?? []) as FeedRow[])
}

export async function fetchPostsByIds(ids: string[]): Promise<SkillPost[]> {
  if (ids.length === 0) return []
  if (!isLive()) {
    const all = demoPosts()
    return ids.map((id) => all.find((p) => p.id === id)).filter(Boolean) as SkillPost[]
  }
  const { data, error } = await supabase.from('feed_view').select('*').in('video_id', ids)
  fail(error, 'Could not load posts')
  const posts = await mapFeedRows((data ?? []) as FeedRow[])
  const order = new Map(ids.map((id, i) => [id, i]))
  return posts.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))
}

export async function fetchUserPosts(userId: string, username: string): Promise<SkillPost[]> {
  if (!isLive()) return demoPosts().filter((p) => p.userId === userId)
  const { data, error } = await supabase
    .from('feed_view')
    .select('*')
    .eq('username', username)
    .order('created_at', { ascending: false })
    .limit(60)
  fail(error, 'Could not load posts')
  return mapFeedRows((data ?? []) as FeedRow[])
}

export async function fetchSavedPosts(userId: string): Promise<SkillPost[]> {
  if (!isLive()) return fetchPostsByIds([...demo().saves].reverse())
  const { data, error } = await supabase
    .from('saves')
    .select('video_id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(60)
  fail(error, 'Could not load saved posts')
  return fetchPostsByIds((data ?? []).map((r) => r.video_id))
}

/* -------------------------------------------------------------- ranking */

export async function fetchSignals(userId: string | undefined): Promise<RankingSignals> {
  if (!userId) return EMPTY_SIGNALS
  if (!isLive()) {
    const s = demo()
    const tagsByVideo: Record<string, string[]> = {}
    demoPosts().forEach((p) => (tagsByVideo[p.id] = p.tags))
    return {
      likedIds: s.likes,
      commentedIds: Object.keys(s.comments),
      savedIds: s.saves,
      watchSeconds: s.views,
      tagsByVideo,
      primaryInterests: s.profile.interestsPrimary,
      exploreInterests: s.profile.interestsExplore,
    }
  }

  const [profile, likes, comments, saves, views] = await Promise.all([
    supabase.from('profiles').select('interests_primary, interests_explore').eq('id', userId).maybeSingle(),
    supabase.from('likes').select('video_id').eq('user_id', userId).limit(200),
    supabase.from('comments').select('video_id').eq('user_id', userId).limit(200),
    supabase.from('saves').select('video_id').eq('user_id', userId).limit(200),
    // Table only exists after migration 008; an error just means no watch signal.
    supabase.from('video_views').select('video_id, seconds').eq('user_id', userId).limit(500),
  ])

  const watchSeconds: Record<string, number> = {}
  ;(views.error ? [] : views.data ?? []).forEach((v) => {
    watchSeconds[v.video_id] = (watchSeconds[v.video_id] ?? 0) + v.seconds
  })

  const likedIds = (likes.data ?? []).map((r) => r.video_id)
  const commentedIds = (comments.data ?? []).map((r) => r.video_id)
  const savedIds = (saves.data ?? []).map((r) => r.video_id)
  const ids = Array.from(new Set([...likedIds, ...commentedIds, ...savedIds, ...Object.keys(watchSeconds)])).slice(0, 300)

  const tagsByVideo: Record<string, string[]> = {}
  if (ids.length > 0) {
    const { data } = await supabase.from('feed_view').select('video_id, skill_slugs').in('video_id', ids)
    ;(data ?? []).forEach((r) => (tagsByVideo[r.video_id] = r.skill_slugs ?? []))
  }

  return {
    likedIds,
    commentedIds,
    savedIds,
    watchSeconds,
    tagsByVideo,
    primaryInterests: profile.data?.interests_primary ?? [],
    exploreInterests: profile.data?.interests_explore ?? [],
  }
}

export async function recordView(userId: string | undefined, videoId: string, seconds: number) {
  const secs = Math.min(3600, Math.round(seconds))
  if (!userId || secs < 2) return
  if (!isLive()) {
    updateDemo((s) => ({ ...s, views: { ...s.views, [videoId]: (s.views[videoId] ?? 0) + secs } }), { silent: true })
    return
  }
  // Best effort: ignore errors (e.g. migration 008 not applied yet).
  await supabase.from('video_views').insert({ user_id: userId, video_id: videoId, seconds: secs })
}

/* ----------------------------------------------------------- engagement */

export async function fetchEngagement(userId: string | undefined, videoId: string) {
  if (!userId) return { liked: false, saved: false }
  if (!isLive()) {
    const s = demo()
    return { liked: s.likes.includes(videoId), saved: s.saves.includes(videoId) }
  }
  const [like, save] = await Promise.all([
    supabase.from('likes').select('video_id').eq('user_id', userId).eq('video_id', videoId).maybeSingle(),
    supabase.from('saves').select('video_id').eq('user_id', userId).eq('video_id', videoId).maybeSingle(),
  ])
  return { liked: Boolean(like.data), saved: Boolean(save.data) }
}

const toggleIn = (list: string[], id: string, on: boolean) =>
  on ? Array.from(new Set([...list, id])) : list.filter((x) => x !== id)

export async function setLiked(userId: string, videoId: string, on: boolean) {
  if (!isLive()) {
    updateDemo((s) => ({ ...s, likes: toggleIn(s.likes, videoId, on) }))
    return
  }
  const { error } = on
    ? await supabase.from('likes').upsert({ user_id: userId, video_id: videoId }, { onConflict: 'user_id,video_id', ignoreDuplicates: true })
    : await supabase.from('likes').delete().eq('user_id', userId).eq('video_id', videoId)
  fail(error, 'Could not update like')
}

export async function setSaved(userId: string, videoId: string, on: boolean) {
  if (!isLive()) {
    updateDemo((s) => ({ ...s, saves: toggleIn(s.saves, videoId, on) }))
    return
  }
  const { error } = on
    ? await supabase.from('saves').upsert({ user_id: userId, video_id: videoId }, { onConflict: 'user_id,video_id', ignoreDuplicates: true })
    : await supabase.from('saves').delete().eq('user_id', userId).eq('video_id', videoId)
  fail(error, 'Could not update save')
}

export async function fetchComments(videoId: string): Promise<PostComment[]> {
  if (!isLive()) return demoComments(videoId)
  const { data, error } = await supabase
    .from('comments')
    .select('id, body, created_at, user_id, profiles!comments_user_id_fkey(username)')
    .eq('video_id', videoId)
    .order('created_at', { ascending: false })
    .limit(100)
  fail(error, 'Could not load comments')
  return (data ?? []).map((row) => ({
    id: row.id,
    body: row.body,
    created_at: row.created_at,
    userId: row.user_id,
    username: (row.profiles as { username?: string } | null)?.username ?? 'learner',
  }))
}

export async function postComment(userId: string, username: string, videoId: string, body: string) {
  const text = body.trim()
  if (!text) return
  if (!isLive()) {
    const c: PostComment = {
      id: `local-${Date.now()}`,
      body: text,
      created_at: new Date().toISOString(),
      username,
      userId,
    }
    updateDemo((s) => ({ ...s, comments: { ...s.comments, [videoId]: [c, ...(s.comments[videoId] ?? [])] } }))
    return
  }
  const { error } = await supabase.from('comments').insert({ user_id: userId, video_id: videoId, body: text })
  fail(error, 'Could not post comment')
}

export async function deleteComment(userId: string, videoId: string, commentId: string) {
  if (!isLive()) {
    updateDemo((s) => ({
      ...s,
      comments: { ...s.comments, [videoId]: (s.comments[videoId] ?? []).filter((c) => c.id !== commentId) },
    }))
    return
  }
  const { error } = await supabase.from('comments').delete().eq('id', commentId).eq('user_id', userId)
  fail(error, 'Could not delete comment')
}

/* -------------------------------------------------------------- profiles */

export type Profile = {
  id: string
  username: string
  bio: string
  avatarUrl: string
  interestsPrimary: string[]
  interestsExplore: string[]
  onboarded: boolean
  plusUntil: string | null
}

export const hasPlus = (p: Pick<Profile, 'plusUntil'> | null | undefined) =>
  Boolean(p?.plusUntil && new Date(p.plusUntil).getTime() > Date.now())

const demoMe = (): Profile => {
  const p = demo().profile
  return { id: DEMO_USER_ID, ...p }
}

export async function fetchMyProfile(userId: string): Promise<Profile | null> {
  if (!isLive()) return demoMe()
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  fail(error, 'Could not load your profile')
  if (!data) return null
  return {
    id: data.id,
    username: data.username,
    bio: data.bio ?? '',
    avatarUrl: data.avatar_url ?? '',
    interestsPrimary: data.interests_primary ?? [],
    interestsExplore: data.interests_explore ?? [],
    onboarded: Boolean(data.onboarding_completed),
    plusUntil: data.plus_until ?? null,
  }
}

export type ProfilePatch = Partial<Omit<Profile, 'id'>>

export const USERNAME_RULE = /^[a-z0-9_.]{3,24}$/

export async function saveMyProfile(userId: string, patch: ProfilePatch) {
  if (patch.username !== undefined) {
    patch.username = patch.username.trim().toLowerCase()
    if (!USERNAME_RULE.test(patch.username)) {
      throw new Error('Usernames are 3 to 24 characters: letters, numbers, dots and underscores.')
    }
  }
  if (!isLive()) {
    updateDemo((s) => ({ ...s, profile: { ...s.profile, ...patch } }))
    return
  }
  const row: Record<string, unknown> = { id: userId }
  if (patch.username !== undefined) row.username = patch.username
  if (patch.bio !== undefined) row.bio = patch.bio.trim() || null
  if (patch.avatarUrl !== undefined) row.avatar_url = patch.avatarUrl || null
  if (patch.interestsPrimary) row.interests_primary = patch.interestsPrimary
  if (patch.interestsExplore) row.interests_explore = patch.interestsExplore
  if (patch.onboarded !== undefined) row.onboarding_completed = patch.onboarded
  if (patch.plusUntil !== undefined) row.plus_until = patch.plusUntil

  // Upsert, so a user whose profile row was never created still gets one.
  const { error } = await supabase.from('profiles').upsert(row as never, { onConflict: 'id' })
  if (error?.code === '23505') throw new Error('That username is taken. Try another one.')
  if (error && /plus_until/.test(error.message) && 'plus_until' in row) {
    throw new Error('Unfold Plus needs the latest database migration (008).')
  }
  fail(error, 'Could not save your profile')
}

export async function fetchProfileByUsername(username: string): Promise<Profile | null> {
  if (!isLive()) {
    if (username === demo().profile.username) return demoMe()
    const c = DEMO_CREATORS.find((x) => x.username === username)
    return c
      ? { id: c.id, username: c.username, bio: c.bio, avatarUrl: c.avatarUrl ?? '', interestsPrimary: [], interestsExplore: [], onboarded: true, plusUntil: null }
      : null
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, bio, avatar_url')
    .eq('username', username.toLowerCase())
    .maybeSingle()
  fail(error, 'Could not load profile')
  if (!data) return null
  return {
    id: data.id,
    username: data.username,
    bio: data.bio ?? '',
    avatarUrl: data.avatar_url ?? '',
    interestsPrimary: [],
    interestsExplore: [],
    onboarded: true,
    plusUntil: null,
  }
}

export async function searchProfiles(query: string, excludeId?: string) {
  const q = query.trim().toLowerCase().replace(/^@/, '')
  if (q.length < 2) return []
  if (!isLive()) {
    return DEMO_CREATORS.filter((c) => c.username.includes(q)).map((c) => ({
      id: c.id,
      username: c.username,
      avatarUrl: c.avatarUrl ?? '',
      bio: c.bio,
    }))
  }
  const { data } = await supabase
    .from('profiles')
    .select('id, username, avatar_url, bio')
    .ilike('username', `%${q.replace(/[%_]/g, '')}%`)
    .limit(20)
  return (data ?? [])
    .filter((p) => p.id !== excludeId)
    .map((p) => ({ id: p.id, username: p.username, avatarUrl: p.avatar_url ?? '', bio: p.bio ?? '' }))
}

export async function uploadAvatar(userId: string, uri: string, ext: string) {
  if (!isLive()) {
    updateDemo((s) => ({ ...s, profile: { ...s.profile, avatarUrl: uri } }))
    return uri
  }
  const safeExt = ext === 'png' ? 'png' : 'jpg'
  const path = `${userId}/avatars/${Date.now()}.${safeExt}`
  const bytes = await new ExpoFile(uri).arrayBuffer()
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: safeExt === 'png' ? 'image/png' : 'image/jpeg', upsert: true })
  fail(error, 'Could not upload the photo')
  const url = publicUrl(path)
  await saveMyProfile(userId, { avatarUrl: url })
  return url
}

/* ---------------------------------------------------------------- follows */

export async function fetchFollowCounts(userId: string) {
  if (!isLive()) {
    if (userId === DEMO_USER_ID) return { followers: 0, following: demo().follows.length }
    return {
      followers: (DEMO_FOLLOWER_COUNTS[userId] ?? 0) + (demo().follows.includes(userId) ? 1 : 0),
      following: 42,
    }
  }
  const [followers, following] = await Promise.all([
    supabase.from('follows').select('follower_id', { count: 'exact', head: true }).eq('following_id', userId),
    supabase.from('follows').select('following_id', { count: 'exact', head: true }).eq('follower_id', userId),
  ])
  return { followers: followers.count ?? 0, following: following.count ?? 0 }
}

export async function isFollowing(me: string, target: string) {
  if (me === target) return false
  if (!isLive()) return demo().follows.includes(target)
  const { data } = await supabase
    .from('follows')
    .select('follower_id')
    .eq('follower_id', me)
    .eq('following_id', target)
    .maybeSingle()
  return Boolean(data)
}

export async function setFollowing(me: string, target: string, on: boolean) {
  if (me === target) return
  if (!isLive()) {
    updateDemo((s) => ({ ...s, follows: toggleIn(s.follows, target, on) }))
    return
  }
  const { error } = on
    ? await supabase.from('follows').upsert({ follower_id: me, following_id: target }, { onConflict: 'follower_id,following_id', ignoreDuplicates: true })
    : await supabase.from('follows').delete().eq('follower_id', me).eq('following_id', target)
  fail(error, 'Could not update follow')
}

/* ---------------------------------------------------------------- journal */

export async function fetchLogs(userId: string): Promise<LearningLog[]> {
  if (!isLive()) return demo().logs
  const { data, error } = await supabase
    .from('learning_sessions')
    .select('id, skill_id, minutes, note, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(500)
  fail(error, 'Could not load your journal')
  return (data ?? []).map((r) => ({
    id: r.id,
    skill: r.skill_id,
    minutes: r.minutes,
    note: r.note ?? '',
    createdAt: r.created_at,
  }))
}

export async function addLog(userId: string, entry: Omit<LearningLog, 'id' | 'createdAt'>): Promise<LearningLog> {
  if (!Number.isFinite(entry.minutes) || entry.minutes <= 0) throw new Error('Minutes must be more than zero.')
  if (!isLive()) {
    const log: LearningLog = { ...entry, id: `log-${Date.now()}`, createdAt: new Date().toISOString() }
    updateDemo((s) => ({ ...s, logs: [log, ...s.logs] }))
    return log
  }
  const { data, error } = await supabase
    .from('learning_sessions')
    .insert({ user_id: userId, skill_id: entry.skill, minutes: Math.round(entry.minutes), note: entry.note || null })
    .select('id, skill_id, minutes, note, created_at')
    .single()
  fail(error, 'Could not save the entry')
  return { id: data!.id, skill: data!.skill_id, minutes: data!.minutes, note: data!.note ?? '', createdAt: data!.created_at }
}

export async function deleteLog(userId: string, id: string) {
  if (!isLive()) {
    updateDemo((s) => ({ ...s, logs: s.logs.filter((l) => l.id !== id) }))
    return
  }
  const { error } = await supabase.from('learning_sessions').delete().eq('id', id).eq('user_id', userId)
  fail(error, 'Could not delete the entry')
}

/** Likes, comments and saves made today: the "exploration" side of insights. */
export async function fetchExplorationToday(userId: string) {
  if (!isLive()) return null
  const since = startOfToday().toISOString()
  const [likes, comments, saves] = await Promise.all([
    supabase.from('likes').select('video_id', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', since),
    supabase.from('comments').select('id', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', since),
    supabase.from('saves').select('video_id', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', since),
  ])
  return (likes.count ?? 0) + (comments.count ?? 0) + (saves.count ?? 0)
}

/* ------------------------------------------------------------------ paths */

export type PathState = {
  progress: Record<string, string[]>
  certificates: Record<string, { score: number; code: string; issuedAt: string }>
}

const localPathsKey = (userId: string) => `unfold.paths.${userId}`

async function readLocalPaths(userId: string): Promise<PathState> {
  try {
    const raw = await safeStorage.getItem(localPathsKey(userId))
    if (raw) return JSON.parse(raw) as PathState
  } catch {}
  return { progress: {}, certificates: {} }
}

async function writeLocalPaths(userId: string, state: PathState) {
  await safeStorage.setItem(localPathsKey(userId), JSON.stringify(state))
}

/**
 * Path progress lives in Supabase after migration 008. Until then it falls back to
 * the device, so learning paths still work.
 */
export async function fetchPathState(userId: string): Promise<PathState> {
  if (!isLive()) return { progress: demo().progress, certificates: demo().certificates }
  const [progress, certs] = await Promise.all([
    supabase.from('path_progress').select('path_id, lesson_id').eq('user_id', userId),
    supabase.from('certificates').select('path_id, score, code, issued_at').eq('user_id', userId),
  ])
  if (progress.error || certs.error) return readLocalPaths(userId)
  const state: PathState = { progress: {}, certificates: {} }
  ;(progress.data ?? []).forEach((r) => {
    state.progress[r.path_id] = [...(state.progress[r.path_id] ?? []), r.lesson_id]
  })
  ;(certs.data ?? []).forEach((c) => {
    state.certificates[c.path_id] = { score: Number(c.score), code: c.code, issuedAt: c.issued_at }
  })
  return state
}

export async function setLessonDone(userId: string, pathId: string, lessonId: string, done: boolean) {
  const apply = (s: PathState): PathState => ({
    ...s,
    progress: { ...s.progress, [pathId]: toggleIn(s.progress[pathId] ?? [], lessonId, done) },
  })
  if (!isLive()) {
    updateDemo((s) => ({ ...s, progress: apply({ progress: s.progress, certificates: s.certificates }).progress }))
    return
  }
  const { error } = done
    ? await supabase.from('path_progress').upsert({ user_id: userId, path_id: pathId, lesson_id: lessonId }, { onConflict: 'user_id,path_id,lesson_id', ignoreDuplicates: true })
    : await supabase.from('path_progress').delete().eq('user_id', userId).eq('path_id', pathId).eq('lesson_id', lessonId)
  if (error) await writeLocalPaths(userId, apply(await readLocalPaths(userId)))
}

export async function issueCertificate(userId: string, pathId: string, score: number) {
  const cert = { score, code: certificateCode(userId, pathId), issuedAt: new Date().toISOString() }
  if (!isLive()) {
    updateDemo((s) => ({ ...s, certificates: { ...s.certificates, [pathId]: cert } }))
    return cert
  }
  const { error } = await supabase
    .from('certificates')
    .upsert({ user_id: userId, path_id: pathId, score, code: cert.code }, { onConflict: 'user_id,path_id' })
  if (error) {
    const local = await readLocalPaths(userId)
    await writeLocalPaths(userId, { ...local, certificates: { ...local.certificates, [pathId]: cert } })
  }
  return cert
}

export async function fetchCertificatesFor(userId: string) {
  if (!isLive()) return userId === DEMO_USER_ID ? demo().certificates : {}
  const { data, error } = await supabase.from('certificates').select('path_id, score, code, issued_at').eq('user_id', userId)
  if (error) return {}
  const out: PathState['certificates'] = {}
  ;(data ?? []).forEach((c) => (out[c.path_id] = { score: Number(c.score), code: c.code, issuedAt: c.issued_at }))
  return out
}

/* ------------------------------------------------------------- creating */

export type NewPost = {
  userId: string
  username: string
  localUri: string
  mimeType?: string | null
  fileName?: string | null
  caption: string
  tags: string[]
}

export async function publishPost(input: NewPost, onStage?: (stage: string) => void): Promise<string> {
  const { userId, localUri, caption, tags } = input
  if (!isLive()) {
    const id = `mine-${Date.now()}`
    let image = 'https://picsum.photos/seed/unfold-mine/800/1000'
    try {
      image = (await VideoThumbnails.getThumbnailAsync(localUri, { time: 500, quality: 0.7 })).uri
    } catch {}
    const post: SkillPost = {
      id,
      userId: DEMO_USER_ID,
      user: input.username,
      image,
      video: localUri,
      caption,
      likes: 0,
      comments: 0,
      tags,
      createdAt: new Date().toISOString(),
    }
    updateDemo((s) => ({ ...s, myPosts: [post, ...s.myPosts] }))
    return id
  }

  const ext = (input.fileName?.split('.').pop() || localUri.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4'
  const mime = input.mimeType || (ext === 'mov' || ext === 'qt' ? 'video/quicktime' : 'video/mp4')
  const stamp = Date.now()
  const videoPath = `${userId}/${stamp}.${ext}`
  const thumbPath = `${userId}/thumbs/${stamp}.jpg`

  onStage?.('Reading video')
  const bytes = await new ExpoFile(localUri).arrayBuffer()
  if (bytes.byteLength === 0) throw new Error('That video file is empty.')

  onStage?.('Uploading video')
  const up = await supabase.storage.from(BUCKET).upload(videoPath, bytes, { contentType: mime, upsert: false })
  fail(up.error, 'Upload failed')

  onStage?.('Making thumbnail')
  let savedThumb: string | null = null
  try {
    const thumb = await VideoThumbnails.getThumbnailAsync(localUri, { time: 500, quality: 0.8 })
    const thumbBytes = await new ExpoFile(thumb.uri).arrayBuffer()
    const t = await supabase.storage.from(BUCKET).upload(thumbPath, thumbBytes, { contentType: 'image/jpeg', upsert: false })
    if (!t.error) savedThumb = thumbPath
  } catch {
    // A post without a thumbnail still works; the feed shows a placeholder.
  }

  onStage?.('Publishing')
  const { data: video, error } = await supabase
    .from('videos')
    .insert({ user_id: userId, caption: caption.trim(), video_path: videoPath, thumb_path: savedThumb, status: 'processing' })
    .select('id')
    .single()
  if (error || !video) {
    await supabase.storage.from(BUCKET).remove([videoPath, ...(savedThumb ? [savedThumb] : [])])
    fail(error ?? { message: 'Could not create the post' }, 'Could not create the post')
  }
  const videoId = video!.id

  const { data: skillRows, error: skillErr } = await supabase.from('skills').select('id, slug').in('slug', tags)
  const rows = skillRows ?? []
  const linkErr = skillErr
    ? skillErr
    : rows.length === 0
      ? { message: 'None of those skills exist in the database.' }
      : (await supabase.from('video_skills').insert(rows.map((s) => ({ video_id: videoId, skill_id: s.id })))).error

  if (linkErr) {
    await supabase.from('videos').delete().eq('id', videoId)
    await supabase.storage.from(BUCKET).remove([videoPath, ...(savedThumb ? [savedThumb] : [])])
    throw new Error(`Could not tag the post: ${linkErr.message}`)
  }

  // Only show the post once its tags are attached, so the feed never sees an untagged post.
  const ready = await supabase.from('videos').update({ status: 'ready' }).eq('id', videoId)
  fail(ready.error, 'Could not publish the post')
  return videoId
}

export async function deleteMyPost(userId: string, post: SkillPost) {
  if (!isLive()) {
    updateDemo((s) => ({ ...s, myPosts: s.myPosts.filter((p) => p.id !== post.id) }))
    return
  }
  const { error } = await supabase.from('videos').delete().eq('id', post.id).eq('user_id', userId)
  if (error && /permission|policy/i.test(error.message)) {
    throw new Error('Your database is missing the delete policy for videos. Apply migration 003, then retry.')
  }
  fail(error, 'Could not delete the post')
  const files = [post.videoPath, post.thumbPath].filter(Boolean) as string[]
  if (files.length > 0) await supabase.storage.from(BUCKET).remove(files)
}

/* --------------------------------------------------------- creator stats */

export async function fetchCreatorStats(userId: string, posts: SkillPost[]) {
  const likes = posts.reduce((s, p) => s + p.likes, 0)
  const comments = posts.reduce((s, p) => s + p.comments, 0)
  if (!isLive()) {
    const views = posts.reduce((s, p) => s + (demo().views[p.id] ?? 0), 0)
    return { posts: posts.length, likes, comments, watchMinutes: Math.round(views / 60), viewers: 0 }
  }
  let watchSeconds = 0
  let viewers = 0
  if (posts.length > 0) {
    const { data, error } = await supabase
      .from('video_views')
      .select('user_id, seconds')
      .in('video_id', posts.map((p) => p.id))
      .limit(5000)
    if (!error) {
      watchSeconds = (data ?? []).reduce((s, r) => s + r.seconds, 0)
      viewers = new Set((data ?? []).map((r) => r.user_id)).size
    }
  }
  return { posts: posts.length, likes, comments, watchMinutes: Math.round(watchSeconds / 60), viewers }
}
