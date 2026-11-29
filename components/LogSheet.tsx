import { useSkills } from '@/context/SkillsContext'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SkillField, SkillPicker } from './SkillPicker'
import { Button, Chip, TextField } from './ui/kit'

const PRESETS = [10, 15, 20, 30, 45, 60, 90]

type Props = {
  visible: boolean
  initialSkill?: string
  initialMinutes?: number
  initialNote?: string
  title?: string
  onClose: () => void
  onSave: (entry: { skill: string; minutes: number; note: string }) => Promise<void>
}

/** Log a practice session: skill, minutes and a short note. */
export function LogSheet(props: Props) {
  return (
    <Modal visible={props.visible} transparent animationType="slide" onRequestClose={props.onClose}>
      {props.visible ? <LogForm {...props} /> : null}
    </Modal>
  )
}

function LogForm({ initialSkill, initialMinutes, initialNote, title = 'Log practice', onClose, onSave }: Props) {
  const insets = useSafeAreaInsets()
  const { labelForSlug } = useSkills()
  const [skill, setSkill] = useState<string[]>(initialSkill ? [initialSkill] : [])
  const [minutes, setMinutes] = useState(initialMinutes && PRESETS.includes(initialMinutes) ? initialMinutes : 20)
  const [custom, setCustom] = useState(initialMinutes && !PRESETS.includes(initialMinutes) ? String(initialMinutes) : '')
  const [note, setNote] = useState(initialNote ?? '')
  const [picker, setPicker] = useState(false)
  const [saving, setSaving] = useState(false)

  const value = custom ? parseInt(custom, 10) || 0 : minutes
  const valid = skill.length === 1 && value > 0 && value <= 600

  const save = async () => {
    if (!valid) return
    setSaving(true)
    try {
      await onSave({ skill: skill[0], minutes: value, note: note.trim() })
      onClose()
    } catch (e) {
      Alert.alert('Not saved', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Pressable style={{ flex: 1, backgroundColor: colors.overlay }} onPress={onClose} accessibilityLabel="Close" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingBottom: Math.max(insets.bottom, space.lg) }}>
          <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }} keyboardShouldPersistTaps="handled">
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[type.title, { flex: 1 }]}>{title}</Text>
              <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close">
                <Ionicons name="close" size={24} color={colors.inkSoft} />
              </Pressable>
            </View>
            <SkillField label="Skill" value={skill} placeholder="What did you practise?" onPress={() => setPicker(true)} />
            <View style={{ gap: 6 }}>
              <Text style={type.micro}>Minutes</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {PRESETS.map((m) => (
                  <Chip
                    key={m}
                    label={`${m}`}
                    selected={!custom && minutes === m}
                    onPress={() => {
                      setCustom('')
                      setMinutes(m)
                    }}
                  />
                ))}
                <TextInput
                  value={custom}
                  onChangeText={(t) => setCustom(t.replace(/[^0-9]/g, '').slice(0, 3))}
                  placeholder="Other"
                  placeholderTextColor={colors.inkMuted}
                  keyboardType="number-pad"
                  style={{ minWidth: 70, borderRadius: radius.pill, borderWidth: 1, borderColor: custom ? colors.ink : colors.border, backgroundColor: colors.surface, paddingHorizontal: 12, paddingVertical: 7, fontSize: 13, fontWeight: '600', color: colors.ink }}
                />
              </View>
            </View>
            <TextField label="Note" value={note} onChangeText={setNote} multiline maxLength={400} placeholder="What did you work on? What will you try next time?" />
            <Button label={valid ? `Save ${value} min of ${labelForSlug(skill[0])}` : 'Save'} onPress={save} disabled={!valid} loading={saving} full />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
      <SkillPicker visible={picker} title="Which skill?" selected={skill} onChange={setSkill} onClose={() => setPicker(false)} single />
    </>
  )
}
