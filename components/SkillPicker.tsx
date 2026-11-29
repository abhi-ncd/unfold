import { useSkills } from '@/context/SkillsContext'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useMemo, useState } from 'react'
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button, Chip } from './ui/kit'

type Props = {
  visible: boolean
  title: string
  selected: string[]
  onChange: (next: string[]) => void
  onClose: () => void
  /** Single choice closes on pick. */
  single?: boolean
  max?: number
}

/** Searchable chip grid for picking skills. Replaces four near-identical list modals. */
export function SkillPicker({ visible, title, selected, onChange, onClose, single, max }: Props) {
  const { skills } = useSkills()
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? skills.filter((s) => s.name.toLowerCase().includes(q) || s.slug.includes(q)) : skills
  }, [skills, query])

  const toggle = (slug: string) => {
    if (single) {
      onChange([slug])
      onClose()
      return
    }
    if (selected.includes(slug)) onChange(selected.filter((s) => s !== slug))
    else if (!max || selected.length < max) onChange([...selected, slug])
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.bg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: space.lg, paddingBottom: space.sm }}>
          <View style={{ flex: 1 }}>
            <Text style={type.title}>{title}</Text>
            {!single ? (
              <Text style={type.caption}>
                {selected.length} selected{max ? ` of ${max}` : ''}
              </Text>
            ) : null}
          </View>
          <Button label="Done" size="sm" variant="dark" onPress={onClose} />
        </View>
        <View
          style={{
            marginHorizontal: space.lg,
            marginBottom: space.md,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: colors.surface,
            borderRadius: radius.pill,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 14,
          }}
        >
          <Ionicons name="search" size={16} color={colors.inkMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search 70 skills"
            placeholderTextColor={colors.inkMuted}
            autoCorrect={false}
            style={{ flex: 1, paddingVertical: 11, fontSize: 15, color: colors.ink }}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.inkMuted} />
            </Pressable>
          ) : null}
        </View>
        <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: space.lg, paddingBottom: space.xxxl }} keyboardShouldPersistTaps="handled">
          {filtered.map((s) => (
            <Chip key={s.slug} label={s.name} color={s.color} selected={selected.includes(s.slug)} onPress={() => toggle(s.slug)} />
          ))}
          {filtered.length === 0 ? <Text style={type.caption}>No skill matches “{query}”.</Text> : null}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}

/** A field-like button that shows the chosen skills and opens the picker. */
export function SkillField({ label, value, placeholder, onPress }: { label?: string; value: string[]; placeholder: string; onPress: () => void }) {
  const { skills } = useSkills()
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={type.micro}>{label}</Text> : null}
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: 12,
          minHeight: 48,
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 6,
          alignItems: 'center',
          opacity: pressed ? 0.85 : 1,
        })}
      >
        {value.length === 0 ? (
          <Text style={{ color: colors.inkMuted, fontSize: 15, flex: 1 }}>{placeholder}</Text>
        ) : (
          value.map((slug) => {
            const s = skills.find((x) => x.slug === slug)
            return <Chip key={slug} label={s?.name ?? slug} color={s?.color} />
          })
        )}
        <Ionicons name="add-circle" size={20} color={colors.accent} style={{ marginLeft: 'auto' }} />
      </Pressable>
    </View>
  )
}
