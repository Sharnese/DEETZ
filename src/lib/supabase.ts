import { createClient } from '@supabase/supabase-js'

// Use the provided Supabase credentials
const supabaseUrl = 'https://bmozoyxutqtnpzlxwamg.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJtb3pveXh1dHF0bnB6bHh3YW1nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA4MDI5ODksImV4cCI6MjA2NjM3ODk4OX0.APMS32n3LIuz2vdXiPZ9q8B6xUawCnK8WEgVeIXdm6w'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type User = {
  id: string
  email: string
  first_name: string
  last_name: string
}

export type AuthUser = {
  id: string
  email: string
  user_metadata: {
    first_name: string
    last_name: string
  }
}