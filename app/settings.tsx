import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { supabase } from '@/lib/supabase'
import { File as ExpoFile } from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import { Alert, FlatList, Image, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function SettingsScreen() {
  const { session, signOut } = useAuth()
  const { skills } = useSkills()
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [primary, setPrimary] = useState<string[]>([])
  const [explore, setExplore] = useState<string[]>([])
  const [skillQuery, setSkillQuery] = useState('')
  const [pickerKind, setPickerKind] = useState<'primary' | 'explore' | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase()
    if (!q) return skills
    return skills.filter((s) => s.slug.includes(q) || s.name.toLowerCase().includes(q))
  }, [skills, skillQuery])

  useEffect(() => {
    const load = async () => {
      if (!session?.user?.id) return
      const { data } = await supabase
        .from('profiles')
        .select('username,bio,avatar_url,interests_primary,interests_explore')
        .eq('id', session.user.id)
        .maybeSingle()
      if (!data) return
      setUsername(data.username ?? '')
      setBio(data.bio ?? '')
      setAvatarUrl(data.avatar_url ?? '')
      setPrimary(data.interests_primary ?? [])
      setExplore(data.interests_explore ?? [])
    }
    void load()
  }, [session?.user?.id])

  const toggle = (slug: string, kind: 'primary' | 'explore') => {
    const set = kind === 'primary' ? setPrimary : setExplore
    set((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))
  }
  const selected = pickerKind === 'explore' ? explore : primary
  const toggleInPicker = (slug: string) => {
    if (!pickerKind) return
    toggle(slug, pickerKind)
  }

  const save = async () => {
    if (!session?.user?.id) return
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({
        username: username.trim().toLowerCase(),
        bio: bio.trim() || null,
        avatar_url: avatarUrl || null,
        interests_primary: primary,
        interests_explore: explore,
      })
      .eq('id', session.user.id)
    setSaving(false)
    if (error) {
      Alert.alert('Save failed', error.message)
      return
    }
    Alert.alert('Saved', 'Profile settings updated.')
  }

  const pickAvatar = async () => {
    if (!session?.user?.id) return
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    })
    if (result.canceled || !result.assets?.[0]?.uri) return
    const asset = result.assets[0]
    setUploadingAvatar(true)
    try {
      const ext = (asset.fileName?.split('.').pop() || 'jpg').toLowerCase()
      const path = `${session.user.id}/avatars/${Date.now()}.${ext}`
      const bytes = await new ExpoFile(asset.uri).arrayBuffer()
      const contentType = ext === 'png' ? 'image/png' : 'image/jpeg'
      const { error: upErr } = await supabase.storage.from('videos').upload(path, bytes, {
        contentType,
        upsert: true,
      })
      if (upErr) throw upErr
      const url = supabase.storage.from('videos').getPublicUrl(path).data.publicUrl
      const { error: profileErr } = await supabase
        .from('profiles')
        .update({ avatar_url: url })
        .eq('id', session.user.id)
      if (profileErr) throw profileErr
      setAvatarUrl(url)
      Alert.alert('Updated', 'Profile picture updated.')
    } catch (error: any) {
      Alert.alert('Upload failed', error?.message ?? 'Could not update profile picture.')
    } finally {
      setUploadingAvatar(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 28 }}>
        <Pressable onPress={() => router.back()}>
          <Text style={{ fontWeight: '700' }}>Back</Text>
        </Pressable>
        <Text style={{ fontSize: 24, fontWeight: '800' }}>Settings</Text>
        <Text style={{ fontWeight: '700' }}>Profile photo</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={{ width: 64, height: 64, borderRadius: 32 }} />
          ) : (
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#eee' }} />
          )}
          <Pressable
            onPress={pickAvatar}
            disabled={uploadingAvatar}
            style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 }}
          >
            <Text style={{ fontWeight: '700' }}>{uploadingAvatar ? 'Uploading...' : 'Edit profile pic'}</Text>
          </Pressable>
        </View>

        <Text style={{ fontWeight: '700' }}>Username</Text>
        <TextInput
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          placeholder="username"
          placeholderTextColor="#999"
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, color: '#111' }}
        />

        <Text style={{ fontWeight: '700' }}>Bio</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          placeholder="About you"
          placeholderTextColor="#999"
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, color: '#111' }}
        />
        <Text style={{ fontWeight: '700', marginTop: 8 }}>Interests</Text>
        <Pressable
          onPress={() => {
            setPickerKind('primary')
            setSkillQuery('')
          }}
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12 }}
        >
          <Text style={{ color: '#666' }}>
            {primary.length > 0
              ? primary
                  .map((slug) => skills.find((s) => s.slug === slug)?.name ?? slug)
                  .join('  ')
              : 'Pick one or more interests'}
          </Text>
        </Pressable>

        <Text style={{ fontWeight: '700', marginTop: 8 }}>Explore nearby</Text>
        <Pressable
          onPress={() => {
            setPickerKind('explore')
            setSkillQuery('')
          }}
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12 }}
        >
          <Text style={{ color: '#666' }}>
            {explore.length > 0
              ? explore
                  .map((slug) => skills.find((s) => s.slug === slug)?.name ?? slug)
                  .join('  ')
              : 'Optional: pick skills to discover'}
          </Text>
        </Pressable>

        <Pressable
          onPress={save}
          disabled={saving}
          style={{ backgroundColor: '#111', borderRadius: 10, padding: 13, alignItems: 'center' }}
        >
          <Text style={{ color: '#fff', fontWeight: '700' }}>{saving ? 'Saving...' : 'Save settings'}</Text>
        </Pressable>

        <Pressable
          onPress={signOut}
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 13, alignItems: 'center' }}
        >
          <Text style={{ fontWeight: '700' }}>Sign Out</Text>
        </Pressable>
      </ScrollView>
      <Modal visible={pickerKind !== null} animationType="slide" onRequestClose={() => setPickerKind(null)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['bottom']}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: 52,
              paddingBottom: 10,
              flexDirection: 'row',
              justifyContent: 'flex-end',
            }}
          >
            <Pressable
              onPress={() => setPickerKind(null)}
              hitSlop={12}
              style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 8 }}
            >
              <Text style={{ fontWeight: '800' }}>Done</Text>
            </Pressable>
          </View>
          <TextInput
            value={skillQuery}
            onChangeText={setSkillQuery}
            placeholder="Search skills..."
            placeholderTextColor="#666"
            style={{
              marginHorizontal: 16,
              borderWidth: 1,
              borderColor: '#ddd',
              borderRadius: 10,
              padding: 12,
              marginBottom: 10,
              color: '#111',
            }}
          />
          <FlatList
            data={filteredSkills}
            keyExtractor={(item) => item.slug}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
            renderItem={({ item }) => {
              const active = selected.includes(item.slug)
              return (
                <Pressable
                  onPress={() => toggleInPicker(item.slug)}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: '#eee',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontWeight: '600' }}>{item.name}</Text>
                  <Text style={{ color: active ? '#111' : '#999', fontWeight: '800' }}>
                    {active ? 'Selected' : 'Add'}
                  </Text>
                </Pressable>
              )
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  )
}
