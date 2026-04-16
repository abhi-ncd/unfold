import { useCallback, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from 'react-native'
import { useSkills } from '@/context/SkillsContext'
import { useRouter } from 'expo-router'
import AppHeader from '../../components/AppHeader/AppHeader'
import PostCard from '../../components/PostCard/PostCard'
import { useFeed } from '../../hooks/useFeed'
import { colors } from '../../styles/colors'

export default function HomeScreen() {
  const { refresh: refreshSkills } = useSkills()
  const activeTag = 'all'
  const { posts, loading, error, refresh } = useFeed(activeTag)
  const router = useRouter()
  const [activePostId, setActivePostId] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const onViewRef = useRef(
    ({ viewableItems }: { viewableItems: Array<{ item: { id: string } }> }) => {
      const first = viewableItems[0]?.item?.id
      if (first) setActivePostId(first)
    }
  )
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 70,
  })

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await Promise.all([refresh(), refreshSkills()])
    setRefreshing(false)
  }, [refresh, refreshSkills])

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Skill Feed" />

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <View>
            <View style={{ paddingHorizontal: 12, paddingBottom: 10 }}>
              <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 2 }}>
                Learn by watching
              </Text>
              <Text style={{ color: '#666' }}>
                Short-form skill content, filtered by what you want to improve.
              </Text>
            </View>
            {loading ? (
              <View style={{ paddingVertical: 12 }}>
                <ActivityIndicator />
              </View>
            ) : null}
            {error ? (
              <Text style={{ color: '#b00020', paddingHorizontal: 12, paddingBottom: 10 }}>
                Feed is unavailable right now. Showing cached content.
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View style={{ padding: 24, alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '700', marginBottom: 6 }}>
              No posts for this skill yet
            </Text>
            <Text style={{ color: '#666', textAlign: 'center' }}>
              Try another tag or create the first post in this category.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <PostCard
            id={item.id}
            user={item.user}
            avatarUrl={item.avatarUrl}
            image={item.image}
            video={item.video}
            caption={item.caption}
            likes={item.likes}
            comments={item.comments}
            tags={item.tags}
            active={activePostId === item.id}
            onOpen={() => router.push(`/reel/${item.id}`)}
            onPressUser={() => router.push(`/user/${encodeURIComponent(item.user)}`)}
          />
        )}
        onViewableItemsChanged={onViewRef.current as any}
        viewabilityConfig={viewabilityConfig.current}
      />
    </View>
  )
}