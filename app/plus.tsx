import { Button, Card, Pill } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { saveMyProfile } from '@/lib/api'
import { emit } from '@/lib/events'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const TIERS = [
  {
    name: 'Free',
    tone: 'success' as const,
    lines: ['Unlimited skill reels', 'Personalised feed and skill mentor', 'Practice journal and insights', 'First lessons of every path'],
  },
  {
    name: 'Plus',
    tone: 'plum' as const,
    lines: ['Every lesson in every learning path', 'Final quizzes and verified certificates', 'Progress tracking across paths', 'No ads, ever'],
  },
  {
    name: 'Creators',
    tone: 'gold' as const,
    lines: ['Creator dashboard with watch time', 'Revenue share on paid paths (coming soon)', 'Tips from learners (coming soon)'],
  },
]

/** Unfold Plus. There is no payment integration yet, so this starts a free trial. */
export default function Plus() {
  const router = useRouter()
  const { userId, plus, profile } = useAuth()
  const [busy, setBusy] = useState(false)

  const setTrial = async (days: number | null) => {
    if (!userId) return
    setBusy(true)
    try {
      const until = days ? new Date(Date.now() + days * 86_400_000).toISOString() : null
      await saveMyProfile(userId, { plusUntil: until })
      emit('profile')
      if (days) router.back()
    } catch (e) {
      Alert.alert('Could not update Plus', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.plum }} edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', padding: space.md }}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close">
          <Ionicons name="close" size={26} color="#fff" />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: space.xl, gap: space.xl, paddingTop: 0 }}>
        <View style={{ gap: space.sm }}>
          <Ionicons name="star" size={34} color="#FFD8A8" />
          <Text style={[type.hero, { color: '#fff' }]}>Unfold Plus</Text>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16, lineHeight: 23 }}>
            The fun of short videos with the outcomes of a real course. Go from watching to certified.
          </Text>
        </View>

        {TIERS.map((t) => (
          <Card key={t.name} style={{ gap: space.sm, borderColor: t.name === 'Plus' ? '#FFD8A8' : colors.border, borderWidth: t.name === 'Plus' ? 2 : 1 }}>
            <Pill label={t.name.toUpperCase()} tone={t.tone} />
            {t.lines.map((l) => (
              <View key={l} style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                <Text style={[type.body, { flex: 1 }]}>{l}</Text>
              </View>
            ))}
          </Card>
        ))}

        {plus ? (
          <View style={{ gap: space.sm }}>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: radius.md, padding: space.md }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Plus is active until {new Date(profile!.plusUntil!).toLocaleDateString()}.</Text>
            </View>
            <Button label="End trial" variant="secondary" onPress={() => void setTrial(null)} loading={busy} full />
          </View>
        ) : (
          <View style={{ gap: space.sm }}>
            <Button label="Start 7-day free trial" icon="star" onPress={() => void setTrial(7)} loading={busy} full />
            <Text style={{ color: 'rgba(255,255,255,0.65)', textAlign: 'center', fontSize: 12 }}>No payment needed. Paid plans aren’t available yet.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
