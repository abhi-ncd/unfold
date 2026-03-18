import AppHeader from '@/components/AppHeader/AppHeader'
import { useMemo, useState } from 'react'
import {
  FlatList,
  Image,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { globalStyles as styles } from '../../styles/globalStyles'

const USERS = [
  { id: '1', username: 'abhimanyu', image: 'https://picsum.photos/300/301' },
  { id: '2', username: 'devlife', image: 'https://picsum.photos/300/302' },
  { id: '3', username: 'designguru', image: 'https://picsum.photos/300/303' },
  { id: '4', username: 'reactnative', image: 'https://picsum.photos/300/304' },
  { id: '5', username: 'startupmind', image: 'https://picsum.photos/300/305' },
  { id: '6', username: 'productbuild', image: 'https://picsum.photos/300/306' },
]

export default function SearchScreen() {
  const [query, setQuery] = useState('')

  const filteredResults = useMemo(() => {
    if (!query) return USERS
    return USERS.filter(user =>
      user.username.toLowerCase().includes(query.toLowerCase())
    )
  }, [query])

  return (
    <View style={styles.screen}>
      <AppHeader title="Search" />

      <View style={styles.container}>
        {/* Search Input */}
        <View
          style={{
            backgroundColor: '#eee',
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 8,
            marginBottom: 16,
          }}
        >
          <TextInput
            placeholder="Search users..."
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={Keyboard.dismiss}
          />
        </View>

        {/* Results */}
        {filteredResults.length === 0 ? (
          <Text style={{ color: 'gray', textAlign: 'center', marginTop: 20 }}>
            No results found
          </Text>
        ) : (
          <FlatList
            data={filteredResults}
            numColumns={3}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.gridThreeCol}>
                <Image
                  source={{ uri: item.image }}
                  style={{
                    width: '100%',
                    height: '100%',
                  }}
                />
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </View>
  )
}