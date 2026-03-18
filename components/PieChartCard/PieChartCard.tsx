import { Dimensions, Text, View } from 'react-native'
import { PieChart } from 'react-native-chart-kit'
import { styles } from './PieChartCard.styles'

const screenWidth = Dimensions.get('window').width

export default function PieChartCard({ data }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Today's Exploration</Text>

      <PieChart
        data={data.map((item: any) => ({
          name: item.label,
          population: item.value,
          color: item.color,
          legendFontColor: '#333',
          legendFontSize: 12,
        }))}
        width={screenWidth - 32}
        height={220}
        chartConfig={{
          backgroundColor: '#fff',
          backgroundGradientFrom: '#fff',
          backgroundGradientTo: '#fff',
          color: () => '#000',
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
    </View>
  )
}