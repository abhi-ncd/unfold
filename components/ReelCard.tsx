import { useSkills } from '@/context/SkillsContext'
import { useEngagement } from '@/hooks/useEngagement'
import { useWatchTime } from '@/hooks/useWatchTime'
import { compactNumber } from '@/lib/dates'
import type { SkillPost } from '@/lib/learning'
import { toggleMuted, useMuted } from '@/lib/sound'
import { colors, radius, space } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { memo, useState } from 'react'
import { Alert, Pressable, Text, View, type TextStyle } from 'react-native'
import { CommentsSheet } from './CommentsSheet'
import VideoPlayer from './ui/VideoPlayer'
import { LikeHeart, MediaGestures } from './ui/MediaGestures'
import { Avatar, type IconName } from './ui/kit'

type Props = {
  post: SkillPost
  height: number
  active: boolean
  topInset: number
  bottomInset: number
  onPressUser: (post: SkillPost) => void
  onPressTag: (slug: string) => void
}

const report = (e: unknown) => Alert.alert('Something went wrong', e instanceof Error ? e.message : 'Try again.')

// Legible white text over any video without a dark box on top of it.
const shadow: TextStyle = {
  textShadowColor: 'rgba(0,0,0,0.55)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 4,
}

function Action({ icon, label, onPress, tint = '#fff' }: { icon: IconName; label?: string; onPress: () => void; tint?: string }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} style={{ alignItems: 'center', gap: 3 }} accessibilityRole="button" accessibilityLabel={label ?? icon}>
      <Ionicons name={icon} size={30} color={tint} style={shadow} />
      {label ? <Text style={[{ color: '#fff', fontWeight: '700', fontSize: 12 }, shadow]}>{label}</Text> : null}
    </Pressable>
  )
}

function ReelCard({ post, height, active, topInset, bottomInset, onPressUser, onPressTag }: Props) {
  const { hashtagForSlug } = useSkills()
  const e = useEngagement(post)
  const muted = useMuted()
  const [paused, setPaused] = useState(false)
  const [holding, setHolding] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  useWatchTime(post.id, active && !paused && !holding)
  const likeOnce = () => {
    if (!e.liked) void e.toggleLike().catch(report)
  }

  // Scrolling away and back always resumes playback.
  const [wasActive, setWasActive] = useState(active)
  if (wasActive !== active) {
    setWasActive(active)
    if (!active) {
      setPaused(false)
      setHolding(false)
    }
  }
  // Holding the screen hides everything so you can watch the clip clean, like Instagram.
  const chrome = { opacity: holding ? 0 : 1 }

  return (
    <View style={{ height, backgroundColor: colors.night }}>
      <MediaGestures
        style={{ flex: 1 }}
        onTap={() => post.video && setPaused((p) => !p)}
        onDoubleTap={likeOnce}
        onHoldStart={() => setHolding(true)}
        onHoldEnd={() => setHolding(false)}
      >
        {post.video ? (
          <VideoPlayer
            uri={post.video}
            posterUri={post.image}
            style={{ flex: 1 }}
            contentFit="cover"
            isLooping
            shouldPlay={active && !paused && !holding}
            rewind={!active}
            isMuted={muted}
            showProgress={active && !holding}
          />
        ) : (
          <Image source={{ uri: post.image }} style={{ flex: 1 }} contentFit="cover" />
        )}
        {paused && !holding ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: 'rgba(0,0,0,0.45)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="play" size={36} color="#fff" style={{ marginLeft: 4 }} />
            </View>
          </View>
        ) : null}
      </MediaGestures>

      {post.video ? (
        <Pressable
          onPress={toggleMuted}
          hitSlop={10}
          accessibilityLabel={muted ? 'Turn sound on' : 'Mute'}
          style={{
            ...chrome,
            position: 'absolute',
            top: topInset + 10,
            right: 14,
            backgroundColor: 'rgba(0,0,0,0.4)',
            borderRadius: 18,
            width: 36,
            height: 36,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={muted ? 'volume-mute' : 'volume-high'} size={18} color="#fff" />
        </Pressable>
      ) : null}

      <View
        pointerEvents="box-none"
        style={{
          ...chrome,
          position: 'absolute',
          left: space.lg,
          right: 80,
          bottom: bottomInset + space.lg,
          gap: 8,
        }}
      >
        <Pressable
          onPress={() => onPressUser(post)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space.sm,
            alignSelf: 'flex-start',
          }}
        >
          <Avatar uri={post.avatarUrl} name={post.user} size={32} />
          <Text style={[{ color: '#fff', fontWeight: '700', fontSize: 15 }, shadow]}>{post.user}</Text>
        </Pressable>
        <Text style={[{ color: '#fff', fontSize: 14, lineHeight: 19 }, shadow]} numberOfLines={2}>
          {post.caption}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {post.tags.slice(0, 3).map((t) => (
            <Pressable
              key={t}
              onPress={() => onPressTag(t)}
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: radius.pill,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>#{hashtagForSlug(t)}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View
        pointerEvents={holding ? 'none' : 'box-none'}
        style={{
          ...chrome,
          position: 'absolute',
          right: 12,
          bottom: bottomInset + space.lg,
          gap: 20,
          alignItems: 'center',
        }}
      >
        <View style={{ alignItems: 'center', gap: 3 }}>
          <LikeHeart liked={e.liked} size={30} color="#fff" shadow onPress={() => void e.toggleLike().catch(report)} />
          <Text style={[{ color: '#fff', fontWeight: '700', fontSize: 12 }, shadow]}>{compactNumber(e.likes)}</Text>
        </View>
        <Action
          icon="chatbubble-outline"
          label={compactNumber(e.commentCount)}
          onPress={() => {
            setCommentsOpen(true)
            void e.loadComments().catch(report)
          }}
        />
        <Action icon="paper-plane-outline" onPress={() => void e.share().catch(() => {})} />
        <Action icon={e.saved ? 'bookmark' : 'bookmark-outline'} onPress={() => void e.toggleSave().catch(report)} />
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

export default memo(ReelCard)
