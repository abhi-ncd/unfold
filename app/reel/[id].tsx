import ReelCard from '@/components/ReelCard'
import { IconButton } from '@/components/ui/kit'
import { useFeed } from '@/hooks/useFeed'
import { fetchPostsByIds } from '@/lib/api'
import type { SkillPost } from '@/lib/learning'
import { colors } from '@/styles/theme'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, FlatList, Text, View, useWindowDimensions, type ListRenderItem, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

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
    fetchPostsByIds([id])
      .then((r) => setSingle(r[0] ?? null))
      .catch(() => setSingle(null))
  }, [loading, inFeed, id])

  const posts = useMemo(() => (inFeed ? feed : single ? [single, ...feed] : feed), [inFeed, feed, single])
  const startIndex = Math.max(
    0,
    posts.findIndex((p) => p.id === id),
  )
  const [activeId, setActiveId] = useState<string | undefined>(id)

  // Switch the playing reel the moment the swipe settles, like Instagram.
  const onSettle = useCallback(
    (ev: NativeSyntheticEvent<NativeScrollEvent>) => {
      const i = Math.round(ev.nativeEvent.contentOffset.y / height)
      const next = posts[Math.min(posts.length - 1, Math.max(0, i))]
      if (next) setActiveId(next.id)
    },
    [height, posts],
  )

  // Swipe right anywhere to go back, with the page following your finger.
  const dragX = useSharedValue(0)
  const goBack = useCallback(() => router.back(), [router])
  const swipeBack = Gesture.Pan()
    .activeOffsetX(18)
    .failOffsetY([-14, 14])
    .onUpdate((ev) => {
      dragX.set(Math.max(0, ev.translationX))
    })
    .onEnd((ev) => {
      if (ev.translationX > 110 || ev.velocityX > 800) {
        dragX.set(withTiming(600, { duration: 160 }))
        scheduleOnRN(goBack)
      } else {
        dragX.set(withSpring(0, { damping: 20, stiffness: 260 }))
      }
    })
  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dragX.get() }, { scale: 1 - Math.min(dragX.get(), 300) / 3000 }],
    borderRadius: dragX.get() > 0 ? 18 : 0,
  }))

  // Opening from the feed uses the cached feed, so this is ready on the first frame.
  const openUser = useCallback((p: SkillPost) => router.push(`/user/${encodeURIComponent(p.user)}`), [router])
  const openTag = useCallback((t: string) => router.push(`/skill/${t}`), [router])

  const renderItem: ListRenderItem<SkillPost> = useCallback(
    ({ item }) => (
      <ReelCard post={item} height={height} topInset={insets.top} bottomInset={insets.bottom} active={activeId === item.id} onPressUser={openUser} onPressTag={openTag} />
    ),
    [height, insets.top, insets.bottom, activeId, openUser, openTag],
  )

  const ready = inFeed || single !== null || (!loading && posts.length >= 0)

  return (
    <GestureDetector gesture={swipeBack}>
      <Animated.View style={[{ flex: 1, backgroundColor: colors.night, overflow: 'hidden' }, dragStyle]}>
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
            disableIntervalMomentum
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            initialScrollIndex={startIndex}
            getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
            windowSize={3}
            renderItem={renderItem}
            extraData={activeId}
            // The reel above and below are mounted (and their videos loaded) so a swipe plays instantly.
            initialNumToRender={2}
            maxToRenderPerBatch={2}
            onMomentumScrollEnd={onSettle}
            scrollsToTop={false}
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
      </Animated.View>
    </GestureDetector>
  )
}
