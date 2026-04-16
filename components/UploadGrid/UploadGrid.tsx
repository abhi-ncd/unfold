import { ResizeMode, Video } from 'expo-av'
import { FlatList, Image, Pressable, Text, View } from 'react-native'

const isVideoUrl = (uri: string) => /\.(mp4|mov|m4v|webm)(\?|$)/i.test(uri)

type UploadItem = { id: string; image: string; video?: string }

export default function UploadGrid({
  items,
  onOpen,
  onDelete,
}: {
  items: UploadItem[]
  onOpen?: (item: UploadItem) => void
  onDelete?: (item: UploadItem) => void
}) {
  return (
    <FlatList
      data={items}
      numColumns={3}
      scrollEnabled={false}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => {
            if (!item.video) return
            onOpen?.(item)
          }}
          style={{ width: '33%', aspectRatio: 1, padding: 2 }}
        >
          {isVideoUrl(item.video ?? item.image) ? (
            <Video
              source={{ uri: item.video ?? item.image }}
              style={{ width: '100%', height: '100%', backgroundColor: '#000' }}
              resizeMode={ResizeMode.COVER}
              shouldPlay={false}
              isMuted
              useNativeControls={false}
            />
          ) : (
            <Image source={{ uri: item.image }} style={{ width: '100%', height: '100%' }} />
          )}
          {onDelete ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation()
                onDelete(item)
              }}
              style={{
                position: 'absolute',
                top: 6,
                right: 6,
                backgroundColor: 'rgba(0,0,0,0.6)',
                borderRadius: 999,
                width: 24,
                height: 24,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '800' }}>×</Text>
            </Pressable>
          ) : null}
        </Pressable>
      )}
    />
  )
}
