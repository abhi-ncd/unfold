import { StyleSheet } from 'react-native'
import { colors } from '../../styles/colors'
import { spacing } from '../../styles/spacing'
import { typography } from '../../styles/typography'

export const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 16,
  },

  title: {
    ...typography.title,
    marginBottom: spacing.md,
  },
})