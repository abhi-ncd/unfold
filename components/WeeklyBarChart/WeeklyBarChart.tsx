import { Dimensions, Text, View } from 'react-native'
import { BarChart } from 'react-native-chart-kit'
import { styles } from './WeeklyBarChart.styles'

const screenWidth = Dimensions.get('window').width

export default function WeeklyBarChart({ data }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weekly Exploration</Text>

      <BarChart
        data={{
          labels: data.map((d: any) => d.day),
          datasets: [
            {
              data: data.map((d: any) => d.value),
            },
          ],
        }}
        width={screenWidth - 32}
        height={220}
        yAxisLabel=""
        yAxisSuffix=""
        chartConfig={{
          backgroundColor: '#fff',
          backgroundGradientFrom: '#fff',
          backgroundGradientTo: '#fff',
          decimalPlaces: 0,
          color: () => '#6C5CE7',
          labelColor: () => '#666',
        }}
        style={{
          borderRadius: 16,
        }}
      />
    </View>
  )
}