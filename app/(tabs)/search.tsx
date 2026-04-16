import AppHeader from '@/components/AppHeader/AppHeader'
import { useAuth } from '@/context/AuthContext'
import { useFeed } from '@/hooks/useFeed'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { useSkills } from '@/context/SkillsContext'
import { useRouter } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native'

type ProfileHit = {
  id: string
  username: string
  avatar_url: string | null
}

export default function SearchScreen() {
  const router = useRouter()
  const { session } = useAuth()
  const { hashtagForSlug } = useSkills()
  const [query, setQuery] = useState('')
  const [profiles, setProfiles] = useState<ProfileHit[]>([])
  const [profilesLoading, setProfilesLoading] = useState(false)

  const { posts: mediaHits, loading: mediaLoading, refresh: refreshMedia, error } = useFeed(
    'all',
    query
  )
  const [refreshing, setRefreshing] = useState(false)

  const normalizedQuery = useMemo(() => query.trim(), [query])

  const searchProfiles = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setProfiles([])
      return
    }
    if (normalizedQuery.length < 2) {
      setProfiles([])
      return
    }

    setProfilesLoading(true)
    const { data, error: pErr } = await supabase
      .from('profiles')
      .select('id, username, avatar_url')
      .ilike('username', `%${normalizedQuery}%`)
      .limit(25)

    if (pErr) {
      setProfiles([])
      setProfilesLoading(false)
      return
    }

    const filtered =
      data?.filter((p) => (session?.user?.id ? p.id !== session.user.id : true)) ?? []
    setProfiles(filtered)
    setProfilesLoading(false)
  }, [normalizedQuery, session?.user?.id])

  useEffect(() => {
    const t = setTimeout(() => {
      void searchProfiles()
    }, 250)
    return () => clearTimeout(t)
  }, [searchProfiles])

  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([refreshMedia(), searchProfiles()])
    setRefreshing(false)
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <AppHeader title="Search" />

      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <View
          style={{
            backgroundColor: '#eee',
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 8,
            marginBottom: 12,
          }}
        >
          <TextInput
            placeholder="Search people, skills, captions…"
            placeholderTextColor="#666"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={Keyboard.dismiss}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 18 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View>
          <Text style={{ fontSize: 16, fontWeight: '800', marginBottom: 10 }}>Accounts</Text>
          {profilesLoading ? <ActivityIndicator /> : null}
          {normalizedQuery.length < 2 ? (
            <Text style={{ color: '#666' }}>Type at least 2 characters to search people.</Text>
          ) : profiles.length === 0 ? (
            <Text style={{ color: '#666' }}>No accounts found.</Text>
          ) : (
            <View style={{ gap: 10 }}>
              {profiles.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => router.push(`/user/${encodeURIComponent(p.username)}`)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
                >
                  <Image
                    source={{
                      uri:
                        p.avatar_url ??
                        `https://i.pravatar.cc/120?u=${encodeURIComponent(p.username)}`,
                    }}
                    style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#ddd' }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800' }}>@{p.username}</Text>
                    <Text style={{ color: '#666' }}>Profile</Text>
                  </View>
                  <Text style={{ color: '#999' }}>›</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View>
          <Text style={{ fontSize: 16, fontWeight: '800', marginBottom: 10 }}>Posts</Text>
          {mediaLoading ? <ActivityIndicator style={{ marginVertical: 8 }} /> : null}
          {error ? (
            <Text style={{ color: '#b00020', marginBottom: 10 }}>
              Couldn’t refresh posts right now.
            </Text>
          ) : null}
          {normalizedQuery.length === 0 ? (
            <Text style={{ color: '#666' }}>Start typing to filter posts.</Text>
          ) : mediaHits.length === 0 ? (
            <Text style={{ color: '#666' }}>No posts match that search.</Text>
          ) : (
            <FlatList
              data={mediaHits}
              numColumns={3}
              scrollEnabled={false}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable
                  style={{ width: '33%', aspectRatio: 1, padding: 2 }}
                  onPress={() => router.push(`/reel/${item.id}`)}
                >
                  <Image source={{ uri: item.image }} style={{ width: '100%', height: '100%' }} />
                  <View
                    style={{
                      position: 'absolute',
                      bottom: 6,
                      left: 6,
                      backgroundColor: 'rgba(0,0,0,0.65)',
                      borderRadius: 10,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: 11 }}>
                      {item.tags[0] ? `#${hashtagForSlug(item.tags[0])}` : '#'}
                    </Text>
                  </View>
                </Pressable>
              )}
            />
          )}
        </View>
      </ScrollView>
    </View>
  )
}
