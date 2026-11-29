import type { SkillPost } from '@/lib/learning'
import { colors, radius } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { Pressable, View } from 'react-native'

/** Three-column thumbnail grid. Uses thumbnails only (no video players per tile). */
export function PostGrid({ posts, onOpen, onLongPress }: { posts: SkillPost[]; onOpen: (p: SkillPost) => void; onLongPress?: (p: SkillPost) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -2 }}>
      {posts.map((p) => (
        <Pressable
          key={p.id}
          onPress={() => onOpen(p)}
          onLongPress={onLongPress ? () => onLongPress(p) : undefined}
          style={({ pressed }) => ({ width: '33.333%', aspectRatio: 4 / 5, padding: 2, opacity: pressed ? 0.8 : 1 })}
        >
          <View style={{ flex: 1, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surfaceAlt }}>
            <Image source={{ uri: p.image }} style={{ flex: 1 }} contentFit="cover" transition={150} />
            {p.video ? <Ionicons name="play" size={14} color="#fff" style={{ position: 'absolute', top: 6, right: 6 }} /> : null}
          </View>
        </Pressable>
      ))}
    </View>
  )
}
