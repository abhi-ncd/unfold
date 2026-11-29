import { useAuth } from '@/context/AuthContext'
import { recordView } from '@/lib/api'
import { useEffect } from 'react'
import { AppState } from 'react-native'

/**
 * Records how long a post stayed on screen while active. This is the watch-time
 * signal the feed uses for interest detection.
 */
export function useWatchTime(postId: string, active: boolean) {
  const { userId } = useAuth()
  useEffect(() => {
    if (!active || !userId) return
    let started = Date.now()
    const flush = () => {
      const seconds = (Date.now() - started) / 1000
      started = Date.now()
      void recordView(userId, postId, seconds).catch(() => {})
    }
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') flush()
      else started = Date.now()
    })
    return () => {
      sub.remove()
      flush()
    }
  }, [active, postId, userId])
}
