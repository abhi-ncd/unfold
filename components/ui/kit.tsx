import { colors, radius, shadow, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import type { ComponentProps, ReactNode } from 'react'
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native'

export type IconName = ComponentProps<typeof Ionicons>['name']

/* ---------------------------------------------------------------- Button */

type ButtonProps = {
  label: string
  onPress?: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark'
  size?: 'md' | 'sm'
  icon?: IconName
  loading?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  full?: boolean
}

export function Button({ label, onPress, variant = 'primary', size = 'md', icon, loading, disabled, style, full }: ButtonProps) {
  const palette = {
    primary: { bg: colors.accent, fg: colors.accentInk, border: colors.accent },
    dark: { bg: colors.ink, fg: '#fff', border: colors.ink },
    secondary: { bg: colors.surface, fg: colors.ink, border: colors.border },
    ghost: { bg: 'transparent', fg: colors.ink, border: 'transparent' },
    danger: { bg: colors.surface, fg: colors.danger, border: colors.border },
  }[variant]
  const off = disabled || loading
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: 1,
          borderRadius: radius.pill,
          paddingVertical: size === 'sm' ? 8 : 14,
          paddingHorizontal: size === 'sm' ? 14 : 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: off ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
          alignSelf: full ? 'stretch' : undefined,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={palette.fg} size="small" /> : icon ? <Ionicons name={icon} size={size === 'sm' ? 15 : 18} color={palette.fg} /> : null}
      <Text style={{ color: palette.fg, fontWeight: '700', fontSize: size === 'sm' ? 13 : 15 }}>{label}</Text>
    </Pressable>
  )
}

export function IconButton({
  icon,
  onPress,
  color = colors.ink,
  size = 22,
  label,
  style,
}: {
  icon: IconName
  onPress?: () => void
  color?: string
  size?: number
  label: string
  style?: StyleProp<ViewStyle>
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => [{ padding: 6, opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  )
}

/* ------------------------------------------------------------------ Chip */

export function Chip({
  label,
  selected,
  onPress,
  color,
  icon,
  style,
}: {
  label: string
  selected?: boolean
  onPress?: () => void
  color?: string | null
  icon?: IconName
  style?: StyleProp<ViewStyle>
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 12,
          paddingVertical: 7,
          borderRadius: radius.pill,
          backgroundColor: selected ? colors.ink : colors.surface,
          borderWidth: 1,
          borderColor: selected ? colors.ink : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? '#fff' : colors.ink} /> : null}
      {color && !icon ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} /> : null}
      <Text style={{ color: selected ? '#fff' : colors.ink, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  )
}

/* ---------------------------------------------------------------- Avatar */

const AVATAR_TINTS = ['#FFB59E', '#B9D8C2', '#C9C2EB', '#F6D58E', '#A9CBE8', '#F2B8C6']

export function Avatar({ uri, name, size = 40 }: { uri?: string | null; name: string; size?: number }) {
  const tint = AVATAR_TINTS[(name.charCodeAt(0) || 0) % AVATAR_TINTS.length]
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.surfaceAlt }} contentFit="cover" />
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontWeight: '800', color: colors.ink, fontSize: size * 0.4 }}>{(name[0] ?? '?').toUpperCase()}</Text>
    </View>
  )
}

/* ------------------------------------------------------------ Card, etc. */

export function Card({ children, style, tone = 'surface' }: { children: ReactNode; style?: StyleProp<ViewStyle>; tone?: 'surface' | 'accent' | 'plum' | 'dark' | 'gold' }) {
  const bg = { surface: colors.surface, accent: colors.accentSoft, plum: colors.plumSoft, dark: colors.ink, gold: colors.goldSoft }[tone]
  return (
    <View style={[{ backgroundColor: bg, borderRadius: radius.lg, padding: space.lg, borderWidth: tone === 'surface' ? 1 : 0, borderColor: colors.border }, tone === 'surface' ? null : null, style]}>
      {children}
    </View>
  )
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: space.md }}>
      <Text style={type.title}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={{ color: colors.accent, fontWeight: '700' }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

export function EmptyState({ icon, title, body, action, onAction }: { icon: IconName; title: string; body?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: space.xxxl, paddingHorizontal: space.xl, gap: space.sm }}>
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm }}>
        <Ionicons name={icon} size={26} color={colors.accent} />
      </View>
      <Text style={[type.heading, { textAlign: 'center' }]}>{title}</Text>
      {body ? <Text style={[type.caption, { textAlign: 'center', maxWidth: 300 }]}>{body}</Text> : null}
      {action ? <Button label={action} onPress={onAction} size="sm" style={{ marginTop: space.sm }} /> : null}
    </View>
  )
}

export function ProgressBar({ value, color = colors.accent, height = 6, track = colors.surfaceAlt }: { value: number; color?: string; height?: number; track?: string }) {
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height: '100%', backgroundColor: color, borderRadius: height }} />
    </View>
  )
}

export function Stat({ value, label, onPress }: { value: string | number; label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text style={type.number}>{value}</Text>
      <Text style={type.caption}>{label}</Text>
    </Pressable>
  )
}

/* ------------------------------------------------------------- TextField */

export function TextField({ label, hint, style, ...props }: TextInputProps & { label?: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={type.micro}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.inkMuted}
        {...props}
        style={[
          {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 15,
            color: colors.ink,
            textAlignVertical: props.multiline ? 'top' : 'center',
            minHeight: props.multiline ? 96 : undefined,
          },
          style,
        ]}
      />
      {hint ? <Text style={type.caption}>{hint}</Text> : null}
    </View>
  )
}

/* ------------------------------------------------------------- Segmented */

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, padding: 4 }}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[{ flex: 1, paddingVertical: 9, borderRadius: radius.pill, alignItems: 'center' }, active && { backgroundColor: colors.surface, ...shadow }]}
          >
            <Text style={{ fontWeight: '700', color: active ? colors.ink : colors.inkSoft, fontSize: 13 }}>{o.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function Divider() {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />
}

export function Pill({ label, tone = 'accent', icon }: { label: string; tone?: 'accent' | 'gold' | 'plum' | 'success' | 'dark'; icon?: IconName }) {
  const map = {
    accent: [colors.accentSoft, colors.accent],
    gold: [colors.goldSoft, colors.gold],
    plum: [colors.plumSoft, colors.plum],
    success: [colors.successSoft, colors.success],
    dark: ['rgba(255,255,255,0.16)', '#fff'],
  }[tone]
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: map[0], paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill }}>
      {icon ? <Ionicons name={icon} size={11} color={map[1]} /> : null}
      <Text style={{ color: map[1], fontSize: 11, fontWeight: '800', letterSpacing: 0.4 }}>{label}</Text>
    </View>
  )
}
