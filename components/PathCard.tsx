import { useSkills } from '@/context/SkillsContext'
import type { PathState } from '@/lib/api'
import { type LearningPath } from '@/lib/paths'
import { pathProgress } from '@/hooks/usePaths'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { Pill, ProgressBar } from './ui/kit'

export function PathCard({ path, state, wide }: { path: LearningPath; state: PathState; wide?: boolean }) {
  const router = useRouter()
  const { colorForSlug, labelForSlug } = useSkills()
  const p = pathProgress(path, state)
  const minutes = path.lessons.reduce((s, l) => s + l.minutes, 0)
  return (
    <Pressable
      onPress={() => router.push(`/path/${path.id}`)}
      style={({ pressed }) => ({
        width: wide ? undefined : 260,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        opacity: pressed ? 0.9 : 1,
      })}
    >
      <View style={{ height: 6, backgroundColor: colorForSlug(path.skill) }} />
      <View style={{ padding: space.lg, gap: space.sm }}>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <Text style={type.micro}>{labelForSlug(path.skill)}</Text>
          <Text style={type.micro}>·</Text>
          <Text style={type.micro}>{path.level}</Text>
          <View style={{ flex: 1 }} />
          {p.certificate ? <Pill label="CERTIFIED" tone="gold" icon="ribbon" /> : path.premium ? <Pill label="PLUS" tone="plum" icon="star" /> : <Pill label="FREE" tone="success" />}
        </View>
        <Text style={type.heading} numberOfLines={2}>
          {path.title}
        </Text>
        <Text style={type.caption} numberOfLines={2}>
          {path.tagline}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xs }}>
          <View style={{ flex: 1 }}>
            <ProgressBar value={p.ratio} color={p.certificate ? colors.gold : colors.accent} />
          </View>
          <Text style={[type.caption, { fontVariant: ['tabular-nums'] }]}>
            {p.completed}/{p.total}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name="time-outline" size={13} color={colors.inkMuted} />
          <Text style={[type.caption, { color: colors.inkMuted }]}>
            {path.lessons.length} lessons · {minutes} min practice
          </Text>
        </View>
      </View>
    </Pressable>
  )
}
