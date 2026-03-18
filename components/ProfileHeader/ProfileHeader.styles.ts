import { StyleSheet } from 'react-native'

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginRight: 16,
  },

  info: {
    flex: 1,
  },

  username: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },

  bio: {
    color: '#666',
  },
})