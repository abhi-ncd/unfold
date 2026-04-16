import AsyncStorage from '@react-native-async-storage/async-storage'

const memoryStore = new Map<string, string>()

const getFromMemory = async (key: string) => memoryStore.get(key) ?? null
const setToMemory = async (key: string, value: string) => {
  memoryStore.set(key, value)
}
const removeFromMemory = async (key: string) => {
  memoryStore.delete(key)
}

export const safeStorage = {
  getItem: async (key: string) => {
    try {
      return await AsyncStorage.getItem(key)
    } catch {
      return getFromMemory(key)
    }
  },
  setItem: async (key: string, value: string) => {
    try {
      await AsyncStorage.setItem(key, value)
    } catch {
      await setToMemory(key, value)
    }
  },
  removeItem: async (key: string) => {
    try {
      await AsyncStorage.removeItem(key)
    } catch {
      await removeFromMemory(key)
    }
  },
}

