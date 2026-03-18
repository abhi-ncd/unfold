import { StyleSheet } from 'react-native'

export const globalStyles = StyleSheet.create({
  // Layout
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },

  container: {
    flex: 1,
    padding: 16,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  // Typography
  title: {
    fontSize: 22,
    fontWeight: '600',
  },

  username: {
    fontWeight: '600',
  },

  mutedText: {
    color: 'gray',
  },

  // Home Post
  card: {
    marginBottom: 25,
  },

  avatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ccc',
    marginRight: 10,
  },

  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ccc',
    marginRight: 15,
  },

  imageSquare: {
    width: '100%',
    aspectRatio: 1,
  },

  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
  },

  leftActions: {
    flexDirection: 'row',
    gap: 15,
  },

  paddingHorizontal: {
    paddingHorizontal: 12,
  },

  paddingVertical: {
    paddingVertical: 8,
  },

  // Grid
  gridTwoCol: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: '#ccc',
    margin: 5,
  },

  gridThreeCol: {
    width: '33%',
    aspectRatio: 1,
    backgroundColor: '#ccc',
    margin: 2,
  },

  // Search
  searchBar: {
    height: 40,
    backgroundColor: '#ddd',
    borderRadius: 8,
    marginBottom: 15,
  },

  // Insights
  cardSoft: {
    backgroundColor: '#f5d6d6',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },

  chart: {
    height: 200,
    backgroundColor: '#ddd',
    borderRadius: 100,
    marginBottom: 20,
  },

  statsBox: {
    height: 120,
    backgroundColor: '#d6f0e0',
    borderRadius: 12,
  },
})