import { Screen } from '@/components/ui/Screen'
import { Button, EmptyState } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { fetchCertificatesFor, fetchProfileByUsername } from '@/lib/api'
import { pathById } from '@/lib/paths'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Share, Text, View } from 'react-native'

type Cert = { score: number; code: string; issuedAt: string }

export default function CertificateScreen() {
  const { pathId, user } = useLocalSearchParams<{ pathId: string; user?: string }>()
  const { userId, profile } = useAuth()
  const { labelForSlug, colorForSlug } = useSkills()
  const [cert, setCert] = useState<Cert | null | undefined>(undefined)
  const [owner, setOwner] = useState<string>(user ?? profile?.username ?? '')
  const path = pathById(pathId)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      let id = userId
      let name = profile?.username ?? ''
      if (user && user !== profile?.username) {
        const other = await fetchProfileByUsername(user)
        id = other?.id
        name = other?.username ?? user
      }
      if (!id) return setCert(null)
      const all = await fetchCertificatesFor(id)
      if (cancelled) return
      setOwner(name)
      setCert(all[pathId] ?? null)
    }
    load().catch(() => setCert(null))
    return () => {
      cancelled = true
    }
  }, [pathId, user, userId, profile?.username])

  if (!path) return <Screen back title=""><EmptyState icon="ribbon-outline" title="Certificate not found" /></Screen>

  return (
    <Screen back title="Certificate">
      {cert === undefined ? (
        <ActivityIndicator color={colors.accent} />
      ) : cert === null ? (
        <EmptyState icon="ribbon-outline" title="No certificate yet" body="Finish every lesson and pass the quiz to earn it." />
      ) : (
        <>
          <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.gold, padding: space.xl, gap: space.lg, alignItems: 'center' }}>
            <View style={{ width: '100%', height: 6, borderRadius: 3, backgroundColor: colorForSlug(path.skill) }} />
            <Text style={[type.micro, { color: colors.gold }]}>Certificate of completion</Text>
            <Ionicons name="ribbon" size={54} color={colors.gold} />
            <Text style={[type.caption, { textAlign: 'center' }]}>This certifies that</Text>
            <Text style={[type.hero, { textAlign: 'center' }]}>{owner}</Text>
            <Text style={[type.caption, { textAlign: 'center' }]}>completed every lesson and passed the final assessment of</Text>
            <Text style={[type.title, { textAlign: 'center' }]}>{path.title}</Text>
            <View style={{ flexDirection: 'row', gap: space.xl }}>
              <View style={{ alignItems: 'center' }}>
                <Text style={type.number}>{Math.round(cert.score * 100)}%</Text>
                <Text style={type.caption}>Score</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={type.number}>{new Date(cert.issuedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
                <Text style={type.caption}>Issued</Text>
              </View>
            </View>
            <Text style={[type.micro, { letterSpacing: 2 }]}>{cert.code}</Text>
            <Text style={[type.caption, { color: colors.inkMuted }]}>Unfold · {labelForSlug(path.skill)}</Text>
          </View>
          <Button
            label="Share"
            icon="share-outline"
            variant="dark"
            full
            onPress={() =>
              void Share.share({ message: `I earned the "${path.title}" certificate on Unfold with ${Math.round(cert.score * 100)}%. Verify: ${cert.code}` })
            }
          />
        </>
      )}
    </Screen>
  )
}
