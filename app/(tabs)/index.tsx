import { FlatList, View } from 'react-native'
import AppHeader from '../../components/AppHeader/AppHeader'
import PostCard from '../../components/PostCard/PostCard'
import { colors } from '../../styles/colors'

const POSTS = [
  {
    id: '1',
    user: 'username',
    image: 'https://picsum.photos/600/600?1',
    caption: 'Grinding. Building. Scaling. 🚀',
    likes: 128,
    comments: 12,
  },
  {
    id: '2',
    user: 'username2',
    image: 'https://picsum.photos/600/600?2',
    caption: 'Late night coding hits different 💻🌙',
    likes: 342,
    comments: 48,
  },
]

export default function HomeScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Home" />

      <FlatList
        data={POSTS}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <PostCard {...item} />
        )}
      />
    </View>
  )
}