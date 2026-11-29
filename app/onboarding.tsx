import { SkillField, SkillPicker } from '@/components/SkillPicker'
import { Button, TextField } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { saveMyProfile, USERNAME_RULE } from '@/lib/api'
import { emit } from '@/lib/events'
import { colors, space, type } from '@/styles/theme'
import { useState } from 'react'
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function Onboarding() {
  const { profile, userId } = useAuth()
  return <OnboardingForm key={profile?.id ?? userId ?? 'none'} />
}

function OnboardingForm() {
  const { userId, profile, refreshProfile, demo, signOut } = useAuth()
  // Start from whatever profile exists (e.g. an auto-generated username) so people can just tweak it.
  const [username, setUsername] = useState(profile && !(demo && profile.username === 'you') ? profile.username : '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [primary, setPrimary] = useState<string[]>(profile?.interestsPrimary ?? [])
  const [explore, setExplore] = useState<string[]>(profile?.interestsExplore ?? [])
  const [picker, setPicker] = useState<'primary' | 'explore' | null>(null)
  const [saving, setSaving] = useState(false)

  const clean = username.trim().toLowerCase()
  const usernameOk = USERNAME_RULE.test(clean)
  const canSave = usernameOk && primary.length > 0 && !saving

  const submit = async () => {
    if (!userId || !canSave) return
    setSaving(true)
    try {
      await saveMyProfile(userId, {
        username: clean,
        bio,
        interestsPrimary: primary,
        interestsExplore: explore.filter((s) => !primary.includes(s)),
        onboarded: true,
      })
      await refreshProfile()
      emit('profile')
    } catch (e) {
      Alert.alert('Could not save', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: space.xl, gap: space.xl }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: space.sm }}>
            <Text style={type.micro}>Step 1 of 1</Text>
            <Text style={type.display}>Make Unfold yours</Text>
            <Text style={type.bodySoft}>Pick a name and tell us what you’re into. Your feed and skill mentor start from this, then learn from what you watch.</Text>
          </View>

          <TextField
            label="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="e.g. riff.learner"
            hint={username && !usernameOk ? '3 to 24 characters: letters, numbers, dots and underscores.' : undefined}
          />
          <TextField label="Bio (optional)" value={bio} onChangeText={setBio} placeholder="Learning guitar and photography" maxLength={140} />
          <SkillField label="Already into" value={primary} placeholder="Pick at least one" onPress={() => setPicker('primary')} />
          <SkillField label="Want to explore (optional)" value={explore} placeholder="Skills you’re curious about" onPress={() => setPicker('explore')} />

          <Button label="Start learning" onPress={submit} disabled={!canSave} loading={saving} full />
          <Button label={demo ? 'Leave demo' : 'Sign out'} variant="ghost" onPress={() => void signOut()} />
        </ScrollView>
      </KeyboardAvoidingView>
      <SkillPicker
        visible={picker !== null}
        title={picker === 'explore' ? 'Want to explore' : 'Already into'}
        selected={picker === 'explore' ? explore : primary}
        onChange={picker === 'explore' ? setExplore : setPrimary}
        onClose={() => setPicker(null)}
        max={8}
      />
    </SafeAreaView>
  )
}
