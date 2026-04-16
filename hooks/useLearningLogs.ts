import { useSkills } from '@/context/SkillsContext'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { LearningLog, skillLabelForSlug, type SkillTag } from '../lib/learning'
import { safeStorage } from '../lib/safeStorage'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const STORAGE_KEY = 'unfold.learning.logs.v1'

const isSameDay = (dateA: Date, dateB: Date) =>
  dateA.getFullYear() === dateB.getFullYear() &&
  dateA.getMonth() === dateB.getMonth() &&
  dateA.getDate() === dateB.getDate()

const safeParseLogs = (value: string | null): LearningLog[] => {
  if (!value) return []
  try {
    const parsed = JSON.parse(value) as LearningLog[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function useLearningLogs() {
  const { skills } = useSkills()
  const [logs, setLogs] = useState<LearningLog[]>([])
  const [loading, setLoading] = useState(true)
  const [todayExplorationBySkill, setTodayExplorationBySkill] = useState<
    Array<{ label: string; value: number; color: string }>
  >([])
  const [todayExplorationActions, setTodayExplorationActions] = useState(0)
  const [weeklyExplorationByDay, setWeeklyExplorationByDay] = useState<
    Array<{ day: string; value: number }>
  >([])

  const loadExploration = useCallback(
    async (userId: string) => {
      const start = new Date()
      start.setHours(0, 0, 0, 0)
      const sinceIso = start.toISOString()

      const [likesRes, commentsRes, savesRes] = await Promise.all([
        supabase.from('likes').select('video_id, created_at').eq('user_id', userId).gte('created_at', sinceIso),
        supabase
          .from('comments')
          .select('video_id, created_at')
          .eq('user_id', userId)
          .gte('created_at', sinceIso),
        supabase.from('saves').select('video_id, created_at').eq('user_id', userId).gte('created_at', sinceIso),
      ])

      const likedIds = (likesRes.data ?? []).map((r: any) => r.video_id)
      const commentIds = (commentsRes.data ?? []).map((r: any) => r.video_id)
      const savedIds = (savesRes.data ?? []).map((r: any) => r.video_id)
      const actionCount = likedIds.length + commentIds.length + savedIds.length
      setTodayExplorationActions(actionCount)

      const toDayKey = (iso: string) => new Date(iso).toISOString().slice(0, 10)
      const dayScore = new Map<string, number>()
      ;(likesRes.data ?? []).forEach((r: any) =>
        dayScore.set(toDayKey(r.created_at), (dayScore.get(toDayKey(r.created_at)) ?? 0) + 1)
      )
      ;(commentsRes.data ?? []).forEach((r: any) =>
        dayScore.set(toDayKey(r.created_at), (dayScore.get(toDayKey(r.created_at)) ?? 0) + 2)
      )
      ;(savesRes.data ?? []).forEach((r: any) =>
        dayScore.set(toDayKey(r.created_at), (dayScore.get(toDayKey(r.created_at)) ?? 0) + 2)
      )

      const now = new Date()
      const byDay = Array.from({ length: 7 }, (_, index) => {
        const dayDate = new Date()
        dayDate.setDate(now.getDate() - (6 - index))
        const key = dayDate.toISOString().slice(0, 10)
        return {
          day: dayDate.toLocaleDateString('en-US', { weekday: 'short' }),
          value: dayScore.get(key) ?? 0,
        }
      })
      setWeeklyExplorationByDay(byDay)

      const interactedIds = Array.from(new Set([...likedIds, ...commentIds, ...savedIds]))
      if (interactedIds.length === 0) {
        setTodayExplorationBySkill([])
        setWeeklyExplorationByDay(
          Array.from({ length: 7 }, (_, index) => {
            const dayDate = new Date()
            dayDate.setDate(new Date().getDate() - (6 - index))
            return {
              day: dayDate.toLocaleDateString('en-US', { weekday: 'short' }),
              value: 0,
            }
          })
        )
        return
      }

      const { data: feedRows } = await supabase
        .from('feed_view')
        .select('video_id, skill_slugs')
        .in('video_id', interactedIds)

      const scoreBySkill = new Map<string, number>()
      ;(feedRows ?? []).forEach((row: any) => {
        const rowSkills = row.skill_slugs ?? []
        const rowScore =
          (likedIds.includes(row.video_id) ? 1 : 0) +
          (commentIds.includes(row.video_id) ? 2 : 0) +
          (savedIds.includes(row.video_id) ? 2 : 0)
        rowSkills.forEach((slug: string) => {
          scoreBySkill.set(slug, (scoreBySkill.get(slug) ?? 0) + rowScore)
        })
      })

      const mapped = Array.from(scoreBySkill.entries())
        .map(([slug, value]) => {
          const row = skills.find((s) => s.slug === slug)
          return {
            label: row?.name ?? skillLabelForSlug(slug, skills),
            value,
            color: row?.color ?? '#999999',
          }
        })
        .sort((a, b) => b.value - a.value)
      setTodayExplorationBySkill(mapped)
    },
    [skills]
  )

  const loadLogs = useCallback(async () => {
    if (isSupabaseConfigured) {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session?.user?.id) {
        const { data } = await supabase
          .from('learning_sessions')
          .select('id, skill_id, minutes, note, created_at')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(200)

        const mapped =
          data?.map((row) => ({
            id: row.id,
            skill: row.skill_id as SkillTag,
            minutes: row.minutes,
            note: row.note ?? '',
            createdAt: row.created_at,
          })) ?? []
        setLogs(mapped)
        await loadExploration(session.user.id)
        setLoading(false)
        return
      }
    }

    const raw = await safeStorage.getItem(STORAGE_KEY)
    setLogs(safeParseLogs(raw))
    setTodayExplorationBySkill([])
    setTodayExplorationActions(0)
    setWeeklyExplorationByDay(
      Array.from({ length: 7 }, (_, index) => {
        const dayDate = new Date()
        dayDate.setDate(new Date().getDate() - (6 - index))
        return {
          day: dayDate.toLocaleDateString('en-US', { weekday: 'short' }),
          value: 0,
        }
      })
    )
    setLoading(false)
  }, [loadExploration])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  const addLog = useCallback(async (payload: Omit<LearningLog, 'id' | 'createdAt'>) => {
    if (isSupabaseConfigured) {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session?.user?.id) {
        const { data, error } = await supabase
          .from('learning_sessions')
          .insert({
            user_id: session.user.id,
            skill_id: payload.skill,
            minutes: payload.minutes,
            note: payload.note,
          })
          .select('id, skill_id, minutes, note, created_at')
          .single()

        if (!error && data) {
          setLogs((prev) => [
            {
              id: data.id,
              skill: data.skill_id as SkillTag,
              minutes: data.minutes,
              note: data.note ?? '',
              createdAt: data.created_at,
            },
            ...prev,
          ])
          return
        }
      }
    }

    const newLog: LearningLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      ...payload,
    }
    const next = [newLog, ...logs]
    setLogs(next)
    await safeStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }, [logs])

  const analytics = useMemo(() => {
    const now = new Date()
    const today = logs.filter((log) => isSameDay(new Date(log.createdAt), now))

    const todayBySkill = todayExplorationBySkill

    const byDay = weeklyExplorationByDay

    let streak = 0
    for (let i = 0; i < 365; i += 1) {
      const checkDate = new Date()
      checkDate.setDate(now.getDate() - i)
      const hasLogOnDate = logs.some((log) => isSameDay(new Date(log.createdAt), checkDate))
      if (!hasLogOnDate) break
      streak += 1
    }

    const todayMinutes = today.reduce((sum, log) => sum + log.minutes, 0)
    return { todayBySkill, byDay, streak, todayMinutes, todayExplorationActions }
  }, [logs, todayExplorationBySkill, todayExplorationActions, weeklyExplorationByDay])

  return { logs, loading, addLog, analytics, refresh: loadLogs }
}

