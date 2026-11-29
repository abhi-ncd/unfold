import { dayKey, daysAgo, lastNDays } from './dates'
import type { LearningLog } from './learning'

/** Consecutive local days, counting back from today, with at least one log. */
export function computeStreak(logs: LearningLog[], today = new Date()): number {
  const days = new Set(logs.map((l) => dayKey(l.createdAt)))
  let streak = 0
  const cursor = new Date(today)
  cursor.setHours(0, 0, 0, 0)
  // A streak is still alive today if yesterday was logged and today isn't yet.
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  for (let i = 0; i < 365; i += 1) {
    if (!days.has(dayKey(cursor))) break
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function minutesByDay(logs: LearningLog[], days = 7) {
  const totals = new Map<string, number>()
  logs.forEach((l) => {
    const k = dayKey(l.createdAt)
    totals.set(k, (totals.get(k) ?? 0) + l.minutes)
  })
  return lastNDays(days).map((d) => ({
    key: dayKey(d),
    label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
    value: totals.get(dayKey(d)) ?? 0,
    isToday: dayKey(d) === dayKey(new Date()),
  }))
}

export function minutesBySkill(logs: LearningLog[], sinceDays = 30) {
  const since = daysAgo(sinceDays - 1).getTime()
  const totals = new Map<string, number>()
  logs.forEach((l) => {
    if (new Date(l.createdAt).getTime() < since) return
    totals.set(l.skill, (totals.get(l.skill) ?? 0) + l.minutes)
  })
  return Array.from(totals.entries())
    .map(([slug, minutes]) => ({ slug, minutes }))
    .sort((a, b) => b.minutes - a.minutes)
}

export function groupByDay(logs: LearningLog[]) {
  const groups = new Map<string, LearningLog[]>()
  logs.forEach((l) => {
    const k = dayKey(l.createdAt)
    groups.set(k, [...(groups.get(k) ?? []), l])
  })
  return Array.from(groups.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1))
}

export function summarize(logs: LearningLog[]) {
  const todayKey = dayKey(new Date())
  const weekStart = daysAgo(6).getTime()
  const today = logs.filter((l) => dayKey(l.createdAt) === todayKey)
  const week = logs.filter((l) => new Date(l.createdAt).getTime() >= weekStart)
  return {
    streak: computeStreak(logs),
    loggedToday: today.length > 0,
    todayMinutes: today.reduce((s, l) => s + l.minutes, 0),
    weekMinutes: week.reduce((s, l) => s + l.minutes, 0),
    totalMinutes: logs.reduce((s, l) => s + l.minutes, 0),
    skillsPractised: new Set(logs.map((l) => l.skill)).size,
  }
}
