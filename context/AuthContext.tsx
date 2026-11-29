import type { Session } from '@supabase/supabase-js'
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fetchMyProfile, hasPlus, type Profile } from '../lib/api'
import { checkBackendReachable, isDemo, onModeChange, setDemoMode } from '../lib/backend'
import { DEMO_USER_ID } from '../lib/demoData'
import { loadDemo, resetDemo, subscribeDemo } from '../lib/demoStore'
import { on } from '../lib/events'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

type AuthContextType = {
  /** True while the stored session and profile load on launch. */
  loading: boolean
  demo: boolean
  /** Supabase session in live mode; null in demo mode. */
  session: Session | null
  /** The signed-in user's id, or the demo user's id in demo mode. */
  userId: string | undefined
  profile: Profile | null
  plus: boolean
  /** null while unknown. */
  backendReachable: boolean | null
  liveAvailable: boolean
  refreshProfile: () => Promise<void>
  enterDemo: () => Promise<void>
  exitDemo: () => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [demo, setDemo] = useState(isDemo())
  const [session, setSession] = useState<Session | null>(null)
  const [sessionLoading, setSessionLoading] = useState(isSupabaseConfigured)
  const [profile, setProfile] = useState<Profile | null>(null)
  /** Which user the current `profile` value belongs to (null until first load finishes). */
  const [profileOwner, setProfileOwner] = useState<string | null>(null)
  const [backendReachable, setBackendReachable] = useState<boolean | null>(null)

  useEffect(() => onModeChange(setDemo), [])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setBackendReachable(false)
      return
    }
    void checkBackendReachable().then(setBackendReachable)
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .catch(() => setSession(null))
      .finally(() => setSessionLoading(false))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setSessionLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = demo ? DEMO_USER_ID : session?.user?.id

  const refreshProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null)
      return
    }
    try {
      if (demo) await loadDemo()
      setProfile(await fetchMyProfile(userId))
    } catch {
      // Keep the last known profile if the network blips.
    } finally {
      setProfileOwner(userId)
    }
  }, [demo, userId])

  useEffect(() => {
    if (!userId) {
      setProfile(null)
      setProfileOwner(null)
      return
    }
    void refreshProfile()
  }, [userId, refreshProfile])

  useEffect(() => on('profile', () => void refreshProfile()), [refreshProfile])
  useEffect(() => (demo ? subscribeDemo(() => void refreshProfile()) : undefined), [demo, refreshProfile])

  const enterDemo = useCallback(async () => {
    await loadDemo()
    setDemoMode(true)
  }, [])

  const exitDemo = useCallback(() => setDemoMode(false), [])

  const signOut = useCallback(async () => {
    if (demo) {
      await resetDemo()
      setDemoMode(false)
      return
    }
    await supabase.auth.signOut()
  }, [demo])

  const value = useMemo<AuthContextType>(
    () => ({
      loading: sessionLoading || (Boolean(userId) && profileOwner !== userId),
      demo,
      session: demo ? null : session,
      userId,
      profile,
      plus: hasPlus(profile),
      backendReachable,
      liveAvailable: isSupabaseConfigured,
      refreshProfile,
      enterDemo,
      exitDemo,
      signOut,
    }),
    [sessionLoading, profileOwner, demo, session, userId, profile, backendReachable, refreshProfile, enterDemo, exitDemo, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
