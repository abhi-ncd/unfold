import { SkillField, SkillPicker } from '@/components/SkillPicker'
import VideoPlayer from '@/components/ui/VideoPlayer'
import { Button, Card, TextField } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { publishPost } from '@/lib/api'
import { emit } from '@/lib/events'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import * as DocumentPicker from 'expo-document-picker'
import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ActionSheetIOS, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

type Picked = { uri: string; mimeType?: string | null; fileName?: string | null; durationMs?: number | null }

const MAX_SECONDS = 180

export default function Create() {
  const router = useRouter()
  const { userId, profile, demo } = useAuth()
  const [video, setVideo] = useState<Picked | null>(null)
  const [caption, setCaption] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [stage, setStage] = useState<string | null>(null)

  const busy = stage !== null
  const canPublish = Boolean(video && caption.trim() && tags.length > 0 && !busy)

  const fromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Photos access needed', 'Allow access to your photo library to pick a video, or use Files instead.')
      return
    }
    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], allowsEditing: false, quality: 1, videoMaxDuration: MAX_SECONDS })
      if (res.canceled || !res.assets[0]) return
      const a = res.assets[0]
      if (a.duration && a.duration / 1000 > MAX_SECONDS) {
        Alert.alert('Video too long', 'Keep skill posts under 3 minutes. Trim it in Photos and try again.')
        return
      }
      setVideo({ uri: a.uri, mimeType: a.mimeType, fileName: a.fileName, durationMs: a.duration })
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      Alert.alert('Couldn’t open that video', /PHPhotosErrorDomain|3164/.test(msg) ? 'iOS couldn’t load it from iCloud. Try Files, or download it to the phone first.' : msg)
    }
  }

  const fromFiles = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'video/*', copyToCacheDirectory: true, multiple: false })
    if (res.canceled || !res.assets[0]) return
    const f = res.assets[0]
    setVideo({ uri: f.uri, mimeType: f.mimeType, fileName: f.name })
  }

  const choose = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions({ options: ['Cancel', 'Photo library', 'Files'], cancelButtonIndex: 0 }, (i) => {
        if (i === 1) void fromLibrary()
        if (i === 2) void fromFiles()
      })
      return
    }
    Alert.alert('Add a video', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Photo library', onPress: () => void fromLibrary() },
      { text: 'Files', onPress: () => void fromFiles() },
    ])
  }

  const reset = () => {
    setVideo(null)
    setCaption('')
    setTags([])
  }

  const publish = async () => {
    if (!userId || !video || !canPublish) return
    setStage('Starting')
    try {
      const id = await publishPost(
        { userId, username: profile?.username ?? 'you', localUri: video.uri, mimeType: video.mimeType, fileName: video.fileName, caption, tags },
        setStage
      )
      emit('posts')
      reset()
      router.push(`/reel/${id}`)
    } catch (e) {
      Alert.alert('Post failed', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setStage(null)
    }
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxxl }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 4 }}>
            <Text style={type.display}>Share your practice</Text>
            <Text style={type.bodySoft}>Post a short clip of what you’re working on. Progress beats perfection.</Text>
          </View>

          {video ? (
            <View style={{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.night }}>
              <VideoPlayer uri={video.uri} style={{ width: '100%', aspectRatio: 4 / 5 }} nativeControls isLooping />
              <Pressable
                onPress={choose}
                disabled={busy}
                style={{ position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.overlay, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 }}
              >
                <Ionicons name="swap-horizontal" size={14} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Replace</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={choose}
              style={({ pressed }) => ({
                aspectRatio: 4 / 3,
                borderRadius: radius.xl,
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: colors.border,
                backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
                gap: space.sm,
              })}
            >
              <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="videocam" size={28} color={colors.accent} />
              </View>
              <Text style={type.heading}>Choose a video</Text>
              <Text style={type.caption}>From Photos or Files, up to 3 minutes</Text>
            </Pressable>
          )}

          <TextField label="Caption" value={caption} onChangeText={setCaption} multiline maxLength={300} placeholder="What are you practising? What changed since last time?" />
          <SkillField label="Skills" value={tags} placeholder="Tag up to 3 skills" onPress={() => setPickerOpen(true)} />

          {demo ? (
            <Card tone="gold" style={{ padding: space.md }}>
              <Text style={type.caption}>Demo mode: your post stays on this phone and shows up in your feed and profile.</Text>
            </Card>
          ) : null}

          <Button label={stage ? `${stage}…` : 'Publish'} icon="arrow-up-circle" onPress={publish} disabled={!canPublish} loading={busy} full />
          {video && !busy ? <Button label="Discard" variant="ghost" onPress={reset} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
      <SkillPicker visible={pickerOpen} title="Tag skills" selected={tags} onChange={setTags} onClose={() => setPickerOpen(false)} max={3} />
    </SafeAreaView>
  )
}
