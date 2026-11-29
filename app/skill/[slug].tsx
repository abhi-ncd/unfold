import { LogSheet } from '@/components/LogSheet'
import { PathCard } from '@/components/PathCard'
import { PostGrid } from '@/components/PostGrid'
import { Screen } from '@/components/ui/Screen'
import { Button, EmptyState } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { useFeed } from '@/hooks/useFeed'
import { useJournal } from '@/hooks/useJournal'
import { usePaths } from '@/hooks/usePaths'
import { saveMyProfile } from '@/lib/api'
import { emit } from '@/lib/events'
import { pathsForSkill } from '@/lib/paths'
import { NEARBY_SKILLS } from '@/lib/ranking'
import { colors, radius, space, type } from '@/styles/theme'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native'

export default function SkillScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const router = useRouter()
  const { userId, profile } = useAuth()
  const { labelForSlug, colorForSlug } = useSkills()
  const { posts, loading, refresh } = useFeed(slug)
  const { state } = usePaths()
  const [busy, setBusy] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const journal = useJournal()
  const name = labelForSlug(slug)
  const paths = pathsForSkill(slug)
  const following = Boolean(profile?.interestsPrimary.includes(slug) || profile?.interestsExplore.includes(slug))
  const nearby = NEARBY_SKILLS[slug] ?? []

  const toggleInterest = async () => {
    if (!userId || !profile) return
    setBusy(true)
    try {
      const explore = following
        ? profile.interestsExplore.filter((s) => s !== slug)
        : Array.from(new Set([...profile.interestsExplore, slug]))
      const primary = following ? profile.interestsPrimary.filter((s) => s !== slug) : profile.interestsPrimary
      await saveMyProfile(userId, { interestsExplore: explore, interestsPrimary: primary })
      emit('profile')
    } catch (e) {
      Alert.alert('Could not update', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen back title="" onRefresh={refresh} refreshing={false}>
      <View style={{ gap: space.md }}>
        <View style={{ width: 44, height: 8, borderRadius: 4, backgroundColor: colorForSlug(slug) }} />
        <Text style={type.hero}>{name}</Text>
        <Text style={type.bodySoft}>
          {posts.length === 1 ? '1 post' : `${posts.length} posts`} from people practising {name.toLowerCase()}.
        </Text>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Button label={following ? 'In your interests' : 'Add to interests'} icon={following ? 'checkmark' : 'add'} variant={following ? 'secondary' : 'dark'} size="sm" onPress={toggleInterest} loading={busy} />
          <Button label="Log practice" icon="create-outline" variant="secondary" size="sm" onPress={() => setLogOpen(true)} />
        </View>
      </View>

      {paths.length > 0 ? (
        <View style={{ gap: space.md }}>
          <Text style={type.title}>Learn it properly</Text>
          {paths.map((p) => (
            <PathCard key={p.id} path={p} state={state} wide />
          ))}
        </View>
      ) : null}

      <View style={{ gap: space.md }}>
        <Text style={type.title}>Community</Text>
        {loading ? (
          <ActivityIndicator color={colors.accent} />
        ) : posts.length === 0 ? (
          <EmptyState icon="videocam-outline" title={`No ${name.toLowerCase()} posts yet`} body="Post your practice and be the first." action="Post a video" onAction={() => router.push('/create')} />
        ) : (
          <PostGrid posts={posts} onOpen={(p) => router.push({ pathname: '/reel/[id]', params: { id: p.id, tag: slug } })} />
        )}
      </View>

      {nearby.length > 0 ? (
        <View style={{ gap: space.md }}>
          <Text style={type.title}>Nearby skills</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {nearby.map((n) => (
              <Pressable key={n} onPress={() => router.push(`/skill/${n}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colorForSlug(n) }} />
                <Text style={{ fontWeight: '700', color: colors.ink }}>{labelForSlug(n)}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
      <LogSheet visible={logOpen} initialSkill={slug} onClose={() => setLogOpen(false)} onSave={journal.add} />
    </Screen>
  )
}
