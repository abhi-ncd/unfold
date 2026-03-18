import AppHeader from '@/components/AppHeader/AppHeader'
import ProfileGrid from '@/components/ProfileGrid/ProfileGrid'
import ProfileHeader from '@/components/ProfileHeader/ProfileHeader'
import ProfileStats from '@/components/ProfileStats/ProfileStats'
import { ScrollView, View } from 'react-native'

export default function ProfileScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <AppHeader title="Profile" />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <ProfileHeader />
        <ProfileStats />
        <ProfileGrid />
      </ScrollView>
    </View>
  )
}