import { PathCard } from '@/components/PathCard'
import { PostGrid } from '@/components/PostGrid'
import { Avatar, EmptyState, SectionTitle } from '@/components/ui/kit'
import { useAuth } from '@/context/AuthContext'
import { useSkills } from '@/context/SkillsContext'
import { useFeed } from '@/hooks/useFeed'
import { usePaths } from '@/hooks/usePaths'
import { searchProfiles } from '@/lib/api'
import { LEARNING_PATHS } from '@/lib/paths'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

type Person = { id: string; username: string; avatarUrl: string; bio: string }

export default function Discover() {
  const router = useRouter()
  const { userId } = useAuth()
  const { skills } = useSkills()
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [peopleResult, setPeopleResult] = useState<{ q: string; list: Person[] }>({ q: '', list: [] })
  const { posts, allPosts, loading, refresh } = useFeed('all', debounced)
  const { state: pathState } = usePaths()
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 250)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    if (debounced.length < 2) return
    let cancelled = false
    searchProfiles(debounced, userId)
      .catch(() => [] as Person[])
      .then((list) => {
        if (!cancelled) setPeopleResult({ q: debounced, list })
      })
    return () => {
      cancelled = true
    }
  }, [debounced, userId])
  const people = debounced.length >= 2 && peopleResult.q === debounced ? peopleResult.list : []
  const peopleLoading = debounced.length >= 2 && peopleResult.q !== debounced

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    allPosts.forEach((p) => p.tags.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)))
    return m
  }, [allPosts])

  // Skills with posts first, then alphabetical.
  const browse = useMemo(
    () => [...skills].sort((a, b) => (counts.get(b.slug) ?? 0) - (counts.get(a.slug) ?? 0) || a.name.localeCompare(b.name)),
    [skills, counts]
  )

  const q = debounced.toLowerCase().replace(/^#/, '')
  const skillHits = q ? skills.filter((s) => s.name.toLowerCase().includes(q) || s.slug.includes(q)).slice(0, 8) : []
  const searching = debounced.length > 0

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.md, gap: space.md }}>
        <Text style={type.display}>Discover</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 }}>
          <Ionicons name="search" size={18} color={colors.inkMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Skills, people or captions"
            placeholderTextColor={colors.inkMuted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            style={{ flex: 1, paddingVertical: 12, fontSize: 15, color: colors.ink }}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.inkMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xxxl, gap: space.xxl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.accent}
            onRefresh={async () => {
              setRefreshing(true)
              await refresh()
              setRefreshing(false)
            }}
          />
        }
      >
        {searching ? (
          <>
            {skillHits.length > 0 ? (
              <View>
                <SectionTitle title="Skills" />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {skillHits.map((s) => (
                    <Pressable key={s.slug} onPress={() => router.push(`/skill/${s.slug}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 }}>
                      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: s.color ?? colors.inkMuted }} />
                      <Text style={{ fontWeight: '700', color: colors.ink }}>{s.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            <View>
              <SectionTitle title="People" />
              {peopleLoading ? <ActivityIndicator color={colors.accent} /> : null}
              {!peopleLoading && debounced.length < 2 ? <Text style={type.caption}>Type two letters to search people.</Text> : null}
              {!peopleLoading && debounced.length >= 2 && people.length === 0 ? <Text style={type.caption}>No one matches “{debounced}”.</Text> : null}
              <View style={{ gap: space.md }}>
                {people.map((p) => (
                  <Pressable key={p.id} onPress={() => router.push(`/user/${encodeURIComponent(p.username)}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                    <Avatar uri={p.avatarUrl} name={p.username} size={44} />
                    <View style={{ flex: 1 }}>
                      <Text style={type.heading}>{p.username}</Text>
                      {p.bio ? (
                        <Text style={type.caption} numberOfLines={1}>
                          {p.bio}
                        </Text>
                      ) : null}
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />
                  </Pressable>
                ))}
              </View>
            </View>

            <View>
              <SectionTitle title="Posts" />
              {loading ? <ActivityIndicator color={colors.accent} /> : posts.length === 0 ? <Text style={type.caption}>No posts match “{debounced}”.</Text> : <PostGrid posts={posts} onOpen={(p) => router.push(`/reel/${p.id}`)} />}
            </View>
          </>
        ) : (
          <>
            <View>
              <SectionTitle title="Learning paths" action="See all" onAction={() => router.push('/learn')} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md }} style={{ marginHorizontal: -space.lg }}>
                <View style={{ width: space.lg - space.md }} />
                {LEARNING_PATHS.map((p) => (
                  <PathCard key={p.id} path={p} state={pathState} />
                ))}
                <View style={{ width: space.lg - space.md }} />
              </ScrollView>
            </View>

            <View>
              <SectionTitle title="Browse by skill" />
              {browse.length === 0 ? (
                <EmptyState icon="compass-outline" title="No skills yet" />
              ) : (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                  {browse.map((s) => {
                    const n = counts.get(s.slug) ?? 0
                    return (
                      <Pressable
                        key={s.slug}
                        onPress={() => router.push(`/skill/${s.slug}`)}
                        style={({ pressed }) => ({ width: '48.6%', backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space.md, gap: 6, opacity: pressed ? 0.85 : 1 })}
                      >
                        <View style={{ width: 28, height: 6, borderRadius: 3, backgroundColor: s.color ?? colors.inkMuted }} />
                        <Text style={type.heading} numberOfLines={1}>
                          {s.name}
                        </Text>
                        <Text style={type.caption}>{n === 0 ? 'No posts yet' : n === 1 ? '1 post' : `${n} posts`}</Text>
                      </Pressable>
                    )
                  })}
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
