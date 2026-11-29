import { useCallback, useEffect, useRef, useState } from 'react'
import { onModeChange } from '@/lib/backend'
import { subscribeDemo } from '@/lib/demoStore'
import { on, type Topic } from '@/lib/events'

/**
 * Loads data with `load`, keeps the last good value, and reloads when any of the
 * given topics change (or demo data changes). Errors are kept, not thrown.
 */
export function useLoader<T>(
  load: () => Promise<T>,
  initial: T,
  topics: Topic[] = [],
  /** Reload whenever demo data changes. The feed turns this off so it doesn't reshuffle under your thumb. */
  watchDemo = true
) {
  const [data, setData] = useState<T>(initial)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const latest = useRef(0)

  const run = useCallback(async () => {
    const ticket = ++latest.current
    setLoading(true)
    try {
      const value = await load()
      if (ticket !== latest.current) return
      setData(value)
      setError(null)
    } catch (e) {
      if (ticket !== latest.current) return
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      if (ticket === latest.current) setLoading(false)
    }
  }, [load])

  useEffect(() => {
    void run()
  }, [run])

  const topicKey = topics.join(',')
  useEffect(() => {
    const offs = topicKey ? topicKey.split(',').map((t) => on(t as Topic, () => void run())) : []
    if (watchDemo) offs.push(subscribeDemo(() => void run()))
    offs.push(onModeChange(() => void run()))
    return () => offs.forEach((off) => off())
  }, [topicKey, run, watchDemo])

  return { data, loading, error, refresh: run, setData }
}
