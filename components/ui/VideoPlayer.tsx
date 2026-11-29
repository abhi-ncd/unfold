import { useEvent } from 'expo'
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
  /** Jump back to the start whenever this turns true (Instagram restarts a reel you scroll back to). */
  rewind?: boolean
  /** Thin playback progress bar along the bottom edge, like reels. */
  showProgress?: boolean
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
  rewind = false,
  showProgress = false,
}: Props) {
  // Cache remote videos on disk so reopening a post (feed -> reels) starts instantly.
  const player = useVideoPlayer(uri.startsWith('http') ? { uri, useCaching: true } : uri, (p) => {
    p.loop = isLooping
    p.muted = isMuted
    p.timeUpdateEventInterval = showProgress ? 0.1 : 0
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
    if (!rewind) return
    try {
      // eslint-disable-next-line react-hooks/immutability
      player.currentTime = 0
    } catch {
      // not loaded yet
    }
  }, [player, rewind])

  const time = useEvent(player, 'timeUpdate')
  const progress = showProgress && time && player.duration > 0 ? Math.min(1, time.currentTime / player.duration) : 0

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
      {showProgress ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, backgroundColor: 'rgba(255,255,255,0.25)' }}>
          <View style={{ width: `${progress * 100}%`, height: 2, backgroundColor: '#fff' }} />
        </View>
      ) : null}
    </View>
  )
}
