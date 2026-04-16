import AppHeader from '@/components/AppHeader/AppHeader'
import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { base64ToArrayBuffer } from '@/lib/base64ToArrayBuffer'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { ResizeMode, Video } from 'expo-av'
import * as DocumentPicker from 'expo-document-picker'
import { File as ExpoFile } from 'expo-file-system'
import * as FileSystem from 'expo-file-system/legacy'
import * as ImagePicker from 'expo-image-picker'
import * as MediaLibrary from 'expo-media-library'
import * as VideoThumbnails from 'expo-video-thumbnails'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
    ActionSheetIOS,
    Alert,
    FlatList,
    Modal,
    Platform,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function CreateScreen() {
  const { session } = useAuth()
  const { skills, refresh: refreshSkills, labelForSlug } = useSkills()
  const db = supabase as any

  const [caption, setCaption] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [tagQuery, setTagQuery] = useState('')
  const [tagModalOpen, setTagModalOpen] = useState(false)

  const [localVideoUri, setLocalVideoUri] = useState<string | null>(null)
  const [videoPath, setVideoPath] = useState('')
  const [thumbPath, setThumbPath] = useState('')

  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (skills.length === 0) return
    setSelectedTags((prev) => {
      if (prev.length === 0) return [skills[0].slug]
      const valid = prev.filter((slug) => skills.some((s) => s.slug === slug))
      if (valid.length === 0) return [skills[0].slug]
      return valid
    })
  }, [skills])

  const filteredTags = useMemo(() => {
    const q = tagQuery.trim().toLowerCase()
    if (!q) return skills
    return skills.filter(
      (t) => t.slug.includes(q) || t.name.toLowerCase().includes(q)
    )
  }, [tagQuery, skills])

  const resetDraft = useCallback(() => {
    setCaption('')
    setSelectedTags(skills[0] ? [skills[0].slug] : [])
    setTagQuery('')
    setLocalVideoUri(null)
    setVideoPath('')
    setThumbPath('')
  }, [skills])

  const onRefresh = async () => {
    setRefreshing(true)
    await refreshSkills()
    resetDraft()
    setRefreshing(false)
  }

  const uploadBytes = async (storagePath: string, body: ArrayBuffer, contentType: string) => {
    const { error } = await supabase.storage.from('videos').upload(storagePath, body, {
      contentType,
      upsert: false,
    })
    if (error) throw new Error(error.message)
  }

  const copyVideoToCache = async (sourceUri: string, ext: string) => {
    const cacheRoot = FileSystem.cacheDirectory
    if (!cacheRoot) return sourceUri

    const safeExt = ext.replace(/[^a-z0-9]/gi, '') || 'mp4'
    const dest = `${cacheRoot}unfold-upload-${Date.now()}.${safeExt}`
    try {
      await FileSystem.copyAsync({ from: sourceUri, to: dest })
      return dest
    } catch {
      // Some iOS Photos URIs can't be copied directly. Fall back to base64 read + write into cache.
      try {
        const base64 = await FileSystem.readAsStringAsync(sourceUri, {
          encoding: FileSystem.EncodingType.Base64,
        })
        await FileSystem.writeAsStringAsync(dest, base64, {
          encoding: FileSystem.EncodingType.Base64,
        })
        return dest
      } catch {
        return sourceUri
      }
    }
  }

  const pickFromLibrary = async () => {
    if (!session?.user?.id) return
    const permission = await MediaLibrary.requestPermissionsAsync()
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to pick a video.')
      return
    }

    let result: ImagePicker.ImagePickerResult
    try {
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: false,
        quality: 1,
      })
    } catch (error: any) {
      const message = String(error?.message ?? error ?? '')
      if (message.includes('PHPhotosErrorDomain') || message.includes('3164')) {
        Alert.alert(
          'iOS can’t access this video',
          'Try Full Photos access or use Files picker from the upload sheet.'
        )
        return
      }
      Alert.alert('Picker failed', message || 'Unknown error')
      return
    }

    if (result.canceled || !result.assets?.[0]?.uri) return
    const asset = result.assets[0]

    let readableUri = asset.uri
    const assetId = (asset as any).assetId as string | undefined
    if (assetId) {
      try {
        const info = await MediaLibrary.getAssetInfoAsync(assetId)
        if (info.localUri) readableUri = info.localUri
      } catch {
        // ignore
      }
    }

    const fileExt = asset.fileName?.split('.').pop() || 'mp4'
    const storagePath = `${session.user.id}/${Date.now()}.${fileExt}`

    setUploading(true)
    try {
      const cacheUri = await copyVideoToCache(readableUri, fileExt)

      const arrayBuffer = cacheUri.startsWith('file://')
        ? await new ExpoFile(cacheUri).arrayBuffer()
        : base64ToArrayBuffer(
            await FileSystem.readAsStringAsync(cacheUri, {
              encoding: FileSystem.EncodingType.Base64,
            })
          )

      if (arrayBuffer.byteLength === 0) throw new Error('Empty video file')

      const ext = (fileExt || 'mp4').toLowerCase()
      const mime =
        asset.mimeType || (ext === 'mov' || ext === 'qt' ? 'video/quicktime' : 'video/mp4')

      await uploadBytes(storagePath, arrayBuffer, mime)

      const thumb = await VideoThumbnails.getThumbnailAsync(cacheUri, { time: 500, quality: 0.8 })
      const thumbBytes = await new ExpoFile(thumb.uri).arrayBuffer()
      const thumbStoragePath = `${session.user.id}/thumbs/${Date.now()}.jpg`
      await uploadBytes(thumbStoragePath, thumbBytes, 'image/jpeg')

      setLocalVideoUri(cacheUri)
      setVideoPath(storagePath)
      setThumbPath(thumbStoragePath)
    } catch (error: any) {
      Alert.alert('Upload failed', error?.message ?? 'Unknown error')
      resetDraft()
    } finally {
      setUploading(false)
    }
  }

  const pickFromFiles = async () => {
    if (!session?.user?.id) return
    const result = await DocumentPicker.getDocumentAsync({
      type: 'video/*',
      copyToCacheDirectory: true,
      multiple: false,
    })
    if (result.canceled || !result.assets?.[0]?.uri) return
    const file = result.assets[0]

    const name = file.name || `upload-${Date.now()}.mp4`
    const ext = name.split('.').pop() || 'mp4'
    const storagePath = `${session.user.id}/${Date.now()}-${name}`

    setUploading(true)
    try {
      const cacheUri = await copyVideoToCache(file.uri, ext)

      const arrayBuffer = await new ExpoFile(cacheUri).arrayBuffer()
      if (arrayBuffer.byteLength === 0) throw new Error('Empty video file')

      const mime =
        file.mimeType || (ext.toLowerCase() === 'mov' ? 'video/quicktime' : 'video/mp4')

      await uploadBytes(storagePath, arrayBuffer, mime)

      const thumb = await VideoThumbnails.getThumbnailAsync(cacheUri, { time: 500, quality: 0.8 })
      const thumbBytes = await new ExpoFile(thumb.uri).arrayBuffer()
      const thumbStoragePath = `${session.user.id}/thumbs/${Date.now()}.jpg`
      await uploadBytes(thumbStoragePath, thumbBytes, 'image/jpeg')

      setLocalVideoUri(cacheUri)
      setVideoPath(storagePath)
      setThumbPath(thumbStoragePath)
    } catch (error: any) {
      Alert.alert('Upload failed', error?.message ?? 'Unknown error')
      resetDraft()
    } finally {
      setUploading(false)
    }
  }

  const openUploadSheet = () => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase not configured', 'Set env vars and restart app.')
      return
    }
    if (!session?.user?.id) {
      Alert.alert('Login required', 'Please log in before uploading.')
      return
    }

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Photo Library', 'Files'],
          cancelButtonIndex: 0,
        },
        async (idx) => {
          if (idx === 1) await pickFromLibrary()
          if (idx === 2) await pickFromFiles()
        }
      )
      return
    }

    Alert.alert('Upload video', 'Choose a source', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Photo Library', onPress: () => void pickFromLibrary() },
      { text: 'Files', onPress: () => void pickFromFiles() },
    ])
  }

  const openTagModal = async () => {
    await refreshSkills()
    setTagModalOpen(true)
  }

  const toggleTag = (slug: string) => {
    if (loading || uploading) return
    setSelectedTags((prev) =>
      prev.includes(slug) ? prev.filter((t) => t !== slug) : [...prev, slug]
    )
  }

  const createPost = async () => {
    if (!isSupabaseConfigured) {
      Alert.alert('Supabase not configured', 'Set env vars and restart app.')
      return
    }
    if (!session?.user?.id) {
      Alert.alert('Login required', 'Please log in before creating a post.')
      return
    }
    if (!videoPath.trim()) {
      Alert.alert('Upload a video', 'Use the upload button to pick a video first.')
      return
    }
    if (selectedTags.length === 0) {
      Alert.alert('Add at least one tag', 'Pick one or more skill tags.')
      return
    }
    if (!caption.trim()) {
      Alert.alert('Add a caption', 'Write a quick caption before publishing.')
      return
    }

    setLoading(true)
    const { data: video, error } = await db
      .from('videos')
      .insert({
        user_id: session.user.id,
        caption: caption.trim(),
        video_path: videoPath.trim(),
        thumb_path: thumbPath.trim() || null,
        status: 'ready',
      })
      .select('id')
      .single()

    if (error || !video?.id) {
      setLoading(false)
      Alert.alert('Failed to create', error?.message ?? 'Unknown error')
      return
    }

    const videoId = video.id as string

    const { data: skillRows, error: skillsErr } = await supabase
      .from('skills')
      .select('id, slug')
      .in('slug', selectedTags)

    if (skillsErr) {
      await supabase.from('videos').delete().eq('id', videoId)
      setLoading(false)
      Alert.alert('Could not save tags', skillsErr.message)
      return
    }

    const rows = (skillRows ?? []) as { id: string; slug: string }[]
    const missing = selectedTags.filter((t) => !rows.some((r) => r.slug === t))
    if (missing.length > 0 || rows.length === 0) {
      await supabase.from('videos').delete().eq('id', videoId)
      setLoading(false)
      Alert.alert(
        'Could not save tags',
        missing.length > 0
          ? `Add these rows in Supabase → Table editor → public.skills (slug must match): ${missing.join(', ')}.`
          : 'No matching skills found. Refresh the Create screen after adding skills.'
      )
      return
    }

    const { error: tagError } = await db.from('video_skills').insert(
      rows.map((skill) => ({
        video_id: videoId,
        skill_id: skill.id,
      }))
    )
    if (tagError) {
      await supabase.from('videos').delete().eq('id', videoId)
      setLoading(false)
      Alert.alert('Could not link tags', tagError.message)
      return
    }

    setLoading(false)
    resetDraft()
    Alert.alert('Posted', 'Your skill post is now in the feed.')
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <AppHeader title="Create" />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={{ fontSize: 22, fontWeight: '700' }}>Share your progress</Text>
        <Text style={{ color: '#666' }}>
          Pick a video, add tags, and publish. Thumbnails are generated automatically.
        </Text>

        <Pressable
          onPress={openUploadSheet}
          disabled={uploading || loading}
          style={{
            backgroundColor: '#111',
            padding: 14,
            borderRadius: 10,
            alignItems: 'center',
            opacity: uploading || loading ? 0.6 : 1,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '800' }}>
            {uploading ? 'Uploading…' : localVideoUri ? 'Replace video' : 'Upload video'}
          </Text>
        </Pressable>

        {localVideoUri ? (
          <View style={{ borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' }}>
            <Video
              source={{ uri: localVideoUri }}
              style={{ width: '100%', aspectRatio: 4 / 3 }}
              resizeMode={ResizeMode.COVER}
              shouldPlay={false}
              useNativeControls
              isMuted={false}
            />
          </View>
        ) : null}

        <TextInput
          value={caption}
          onChangeText={setCaption}
          placeholder="Caption"
          placeholderTextColor="#666"
          multiline
          style={{
            borderWidth: 1,
            borderColor: '#ddd',
            borderRadius: 10,
            padding: 12,
            minHeight: 110,
            textAlignVertical: 'top',
          }}
        />

        <Pressable
          onPress={() => void openTagModal()}
          disabled={loading || uploading}
          style={{
            borderWidth: 1,
            borderColor: '#ddd',
            borderRadius: 10,
            padding: 12,
            opacity: loading || uploading ? 0.6 : 1,
          }}
        >
          <Text style={{ fontWeight: '700', marginBottom: 6 }}>Skills</Text>
          <Text style={{ color: '#666' }}>
            {selectedTags.length > 0
              ? selectedTags.map((t) => `#${labelForSlug(t)}`).join('  ')
              : 'Tap to search tags'}
          </Text>
        </Pressable>

        <Pressable
          onPress={createPost}
          disabled={loading || uploading}
          style={{
            backgroundColor: '#111',
            padding: 14,
            borderRadius: 10,
            alignItems: 'center',
            marginTop: 6,
            opacity: loading || uploading ? 0.6 : 1,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '700' }}>
            {loading ? 'Posting...' : 'Publish'}
          </Text>
        </Pressable>
      </ScrollView>

      <Modal visible={tagModalOpen} animationType="slide" onRequestClose={() => setTagModalOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['bottom']}>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: 52,
              paddingBottom: 10,
              flexDirection: 'row',
              justifyContent: 'flex-end',
            }}
          >
            <Pressable
              onPress={() => setTagModalOpen(false)}
              hitSlop={12}
              style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 8 }}
            >
              <Text style={{ fontWeight: '800' }}>Done</Text>
            </Pressable>
          </View>
          <TextInput
            value={tagQuery}
            onChangeText={setTagQuery}
            placeholder="Search skills…"
            placeholderTextColor="#666"
            style={{
              marginHorizontal: 16,
              borderWidth: 1,
              borderColor: '#ddd',
              borderRadius: 10,
              padding: 12,
              marginBottom: 10,
            }}
          />
          <FlatList
            data={filteredTags}
            keyExtractor={(item) => item.slug}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
            ListEmptyComponent={
              <Text style={{ color: '#666', paddingVertical: 12 }}>
                No synced skills found. Add skills in Supabase `public.skills`, then reopen this picker.
              </Text>
            }
            renderItem={({ item }) => {
              const active = selectedTags.includes(item.slug)
              return (
                <Pressable
                  onPress={() => toggleTag(item.slug)}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: '#eee',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontWeight: '600' }}>{item.name}</Text>
                  <Text style={{ color: active ? '#111' : '#999', fontWeight: '800' }}>
                    {active ? 'Selected' : 'Add'}
                  </Text>
                </Pressable>
              )
            }}
          />
        </SafeAreaView>
      </Modal>
    </View>
  )
}
