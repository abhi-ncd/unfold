import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { Image, Text, TouchableOpacity, View } from 'react-native'
import { styles } from './PostCard.styles'

type Props = {
  user: string
  image: string
  caption: string
  likes: number
  comments: number
}

export default function PostCard({
  user,
  image,
  caption,
  likes,
  comments,
}: Props) {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.avatar} />
        <Text style={styles.username}>{user}</Text>
      </View>

      <Image source={{ uri: image }} style={styles.image} />

      <View style={styles.actions}>
        <View style={styles.leftActions}>
          <TouchableOpacity onPress={() => setLiked(!liked)}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={26}
              color={liked ? 'red' : 'black'}
            />
          </TouchableOpacity>

          <Ionicons name="chatbubble-outline" size={24} />
          <Ionicons name="paper-plane-outline" size={24} />
        </View>

        <TouchableOpacity onPress={() => setSaved(!saved)}>
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={24}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.likes}>
        {likes + (liked ? 1 : 0)} likes
      </Text>

      <Text style={styles.caption}>
        <Text style={styles.username}>{user} </Text>
        {caption}
      </Text>

      <Text style={styles.comments}>
        View all {comments} comments
      </Text>
    </View>
  )
}