import { Ionicons } from '@expo/vector-icons'
import * as Haptics from 'expo-haptics'
import { useEffect, useState, type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated'

type Burst = { id: number; x: number; y: number; tilt: number }

/** The big heart that pops where you double-tap, then floats away. */
function HeartBurst({ burst, onDone }: { burst: Burst; onDone: (id: number) => void }) {
  const scale = useSharedValue(0)
  const opacity = useSharedValue(1)
  const lift = useSharedValue(0)

  useEffect(() => {
    scale.set(withSequence(withSpring(1.2, { damping: 7, stiffness: 320 }), withTiming(1, { duration: 110 })))
    opacity.set(withDelay(480, withTiming(0, { duration: 260 })))
    lift.set(withDelay(480, withTiming(-60, { duration: 260 })))
    const t = setTimeout(() => onDone(burst.id), 800)
    return () => clearTimeout(t)
  }, [scale, opacity, lift, onDone, burst.id])

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: lift.get() }, { scale: scale.get() }, { rotate: `${burst.tilt}deg` }],
  }))

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: burst.x - 50, top: burst.y - 50, width: 100, height: 100, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Ionicons name="heart" size={96} color="#fff" style={{ textShadowColor: 'rgba(0,0,0,0.25)', textShadowRadius: 12, textShadowOffset: { width: 0, height: 2 } }} />
    </Animated.View>
  )
}

type Props = {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  /** Single tap (fires after the double-tap window, like Instagram). */
  onTap?: () => void
  /** Double tap: shows the heart and calls this. Instagram only ever likes here, never unlikes. */
  onDoubleTap?: () => void
  /** Press and hold. */
  onHoldStart?: () => void
  onHoldEnd?: () => void
}

/** Instagram-style media gestures: tap, double-tap to like with a heart burst, and hold. */
export function MediaGestures({ children, style, onTap, onDoubleTap, onHoldStart, onHoldEnd }: Props) {
  const [bursts, setBursts] = useState<Burst[]>([])
  const removeBurst = (id: number) => setBursts((b) => b.filter((x) => x.id !== id))

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDelay(220)
    .runOnJS(true)
    .onEnd((e, success) => {
      if (!success) return
      setBursts((b) => [...b.slice(-2), { id: Date.now(), x: e.x, y: e.y, tilt: Math.round(Math.random() * 30 - 15) }])
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
      onDoubleTap?.()
    })

  const singleTap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((_e, success) => {
      if (success) onTap?.()
    })

  const hold = Gesture.LongPress()
    .minDuration(220)
    .maxDistance(30)
    .runOnJS(true)
    .onStart(() => onHoldStart?.())
    .onFinalize((_e, success) => {
      if (success) onHoldEnd?.()
    })

  const gesture = onHoldStart ? Gesture.Race(hold, Gesture.Exclusive(doubleTap, singleTap)) : Gesture.Exclusive(doubleTap, singleTap)

  return (
    <GestureDetector gesture={gesture}>
      <View style={style} collapsable={false}>
        {children}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {bursts.map((b) => (
            <HeartBurst key={b.id} burst={b} onDone={removeBurst} />
          ))}
        </View>
      </View>
    </GestureDetector>
  )
}

/** Like button that pops when tapped, like Instagram's. */
export function LikeHeart({ liked, onPress, size, color, likedColor = '#ED4956', shadow }: { liked: boolean; onPress: () => void; size: number; color: string; likedColor?: string; shadow?: boolean }) {
  const scale = useSharedValue(1)
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }))
  const tap = Gesture.Tap()
    .hitSlop(8)
    .runOnJS(true)
    .onEnd((_e, success) => {
      if (!success) return
      scale.set(withSequence(withTiming(liked ? 0.8 : 1.3, { duration: 90 }), withSpring(1, { damping: 8, stiffness: 260 })))
      if (!liked) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
      onPress()
    })
  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={style} accessibilityRole="button" accessibilityLabel={liked ? 'Unlike' : 'Like'}>
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={size}
          color={liked ? likedColor : color}
          style={shadow ? { textShadowColor: 'rgba(0,0,0,0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 } : undefined}
        />
      </Animated.View>
    </GestureDetector>
  )
}
