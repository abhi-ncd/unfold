/** Tiny app-wide change signal so screens refresh after something changes elsewhere. */
export type Topic = 'posts' | 'journal' | 'profile' | 'paths' | 'follows' | 'engagement'

const listeners = new Map<Topic, Set<() => void>>()

export function emit(topic: Topic) {
  listeners.get(topic)?.forEach((fn) => fn())
}

export function on(topic: Topic, fn: () => void) {
  const set = listeners.get(topic) ?? new Set()
  set.add(fn)
  listeners.set(topic, set)
  return () => {
    set.delete(fn)
  }
}
