import { useFocusEffect } from '@react-navigation/native'
import { useCallback, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

type ProfileState = {
  username: string
  bio: string
  avatarUrl: string
  streak: number
  skillsCount: number
  logsCount: number
  uploads: Array<{ id: string; image: string; video?: string }>
}

const FALLBACK: ProfileState = {
  username: 'local_user',
  bio: 'Learning skills daily. Keep showing up.',
  avatarUrl: '',
  streak: 0,
  skillsCount: 0,
  logsCount: 0,
  uploads: [],
}

export function useProfile() {
  const [state, setState] = useState<ProfileState>(FALLBACK)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return
    setLoading(true)

    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (!session?.user?.id) {
      setLoading(false)
      return
    }

    const userId = session.user.id

    const [profileRes, videosRes, logsRes, streakRes] = await Promise.all([
      supabase.from('profiles').select('username,bio,avatar_url').eq('id', userId).maybeSingle(),
      supabase
        .from('videos')
        .select('id, thumb_path, video_path')
        .eq('user_id', userId)
        .eq('status', 'ready')
        .order('created_at', { ascending: false })
        .limit(24),
      supabase.from('learning_sessions').select('skill_id, id').eq('user_id', userId).limit(500),
      supabase.rpc('current_streak', { target_user_id: userId }),
    ])

    const logs = logsRes.data ?? []
    const uniqueSkills = new Set(logs.map((log) => log.skill_id))

    let uploads =
      videosRes.data?.map((v) => {
        const image = v.thumb_path
          ? supabase.storage.from('videos').getPublicUrl(v.thumb_path).data.publicUrl
          : `https://picsum.photos/seed/${v.id}/400/400`
        const video = v.video_path
          ? supabase.storage.from('videos').getPublicUrl(v.video_path).data.publicUrl
          : undefined
        return { id: v.id, image, video }
      }) ?? []

    const next: ProfileState = {
      username: profileRes.data?.username ?? FALLBACK.username,
      bio: profileRes.data?.bio ?? FALLBACK.bio,
      avatarUrl: profileRes.data?.avatar_url ?? '',
      streak: typeof streakRes.data === 'number' ? streakRes.data : 0,
      skillsCount: uniqueSkills.size,
      logsCount: logs.length,
      uploads,
    }

    setState(next)
    setLoading(false)
  }, [])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  const hasData = useMemo(() => state.logsCount > 0 || state.skillsCount > 0, [state])

  return { state, loading, hasData, refresh: load }
}

