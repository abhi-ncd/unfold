import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { useProfileData } from '@/hooks/useProfileData'
import { deleteMyPost } from '@/lib/api'
import { compactNumber } from '@/lib/dates'
import { emit } from '@/lib/events'
import type { SkillPost } from '@/lib/learning'
import { pathById } from '@/lib/paths'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { PostGrid } from './PostGrid'
import { Avatar, Button, Card, EmptyState, IconButton, Pill, Segmented, Stat } from './ui/kit'

export function ProfileView({ username, topBar }: { username?: string; topBar?: React.ReactNode }) {
  const router = useRouter()
  const { userId, demo, plus } = useAuth()
  const { labelForSlug, colorForSlug } = useSkills()
  const p = useProfileData(username)
  const [tab, setTab] = useState<'posts' | 'saved'>('posts')
  const [refreshing, setRefreshing] = useState(false)
  const { profile, posts, saved, followers, following, certificates, stats } = p.data

  const remove = (post: SkillPost) => {
    if (!p.isMe || !userId) return
    Alert.alert('Delete this post?', 'The video and its likes and comments will be removed for good.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteMyPost(userId, post)
            emit('posts')
          } catch (e) {
            Alert.alert('Could not delete', e instanceof Error ? e.message : 'Try again.')
          }
        },
      },
    ])
  }

  if (!profile) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {p.loading ? <ActivityIndicator color={colors.accent} /> : <EmptyState icon="person-outline" title="Profile not found" body={p.error ?? undefined} />}
      </View>
    )
  }

  const certs = Object.entries(certificates)
  const list = tab === 'posts' ? posts : saved
  const interests = [...profile.interestsPrimary, ...profile.interestsExplore]

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: space.xxxl }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={colors.accent}
          onRefresh={async () => {
            setRefreshing(true)
            await p.refresh()
            setRefreshing(false)
          }}
        />
      }
    >
      {topBar}
      <View style={{ paddingHorizontal: space.lg, gap: space.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <Avatar uri={profile.avatarUrl} name={profile.username} size={84} />
          <View style={{ flex: 1, flexDirection: 'row' }}>
            <Stat value={compactNumber(posts.length)} label="Posts" />
            <Stat value={compactNumber(followers)} label="Followers" />
            <Stat value={compactNumber(following)} label="Following" />
          </View>
        </View>

        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Text style={type.title}>{profile.username}</Text>
            {p.isMe && plus ? <Pill label="PLUS" tone="plum" icon="star" /> : null}
            {p.isMe && demo ? <Pill label="DEMO" tone="gold" /> : null}
          </View>
          {profile.bio ? <Text style={type.bodySoft}>{profile.bio}</Text> : null}
          {p.isMe && interests.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.sm }}>
              {interests.slice(0, 6).map((s) => (
                <Pressable key={s} onPress={() => router.push(`/skill/${s}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colorForSlug(s) }} />
                  <Text style={{ fontSize: 12, fontWeight: '600', color: colors.ink }}>{labelForSlug(s)}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>

        {p.isMe ? (
          <Button label="Edit profile" variant="secondary" size="sm" icon="create-outline" onPress={() => router.push('/settings')} full />
        ) : userId ? (
          <Button
            label={p.data.isFollowing ? 'Following' : 'Follow'}
            icon={p.data.isFollowing ? 'checkmark' : 'person-add-outline'}
            variant={p.data.isFollowing ? 'secondary' : 'primary'}
            loading={p.followBusy}
            onPress={() => void p.toggleFollow().catch((e) => Alert.alert('Could not update', e.message))}
            full
          />
        ) : null}

        {certs.length > 0 ? (
          <View style={{ gap: space.sm }}>
            <Text style={type.micro}>Certificates</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
              {certs.map(([pathId, c]) => {
                const path = pathById(pathId)
                return (
                  <Pressable
                    key={pathId}
                    onPress={() => router.push({ pathname: '/certificate/[pathId]', params: { pathId, user: profile.username } })}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.goldSoft, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm }}
                  >
                    <Ionicons name="ribbon" size={18} color={colors.gold} />
                    <View>
                      <Text style={{ fontWeight: '700', color: colors.ink }}>{path ? labelForSlug(path.skill) : pathId}</Text>
                      <Text style={type.caption}>{Math.round(c.score * 100)}% · {c.code}</Text>
                    </View>
                  </Pressable>
                )
              })}
            </ScrollView>
          </View>
        ) : null}

        {p.isMe && stats && stats.posts > 0 ? (
          <Card style={{ gap: space.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Ionicons name="analytics-outline" size={18} color={colors.accent} />
              <Text style={type.heading}>Creator dashboard</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
              <Stat value={compactNumber(stats.likes)} label="Likes" />
              <Stat value={compactNumber(stats.comments)} label="Comments" />
              <Stat value={compactNumber(stats.watchMinutes)} label="Min watched" />
              {!demo ? <Stat value={compactNumber(stats.viewers)} label="Viewers" /> : null}
            </View>
          </Card>
        ) : null}

        {p.isMe ? (
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: 'posts', label: `Posts · ${posts.length}` },
              { value: 'saved', label: `Saved · ${saved.length}` },
            ]}
          />
        ) : (
          <Text style={type.title}>Posts</Text>
        )}

        {list.length === 0 ? (
          tab === 'saved' && p.isMe ? (
            <EmptyState icon="bookmark-outline" title="Nothing saved yet" body="Tap the bookmark on any post to keep it for later." />
          ) : p.isMe ? (
            <EmptyState icon="videocam-outline" title="Share your first practice clip" body="Posting your progress is the fastest way to get feedback." action="Post a video" onAction={() => router.push('/create')} />
          ) : (
            <EmptyState icon="videocam-outline" title="No posts yet" />
          )
        ) : (
          <>
            <PostGrid posts={list} onOpen={(post) => router.push(`/reel/${post.id}`)} onLongPress={p.isMe && tab === 'posts' ? remove : undefined} />
            {p.isMe && tab === 'posts' ? <Text style={[type.caption, { textAlign: 'center' }]}>Press and hold a post to delete it.</Text> : null}
          </>
        )}
      </View>
    </ScrollView>
  )
}

export function ProfileTopBar({ title, back, onSettings }: { title: string; back?: boolean; onSettings?: () => void }) {
  const router = useRouter()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, paddingVertical: space.sm, marginBottom: space.sm }}>
      {back ? <IconButton icon="chevron-back" label="Back" size={26} onPress={() => router.back()} /> : null}
      <Text style={[type.heading, { flex: 1, paddingLeft: back ? 0 : space.sm }]}>{title}</Text>
      {onSettings ? <IconButton icon="settings-outline" label="Settings" onPress={onSettings} /> : null}
    </View>
  )
}
