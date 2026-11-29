import { MentorCard } from '@/components/MentorCard'
import PostCard from '@/components/PostCard'
import { Chip, EmptyState, Pill } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { useFeed } from '@/hooks/useFeed'
import type { SkillPost } from '@/lib/learning'
import { colors, space, type } from '@/styles/theme'
import { useIsFocused, useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { ActivityIndicator, FlatList, Platform, RefreshControl, ScrollView, Text, View, type ListRenderItem, type ListViewToken as ViewToken } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const VIEWABILITY = { itemVisiblePercentThreshold: 60 }

export default function Home() {
  const router = useRouter()
  const focused = useIsFocused()
  const { profile, demo } = useAuth()
  const { labelForSlug, colorForSlug } = useSkills()
  const [tag, setTag] = useState<string>('all')
  const { posts, allPosts, signals, loading, error, refresh } = useFeed(tag)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  // Chips: the user's interests first, then the most common tags in the feed.
  const chips = useMemo(() => {
    const counts = new Map<string, number>()
    allPosts.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)))
    const popular = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([t]) => t)
    return Array.from(new Set([...(profile?.interestsPrimary ?? []), ...popular])).slice(0, 12)
  }, [allPosts, profile?.interestsPrimary])

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const first = viewableItems.find((v) => v.isViewable)?.item?.id as string | undefined
    if (first) setActiveId(first)
  }, [])

  const openPost = useCallback((p: SkillPost) => router.push({ pathname: '/reel/[id]', params: { id: p.id, tag } }), [router, tag])
  const openUser = useCallback((p: SkillPost) => router.push(`/user/${encodeURIComponent(p.user)}`), [router])
  const openTag = useCallback((t: string) => router.push(`/skill/${t}`), [router])

  const renderItem: ListRenderItem<SkillPost> = useCallback(
    ({ item }) => <PostCard post={item} active={focused && activeId === item.id} onOpen={openPost} onPressUser={openUser} onPressTag={openTag} />,
    [focused, activeId, openPost, openUser, openTag],
  )

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }, [refresh])

  const header = (
    <View style={{ gap: space.sm, paddingBottom: space.sm, borderBottomWidth: 0.5, borderBottomColor: colors.border, marginBottom: space.xs }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingHorizontal: space.md, paddingVertical: 2 }}>
        <Chip label="For you" icon="sparkles" selected={tag === 'all'} onPress={() => setTag('all')} />
        {chips.map((t) => (
          <Chip key={t} label={labelForSlug(t)} color={colorForSlug(t)} selected={tag === t} onPress={() => setTag(tag === t ? 'all' : t)} />
        ))}
      </ScrollView>
      {tag === 'all' ? (
        <View style={{ paddingHorizontal: space.md }}>
          <MentorCard signals={signals} practised={[]} compact />
        </View>
      ) : null}
      {error ? (
        <Text style={[type.caption, { color: colors.danger, paddingHorizontal: space.lg }]}>Couldn’t refresh the feed: {error}</Text>
      ) : null}
    </View>
  )

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.surface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, paddingVertical: 6, gap: space.sm }}>
        <Text style={{ fontFamily: type.hero.fontFamily, fontSize: 28, fontWeight: '700', color: colors.ink, letterSpacing: -0.5 }}>unfold</Text>
        {demo ? <Pill label="DEMO" tone="gold" /> : null}
      </View>
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={header}
        renderItem={renderItem}
        extraData={activeId}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color={colors.accent} style={{ marginTop: space.xxxl }} />
          ) : (
            <EmptyState
              icon="videocam-outline"
              title={tag === 'all' ? 'No posts yet' : `No ${labelForSlug(tag).toLowerCase()} posts yet`}
              body={tag === 'all' ? 'Be the first to share what you’re practising.' : 'Share your practice and start this corner of Unfold.'}
              action="Post a video"
              onAction={() => router.push('/create')}
            />
          )
        }
        onViewableItemsChanged={onViewable}
        viewabilityConfig={VIEWABILITY}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        contentContainerStyle={{ paddingBottom: space.xl }}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={7}
        // Clipping unmounts native video views on iOS and causes a black flash, so only Android uses it.
        removeClippedSubviews={Platform.OS === 'android'}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  )
}
