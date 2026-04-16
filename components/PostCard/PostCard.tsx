import { useSkills } from '@/context/SkillsContext'
import { useVideoEngagement } from '@/hooks/useVideoEngagement'
import { Ionicons } from '@expo/vector-icons'
import { ResizeMode, Video } from 'expo-av'
import { useEffect, useState } from 'react'
import { Alert, FlatList, Image, Modal, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { styles } from './PostCard.styles'

type Props = {
  id: string
  user: string
  avatarUrl?: string
  image: string
  video?: string
  caption: string
  likes: number
  comments: number
  tags?: string[]
  onOpen?: () => void
  onPressUser?: () => void
  active?: boolean
}

export default function PostCard({
  id,
  user,
  avatarUrl,
  image,
  video,
  caption,
  likes,
  comments,
  tags = [],
  onOpen,
  onPressUser,
  active = false,
}: Props) {
  const { hashtagForSlug } = useSkills()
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
    <View style={styles.card}>
      <View style={styles.header}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar} />
        )}
        <TouchableOpacity onPress={onPressUser} disabled={!onPressUser} activeOpacity={0.7}>
          <Text style={styles.username}>{user}</Text>
        </TouchableOpacity>
      </View>

      <Pressable onPress={onOpen} disabled={!onOpen}>
        {video ? (
          <View>
            <Video
              source={{ uri: video }}
              style={styles.image}
              resizeMode={ResizeMode.COVER}
              shouldPlay={active}
              isLooping
              isMuted={muted}
              useNativeControls={false}
              onError={() => {
                // keep feed stable on playback errors
              }}
            />
            <TouchableOpacity style={styles.muteChip} onPress={() => setMuted((m) => !m)}>
              <Ionicons name={muted ? 'volume-mute' : 'volume-high'} size={14} color="#fff" />
              <Text style={styles.muteChipText}>{muted ? 'Muted' : 'Sound'}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Image source={{ uri: image }} style={styles.image} />
        )}
      </Pressable>

      <View style={styles.actions}>
        <View style={styles.leftActions}>
          <TouchableOpacity onPress={handleLike}>
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={26} color={liked ? 'red' : 'black'} />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => openComments('add')}>
            <Ionicons name="chatbubble-outline" size={24} />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleShare}>
            <Ionicons name="paper-plane-outline" size={24} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleSave}>
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={24} />
        </TouchableOpacity>
      </View>

      <Text style={styles.likes}>{likesCount} likes</Text>

      <Text style={styles.caption}>
        <Text style={styles.username}>{user} </Text>
        {caption}
      </Text>

      <TouchableOpacity onPress={() => openComments('view')}>
        <Text style={styles.comments}>View all {commentsCount} comments</Text>
      </TouchableOpacity>

      {tags.length > 0 ? (
        <View style={styles.tagsRow}>
          {tags.map((tag) => (
            <View key={tag} style={styles.tagChip}>
              <Text style={styles.tagText}>#{hashtagForSlug(tag)}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Modal visible={commentOpen} transparent animationType="fade" onRequestClose={() => setCommentOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{commentMode === 'view' ? 'Comments' : 'Add a comment'}</Text>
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
              style={styles.modalInput}
              multiline
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setCommentOpen(false)} style={styles.modalButtonSecondary}>
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCommentSubmit} style={styles.modalButtonPrimary}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}
