import { LogSheet } from '@/components/LogSheet'
import { Screen } from '@/components/ui/Screen'
import { Button, Card, EmptyState } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { useJournal } from '@/hooks/useJournal'
import { pathProgress, usePaths } from '@/hooks/usePaths'
import { isLessonLocked, pathById } from '@/lib/paths'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'

export default function LessonScreen() {
  const { pathId, lessonId } = useLocalSearchParams<{ pathId: string; lessonId: string }>()
  const router = useRouter()
  const { plus } = useAuth()
  const { state, markLesson } = usePaths()
  const journal = useJournal()
  const [checked, setChecked] = useState<Set<number>>(new Set())
  const [logOpen, setLogOpen] = useState(false)
  const path = pathById(pathId)
  const index = path?.lessons.findIndex((l) => l.id === lessonId) ?? -1
  const lesson = index >= 0 ? path!.lessons[index] : undefined

  if (!path || !lesson) {
    return (
      <Screen back title="">
        <EmptyState icon="book-outline" title="Lesson not found" />
      </Screen>
    )
  }
  if (isLessonLocked(path, index, plus)) {
    return (
      <Screen back title="">
        <EmptyState icon="lock-closed-outline" title="This lesson is part of Unfold Plus" body="Start a free trial to unlock every lesson and certificate." action="See Unfold Plus" onAction={() => router.replace('/plus')} />
      </Screen>
    )
  }

  const p = pathProgress(path, state)
  const done = p.isDone(lesson.id)
  const nextLesson = path.lessons[index + 1]

  const finish = async (entry: { skill: string; minutes: number; note: string }) => {
    await journal.add(entry)
    await markLesson(path.id, lesson.id, true)
  }

  const afterDone = () => {
    if (nextLesson && !isLessonLocked(path, index + 1, plus)) router.replace(`/lesson/${path.id}/${nextLesson.id}`)
    else router.back()
  }

  return (
    <Screen back title={`Lesson ${index + 1} of ${path.lessons.length}`}>
      <View style={{ gap: space.sm }}>
        <Text style={type.micro}>{path.title}</Text>
        <Text style={type.display}>{lesson.title}</Text>
        <Text style={type.bodySoft}>{lesson.summary}</Text>
      </View>

      <View style={{ gap: space.sm }}>
        <Text style={type.title}>How to</Text>
        {lesson.steps.map((step, i) => {
          const on = checked.has(i)
          return (
            <Pressable
              key={i}
              onPress={() => setChecked((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n })}
              style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start', backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space.md }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
            >
              <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={on ? colors.success : colors.inkMuted} />
              <Text style={[type.body, { flex: 1 }, on && { color: colors.inkSoft }]}>{step}</Text>
            </Pressable>
          )
        })}
      </View>

      <Card tone="accent" style={{ gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Ionicons name="barbell-outline" size={18} color={colors.accent} />
          <Text style={[type.micro, { color: colors.accent }]}>Practice · {lesson.minutes} min</Text>
        </View>
        <Text style={type.body}>{lesson.practice}</Text>
      </Card>

      {done ? (
        <View style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, justifyContent: 'center' }}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={[type.heading, { color: colors.success }]}>Lesson complete</Text>
          </View>
          {nextLesson ? (
            <Button label="Next lesson" icon="arrow-forward" onPress={afterDone} full />
          ) : p.allDone ? (
            <Button label="Take the final quiz" icon="school" onPress={() => router.replace(`/quiz/${path.id}`)} full />
          ) : (
            <Button label="Back to path" onPress={() => router.back()} full />
          )}
          <Button label="Mark as not done" variant="ghost" onPress={() => void markLesson(path.id, lesson.id, false).catch((e) => Alert.alert('Could not update', e.message))} />
        </View>
      ) : (
        <View style={{ gap: space.sm }}>
          <Button label="I practised: log it and complete" icon="checkmark-done" onPress={() => setLogOpen(true)} full />
          <Button label="Mark complete without logging" variant="ghost" onPress={() => void markLesson(path.id, lesson.id, true).catch((e) => Alert.alert('Could not update', e.message))} />
          <Button label="Post a clip of your practice" icon="videocam-outline" variant="secondary" onPress={() => router.push('/create')} full />
        </View>
      )}

      <LogSheet
        visible={logOpen}
        title="Log this lesson"
        initialSkill={path.skill}
        initialMinutes={lesson.minutes}
        initialNote={`${path.title}: ${lesson.title}`}
        onClose={() => setLogOpen(false)}
        onSave={finish}
      />
    </Screen>
  )
}
