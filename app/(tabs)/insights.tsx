import AppHeader from '@/components/AppHeader/AppHeader'
import JournalEntry from '@/components/JournalEntry/JournalEntry'
import PieChartCard from '@/components/PieChartCard/PieChartCard'
import StreakCard from '@/components/StreakCard/StreakCard'
import WeeklyBarChart from '@/components/WeeklyBarChart/WeeklyBarChart'
import { ScrollView, View } from 'react-native'

export default function InsightsScreen() {
  const todayData = [
    { label: 'Drums', value: 47, color: '#FF6B6B' },
    { label: 'Guitar', value: 22, color: '#4ECDC4' },
    { label: 'Skateboarding', value: 13, color: '#FFD93D' },
    { label: 'Drawing', value: 8, color: '#6C5CE7' },
    { label: 'Drawing', value: 10, color: '#646464' },
  ]

  const weeklyData = [
    { day: 'Mon', value: 3 },
    { day: 'Tue', value: 5 },
    { day: 'Wed', value: 2 },
    { day: 'Thu', value: 6 },
    { day: 'Fri', value: 4 },
    { day: 'Sat', value: 7 },
    { day: 'Sun', value: 1 },
  ]

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <AppHeader title="Insights" />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <StreakCard streak={42} />
        <JournalEntry onSubmit={() => console.log('Logged')} />
        <PieChartCard data={todayData} />
        <WeeklyBarChart data={weeklyData} />
      </ScrollView>
    </View>
  )
}