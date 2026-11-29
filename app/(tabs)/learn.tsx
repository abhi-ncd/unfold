import { SkillBreakdown, WeekBars } from '@/components/Charts'
import { LogSheet } from '@/components/LogSheet'
import { MentorCard } from '@/components/MentorCard'
import { PathCard } from '@/components/PathCard'
import { Button, Card, EmptyState, SectionTitle } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { useFeed } from '@/hooks/useFeed'
import { useJournal } from '@/hooks/useJournal'
import { usePaths } from '@/hooks/usePaths'
import { formatMinutes, fromDayKey } from '@/lib/dates'
import { groupByDay, minutesByDay, minutesBySkill } from '@/lib/insights'
import type { LearningLog } from '@/lib/learning'
import { LEARNING_PATHS } from '@/lib/paths'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { Alert, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function Learn() {
  const router = useRouter()
  const { plus } = useAuth()
  const { labelForSlug, colorForSlug } = useSkills()
  const journal = useJournal()
  const paths = usePaths()
  const { signals } = useFeed('all')
  const [sheet, setSheet] = useState<{ skill?: string } | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [showAll, setShowAll] = useState(false)

  const s = journal.summary
  const week = useMemo(() => minutesByDay(journal.logs, 7), [journal.logs])
  const bySkill = useMemo(() => minutesBySkill(journal.logs, 30), [journal.logs])
  const groups = useMemo(() => groupByDay(journal.logs), [journal.logs])
  const practised = useMemo(() => Array.from(new Set(journal.logs.map((l) => l.skill))), [journal.logs])
  const started = paths.started
  const others = LEARNING_PATHS.filter((p) => !started.includes(p))

  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([journal.refresh(), paths.refresh()])
    setRefreshing(false)
  }

  const remove = (log: LearningLog) =>
    Alert.alert('Delete this entry?', `${log.minutes} min of ${labelForSlug(log.skill)}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void journal.remove(log.id).catch((e) => Alert.alert('Could not delete', e.message)) },
    ])

  const visibleGroups = showAll ? groups : groups.slice(0, 5)

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: space.lg, gap: space.xxl, paddingBottom: space.xxxl }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[type.display, { flex: 1 }]}>Learn</Text>
          {!plus ? <Button label="Unfold Plus" icon="star" size="sm" variant="secondary" onPress={() => router.push('/plus')} /> : null}
        </View>

        {/* Streak + today */}
        <View style={{ backgroundColor: colors.ink, borderRadius: radius.xl, padding: space.xl, gap: space.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: s.streak > 0 ? colors.accent : 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="flame" size={28} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>
                {s.streak} day{s.streak === 1 ? '' : 's'}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)' }}>
                {s.loggedToday ? 'Streak safe for today. Nice.' : s.streak > 0 ? 'Log today to keep your streak.' : 'Log a session to start a streak.'}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row' }}>
            {[
              ['Today', formatMinutes(s.todayMinutes)],
              ['This week', formatMinutes(s.weekMinutes)],
              ['Explored today', journal.exploredToday === null ? '—' : String(journal.exploredToday)],
            ].map(([label, value]) => (
              <View key={label} style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{value}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{label}</Text>
              </View>
            ))}
          </View>
          <Button label="Log practice" icon="add" onPress={() => setSheet({})} full />
        </View>

        <MentorCard signals={signals} practised={practised} />

        <View>
          <SectionTitle title={started.length > 0 ? 'Your paths' : 'Learning paths'} />
          <View style={{ gap: space.md }}>
            {(started.length > 0 ? started : LEARNING_PATHS.slice(0, 3)).map((p) => (
              <PathCard key={p.id} path={p} state={paths.state} wide />
            ))}
          </View>
          {started.length > 0 && others.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: space.md, marginHorizontal: -space.lg }} contentContainerStyle={{ gap: space.md, paddingHorizontal: space.lg }}>
              {others.map((p) => (
                <PathCard key={p.id} path={p} state={paths.state} />
              ))}
            </ScrollView>
          ) : null}
          {started.length === 0 ? <Button label="See all paths" variant="ghost" onPress={() => router.push('/discover')} /> : null}
        </View>

        <Card>
          <SectionTitle title="This week" />
          <WeekBars data={week} />
        </Card>

        <Card>
          <SectionTitle title="Where your time goes" />
          <Text style={[type.caption, { marginTop: -space.sm, marginBottom: space.md }]}>Last 30 days</Text>
          <SkillBreakdown data={bySkill} />
        </Card>

        <View>
          <SectionTitle title="Journal" />
          {groups.length === 0 ? (
            <EmptyState icon="book-outline" title="Your journal is empty" body="Every session you log builds your streak and shows up here." action="Log your first session" onAction={() => setSheet({})} />
          ) : (
            <View style={{ gap: space.lg }}>
              {visibleGroups.map(([day, logs]) => (
                <View key={day} style={{ gap: space.sm }}>
                  <Text style={type.micro}>
                    {fromDayKey(day).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })} · {formatMinutes(logs.reduce((a, l) => a + l.minutes, 0))}
                  </Text>
                  {logs.map((l) => (
                    <Pressable key={l.id} onLongPress={() => remove(l)} style={{ flexDirection: 'row', gap: space.md, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space.md }}>
                      <View style={{ width: 4, borderRadius: 2, backgroundColor: colorForSlug(l.skill) }} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={type.heading}>
                          {labelForSlug(l.skill)} <Text style={[type.caption, { fontWeight: '600' }]}>· {formatMinutes(l.minutes)}</Text>
                        </Text>
                        {l.note ? <Text style={type.bodySoft}>{l.note}</Text> : null}
                      </View>
                      <Pressable onPress={() => remove(l)} hitSlop={8} accessibilityLabel="Delete entry">
                        <Ionicons name="ellipsis-horizontal" size={18} color={colors.inkMuted} />
                      </Pressable>
                    </Pressable>
                  ))}
                </View>
              ))}
              {groups.length > 5 ? <Button label={showAll ? 'Show less' : `Show all ${groups.length} days`} variant="ghost" onPress={() => setShowAll((v) => !v)} /> : null}
            </View>
          )}
        </View>
      </ScrollView>

      <LogSheet visible={sheet !== null} initialSkill={sheet?.skill} onClose={() => setSheet(null)} onSave={journal.add} />
    </SafeAreaView>
  )
}
