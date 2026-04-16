import AppHeader from '@/components/AppHeader/AppHeader'
import UploadGrid from '@/components/UploadGrid/UploadGrid'
import { useFollow } from '@/hooks/useFollow'
import { useUserProfile } from '@/hooks/useUserProfile'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native'
export default function UserProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>()
  const router = useRouter()
  const { profile, loading, error, refresh } = useUserProfile(username)
  const { following, loading: followLoading, toggleFollow } = useFollow(profile?.id)
  const [refreshing, setRefreshing] = useState(false)

  useFocusEffect(
    useCallback(() => {
      refresh()
    }, [refresh])
  )

  const title = useMemo(() => `@${username}`, [username])

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <AppHeader title="Profile" />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true)
              await refresh()
              setRefreshing(false)
            }}
          />
        }
      >
        <Pressable onPress={() => router.back()} style={{ alignSelf: 'flex-start' }}>
          <Text style={{ fontWeight: '800' }}>Back</Text>
        </Pressable>

        {loading && !profile ? (
          <ActivityIndicator style={{ marginTop: 20 }} />
        ) : null}

        {error && !profile ? (
          <Text style={{ color: '#b00020', marginTop: 10 }}>{error}</Text>
        ) : null}

        {profile ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              {profile.avatarUrl ? (
                <Image
                  source={{ uri: profile.avatarUrl }}
                  style={{ width: 76, height: 76, borderRadius: 38 }}
                />
              ) : (
                <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: '#eee' }} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 20, fontWeight: '700' }}>{title}</Text>
                <Text style={{ color: '#444', marginTop: 4 }}>{profile.bio}</Text>
              </View>
            </View>

            <Pressable
              onPress={toggleFollow}
              disabled={followLoading}
              style={{
                borderWidth: 1,
                borderColor: '#111',
                borderRadius: 10,
                paddingVertical: 12,
                alignItems: 'center',
                backgroundColor: following ? '#111' : '#fff',
                opacity: followLoading ? 0.6 : 1,
              }}
            >
              <Text style={{ color: following ? '#fff' : '#111', fontWeight: '800' }}>
                {following ? 'Following' : 'Follow'}
              </Text>
            </Pressable>

            <Text style={{ fontWeight: '700', fontSize: 16 }}>Uploads</Text>
            {profile.uploads.length === 0 ? (
              <Text style={{ color: '#666' }}>No uploads yet.</Text>
            ) : (
              <UploadGrid items={profile.uploads} onOpen={(item) => router.push(`/reel/${item.id}`)} />
            )}
          </>
        ) : null}
      </ScrollView>
    </View>
  )
}
