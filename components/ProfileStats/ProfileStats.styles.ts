import { StyleSheet } from 'react-native'

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  stat: {
    alignItems: 'center',
    flex: 1,
  },

  number: {
    fontSize: 18,
    fontWeight: '700',
  },

  label: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
})