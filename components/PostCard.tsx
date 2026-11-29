import { useSkills } from '@/context/SkillsContext'
import { useEngagement } from '@/hooks/useEngagement'
import { useWatchTime } from '@/hooks/useWatchTime'
import { ago, compactNumber } from '@/lib/dates'
import type { SkillPost } from '@/lib/learning'
import { toggleMuted, useMuted } from '@/lib/sound'
import { colors, space } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { memo, useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'
import { CommentsSheet } from './CommentsSheet'
import VideoPlayer from './ui/VideoPlayer'
import { LikeHeart, MediaGestures } from './ui/MediaGestures'
import { Avatar } from './ui/kit'

type Props = {
  post: SkillPost
  active: boolean
  onOpen: (post: SkillPost) => void
  onPressUser: (post: SkillPost) => void
  onPressTag: (slug: string) => void
}

const report = (e: unknown) => Alert.alert('Something went wrong', e instanceof Error ? e.message : 'Try again.')

/** Instagram-style feed post: edge-to-edge media, compact header and actions. */
function PostCard({ post, active, onOpen, onPressUser, onPressTag }: Props) {
  const { labelForSlug, hashtagForSlug } = useSkills()
  const e = useEngagement(post)
  const muted = useMuted()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  useWatchTime(post.id, active)

  const openComments = () => {
    setCommentsOpen(true)
    void e.loadComments().catch(report)
  }

  return (
    <View style={{ marginBottom: space.lg }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: space.md,
          paddingVertical: 10,
        }}
      >
        <Pressable onPress={() => onPressUser(post)} hitSlop={4}>
          <Avatar uri={post.avatarUrl} name={post.user} size={34} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text onPress={() => onPressUser(post)} style={{ fontWeight: '700', fontSize: 14, color: colors.ink }}>
            {post.user}
          </Text>
          {post.tags[0] ? (
            <Text onPress={() => onPressTag(post.tags[0])} style={{ fontSize: 12, color: colors.inkSoft }}>
              {labelForSlug(post.tags[0])}
            </Text>
          ) : null}
        </View>
      </View>

      <View>
        <MediaGestures
          onTap={() => onOpen(post)}
          onDoubleTap={() => {
            if (!e.liked) void e.toggleLike().catch(report)
          }}
        >
          <View
            style={{
              width: '100%',
              aspectRatio: 4 / 5,
              backgroundColor: colors.surfaceAlt,
            }}
            accessibilityLabel={`Open ${post.user}'s post`}
          >
            {post.video ? (
              <VideoPlayer uri={post.video} posterUri={post.image} style={{ flex: 1 }} shouldPlay={active} isLooping isMuted={muted} />
            ) : (
              <Image source={{ uri: post.image }} style={{ flex: 1 }} contentFit="cover" transition={150} />
            )}
          </View>
        </MediaGestures>
        {post.video ? (
          <Pressable
            onPress={toggleMuted}
            hitSlop={10}
            accessibilityLabel={muted ? 'Turn sound on' : 'Mute'}
            style={{
              position: 'absolute',
              right: 12,
              bottom: 12,
              backgroundColor: 'rgba(0,0,0,0.6)',
              borderRadius: 14,
              width: 28,
              height: 28,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={muted ? 'volume-mute' : 'volume-high'} size={14} color="#fff" />
          </Pressable>
        ) : null}
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: space.md,
          paddingTop: 10,
          gap: 16,
        }}
      >
        <LikeHeart liked={e.liked} size={27} color={colors.ink} onPress={() => void e.toggleLike().catch(report)} />
        <Pressable onPress={openComments} hitSlop={8} accessibilityLabel="Comments">
          <Ionicons name="chatbubble-outline" size={24} color={colors.ink} style={{ transform: [{ scaleX: -1 }] }} />
        </Pressable>
        <Pressable onPress={() => void e.share().catch(() => {})} hitSlop={8} accessibilityLabel="Share">
          <Ionicons name="paper-plane-outline" size={24} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => void e.toggleSave().catch(report)} hitSlop={8} accessibilityLabel={e.saved ? 'Remove from saved' : 'Save'}>
          <Ionicons name={e.saved ? 'bookmark' : 'bookmark-outline'} size={24} color={colors.ink} />
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: space.md, paddingTop: 8, gap: 4 }}>
        {e.likes > 0 ? (
          <Text style={{ fontWeight: '700', fontSize: 14, color: colors.ink }}>
            {compactNumber(e.likes)} {e.likes === 1 ? 'like' : 'likes'}
          </Text>
        ) : null}
        <Text style={{ fontSize: 14, lineHeight: 19, color: colors.ink }} numberOfLines={expanded ? undefined : 2} onPress={() => setExpanded(true)}>
          <Text style={{ fontWeight: '700' }}>{post.user} </Text>
          {post.caption}
          {post.tags.length > 0 ? ' ' : ''}
          {post.tags.map((t) => (
            <Text key={t} style={{ color: '#00376B' }} onPress={() => onPressTag(t)}>
              #{hashtagForSlug(t)}{' '}
            </Text>
          ))}
        </Text>
        {e.commentCount > 0 ? (
          <Text onPress={openComments} style={{ fontSize: 14, color: colors.inkMuted }}>
            View {e.commentCount === 1 ? '1 comment' : `all ${e.commentCount} comments`}
          </Text>
        ) : (
          <Text onPress={openComments} style={{ fontSize: 14, color: colors.inkMuted }}>
            Add a comment…
          </Text>
        )}
        <Text style={{ fontSize: 11, color: colors.inkMuted, marginTop: 2 }}>{ago(post.createdAt)}</Text>
      </View>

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

export default memo(PostCard)
