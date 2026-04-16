import { DefaultTheme, ThemeProvider } from '@react-navigation/native'
import { Stack, useRouter, useSegments } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { AuthProvider, useAuth } from '../context/AuthContext'
import { SkillsProvider } from '../context/SkillsContext'
import { supabase } from '../lib/supabase'

function RootNavigator() {
  const { session, loading, enabled } = useAuth()
  const router = useRouter()
  const segments = useSegments()
  const topSegment = segments[0]
  const [checkingOnboarding, setCheckingOnboarding] = useState(false)
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean | null>(null)

  useEffect(() => {
    if (!enabled || loading) return
    let cancelled = false
    if (!session) {
      setOnboardingCompleted(null)
      setCheckingOnboarding(false)
      return
    }
    setCheckingOnboarding(true)
    supabase
      .from('profiles')
      .select('onboarding_completed')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          // If migration/column is missing or fetch fails, don't loop redirects.
          setOnboardingCompleted(true)
          return
        }
        setOnboardingCompleted(Boolean(data?.onboarding_completed))
      })
      .finally(() => {
        if (!cancelled) setCheckingOnboarding(false)
      })
    return () => {
      cancelled = true
    }
  }, [enabled, loading, session?.user?.id, topSegment])

  useEffect(() => {
    if (!enabled || loading) return
    const isOnLogin = topSegment === 'login'
    const isOnOnboarding = topSegment === 'onboarding'

    if (!session) {
      if (!isOnLogin) router.replace('/login')
      return
    }

    if (checkingOnboarding || onboardingCompleted === null) return

    if (!onboardingCompleted && !isOnOnboarding) {
      router.replace('/onboarding')
      return
    }
    if (onboardingCompleted && (isOnLogin || isOnOnboarding)) {
      router.replace('/(tabs)')
    }
  }, [enabled, loading, session, checkingOnboarding, onboardingCompleted, topSegment, router])

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    )
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="dark" />
    </ThemeProvider>
  )
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <SkillsProvider>
        <RootNavigator />
      </SkillsProvider>
    </AuthProvider>
  )
}