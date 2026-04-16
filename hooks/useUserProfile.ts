import { useCallback, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export type PublicProfile = {
  id: string
  username: string
  bio: string
  avatarUrl: string
  uploads: Array<{ id: string; image: string; video?: string }>
}

export function useUserProfile(username: string | undefined) {
  const [profile, setProfile] = useState<PublicProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!isSupabaseConfigured || !username) return
    setLoading(true)
    setError(null)

    const { data: user, error: userErr } = await supabase
      .from('profiles')
      .select('id, username, bio, avatar_url')
      .ilike('username', username)
      .maybeSingle()

    if (userErr || !user?.id) {
      setProfile(null)
      setError(userErr?.message ?? 'User not found')
      setLoading(false)
      return
    }

    const { data: videos } = await supabase
      .from('videos')
      .select('id, thumb_path, video_path')
      .eq('user_id', user.id)
      .eq('status', 'ready')
      .order('created_at', { ascending: false })
      .limit(24)

    const uploads =
      videos?.map((v) => {
        const image = v.thumb_path
          ? supabase.storage.from('videos').getPublicUrl(v.thumb_path).data.publicUrl
          : `https://picsum.photos/seed/${v.id}/400/400`
        const video = v.video_path
          ? supabase.storage.from('videos').getPublicUrl(v.video_path).data.publicUrl
          : undefined
        return { id: v.id, image, video }
      }) ?? []

    setProfile({
      id: user.id,
      username: user.username,
      bio: user.bio ?? '',
      avatarUrl: user.avatar_url ?? '',
      uploads,
    })
    setLoading(false)
  }, [username])

  const refresh = useMemo(() => load, [load])

  return { profile, loading, error, refresh }
}
