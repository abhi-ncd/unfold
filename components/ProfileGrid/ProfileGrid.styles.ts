import { Dimensions, StyleSheet } from 'react-native'

const size = Dimensions.get('window').width / 3

export const styles = StyleSheet.create({
  image: {
    width: size,
    height: size,
  },
})