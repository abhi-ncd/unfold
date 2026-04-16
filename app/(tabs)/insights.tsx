import AppHeader from '@/components/AppHeader/AppHeader'
import JournalEntry from '@/components/JournalEntry/JournalEntry'
import PieChartCard from '@/components/PieChartCard/PieChartCard'
import StreakCard from '@/components/StreakCard/StreakCard'
import WeeklyBarChart from '@/components/WeeklyBarChart/WeeklyBarChart'
import { useLearningLogs } from '@/hooks/useLearningLogs'
import { useMemo, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native'

export default function InsightsScreen() {
  const { analytics, logs, addLog, loading, refresh } = useLearningLogs()
  const [refreshing, setRefreshing] = useState(false)

  const onRefresh = async () => {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }
  const todayData =
    analytics.todayBySkill.length > 0
      ? analytics.todayBySkill
      : [{ label: 'No data yet', value: 1, color: '#d3d3d3' }]
  const grouped = useMemo(() => {
    const byDay = new Map<string, typeof logs>()
    logs.forEach((log) => {
      const dayKey = new Date(log.createdAt).toISOString().slice(0, 10)
      const arr = byDay.get(dayKey) ?? []
      arr.push(log)
      byDay.set(dayKey, arr)
    })
    return Array.from(byDay.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1))
  }, [logs])

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <AppHeader title="Insights" />

      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {loading ? (
          <View style={{ paddingVertical: 18 }}>
            <ActivityIndicator />
          </View>
        ) : null}
        <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 6 }}>
          Your learning dashboard
        </Text>
        <Text style={{ color: '#666', marginBottom: 12 }}>
          Your exploration updates from what you engage with (likes, comments, saves).
        </Text>

        <StreakCard streak={analytics.streak} />
        <View
          style={{
            backgroundColor: '#F7F7F7',
            borderRadius: 12,
            padding: 12,
            marginBottom: 12,
          }}
        >
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>
            Today: {analytics.todayExplorationActions} exploration actions
          </Text>
          <Text style={{ color: '#666' }}>
            Journal logs still power your streak and weekly learning minutes.
          </Text>
        </View>
        <JournalEntry onSubmit={addLog} />
        <PieChartCard data={todayData} />
        <WeeklyBarChart data={analytics.byDay} />
        <Text style={{ fontWeight: '700', fontSize: 16, marginTop: 8, marginBottom: 8 }}>
          Past entries (calendar view)
        </Text>
        {grouped.length === 0 ? (
          <Text style={{ color: '#666' }}>No entries yet.</Text>
        ) : (
          grouped.map(([day, entries]) => (
            <View
              key={day}
              style={{
                borderWidth: 1,
                borderColor: '#eee',
                borderRadius: 12,
                padding: 12,
                marginBottom: 10,
                backgroundColor: '#fafafa',
              }}
            >
              <Text style={{ fontWeight: '700', marginBottom: 6 }}>
                {new Date(day).toLocaleDateString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
              {entries.map((e) => (
                <View key={e.id} style={{ paddingVertical: 4 }}>
                  <Text style={{ fontWeight: '600' }}>#{e.skill}</Text>
                  <Text style={{ color: '#444' }}>{e.note}</Text>
                </View>
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  )
}