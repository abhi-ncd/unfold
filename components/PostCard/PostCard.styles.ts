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
    // requested 4:3 card media ratio
    aspectRatio: 3 / 4,
    backgroundColor: '#111',
  },

  muteChip: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  muteChipText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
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

  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },

  tagChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: '#f7f7f7',
  },

  tagText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: spacing.md,
  },

  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: spacing.md,
    gap: spacing.sm,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
  },

  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.sm,
    minHeight: 88,
    color: '#111',
    textAlignVertical: 'top',
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },

  modalButtonSecondary: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
  },

  modalButtonPrimary: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#111',
    borderRadius: 10,
  },

})