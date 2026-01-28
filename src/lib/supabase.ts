import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isSupabaseConnected = !!(supabaseUrl && supabaseAnonKey)

// This will be null if the env vars are not set.
// The app will then fall back to a local mode.
export const supabase = isSupabaseConnected
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null
