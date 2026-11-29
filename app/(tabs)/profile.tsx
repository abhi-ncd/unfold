import { ProfileTopBar, ProfileView } from '@/components/ProfileView'
import { colors } from '@/styles/theme'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function MyProfile() {
  const router = useRouter()
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ProfileView topBar={<ProfileTopBar title="Profile" onSettings={() => router.push('/settings')} />} />
    </SafeAreaView>
  )
}
