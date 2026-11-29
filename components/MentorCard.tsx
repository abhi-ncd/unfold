import { useSkills } from '@/context/SkillsContext'
import { pathsForSkill } from '@/lib/paths'
import { type RankingSignals, suggestNextSkills } from '@/lib/ranking'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { Pill } from './ui/kit'

/**
 * The skill mentor from the deck: "Based on what you watch, learn X next."
 * Suggestions come from likes, saves, comments, watch time and stated interests.
 */
export function MentorCard({ signals, practised, compact }: { signals: RankingSignals; practised: string[]; compact?: boolean }) {
  const router = useRouter()
  const { labelForSlug, colorForSlug } = useSkills()
  const picks = suggestNextSkills(signals, practised, compact ? 1 : 3)

  const hasSignal =
    signals.likedIds.length + signals.savedIds.length + signals.commentedIds.length + Object.keys(signals.watchSeconds).length > 0 ||
    signals.primaryInterests.length > 0

  if (!hasSignal || picks.length === 0) return null

  const open = (slug: string) => {
    const path = pathsForSkill(slug)[0]
    if (path) router.push(`/path/${path.id}`)
    else router.push(`/skill/${slug}`)
  }

  if (compact) {
    const p = picks[0]
    return (
      <Pressable
        onPress={() => open(p.slug)}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.plumSoft, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: 9, opacity: pressed ? 0.8 : 1 })}
      >
        <Ionicons name="sparkles" size={15} color={colors.plum} />
        <Text style={{ flex: 1, fontSize: 13, color: colors.plum }} numberOfLines={1}>
          <Text style={{ fontWeight: '800' }}>Learn {labelForSlug(p.slug).toLowerCase()} next</Text>
          {p.because ? ` · close to ${labelForSlug(p.because).toLowerCase()}` : ''}
        </Text>
        <Ionicons name="chevron-forward" size={15} color={colors.plum} />
      </Pressable>
    )
  }

  return (
    <View style={{ backgroundColor: colors.plum, borderRadius: radius.xl, padding: space.lg, gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <Ionicons name="sparkles" size={16} color="#FFD8A8" />
        <Text style={{ color: '#FFD8A8', fontWeight: '800', fontSize: 12, letterSpacing: 0.8 }}>SKILL MENTOR</Text>
      </View>
      {picks.map((p, i) => {
        const hasPath = pathsForSkill(p.slug).length > 0
        return (
          <Pressable
            key={p.slug}
            onPress={() => open(p.slug)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: space.md,
              opacity: pressed ? 0.8 : 1,
              paddingTop: i === 0 ? 0 : space.md,
              borderTopWidth: i === 0 ? 0 : 1,
              borderTopColor: 'rgba(255,255,255,0.12)',
            })}
          >
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colorForSlug(p.slug), alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontWeight: '800', color: colors.ink }}>{labelForSlug(p.slug)[0]}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: '#fff', fontSize: i === 0 ? 18 : 15, fontWeight: '800' }}>
                {i === 0 ? `Learn ${labelForSlug(p.slug).toLowerCase()} next` : labelForSlug(p.slug)}
              </Text>
              <Text style={[type.caption, { color: 'rgba(255,255,255,0.75)' }]}>
                {p.because ? `Close to ${labelForSlug(p.because).toLowerCase()}, which you keep coming back to` : 'Matches what you watch and save'}
              </Text>
            </View>
            {hasPath ? <Pill label="PATH" tone="dark" /> : null}
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.7)" />
          </Pressable>
        )
      })}
    </View>
  )
}
