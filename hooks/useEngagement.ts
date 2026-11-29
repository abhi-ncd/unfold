import { useAuth } from '@/context/AuthContext'
import {
  deleteComment as apiDeleteComment,
  fetchComments,
  fetchEngagement,
  postComment,
  setLiked,
  setSaved,
} from '@/lib/api'
import { emit } from '@/lib/events'
import type { PostComment, SkillPost } from '@/lib/learning'
import { useCallback, useEffect, useState } from 'react'
import { Share } from 'react-native'

/** Like, save, comment and share state for one post, with optimistic updates. */
export function useEngagement(post: SkillPost) {
  const { userId, profile } = useAuth()
  const [liked, setLikedState] = useState(false)
  const [saved, setSavedState] = useState(false)
  const [likes, setLikes] = useState(post.likes)
  const [commentCount, setCommentCount] = useState(post.comments)
  const [comments, setComments] = useState<PostComment[]>([])
  const [commentsLoading, setCommentsLoading] = useState(false)

  useEffect(() => {
    setLikes(post.likes)
    setCommentCount(post.comments)
  }, [post.likes, post.comments])

  useEffect(() => {
    let cancelled = false
    fetchEngagement(userId, post.id)
      .then((s) => {
        if (cancelled) return
        setLikedState(s.liked)
        setSavedState(s.saved)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [userId, post.id])

  const requireUser = () => {
    if (!userId) throw new Error('Log in to do that.')
    return userId
  }

  const toggleLike = useCallback(async () => {
    const uid = requireUser()
    const next = !liked
    setLikedState(next)
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)))
    try {
      await setLiked(uid, post.id, next)
      emit('engagement')
    } catch (e) {
      setLikedState(!next)
      setLikes((n) => Math.max(0, n + (next ? -1 : 1)))
      throw e
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liked, userId, post.id])

  const toggleSave = useCallback(async () => {
    const uid = requireUser()
    const next = !saved
    setSavedState(next)
    try {
      await setSaved(uid, post.id, next)
      emit('engagement')
    } catch (e) {
      setSavedState(!next)
      throw e
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved, userId, post.id])

  const loadComments = useCallback(async () => {
    setCommentsLoading(true)
    try {
      const rows = await fetchComments(post.id)
      setComments(rows)
      setCommentCount(Math.max(rows.length, 0))
    } finally {
      setCommentsLoading(false)
    }
  }, [post.id])

  const addComment = useCallback(
    async (body: string) => {
      const uid = requireUser()
      await postComment(uid, profile?.username ?? 'you', post.id, body)
      await loadComments()
      emit('engagement')
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, profile?.username, post.id, loadComments]
  )

  const deleteComment = useCallback(
    async (commentId: string) => {
      const uid = requireUser()
      await apiDeleteComment(uid, post.id, commentId)
      await loadComments()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, post.id, loadComments]
  )

  const share = useCallback(async () => {
    const link = `unfold://reel/${post.id}`
    await Share.share({
      message: `${post.user} on Unfold: "${post.caption}"\n${link}`,
      url: link,
    })
  }, [post.id, post.user, post.caption])

  return {
    liked,
    saved,
    likes,
    commentCount,
    comments,
    commentsLoading,
    toggleLike,
    toggleSave,
    loadComments,
    addComment,
    deleteComment,
    share,
  }
}
