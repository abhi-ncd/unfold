import { useAuth } from '@/context/AuthContext'
import { fetchPathState, issueCertificate, setLessonDone, type PathState } from '@/lib/api'
import { emit } from '@/lib/events'
import { LEARNING_PATHS, type LearningPath } from '@/lib/paths'
import { useCallback } from 'react'
import { useLoader } from './useLoader'

export function pathProgress(path: LearningPath, state: PathState) {
  const done = new Set(state.progress[path.id] ?? [])
  const completed = path.lessons.filter((l) => done.has(l.id)).length
  return {
    completed,
    total: path.lessons.length,
    ratio: path.lessons.length ? completed / path.lessons.length : 0,
    allDone: completed === path.lessons.length,
    certificate: state.certificates[path.id],
    isDone: (lessonId: string) => done.has(lessonId),
  }
}

export function usePaths() {
  const { userId } = useAuth()
  const load = useCallback(
    async (): Promise<PathState> => (userId ? fetchPathState(userId) : { progress: {}, certificates: {} }),
    [userId]
  )
  const { data, loading, refresh, setData } = useLoader<PathState>(load, { progress: {}, certificates: {} }, ['paths'])

  const markLesson = useCallback(
    async (pathId: string, lessonId: string, done: boolean) => {
      if (!userId) throw new Error('Log in to track progress.')
      setData((s) => {
        const list = new Set(s.progress[pathId] ?? [])
        if (done) list.add(lessonId)
        else list.delete(lessonId)
        return { ...s, progress: { ...s.progress, [pathId]: Array.from(list) } }
      })
      await setLessonDone(userId, pathId, lessonId, done)
      emit('paths')
    },
    [userId, setData]
  )

  const earnCertificate = useCallback(
    async (pathId: string, score: number) => {
      if (!userId) throw new Error('Log in to earn certificates.')
      const cert = await issueCertificate(userId, pathId, score)
      setData((s) => ({ ...s, certificates: { ...s.certificates, [pathId]: cert } }))
      emit('paths')
      return cert
    },
    [userId, setData]
  )

  const started = LEARNING_PATHS.filter((p) => (data.progress[p.id]?.length ?? 0) > 0 || data.certificates[p.id])

  return { state: data, loading, refresh, markLesson, earnCertificate, started }
}
