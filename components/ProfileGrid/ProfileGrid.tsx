import { FlatList, Image } from 'react-native'
import { styles } from './ProfileGrid.styles'

const MOCK_POSTS = Array.from({ length: 12 }).map((_, i) => ({
  id: i.toString(),
  image: `https://picsum.photos/300/300?random=${i}`,
}))

export default function ProfileGrid() {
  return (
    <FlatList
      data={MOCK_POSTS}
      numColumns={3}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Image source={{ uri: item.image }} style={styles.image} />
      )}
      scrollEnabled={false}
    />
  )
}