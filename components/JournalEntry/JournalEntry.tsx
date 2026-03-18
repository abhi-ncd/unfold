import { useState } from 'react'
import { Text, TextInput, TouchableOpacity, View } from 'react-native'
import { styles } from './JournalEntry.styles'

export default function JournalEntry({ onSubmit }: { onSubmit: () => void }) {
  const [entry, setEntry] = useState('')

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="What did you learn today?"
        value={entry}
        onChangeText={setEntry}
        style={styles.input}
        multiline
      />

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          if (entry.trim()) {
            onSubmit()
            setEntry('')
          }
        }}
      >
        <Text style={styles.buttonText}>Log Entry</Text>
      </TouchableOpacity>
    </View>
  )
}