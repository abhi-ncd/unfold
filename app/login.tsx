import { Link } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, Text, TextInput, View } from 'react-native'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const signIn = async () => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase not configured', 'Add your env values in .env first.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) Alert.alert('Login failed', error.message)
  }

  const signUp = async () => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase not configured', 'Add your env values in .env first.')
      return
    }
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({ email, password })
    setLoading(false)
    if (error) {
      Alert.alert('Signup failed', error.message)
      return
    }

    const userId = data.user?.id
    if (!userId) return

    const username = email.split('@')[0].slice(0, 24) || `user_${Date.now()}`
    await supabase.from('profiles').upsert(
      {
        id: userId,
        username,
        onboarding_completed: false,
        interests_primary: [],
        interests_explore: [],
      },
      { onConflict: 'id' }
    )
    Alert.alert('Account created', 'You can now log in.')
  }

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#fff',
        gap: 12,
      }}
    >
      <Text style={{ fontSize: 28, fontWeight: '700' }}>Unfold</Text>
      <Text style={{ color: '#666', marginBottom: 12 }}>
        Learn skills daily. Track real progress.
      </Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={{
          borderWidth: 1,
          borderColor: '#ddd',
          borderRadius: 10,
          padding: 12,
        }}
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{
          borderWidth: 1,
          borderColor: '#ddd',
          borderRadius: 10,
          padding: 12,
        }}
      />

      <Pressable
        onPress={signIn}
        disabled={loading}
        style={{
          backgroundColor: '#111',
          padding: 12,
          borderRadius: 10,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>
          {loading ? 'Please wait...' : 'Log In'}
        </Text>
      </Pressable>

      <Pressable
        onPress={signUp}
        disabled={loading}
        style={{
          borderWidth: 1,
          borderColor: '#ddd',
          padding: 12,
          borderRadius: 10,
          alignItems: 'center',
        }}
      >
        <Text style={{ fontWeight: '700' }}>Create Account</Text>
      </Pressable>

      {!isSupabaseConfigured ? (
        <Link href="/(tabs)" style={{ textAlign: 'center', marginTop: 6, color: '#666' }}>
          Continue in local demo mode
        </Link>
      ) : null}
    </View>
  )
}