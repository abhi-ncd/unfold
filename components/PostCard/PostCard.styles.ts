import { StyleSheet } from 'react-native'
import { colors } from '../../styles/colors'
import { spacing } from '../../styles/spacing'
import { typography } from '../../styles/typography'

export const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.xl,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.muted,
    marginRight: spacing.sm,
  },

  username: typography.username,

  image: {
    width: '100%',
    aspectRatio: 1,
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
  },

  leftActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },

  likes: {
    fontWeight: '600',
    paddingHorizontal: spacing.md,
  },

  caption: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },

  comments: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    color: colors.textSecondary,
  },
})