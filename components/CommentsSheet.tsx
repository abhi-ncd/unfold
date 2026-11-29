import { useAuth } from '@/context/AuthContext'
import { timeAgo } from '@/lib/dates'
import type { PostComment } from '@/lib/learning'
import { colors, radius, space, type } from '@/styles/theme'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Avatar } from './ui/kit'

type Props = {
  visible: boolean
  onClose: () => void
  comments: PostComment[]
  loading: boolean
  onSubmit: (body: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function CommentsSheet({ visible, onClose, comments, loading, onSubmit, onDelete }: Props) {
  const insets = useSafeAreaInsets()
  const { userId, profile } = useAuth()
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)

  const send = async () => {
    if (!draft.trim() || sending) return
    setSending(true)
    try {
      await onSubmit(draft)
      setDraft('')
    } catch (e) {
      Alert.alert('Comment not posted', e instanceof Error ? e.message : 'Try again.')
    } finally {
      setSending(false)
    }
  }

  const confirmDelete = (c: PostComment) =>
    Alert.alert('Delete comment?', c.body, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => void onDelete(c.id).catch((e) => Alert.alert('Could not delete', e.message)),
      },
    ])

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: colors.overlay }} onPress={onClose} accessibilityLabel="Close comments" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View
          style={{
            backgroundColor: colors.bg,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            paddingTop: space.sm,
            maxHeight: 560,
            paddingBottom: Math.max(insets.bottom, space.md),
          }}
        >
          <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: space.md }} />
          <Text style={[type.heading, { textAlign: 'center', marginBottom: space.sm }]}>Comments</Text>
          <FlatList
            data={comments}
            keyExtractor={(c) => c.id}
            style={{ minHeight: 160 }}
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.lg, paddingVertical: space.md }}
            ListEmptyComponent={
              loading ? (
                <ActivityIndicator color={colors.accent} />
              ) : (
                <Text style={[type.caption, { textAlign: 'center', paddingVertical: space.xl }]}>
                  No comments yet. Share a tip or ask a question.
                </Text>
              )
            }
            renderItem={({ item }) => {
              const mine = item.userId === userId || (!item.userId && item.username === profile?.username)
              return (
                <Pressable onLongPress={mine ? () => confirmDelete(item) : undefined} style={{ flexDirection: 'row', gap: space.md }}>
                  <Avatar name={item.username} size={32} />
                  <View style={{ flex: 1 }}>
                    <Text style={type.caption}>
                      <Text style={{ fontWeight: '700', color: colors.ink }}>{item.username}</Text>  {timeAgo(item.created_at)}
                    </Text>
                    <Text style={[type.body, { marginTop: 2 }]}>{item.body}</Text>
                  </View>
                  {mine ? (
                    <Pressable onPress={() => confirmDelete(item)} hitSlop={8} accessibilityLabel="Delete comment">
                      <Ionicons name="trash-outline" size={16} color={colors.inkMuted} />
                    </Pressable>
                  ) : null}
                </Pressable>
              )
            }}
          />
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.sm }}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Add a helpful comment"
              placeholderTextColor={colors.inkMuted}
              multiline
              maxLength={500}
              style={{
                flex: 1,
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: colors.border,
                paddingHorizontal: 14,
                paddingTop: 10,
                paddingBottom: 10,
                fontSize: 15,
                maxHeight: 110,
                color: colors.ink,
              }}
            />
            <Pressable
              onPress={send}
              disabled={!draft.trim() || sending}
              accessibilityLabel="Post comment"
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: colors.accent,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: !draft.trim() || sending ? 0.4 : 1,
              }}
            >
              {sending ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="arrow-up" size={20} color="#fff" />}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
