import ReelCard from '@/components/ReelCard'
import { IconButton } from '@/components/ui/kit'
import { useFeed } from '@/hooks/useFeed'
import { fetchPostsByIds } from '@/lib/api'
import type { SkillPost } from '@/lib/learning'
import { colors } from '@/styles/theme'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, FlatList, Text, View, useWindowDimensions, type ListViewToken as ViewToken } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const VIEWABILITY = { itemVisiblePercentThreshold: 70 }

/** Full-screen vertical reels, starting at the tapped post. */
export default function Reels() {
  const { id, tag } = useLocalSearchParams<{ id: string; tag?: string }>()
  const router = useRouter()
  const { height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const { posts: feed, loading } = useFeed(tag || 'all')
  const [single, setSingle] = useState<SkillPost | null>(null)

  // A post can be opened from a profile or a share link even if it isn't in the feed.
  const inFeed = feed.some((p) => p.id === id)
  useEffect(() => {
    if (loading || inFeed || !id) return
    fetchPostsByIds([id]).then((r) => setSingle(r[0] ?? null)).catch(() => setSingle(null))
  }, [loading, inFeed, id])

  const posts = useMemo(() => (inFeed ? feed : single ? [single, ...feed] : feed), [inFeed, feed, single])
  const startIndex = Math.max(0, posts.findIndex((p) => p.id === id))
  const [activeId, setActiveId] = useState<string | undefined>(id)

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const first = viewableItems.find((v) => v.isViewable)?.item?.id as string | undefined
    if (first) setActiveId(first)
  }, [])

  // Opening from the feed uses the cached feed, so this is ready on the first frame.
  const openUser = useCallback((p: SkillPost) => router.push(`/user/${encodeURIComponent(p.user)}`), [router])
  const openTag = useCallback((t: string) => router.push(`/skill/${t}`), [router])

  const ready = inFeed || single !== null || (!loading && posts.length >= 0)

  return (
    <View style={{ flex: 1, backgroundColor: colors.night }}>
      {!ready ? (
        <ActivityIndicator color="#fff" style={{ flex: 1 }} />
      ) : posts.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff' }}>This post isn’t available.</Text>
        </View>
      ) : (
        <FlatList
          key={`${startIndex}-${posts.length > 0}`}
          data={posts}
          keyExtractor={(p) => p.id}
          pagingEnabled
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          initialScrollIndex={startIndex}
          getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
          windowSize={3}
          renderItem={({ item }) => (
            <ReelCard post={item} height={height} topInset={insets.top} bottomInset={insets.bottom} active={activeId === item.id} onPressUser={openUser} onPressTag={openTag} />
          )}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={VIEWABILITY}
        />
      )}
      <IconButton
        icon="chevron-back"
        label="Back"
        color="#fff"
        size={28}
        onPress={() => router.back()}
        style={{ position: 'absolute', top: insets.top + 6, left: 10, backgroundColor: colors.overlay, borderRadius: 22 }}
      />
    </View>
  )
}
