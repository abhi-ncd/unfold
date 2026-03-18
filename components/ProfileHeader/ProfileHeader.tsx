import { Image, Text, View } from 'react-native'
import { styles } from './ProfileHeader.styles'

export default function ProfileHeader() {
  return (
    <View style={styles.container}>
      <Image
        source={{ uri: 'https://i.pravatar.cc/20' }}
        style={styles.avatar}
      />

      <View style={styles.info}>
        <Text style={styles.username}>username</Text>
        <Text style={styles.bio}>
          Learning drums 🥁 | Guitar 🎸 | Building daily 🚀
        </Text>
      </View>
    </View>
  )
}