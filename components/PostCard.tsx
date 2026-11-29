import { useSkills } from '@/context/SkillsContext'
import { useEngagement } from '@/hooks/useEngagement'
import { useWatchTime } from '@/hooks/useWatchTime'
import { compactNumber, timeAgo } from '@/lib/dates'
import type { SkillPost } from '@/lib/learning'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'
import { CommentsSheet } from './CommentsSheet'
import VideoPlayer from './ui/VideoPlayer'
import { Avatar } from './ui/kit'

type Props = {
  post: SkillPost
  active: boolean
  onOpen: () => void
  onPressUser: () => void
  onPressTag: (slug: string) => void
}

const report = (e: unknown) => Alert.alert('Something went wrong', e instanceof Error ? e.message : 'Try again.')

export default function PostCard({ post, active, onOpen, onPressUser, onPressTag }: Props) {
  const { labelForSlug, colorForSlug } = useSkills()
  const e = useEngagement(post)
  const [muted, setMuted] = useState(true)
  const [commentsOpen, setCommentsOpen] = useState(false)
  useWatchTime(post.id, active)

  const openComments = () => {
    setCommentsOpen(true)
    void e.loadComments().catch(report)
  }

  return (
    <View style={{ marginHorizontal: space.lg, marginBottom: space.xl, backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
      <Pressable onPress={onPressUser} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md }}>
        <Avatar uri={post.avatarUrl} name={post.user} size={36} />
        <View style={{ flex: 1 }}>
          <Text style={type.heading}>{post.user}</Text>
          <Text style={type.caption}>{timeAgo(post.createdAt)} ago</Text>
        </View>
      </Pressable>

      <Pressable onPress={onOpen} accessibilityLabel={`Open ${post.user}'s post`}>
        <View style={{ aspectRatio: 4 / 5, backgroundColor: colors.night }}>
          {post.video ? (
            <VideoPlayer uri={post.video} posterUri={post.image} style={{ flex: 1 }} shouldPlay={active} isLooping isMuted={muted} />
          ) : (
            <Image source={{ uri: post.image }} style={{ flex: 1 }} contentFit="cover" transition={200} />
          )}
          {post.video ? (
            <Pressable
              onPress={() => setMuted((m) => !m)}
              accessibilityLabel={muted ? 'Turn sound on' : 'Mute'}
              style={{ position: 'absolute', right: 12, bottom: 12, backgroundColor: colors.overlay, borderRadius: 16, padding: 7 }}
            >
              <Ionicons name={muted ? 'volume-mute' : 'volume-high'} size={16} color="#fff" />
            </Pressable>
          ) : null}
          <View style={{ position: 'absolute', left: 12, top: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 6, right: 12 }}>
            {post.tags.slice(0, 3).map((t) => (
              <Pressable
                key={t}
                onPress={() => onPressTag(t)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 }}
              >
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colorForSlug(t) }} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.ink }}>{labelForSlug(t)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Pressable>

      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, paddingTop: space.md, gap: space.lg }}>
        <Pressable onPress={() => void e.toggleLike().catch(report)} hitSlop={8} accessibilityLabel={e.liked ? 'Unlike' : 'Like'} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name={e.liked ? 'heart' : 'heart-outline'} size={25} color={e.liked ? colors.accent : colors.ink} />
          <Text style={{ fontWeight: '700', color: colors.ink }}>{compactNumber(e.likes)}</Text>
        </Pressable>
        <Pressable onPress={openComments} hitSlop={8} accessibilityLabel="Comments" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="chatbubble-outline" size={22} color={colors.ink} />
          <Text style={{ fontWeight: '700', color: colors.ink }}>{compactNumber(e.commentCount)}</Text>
        </Pressable>
        <Pressable onPress={() => void e.share().catch(() => {})} hitSlop={8} accessibilityLabel="Share">
          <Ionicons name="paper-plane-outline" size={22} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => void e.toggleSave().catch(report)} hitSlop={8} accessibilityLabel={e.saved ? 'Remove from saved' : 'Save'}>
          <Ionicons name={e.saved ? 'bookmark' : 'bookmark-outline'} size={22} color={e.saved ? colors.accent : colors.ink} />
        </Pressable>
      </View>

      <Text style={[type.body, { paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: space.md }]} numberOfLines={3}>
        <Text style={{ fontWeight: '700' }}>{post.user} </Text>
        {post.caption}
      </Text>

      <CommentsSheet
        visible={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        comments={e.comments}
        loading={e.commentsLoading}
        onSubmit={e.addComment}
        onDelete={e.deleteComment}
      />
    </View>
  )
}
