import { useAuth } from '@/context/AuthContext'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { useCallback, useEffect, useState } from 'react'
import { Share } from 'react-native'

export type VideoComment = {
  id: string
  body: string
  created_at: string
  username: string
}

export function useVideoEngagement(videoId: string, initialLikes: number, initialComments: number) {
  const { session } = useAuth()
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [likesCount, setLikesCount] = useState(initialLikes)
  const [commentsCount, setCommentsCount] = useState(initialComments)
  const [comments, setComments] = useState<VideoComment[]>([])
  const [commentsLoading, setCommentsLoading] = useState(false)

  useEffect(() => {
    setLikesCount(initialLikes)
    setCommentsCount(initialComments)
  }, [initialLikes, initialComments])

  useEffect(() => {
    const load = async () => {
      if (!isSupabaseConfigured || !session?.user?.id || !videoId) return

      const [{ data: like }, { data: save }] = await Promise.all([
        supabase
          .from('likes')
          .select('video_id')
          .eq('user_id', session.user.id)
          .eq('video_id', videoId)
          .maybeSingle(),
        supabase
          .from('saves')
          .select('video_id')
          .eq('user_id', session.user.id)
          .eq('video_id', videoId)
          .maybeSingle(),
      ])

      setLiked(Boolean(like))
      setSaved(Boolean(save))
    }

    void load()
  }, [session?.user?.id, videoId])

  const requireUserId = () => {
    const uid = session?.user?.id
    if (!uid) throw new Error('Login required')
    return uid
  }

  const loadComments = useCallback(async () => {
    if (!videoId) return
    setCommentsLoading(true)
    try {
      if (!isSupabaseConfigured) {
        setComments([])
        setCommentsLoading(false)
        return
      }
      const { data, error } = await supabase
        .from('comments')
        .select('id, body, created_at, profiles!comments_user_id_fkey(username)')
        .eq('video_id', videoId)
        .order('created_at', { ascending: false })
        .limit(50)
      if (error) throw error
      const mapped = (data ?? []).map((row: any) => ({
        id: row.id,
        body: row.body,
        created_at: row.created_at,
        username: row.profiles?.username ?? 'user',
      })) as VideoComment[]
      setComments(mapped)
      setCommentsLoading(false)
    } catch {
      setCommentsLoading(false)
    }
  }, [videoId])

  const toggleLike = useCallback(async () => {
    if (!videoId) return

    const next = !liked
    setLiked(next)
    setLikesCount((prev) => Math.max(0, prev + (next ? 1 : -1)))

    if (!isSupabaseConfigured) return

    try {
      const userId = requireUserId()
      if (next) {
        const { error } = await supabase.from('likes').insert({ user_id: userId, video_id: videoId })
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('user_id', userId)
          .eq('video_id', videoId)
        if (error) throw error
      }
    } catch {
      setLiked(!next)
      setLikesCount((prev) => Math.max(0, prev + (next ? -1 : 1)))
      throw new Error('Failed to update like')
    }
  }, [liked, session?.user?.id, videoId])

  const toggleSave = useCallback(async () => {
    if (!videoId) return

    const next = !saved
    setSaved(next)

    if (!isSupabaseConfigured) return

    try {
      const userId = requireUserId()
      if (next) {
        const { error } = await supabase.from('saves').insert({ user_id: userId, video_id: videoId })
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('saves')
          .delete()
          .eq('user_id', userId)
          .eq('video_id', videoId)
        if (error) throw error
      }
    } catch {
      setSaved(!next)
      throw new Error('Failed to update save')
    }
  }, [saved, session?.user?.id, videoId])

  const addComment = useCallback(
    async (body: string) => {
      const comment = body.trim()
      if (!comment) return

      setCommentsCount((prev) => prev + 1)

      if (!isSupabaseConfigured) return

      try {
        const userId = requireUserId()
        const { error } = await supabase
          .from('comments')
          .insert({ user_id: userId, video_id: videoId, body: comment })
        if (error) throw error
        await loadComments()
      } catch {
        setCommentsCount((prev) => Math.max(0, prev - 1))
        throw new Error('Failed to post comment')
      }
    },
    [session?.user?.id, videoId, loadComments]
  )

  const sharePost = useCallback(async () => {
    const deepLink = `unfold://reel/${videoId}`
    await Share.share({
      message: `Check out this learning post on Unfold: ${deepLink}`,
      url: deepLink,
    })
  }, [videoId])

  return {
    liked,
    saved,
    likesCount,
    commentsCount,
    comments,
    commentsLoading,
    loadComments,
    toggleLike,
    toggleSave,
    addComment,
    sharePost,
  }
}
