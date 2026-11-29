import { useSkills } from '@/context/SkillsContext'
import { formatMinutes } from '@/lib/dates'
import { colors, radius, space, type } from '@/styles/theme'
import { Text, View } from 'react-native'

/** Seven-day minutes bar chart drawn with plain views (no chart library). */
export function WeekBars({ data }: { data: { key: string; label: string; value: number; isToday: boolean }[] }) {
  const max = Math.max(30, ...data.map((d) => d.value))
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, height: 150 }} accessibilityLabel="Minutes practised over the last seven days">
      {data.map((d) => (
        <View key={d.key} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
          <Text style={{ fontSize: 10, color: colors.inkMuted, fontWeight: '700' }}>{d.value ? formatMinutes(d.value) : ''}</Text>
          <View style={{ width: '100%', height: 100, justifyContent: 'flex-end' }}>
            <View
              style={{
                height: d.value ? Math.max(6, (d.value / max) * 100) : 4,
                borderRadius: 6,
                backgroundColor: d.value ? (d.isToday ? colors.accent : colors.ink) : colors.surfaceAlt,
              }}
            />
          </View>
          <Text style={{ fontSize: 12, fontWeight: d.isToday ? '800' : '600', color: d.isToday ? colors.accent : colors.inkSoft }}>{d.label}</Text>
        </View>
      ))}
    </View>
  )
}

/** Share of practice time per skill as one stacked bar and a legend. */
export function SkillBreakdown({ data }: { data: { slug: string; minutes: number }[] }) {
  const { labelForSlug, colorForSlug } = useSkills()
  const total = data.reduce((s, d) => s + d.minutes, 0)
  if (total === 0) return <Text style={type.caption}>Log a session to see where your time goes.</Text>
  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', height: 14, borderRadius: radius.pill, overflow: 'hidden', gap: 2 }}>
        {data.map((d) => (
          <View key={d.slug} style={{ flex: d.minutes, backgroundColor: colorForSlug(d.slug) }} />
        ))}
      </View>
      {data.slice(0, 6).map((d) => (
        <View key={d.slug} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colorForSlug(d.slug) }} />
          <Text style={[type.body, { flex: 1 }]}>{labelForSlug(d.slug)}</Text>
          <Text style={[type.caption, { fontVariant: ['tabular-nums'] }]}>
            {formatMinutes(d.minutes)} · {Math.round((d.minutes / total) * 100)}%
          </Text>
        </View>
      ))}
    </View>
  )
}
