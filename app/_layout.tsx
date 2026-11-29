import { AuthProvider, useAuth } from '@/context/AuthContext'
import { SkillsProvider } from '@/context/SkillsContext'
import { colors } from '@/styles/theme'
import { DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.accent, card: colors.bg, text: colors.ink, border: colors.border },
}

/** Sends people to login, then onboarding, then the app. */
function Gate() {
  const { loading, userId, profile } = useAuth()
  const segments = useSegments()
  const router = useRouter()
  const top = segments[0] as string | undefined

  useEffect(() => {
    if (loading) return
    const onLogin = top === 'login'
    const onOnboarding = top === 'onboarding'
    if (!userId) {
      if (!onLogin) router.replace('/login')
      return
    }
    if (!profile?.onboarded) {
      if (!onOnboarding) router.replace('/onboarding')
      return
    }
    if (onLogin || onOnboarding) router.replace('/(tabs)')
  }, [loading, userId, profile?.onboarded, top, router])

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, gap: 16 }}>
        <Text style={{ fontFamily: 'Georgia', fontSize: 40, fontWeight: '700', color: colors.ink }}>unfold</Text>
        <ActivityIndicator color={colors.accent} />
      </View>
    )
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="reel/[id]" options={{ animation: 'fade', animationDuration: 180, contentStyle: { backgroundColor: colors.night } }} />
      <Stack.Screen name="plus" options={{ presentation: 'modal' }} />
      <Stack.Screen name="quiz/[pathId]" options={{ presentation: 'modal' }} />
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={theme}>
        <AuthProvider>
          <SkillsProvider>
            <Gate />
            <StatusBar style="dark" />
          </SkillsProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  )
}
