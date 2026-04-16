import AppHeader from '@/components/AppHeader/AppHeader'
import UploadGrid from '@/components/UploadGrid/UploadGrid'
import { useAuth } from '@/context/AuthContext'
import { useProfile } from '@/hooks/useProfile'
import { supabase } from '@/lib/supabase'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, Image, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'

export default function ProfileScreen() {
  const { session, signOut, enabled } = useAuth()
  const { state, loading, refresh } = useProfile()
  const router = useRouter()
  const [refreshing, setRefreshing] = useState(false)

  const onRefresh = async () => {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }

  const deleteUpload = async (item: { id: string; video?: string }) => {
    Alert.alert('Delete post?', 'This will remove your video permanently.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (!session?.user?.id) {
            Alert.alert('Delete failed', 'Please log in again and retry.')
            return
          }
          const { error } = await supabase
            .from('videos')
            .delete()
            .eq('id', item.id)
            .eq('user_id', session.user.id)

          if (error) {
            const msg = String(error.message ?? '')
            if (msg.toLowerCase().includes('permission')) {
              Alert.alert(
                'Delete blocked',
                'Your database is missing delete policy for videos. Apply the latest migrations, then retry.'
              )
              return
            }
            Alert.alert('Delete failed', msg || 'Unknown error')
            return
          }
          await refresh()
        },
      },
    ])
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <AppHeader title="Profile" />

      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {state.avatarUrl ? (
            <Image source={{ uri: state.avatarUrl }} style={{ width: 76, height: 76, borderRadius: 38 }} />
          ) : (
            <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: '#eee' }} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: '700' }}>@{state.username}</Text>
            <Text style={{ color: '#666', marginTop: 4 }}>{state.bio}</Text>
          </View>
          <Pressable onPress={() => router.push('/settings')}>
            <Ionicons name="settings-outline" size={22} color="#111" />
          </Pressable>
        </View>

        <View
          style={{
            flexDirection: 'row',
            backgroundColor: '#f5f5f5',
            borderRadius: 12,
            paddingVertical: 14,
          }}
        >
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>{state.streak}</Text>
            <Text style={{ color: '#666' }}>Streak</Text>
          </View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>{state.skillsCount}</Text>
            <Text style={{ color: '#666' }}>Skills</Text>
          </View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '700' }}>{state.logsCount}</Text>
            <Text style={{ color: '#666' }}>Logs</Text>
          </View>
        </View>

        <Text style={{ fontWeight: '700', fontSize: 16 }}>Your uploads</Text>
        {state.uploads.length === 0 ? (
          <View
            style={{
              borderWidth: 1,
              borderColor: '#eee',
              borderRadius: 12,
              padding: 14,
              backgroundColor: '#fafafa',
            }}
          >
            <Text style={{ fontWeight: '600', marginBottom: 4 }}>No uploads yet</Text>
            <Text style={{ color: '#666' }}>
              Share your first skill video from the Create tab.
            </Text>
          </View>
        ) : (
          <UploadGrid
            items={state.uploads}
            onOpen={(item) => router.push(`/reel/${item.id}`)}
            onDelete={deleteUpload}
          />
        )}

        {enabled ? (
          <Pressable
            onPress={signOut}
            style={{
              borderWidth: 1,
              borderColor: '#ddd',
              borderRadius: 10,
              padding: 12,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontWeight: '700' }}>{loading ? 'Loading...' : 'Sign Out'}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  )
}