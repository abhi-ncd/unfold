import { Button, TextField } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function Login() {
  const { liveAvailable, backendReachable, enterDemo } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const offline = !liveAvailable || backendReachable === false
  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim())
  const canSubmit = validEmail && password.length >= 6 && !busy

  const submit = async () => {
    if (!canSubmit) return
    setBusy(true)
    setNotice(null)
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password })
        if (error) throw error
        if (!data.session) {
          setNotice('Check your inbox to confirm your email, then sign in.')
          setMode('signin')
        }
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Try again.'
      Alert.alert(
        mode === 'signin' ? 'Could not sign in' : 'Could not create account',
        /network|fetch|hostname/i.test(msg) ? 'Unfold can’t reach its server right now. You can explore the demo instead.' : msg
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: space.xl, justifyContent: 'center', gap: space.xl }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: space.sm }}>
            <Text style={{ fontFamily: type.hero.fontFamily, fontSize: 52, fontWeight: '700', color: colors.ink, letterSpacing: -1 }}>unfold</Text>
            <Text style={[type.display, { fontSize: 24, lineHeight: 30 }]}>
              Turn scroll time into <Text style={{ color: colors.accent }}>skill time</Text>.
            </Text>
            <Text style={type.bodySoft}>Short skill videos from people learning like you, a practice journal, and paths that take you from curious to certified.</Text>
          </View>

          {offline ? (
            <View style={{ flexDirection: 'row', gap: space.md, backgroundColor: colors.goldSoft, padding: space.md, borderRadius: radius.md }}>
              <Ionicons name="cloud-offline-outline" size={20} color={colors.gold} />
              <Text style={[type.caption, { flex: 1, color: colors.ink }]}>
                {liveAvailable
                  ? 'Unfold’s server isn’t answering right now (the Supabase project may be paused). The demo works offline.'
                  : 'No Supabase keys are set in .env, so only the demo is available.'}
              </Text>
            </View>
          ) : null}

          {liveAvailable ? (
            <View style={{ gap: space.md }}>
              <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="you@example.com" />
              <TextField
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                placeholder="At least 6 characters"
                onSubmitEditing={submit}
              />
              {notice ? <Text style={[type.caption, { color: colors.success }]}>{notice}</Text> : null}
              <Button label={mode === 'signin' ? 'Sign in' : 'Create account'} onPress={submit} disabled={!canSubmit} loading={busy} variant="dark" full />
              <Pressable onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')} style={{ alignSelf: 'center', padding: space.sm }}>
                <Text style={type.caption}>
                  {mode === 'signin' ? 'New here? ' : 'Have an account? '}
                  <Text style={{ color: colors.accent, fontWeight: '700' }}>{mode === 'signin' ? 'Create an account' : 'Sign in'}</Text>
                </Text>
              </Pressable>
            </View>
          ) : null}

          <View style={{ gap: space.sm }}>
            {liveAvailable ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
                <Text style={type.micro}>or</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
              </View>
            ) : null}
            <Button label="Explore the demo" icon="sparkles-outline" variant={offline ? 'primary' : 'secondary'} onPress={() => void enterDemo()} full />
            <Text style={[type.caption, { textAlign: 'center' }]}>Sample creators and posts. Nothing leaves your phone.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
