import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let client = null;

// Only create a client if the URL is a valid http/https url and the key is present.
if (supabaseUrl && (supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://')) && supabaseAnonKey) {
  client = createClient(supabaseUrl, supabaseAnonKey)
} else {
  // This warning will show up in the server logs if the env vars are missing.
  console.warn("Supabase credentials not found or are invalid. App is running in a disconnected state. Please check your .env.local file.");
}

// If the client is null, the app will run in local/disconnected mode.
export const supabase = client;
