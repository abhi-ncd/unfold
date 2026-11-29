import { colors, space, type } from '@/styles/theme'
import { useRouter } from 'expo-router'
import type { ReactNode } from 'react'
import { RefreshControl, ScrollView, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { IconButton } from './kit'

type Props = {
  title?: string
  /** Large serif title shown in the scroll content instead of the bar. */
  large?: boolean
  back?: boolean
  right?: ReactNode
  children: ReactNode
  scroll?: boolean
  refreshing?: boolean
  onRefresh?: () => void
  contentStyle?: StyleProp<ViewStyle>
  edges?: ('top' | 'bottom')[]
}

/** Standard page: safe area, header bar with optional back button, scrollable body. */
export function Screen({ title, large, back, right, children, scroll = true, refreshing = false, onRefresh, contentStyle, edges = ['top'] }: Props) {
  const router = useRouter()
  const bar = (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, minHeight: 48, gap: space.xs }}>
      {back ? <IconButton icon="chevron-back" label="Back" onPress={() => router.back()} size={26} /> : null}
      <Text style={[large ? type.display : type.heading, { flex: 1, paddingLeft: back ? 0 : space.sm }]} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  )
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: colors.bg }}>
      {title !== undefined || back || right ? bar : null}
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[{ padding: space.lg, paddingBottom: space.xxxl, gap: space.lg }, contentStyle]}
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} /> : undefined}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  )
}
