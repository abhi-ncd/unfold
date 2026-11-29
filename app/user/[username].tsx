import { ProfileTopBar, ProfileView } from '@/components/ProfileView'
import { useAuth } from '@/context/AuthContext'
import { colors } from '@/styles/theme'
import { useLocalSearchParams } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function UserProfile() {
  const { username } = useLocalSearchParams<{ username: string }>()
  const { profile } = useAuth()
  const name = decodeURIComponent(username ?? '')
  // Tapping your own name opens your own profile (with saved posts and stats).
  const isMe = name === profile?.username
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ProfileView username={isMe ? undefined : name} topBar={<ProfileTopBar title={name} back />} />
    </SafeAreaView>
  )
}
