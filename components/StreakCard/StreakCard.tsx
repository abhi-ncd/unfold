import { Text, View } from 'react-native'
import { styles } from './StreakCard.styles'

export default function StreakCard({ streak }: { streak: number }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>🔥 {streak} Day Streak</Text>
      <Text style={styles.subtitle}>
        Log today’s learning to keep it alive.
      </Text>
    </View>
  )
}