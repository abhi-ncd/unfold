import { PostGrid } from '@/components/PostGrid'
import { Screen } from '@/components/ui/Screen'
import { Button, Card, EmptyState, Pill, ProgressBar } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { useFeed } from '@/hooks/useFeed'
import { pathProgress, usePaths } from '@/hooks/usePaths'
import { isLessonLocked, pathById } from '@/lib/paths'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'

export default function PathScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { plus } = useAuth()
  const { labelForSlug, colorForSlug } = useSkills()
  const { state } = usePaths()
  const path = pathById(id)
  const { posts } = useFeed(path?.skill ?? 'all')

  if (!path) {
    return (
      <Screen back title="">
        <EmptyState icon="map-outline" title="Path not found" />
      </Screen>
    )
  }

  const p = pathProgress(path, state)
  const next = path.lessons.find((l) => !p.isDone(l.id))
  const nextIndex = next ? path.lessons.indexOf(next) : -1
  const nextLocked = next ? isLessonLocked(path, nextIndex, plus) : false

  return (
    <Screen back title="">
      <View style={{ gap: space.md }}>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colorForSlug(path.skill) }} />
          <Text style={type.micro}>
            {labelForSlug(path.skill)} · {path.level}
          </Text>
          {path.premium ? <Pill label="PLUS" tone="plum" icon="star" /> : <Pill label="FREE" tone="success" />}
        </View>
        <Text style={type.hero}>{path.title}</Text>
        <Text style={type.bodySoft}>{path.tagline}</Text>
        <View style={{ gap: 6 }}>
          <ProgressBar value={p.ratio} height={8} color={p.certificate ? colors.gold : colors.accent} />
          <Text style={type.caption}>
            {p.completed} of {p.total} lessons done
          </Text>
        </View>
        {p.certificate ? (
          <Button label="View your certificate" icon="ribbon" variant="dark" onPress={() => router.push({ pathname: '/certificate/[pathId]', params: { pathId: path.id } })} full />
        ) : p.allDone ? (
          <Button label="Take the final quiz" icon="school" onPress={() => router.push(`/quiz/${path.id}`)} full />
        ) : next ? (
          <Button
            label={nextLocked ? 'Unlock with Unfold Plus' : p.completed === 0 ? 'Start the first lesson' : `Continue: lesson ${nextIndex + 1}`}
            icon={nextLocked ? 'lock-closed' : 'play'}
            onPress={() => (nextLocked ? router.push('/plus') : router.push(`/lesson/${path.id}/${next.id}`))}
            full
          />
        ) : null}
      </View>

      <View style={{ gap: space.sm }}>
        <Text style={type.title}>Lessons</Text>
        {path.lessons.map((l, i) => {
          const done = p.isDone(l.id)
          const locked = isLessonLocked(path, i, plus)
          return (
            <Pressable
              key={l.id}
              onPress={() => (locked ? router.push('/plus') : router.push(`/lesson/${path.id}/${l.id}`))}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space.md, opacity: pressed ? 0.85 : 1 })}
            >
              <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? colors.success : locked ? colors.surfaceAlt : colors.accentSoft }}>
                {done ? <Ionicons name="checkmark" size={18} color="#fff" /> : locked ? <Ionicons name="lock-closed" size={15} color={colors.inkMuted} /> : <Text style={{ fontWeight: '800', color: colors.accent }}>{i + 1}</Text>}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[type.heading, locked && { color: colors.inkMuted }]}>{l.title}</Text>
                <Text style={type.caption}>
                  {l.minutes} min · {l.summary}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />
            </Pressable>
          )
        })}
        <Pressable
          onPress={() => (p.allDone ? router.push(`/quiz/${path.id}`) : undefined)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: p.certificate ? colors.goldSoft : colors.surfaceAlt, borderRadius: radius.md, padding: space.md, opacity: p.allDone ? 1 : 0.7 }}
        >
          <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: p.certificate ? colors.gold : colors.surface }}>
            <Ionicons name="ribbon" size={17} color={p.certificate ? '#fff' : colors.inkMuted} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.heading}>Final quiz and certificate</Text>
            <Text style={type.caption}>{p.certificate ? `Passed with ${Math.round(p.certificate.score * 100)}%` : p.allDone ? `${path.quiz.length} questions · pass mark 70%` : 'Unlocks when every lesson is done'}</Text>
          </View>
        </Pressable>
      </View>

      {path.premium && !plus ? (
        <Card tone="plum" style={{ gap: space.sm }}>
          <Text style={type.heading}>Lessons {path.freeLessons + 1} to {path.lessons.length} need Unfold Plus</Text>
          <Text style={type.caption}>The first {path.freeLessons} lessons are free. Plus unlocks every path and certificate.</Text>
          <Button label="See Unfold Plus" variant="dark" size="sm" onPress={() => router.push('/plus')} />
        </Card>
      ) : null}

      <View style={{ gap: space.md }}>
        <Text style={type.title}>From the community</Text>
        {posts.length === 0 ? (
          <Text style={type.caption}>No {labelForSlug(path.skill).toLowerCase()} posts yet. Share your practice after a lesson.</Text>
        ) : (
          <PostGrid posts={posts.slice(0, 9)} onOpen={(post) => router.push({ pathname: '/reel/[id]', params: { id: post.id, tag: path.skill } })} />
        )}
      </View>
    </Screen>
  )
}
