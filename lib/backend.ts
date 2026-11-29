import { isSupabaseConfigured } from './supabase'

/**
 * The app runs in one of two modes:
 * - live: talks to Supabase (needs valid env vars and a reachable project)
 * - demo: everything is local sample data, so the app can be shown offline
 *
 * Demo mode starts on when Supabase isn't configured, and the user can also
 * switch to it from the login screen (for example while the project is paused).
 */
let demo = !isSupabaseConfigured
const listeners = new Set<(demo: boolean) => void>()

export const isLive = () => !demo
export const isDemo = () => demo

export function setDemoMode(next: boolean) {
  const value = next || !isSupabaseConfigured
  if (value === demo) return
  demo = value
  listeners.forEach((fn) => fn(demo))
}

export function onModeChange(fn: (demo: boolean) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** Resolves true when the Supabase project answers within the timeout. */
export async function checkBackendReachable(timeoutMs = 6000): Promise<boolean> {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
  if (!isSupabaseConfigured || !url || !key) return false
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      signal: controller.signal,
    })
    return res.status < 500
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}
