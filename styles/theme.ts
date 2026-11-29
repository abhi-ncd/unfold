import { Platform, type TextStyle } from 'react-native'

/** Unfold design tokens. Warm paper background, ink text, one confident accent. */
export const colors = {
  bg: '#F6F3EE',
  surface: '#FFFFFF',
  surfaceAlt: '#EFEAE2',
  ink: '#17140F',
  inkSoft: '#5C554C',
  inkMuted: '#9B9388',
  border: '#E5DFD5',
  accent: '#FF5A2C',
  accentInk: '#FFFFFF',
  accentSoft: '#FFE7DD',
  plum: '#3B2A5C',
  plumSoft: '#ECE6F6',
  success: '#1E9A68',
  successSoft: '#DDF3E9',
  danger: '#D6403A',
  gold: '#C9971C',
  goldSoft: '#FBF1D6',
  night: '#0D0C0A',
  overlay: 'rgba(13,12,10,0.55)',
} as const

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const

export const radius = { sm: 8, md: 12, lg: 18, xl: 26, pill: 999 } as const

const display = Platform.select({ ios: 'Georgia', default: 'serif' })

export const type = {
  hero: { fontFamily: display, fontSize: 34, lineHeight: 40, color: colors.ink, fontWeight: '700' },
  display: { fontFamily: display, fontSize: 26, lineHeight: 32, color: colors.ink, fontWeight: '700' },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '800', color: colors.ink, letterSpacing: -0.3 },
  heading: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: colors.ink },
  body: { fontSize: 15, lineHeight: 21, color: colors.ink },
  bodySoft: { fontSize: 15, lineHeight: 21, color: colors.inkSoft },
  caption: { fontSize: 13, lineHeight: 18, color: colors.inkSoft },
  micro: { fontSize: 11, lineHeight: 14, fontWeight: '700', color: colors.inkMuted, letterSpacing: 0.8, textTransform: 'uppercase' },
  number: { fontSize: 24, lineHeight: 28, fontWeight: '800', color: colors.ink, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>

export const shadow = Platform.select({
  ios: { shadowColor: '#2B1E10', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  default: { elevation: 2 },
})!
