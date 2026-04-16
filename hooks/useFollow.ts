import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export function useFollow(targetUserId: string | undefined) {
  const [following, setFollowing] = useState(false)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured || !targetUserId) return
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (!session?.user?.id) {
      setFollowing(false)
      return
    }
    if (session.user.id === targetUserId) {
      setFollowing(false)
      return
    }

    const { data } = await supabase
      .from('follows')
      .select('follower_id')
      .eq('follower_id', session.user.id)
      .eq('following_id', targetUserId)
      .maybeSingle()

    setFollowing(Boolean(data))
  }, [targetUserId])

  useEffect(() => {
    refresh()
  }, [refresh])

  const toggleFollow = useCallback(async () => {
    if (!isSupabaseConfigured || !targetUserId) return
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (!session?.user?.id) return
    if (session.user.id === targetUserId) return

    setLoading(true)
    if (following) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', session.user.id)
        .eq('following_id', targetUserId)
      setFollowing(false)
    } else {
      await supabase.from('follows').insert({
        follower_id: session.user.id,
        following_id: targetUserId,
      })
      setFollowing(true)
    }
    setLoading(false)
  }, [following, targetUserId])

  return { following, loading, toggleFollow, refresh }
}
