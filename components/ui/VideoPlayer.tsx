import { useEvent } from 'expo'
import { useVideoPlayer, VideoView } from 'expo-video'
import { useEffect } from 'react'
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

type Props = {
  uri: string
  style?: StyleProp<ViewStyle>
  shouldPlay?: boolean
  isLooping?: boolean
  isMuted?: boolean
  nativeControls?: boolean
  /** Shown over the video while it isn't playing. */
  posterUri?: string
}

/**
 * Thin wrapper over expo-video (replaces the old expo-av <Video>).
 * Playback errors are swallowed so a bad URL never breaks a feed.
 */
export default function VideoPlayer({
  uri,
  style,
  shouldPlay = false,
  isLooping = false,
  isMuted = false,
  nativeControls = false,
  posterUri,
}: Props) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = isLooping
    p.muted = isMuted
  })

  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing })

  // expo-video players are imperative objects; setting their props is the documented API.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    player.loop = isLooping
  }, [player, isLooping])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    player.muted = isMuted
  }, [player, isMuted])

  useEffect(() => {
    try {
      if (shouldPlay) player.play()
      else player.pause()
    } catch {
      // keep the UI stable on playback errors
    }
  }, [player, shouldPlay])

  return (
    <View style={style}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={nativeControls}
      />
      {posterUri && !isPlaying ? (
        <Image source={{ uri: posterUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : null}
    </View>
  )
}
