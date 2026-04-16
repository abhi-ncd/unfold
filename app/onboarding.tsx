import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { Alert, FlatList, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function OnboardingScreen() {
  const router = useRouter()
  const { session } = useAuth()
  const { skills } = useSkills()
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [primary, setPrimary] = useState<string[]>([])
  const [explore, setExplore] = useState<string[]>([])
  const [skillQuery, setSkillQuery] = useState('')
  const [pickerKind, setPickerKind] = useState<'primary' | 'explore' | null>(null)
  const [saving, setSaving] = useState(false)

  const canSave = useMemo(
    () => username.trim().length >= 3 && primary.length > 0 && !saving,
    [username, primary.length, saving]
  )
  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase()
    if (!q) return skills
    return skills.filter((s) => s.slug.includes(q) || s.name.toLowerCase().includes(q))
  }, [skills, skillQuery])

  const toggle = (slug: string, kind: 'primary' | 'explore') => {
    const set = kind === 'primary' ? setPrimary : setExplore
    set((prev) => (prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug]))
  }
  const selected = pickerKind === 'explore' ? explore : primary
  const toggleInPicker = (slug: string) => {
    if (!pickerKind) return
    toggle(slug, pickerKind)
  }

  const submit = async () => {
    if (!session?.user?.id) return
    if (!canSave) return
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({
        username: username.trim().toLowerCase(),
        bio: bio.trim() || null,
        onboarding_completed: true,
        interests_primary: primary,
        interests_explore: explore,
      })
      .eq('id', session.user.id)
    setSaving(false)
    if (error) {
      Alert.alert('Could not save onboarding', error.message)
      return
    }
    const { data: check } = await supabase
      .from('profiles')
      .select('onboarding_completed')
      .eq('id', session.user.id)
      .maybeSingle()
    if (!check?.onboarding_completed) {
      Alert.alert('Still saving', 'Please tap Continue once more.')
      return
    }
    router.replace('/(tabs)')
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 28 }}>
        <Text style={{ fontSize: 26, fontWeight: '800' }}>Set up your profile</Text>
        <Text style={{ color: '#666' }}>
          Tell us what you are already into and what you want to explore.
        </Text>

        <TextInput
          value={username}
          onChangeText={setUsername}
          placeholder="Username"
          autoCapitalize="none"
          placeholderTextColor="#999"
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, color: '#111' }}
        />
        <TextInput
          value={bio}
          onChangeText={setBio}
          placeholder="Short bio (optional)"
          placeholderTextColor="#999"
          style={{ borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, color: '#111' }}
        />
        <Text style={{ fontWeight: '700', marginTop: 6 }}>Already into</Text>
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

        <Text style={{ fontWeight: '700', marginTop: 6 }}>Want to explore</Text>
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
          onPress={submit}
          disabled={!canSave}
          style={{
            marginTop: 10,
            backgroundColor: '#111',
            opacity: canSave ? 1 : 0.5,
            borderRadius: 10,
            padding: 14,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '700' }}>{saving ? 'Saving...' : 'Continue'}</Text>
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
