import ReelCard from '@/components/ReelCard/ReelCard'
import { useFeed } from '@/hooks/useFeed'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'

export default function ReelModeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { height: windowHeight } = useWindowDimensions()
  const insets = useSafeAreaInsets()

  const reelHeight = useMemo(
    () => Math.max(520, Math.floor(windowHeight - insets.top - insets.bottom)),
    [windowHeight, insets.top, insets.bottom]
  )

  // Reel mode always shows the full feed so you can swipe.
  const { posts } = useFeed('all')

  const initialIndex = useMemo(() => {
    const idx = posts.findIndex((p) => p.id === id)
    return idx >= 0 ? idx : 0
  }, [posts, id])

  const [activeId, setActiveId] = useState<string | null>(posts[initialIndex]?.id ?? null)

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: Array<{ item: { id: string } }> }) => {
      const first = viewableItems?.[0]?.item?.id
      if (first) setActiveId(first)
    },
    []
  )

  const viewabilityConfig = useMemo(
    () => ({
      itemVisiblePercentThreshold: 80,
    }),
    []
  )

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }} edges={['top', 'bottom']}>
      <Pressable
        onPress={() => router.back()}
        style={{
          position: 'absolute',
          zIndex: 10,
          top: 10,
          left: 14,
          backgroundColor: 'rgba(0,0,0,0.55)',
          borderRadius: 999,
          paddingHorizontal: 12,
          paddingVertical: 8,
        }}
      >
        <Text style={{ color: '#fff', fontWeight: '800' }}>Back</Text>
      </Pressable>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        pagingEnabled
        snapToInterval={reelHeight}
        decelerationRate="fast"
        initialScrollIndex={initialIndex}
        getItemLayout={(_, index) => ({
          length: reelHeight,
          offset: reelHeight * index,
          index,
        })}
        renderItem={({ item }) => (
          <ReelCard
            id={item.id}
            height={reelHeight}
            user={item.user}
            caption={item.caption}
            tags={item.tags}
            videoUrl={item.video}
            posterUrl={item.image}
            likes={item.likes}
            comments={item.comments}
            active={activeId === item.id}
          />
        )}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged as any}
      />
    </SafeAreaView>
  )
}

