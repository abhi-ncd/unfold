import { useSkills } from '@/context/SkillsContext'
import { useEngagement } from '@/hooks/useEngagement'
import { useWatchTime } from '@/hooks/useWatchTime'
import { compactNumber } from '@/lib/dates'
import type { SkillPost } from '@/lib/learning'
import { colors, radius, space } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'
import { CommentsSheet } from './CommentsSheet'
import VideoPlayer from './ui/VideoPlayer'
import { Avatar, type IconName } from './ui/kit'

type Props = {
  post: SkillPost
  height: number
  active: boolean
  bottomInset: number
  onPressUser: () => void
  onPressTag: (slug: string) => void
}

const report = (e: unknown) => Alert.alert('Something went wrong', e instanceof Error ? e.message : 'Try again.')

function Action({ icon, label, onPress, tint = '#fff' }: { icon: IconName; label?: string; onPress: () => void; tint?: string }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} style={{ alignItems: 'center', gap: 4 }} accessibilityRole="button" accessibilityLabel={label ?? icon}>
      <Ionicons name={icon} size={30} color={tint} />
      {label ? <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{label}</Text> : null}
    </Pressable>
  )
}

export default function ReelCard({ post, height, active, bottomInset, onPressUser, onPressTag }: Props) {
  const { labelForSlug } = useSkills()
  const e = useEngagement(post)
  const [muted, setMuted] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  useWatchTime(post.id, active)

  return (
    <View style={{ height, backgroundColor: colors.night }}>
      {post.video ? (
        <Pressable style={{ flex: 1 }} onPress={() => setMuted((m) => !m)} accessibilityLabel={muted ? 'Unmute' : 'Mute'}>
          <VideoPlayer uri={post.video} posterUri={post.image} style={{ flex: 1 }} isLooping shouldPlay={active} isMuted={muted} />
        </Pressable>
      ) : (
        <Image source={{ uri: post.image }} style={{ flex: 1 }} contentFit="cover" />
      )}

      {muted && post.video ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: '45%', alignSelf: 'center', backgroundColor: colors.overlay, borderRadius: 30, padding: 14 }}>
          <Ionicons name="volume-mute" size={26} color="#fff" />
        </View>
      ) : null}

      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 220 + bottomInset, backgroundColor: 'rgba(0,0,0,0.32)' }} />

      <View style={{ position: 'absolute', left: space.lg, right: 84, bottom: bottomInset + space.lg, gap: space.sm }}>
        <Pressable onPress={onPressUser} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Avatar uri={post.avatarUrl} name={post.user} size={34} />
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>{post.user}</Text>
        </Pressable>
        <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 15, lineHeight: 21 }} numberOfLines={3}>
          {post.caption}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {post.tags.slice(0, 3).map((t) => (
            <Pressable key={t} onPress={() => onPressTag(t)} style={{ backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>#{labelForSlug(t)}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ position: 'absolute', right: space.md, bottom: bottomInset + space.lg, gap: space.xl, alignItems: 'center' }}>
        <Action icon={e.liked ? 'heart' : 'heart-outline'} tint={e.liked ? colors.accent : '#fff'} label={compactNumber(e.likes)} onPress={() => void e.toggleLike().catch(report)} />
        <Action
          icon="chatbubble-ellipses-outline"
          label={compactNumber(e.commentCount)}
          onPress={() => {
            setCommentsOpen(true)
            void e.loadComments().catch(report)
          }}
        />
        <Action icon={e.saved ? 'bookmark' : 'bookmark-outline'} tint={e.saved ? colors.accent : '#fff'} label="Save" onPress={() => void e.toggleSave().catch(report)} />
        <Action icon="arrow-redo-outline" label="Share" onPress={() => void e.share().catch(() => {})} />
      </View>

      <CommentsSheet visible={commentsOpen} onClose={() => setCommentsOpen(false)} comments={e.comments} loading={e.commentsLoading} onSubmit={e.addComment} onDelete={e.deleteComment} />
    </View>
  )
}
