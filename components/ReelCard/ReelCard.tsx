import { useSkills } from '@/context/SkillsContext'
import { useVideoEngagement } from '@/hooks/useVideoEngagement'
import { Ionicons } from '@expo/vector-icons'
import { ResizeMode, Video } from 'expo-av'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Alert, FlatList, Modal, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native'

type Props = {
  id: string
  height: number
  user: string
  caption: string
  tags?: string[]
  videoUrl?: string
  posterUrl?: string
  likes: number
  comments: number
  active: boolean
}

export default function ReelCard({
  id,
  height,
  user,
  caption,
  tags = [],
  videoUrl,
  posterUrl,
  likes,
  comments,
  active,
}: Props) {
  const { hashtagForSlug } = useSkills()
  const videoRef = useRef<Video | null>(null)
  const [muted, setMuted] = useState(true)
  const [commentOpen, setCommentOpen] = useState(false)
  const [commentMode, setCommentMode] = useState<'view' | 'add'>('view')
  const [commentDraft, setCommentDraft] = useState('')

  const {
    liked,
    saved,
    likesCount,
    commentsCount,
    comments: commentRows,
    commentsLoading,
    loadComments,
    toggleLike,
    toggleSave,
    addComment,
    sharePost,
  } = useVideoEngagement(id, likes, comments)

  const canPlay = Boolean(videoUrl)
  const displayTags = useMemo(() => tags.slice(0, 3), [tags])

  useEffect(() => {
    if (!commentOpen) return
    void loadComments()
  }, [commentOpen, loadComments])

  const handleLike = async () => {
    try {
      await toggleLike()
    } catch (e: any) {
      Alert.alert('Like failed', e?.message ?? 'Try again.')
    }
  }

  const handleSave = async () => {
    try {
      await toggleSave()
    } catch (e: any) {
      Alert.alert('Save failed', e?.message ?? 'Try again.')
    }
  }

  const handleShare = async () => {
    try {
      await sharePost()
    } catch {
      Alert.alert('Share failed', 'Could not open share sheet right now.')
    }
  }

  const handleCommentSubmit = async () => {
    try {
      await addComment(commentDraft)
      setCommentDraft('')
      setCommentOpen(false)
    } catch (e: any) {
      Alert.alert('Comment failed', e?.message ?? 'Try again.')
    }
  }

  const openComments = (mode: 'view' | 'add') => {
    setCommentMode(mode)
    setCommentOpen(true)
  }

  return (
    <View style={{ height, backgroundColor: '#000' }}>
      {canPlay ? (
        <Video
          ref={(ref) => {
            videoRef.current = ref
          }}
          source={{ uri: videoUrl! }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          resizeMode={ResizeMode.COVER}
          isLooping
          shouldPlay={active}
          isMuted={muted}
          useNativeControls={false}
          posterSource={posterUrl ? { uri: posterUrl } : undefined}
          posterStyle={{ resizeMode: 'cover' }}
          usePoster={!active}
          onError={() => {
            // swallow playback errors to avoid crashing the feed
          }}
        />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff' }}>No video</Text>
        </View>
      )}

      <Pressable
        onPress={() => setMuted((m) => !m)}
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          backgroundColor: 'rgba(0,0,0,0.55)',
          borderRadius: 999,
          paddingHorizontal: 10,
          paddingVertical: 8,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Ionicons name={muted ? 'volume-mute' : 'volume-high'} size={18} color="#fff" />
        <Text style={{ color: '#fff', fontWeight: '700' }}>{muted ? 'Muted' : 'Sound'}</Text>
      </Pressable>

      <View style={{ position: 'absolute', left: 14, right: 84, bottom: 18 }}>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>@{user}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.92)', marginTop: 6 }} numberOfLines={3}>
          {caption}
        </Text>
        {displayTags.length > 0 ? (
          <Text style={{ color: 'rgba(255,255,255,0.85)', marginTop: 10 }}>
            {displayTags.map((t) => `#${hashtagForSlug(t)}`).join('  ')}
          </Text>
        ) : null}
      </View>

      <View style={{ position: 'absolute', right: 14, bottom: 18, gap: 18 }}>
        <TouchableOpacity onPress={handleLike} style={{ alignItems: 'center' }}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={28} color={liked ? '#ff4d6d' : '#fff'} />
          <Text style={{ color: '#fff', marginTop: 4, fontWeight: '700' }}>{likesCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => openComments('add')} style={{ alignItems: 'center' }}>
          <Ionicons name="chatbubble-outline" size={26} color="#fff" />
          <Text style={{ color: '#fff', marginTop: 4, fontWeight: '700' }}>{commentsCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSave} style={{ alignItems: 'center' }}>
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={26} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleShare} style={{ alignItems: 'center' }}>
          <Ionicons name="share-social-outline" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      <Modal visible={commentOpen} transparent animationType="fade" onRequestClose={() => setCommentOpen(false)}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.45)',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <View style={{ backgroundColor: '#fff', borderRadius: 14, padding: 14, gap: 10 }}>
            <Text style={{ fontWeight: '700', fontSize: 16 }}>
              {commentMode === 'view' ? 'Comments' : 'Add a comment'}
            </Text>
            <FlatList
              data={commentRows}
              keyExtractor={(item) => item.id}
              style={{ maxHeight: 220 }}
              ListEmptyComponent={
                <Text style={{ color: '#666', paddingVertical: 8 }}>
                  {commentsLoading ? 'Loading comments...' : 'No comments yet.'}
                </Text>
              }
              renderItem={({ item }) => (
                <View style={{ paddingVertical: 6 }}>
                  <Text style={{ fontWeight: '700' }}>@{item.username}</Text>
                  <Text style={{ color: '#333', marginTop: 2 }}>{item.body}</Text>
                </View>
              )}
            />
            <TextInput
              value={commentDraft}
              onChangeText={setCommentDraft}
              placeholder="Write something helpful..."
              placeholderTextColor="#8b8b8b"
              multiline
              style={{
                borderWidth: 1,
                borderColor: '#ddd',
                borderRadius: 10,
                minHeight: 88,
                padding: 10,
                color: '#111',
                textAlignVertical: 'top',
              }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <TouchableOpacity
                onPress={() => setCommentOpen(false)}
                style={{ paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: '#ddd', borderRadius: 10 }}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCommentSubmit}
                style={{ paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#111', borderRadius: 10 }}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}
