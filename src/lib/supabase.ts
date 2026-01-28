import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase credentials not found. App is running in a disconnected state. Please check your .env.local file.");
}

// The client is created with a ! assertion to allow the app to build
// even if the env vars are not present. The logic in the app will handle
// the disconnected state gracefully.
export const supabase = createClient(supabaseUrl!, supabaseAnonKey!)
