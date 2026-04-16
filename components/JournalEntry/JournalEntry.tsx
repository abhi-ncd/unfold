import { useSkills } from '@/context/SkillsContext'
import { useEffect, useMemo, useState } from 'react'
import { FlatList, Modal, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { type SkillTag } from '../../lib/skillTags'
import { styles } from './JournalEntry.styles'

type JournalPayload = {
  skill: SkillTag
  minutes: number
  note: string
}

export default function JournalEntry({
  onSubmit,
}: {
  onSubmit: (payload: JournalPayload) => void
}) {
  const { skills } = useSkills()
  const [entry, setEntry] = useState('')
  const [skill, setSkill] = useState<SkillTag>('')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [skillQuery, setSkillQuery] = useState('')

  useEffect(() => {
    if (skill || skills.length === 0) return
    setSkill(skills[0].slug)
  }, [skills, skill])
  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase()
    if (!q) return skills
    return skills.filter((s) => s.slug.includes(q) || s.name.toLowerCase().includes(q))
  }, [skills, skillQuery])
  const selectedSkillName = skills.find((s) => s.slug === skill)?.name ?? 'Select skill'

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Log today&apos;s progress</Text>

      <Pressable
        onPress={() => {
          setSkillQuery('')
          setPickerOpen(true)
        }}
        style={styles.skillPicker}
      >
        <Text style={{ color: '#666' }}>{selectedSkillName}</Text>
      </Pressable>

      <TextInput
        placeholder="What did you learn today?"
        placeholderTextColor="#8b8b8b"
        value={entry}
        onChangeText={setEntry}
        style={styles.input}
        multiline
      />

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          if (skill && entry.trim()) {
            onSubmit({ skill, note: entry.trim(), minutes: 30 })
            setEntry('')
          }
        }}
      >
        <Text style={styles.buttonText}>Log Entry</Text>
      </TouchableOpacity>

      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['bottom']}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: 52,
              paddingBottom: 10,
              alignItems: 'flex-end',
            }}
          >
            <Pressable
              onPress={() => setPickerOpen(false)}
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
              const active = skill === item.slug
              return (
                <Pressable
                  onPress={() => setSkill(item.slug)}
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
    </View>
  )
}