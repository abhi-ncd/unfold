import { useVideoPlayer, VideoView, type VideoContentFit } from 'expo-video'
import { useEffect, useState } from 'react'
import { Image } from 'expo-image'
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'

type Props = {
  uri: string
  style?: StyleProp<ViewStyle>
  shouldPlay?: boolean
  isLooping?: boolean
  isMuted?: boolean
  nativeControls?: boolean
  /** Shown until the first frame is on screen, so there's never a black flash. */
  posterUri?: string
  contentFit?: VideoContentFit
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
  contentFit = 'cover',
}: Props) {
  // Cache remote videos on disk so reopening a post (feed -> reels) starts instantly.
  const player = useVideoPlayer(uri.startsWith('http') ? { uri, useCaching: true } : uri, (p) => {
    p.loop = isLooping
    p.muted = isMuted
  })

  const [firstFrame, setFirstFrame] = useState(false)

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
        contentFit={contentFit}
        nativeControls={nativeControls}
        onFirstFrameRender={() => setFirstFrame(true)}
      />
      {posterUri && !firstFrame ? (
        <Image source={{ uri: posterUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : null}
    </View>
  )
}
