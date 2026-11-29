import { Button, EmptyState, ProgressBar } from '@/components/ui/kit'
import { usePaths, pathProgress } from '@/hooks/usePaths'
import { PASS_MARK, pathById } from '@/lib/paths'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function Quiz() {
  const { pathId } = useLocalSearchParams<{ pathId: string }>()
  const router = useRouter()
  const { state, earnCertificate } = usePaths()
  const path = pathById(pathId)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  if (!path) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <EmptyState icon="help-circle-outline" title="Quiz not found" />
      </SafeAreaView>
    )
  }

  const progress = pathProgress(path, state)
  const total = path.quiz.length
  const finished = answers.length === total
  const correct = answers.filter((a, i) => a === path.quiz[i].answer).length
  const score = total ? correct / total : 0
  const passed = score >= PASS_MARK

  const confirm = () => {
    if (picked === null) return
    setAnswers((a) => [...a, picked])
    setPicked(null)
    setIndex((i) => i + 1)
  }

  const claim = async () => {
    setSaving(true)
    try {
      await earnCertificate(path.id, score)
      router.replace({ pathname: '/certificate/[pathId]', params: { pathId: path.id } })
    } catch (e) {
      Alert.alert('Could not issue certificate', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setSaving(false)
    }
  }

  const retry = () => {
    setAnswers([])
    setIndex(0)
    setPicked(null)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: space.lg, gap: space.md }}>
        <View style={{ flex: 1 }}>
          <ProgressBar value={finished ? 1 : index / total} height={8} />
        </View>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close quiz">
          <Ionicons name="close" size={26} color={colors.inkSoft} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
        {!progress.allDone ? (
          <EmptyState icon="lock-closed-outline" title="Finish every lesson first" body="The quiz unlocks once all lessons in this path are complete." />
        ) : finished ? (
          <View style={{ alignItems: 'center', gap: space.md, paddingTop: space.xxl }}>
            <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: passed ? colors.goldSoft : colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={passed ? 'ribbon' : 'refresh'} size={42} color={passed ? colors.gold : colors.accent} />
            </View>
            <Text style={type.display}>{passed ? 'You passed!' : 'Almost there'}</Text>
            <Text style={[type.bodySoft, { textAlign: 'center' }]}>
              {correct} of {total} correct ({Math.round(score * 100)}%). {passed ? 'Your certificate is ready.' : `You need ${Math.round(PASS_MARK * 100)}% to pass.`}
            </Text>
            {passed ? <Button label="Claim certificate" icon="ribbon" onPress={claim} loading={saving} full /> : <Button label="Try again" icon="refresh" onPress={retry} full />}
          </View>
        ) : (
          <>
            <Text style={type.micro}>
              Question {index + 1} of {total}
            </Text>
            <Text style={type.display}>{path.quiz[index].q}</Text>
            <View style={{ gap: space.sm }}>
              {path.quiz[index].options.map((o, i) => (
                <Pressable
                  key={o}
                  onPress={() => setPicked(i)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: picked === i }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, borderWidth: 2, borderColor: picked === i ? colors.ink : colors.border, backgroundColor: colors.surface }}
                >
                  <Ionicons name={picked === i ? 'radio-button-on' : 'radio-button-off'} size={20} color={picked === i ? colors.ink : colors.inkMuted} />
                  <Text style={[type.body, { flex: 1 }]}>{o}</Text>
                </Pressable>
              ))}
            </View>
            <Button label={index + 1 === total ? 'Finish' : 'Next'} onPress={confirm} disabled={picked === null} full />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
