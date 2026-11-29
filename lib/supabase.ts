import { createClient } from '@supabase/supabase-js'
import 'react-native-url-polyfill/auto'
import type { Database } from './database.types'
import { safeStorage } from './safeStorage'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

const isValidSupabaseUrl =
  typeof supabaseUrl === 'string' &&
  /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl)

const isValidAnonKey =
  typeof supabaseAnonKey === 'string' &&
  supabaseAnonKey.length > 40 &&
  !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')

export const isSupabaseConfigured = isValidSupabaseUrl && isValidAnonKey

const fallbackUrl = 'https://placeholder-project.supabase.co'
const fallbackAnonKey =
  'placeholder-anon-key-placeholder-anon-key-placeholder-anon-key'

// With missing or malformed keys the app runs in demo mode; the client still needs a
// syntactically valid URL so creating it never throws.
export const supabase = createClient<Database>(
  isSupabaseConfigured ? supabaseUrl! : fallbackUrl,
  isSupabaseConfigured ? supabaseAnonKey! : fallbackAnonKey,
  {
    auth: {
      storage: safeStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
)