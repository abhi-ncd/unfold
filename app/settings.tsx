import { SkillField, SkillPicker } from '@/components/SkillPicker'
import { Screen } from '@/components/ui/Screen'
import { Avatar, Button, Card, Divider, Pill, TextField } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { saveMyProfile, uploadAvatar, type Profile } from '@/lib/api'
import { emit } from '@/lib/events'
import { colors, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import Constants from 'expo-constants'
import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'

export default function Settings() {
  const { profile } = useAuth()
  if (!profile) return null
  // Re-mount the form when the saved profile changes so fields start from it.
  return <SettingsForm key={`${profile.id}:${profile.username}:${profile.avatarUrl}`} profile={profile} />
}

function SettingsForm({ profile }: { profile: Profile }) {
  const router = useRouter()
  const { userId, demo, plus, signOut, session } = useAuth()
  const [username, setUsername] = useState(profile.username)
  const [bio, setBio] = useState(profile.bio)
  const [primary, setPrimary] = useState<string[]>(profile.interestsPrimary)
  const [explore, setExplore] = useState<string[]>(profile.interestsExplore)
  const [picker, setPicker] = useState<'primary' | 'explore' | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const dirty =
    (username.trim().toLowerCase() !== profile.username ||
      bio !== profile.bio ||
      primary.join() !== profile.interestsPrimary.join() ||
      explore.join() !== profile.interestsExplore.join())

  const save = async () => {
    if (!userId) return
    if (primary.length === 0) {
      Alert.alert('Pick at least one interest', 'Your feed needs somewhere to start.')
      return
    }
    setSaving(true)
    try {
      await saveMyProfile(userId, { username, bio, interestsPrimary: primary, interestsExplore: explore })
      emit('profile')
      router.back()
    } catch (e) {
      Alert.alert('Not saved', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setSaving(false)
    }
  }

  const pickAvatar = async () => {
    if (!userId) return
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 })
    if (res.canceled || !res.assets[0]) return
    const a = res.assets[0]
    setUploading(true)
    try {
      await uploadAvatar(userId, a.uri, (a.fileName?.split('.').pop() ?? 'jpg').toLowerCase())
      emit('profile')
    } catch (e) {
      Alert.alert('Photo not updated', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setUploading(false)
    }
  }

  const confirmSignOut = () =>
    Alert.alert(demo ? 'Leave the demo?' : 'Sign out?', demo ? 'Your demo posts, journal and progress on this phone will be cleared.' : undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: demo ? 'Leave demo' : 'Sign out', style: 'destructive', onPress: () => void signOut() },
    ])

  return (
    <Screen back title="Settings">
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Pressable onPress={pickAvatar} disabled={uploading} accessibilityLabel="Change profile photo">
          <Avatar uri={profile.avatarUrl} name={profile.username} size={96} />
          <View style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: colors.accent, borderRadius: 16, padding: 7, borderWidth: 3, borderColor: colors.bg }}>
            <Ionicons name={uploading ? 'hourglass-outline' : 'camera'} size={14} color="#fff" />
          </View>
        </Pressable>
        <Text style={type.caption}>{uploading ? 'Uploading…' : 'Tap to change photo'}</Text>
      </View>

      <TextField label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
      <TextField label="Bio" value={bio} onChangeText={setBio} maxLength={140} placeholder="What are you learning?" />
      <SkillField label="Already into" value={primary} placeholder="Pick at least one" onPress={() => setPicker('primary')} />
      <SkillField label="Want to explore" value={explore} placeholder="Optional" onPress={() => setPicker('explore')} />
      <Button label="Save changes" onPress={save} disabled={!dirty} loading={saving} full />

      <Card style={{ gap: space.md }}>
        <Pressable onPress={() => router.push('/plus')} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Ionicons name="star" size={20} color={colors.plum} />
          <View style={{ flex: 1 }}>
            <Text style={type.heading}>Unfold Plus</Text>
            <Text style={type.caption}>
              {plus && profile.plusUntil ? `Active until ${new Date(profile.plusUntil).toLocaleDateString()}` : 'Full learning paths and certificates'}
            </Text>
          </View>
          {plus ? <Pill label="ACTIVE" tone="plum" /> : <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />}
        </Pressable>
        <Divider />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Ionicons name={demo ? 'sparkles-outline' : 'person-outline'} size={20} color={colors.inkSoft} />
          <View style={{ flex: 1 }}>
            <Text style={type.heading}>{demo ? 'Demo mode' : 'Account'}</Text>
            <Text style={type.caption}>{demo ? 'Sample data, saved only on this phone.' : session?.user?.email ?? ''}</Text>
          </View>
        </View>
      </Card>

      <Button label={demo ? 'Leave demo' : 'Sign out'} variant="danger" onPress={confirmSignOut} full />
      <Text style={[type.caption, { textAlign: 'center', color: colors.inkMuted }]}>Unfold {Constants.expoConfig?.version ?? ''}</Text>

      <SkillPicker
        visible={picker !== null}
        title={picker === 'explore' ? 'Want to explore' : 'Already into'}
        selected={picker === 'explore' ? explore : primary}
        onChange={picker === 'explore' ? setExplore : setPrimary}
        onClose={() => setPicker(null)}
        max={8}
      />
    </Screen>
  )
}
