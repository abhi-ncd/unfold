import { useAuth } from '@/context/AuthContext'
import { addLog, deleteLog, fetchExplorationToday, fetchLogs } from '@/lib/api'
import { emit } from '@/lib/events'
import { summarize } from '@/lib/insights'
import type { LearningLog } from '@/lib/learning'
import { useCallback, useMemo } from 'react'
import { useLoader } from './useLoader'

type JournalData = { logs: LearningLog[]; exploredToday: number | null }

export function useJournal() {
  const { userId } = useAuth()

  const load = useCallback(async (): Promise<JournalData> => {
    if (!userId) return { logs: [], exploredToday: null }
    const [logs, exploredToday] = await Promise.all([
      fetchLogs(userId),
      fetchExplorationToday(userId).catch(() => null),
    ])
    return { logs, exploredToday }
  }, [userId])

  const { data, loading, error, refresh, setData } = useLoader<JournalData>(
    load,
    { logs: [], exploredToday: null },
    ['journal', 'engagement']
  )

  const add = useCallback(
    async (entry: Omit<LearningLog, 'id' | 'createdAt'>) => {
      if (!userId) throw new Error('Log in to keep a journal.')
      const log = await addLog(userId, entry)
      setData((d) => ({ ...d, logs: [log, ...d.logs.filter((l) => l.id !== log.id)] }))
      emit('journal')
    },
    [userId, setData]
  )

  const remove = useCallback(
    async (id: string) => {
      if (!userId) return
      await deleteLog(userId, id)
      setData((d) => ({ ...d, logs: d.logs.filter((l) => l.id !== id) }))
      emit('journal')
    },
    [userId, setData]
  )

  const summary = useMemo(() => summarize(data.logs), [data.logs])

  return { logs: data.logs, exploredToday: data.exploredToday, summary, loading, error, refresh, add, remove }
}
