import { useSyncExternalStore } from 'react'

/**
 * App-wide sound setting, like Instagram: unmute one video and every video plays
 * with sound until you mute again. Starts muted so the feed doesn't blare on launch.
 */
let muted = true
const listeners = new Set<() => void>()

export function setMuted(next: boolean) {
  if (next === muted) return
  muted = next
  listeners.forEach((l) => l())
}

export const toggleMuted = () => setMuted(!muted)

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function useMuted() {
  return useSyncExternalStore(subscribe, () => muted, () => muted)
}
