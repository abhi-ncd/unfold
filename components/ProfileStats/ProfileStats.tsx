import { Text, View } from 'react-native'
import { styles } from './ProfileStats.styles'

export default function ProfileStats() {
  return (
    <View style={styles.container}>
      <View style={styles.stat}>
        <Text style={styles.number}>42</Text>
        <Text style={styles.label}>Day Streak</Text>
      </View>

      <View style={styles.stat}>
        <Text style={styles.number}>4</Text>
        <Text style={styles.label}>Skills</Text>
      </View>

      <View style={styles.stat}>
        <Text style={styles.number}>128</Text>
        <Text style={styles.label}>Logs</Text>
      </View>
    </View>
  )
}