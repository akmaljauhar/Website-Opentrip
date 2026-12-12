/**
 * supabase.ts — the Supabase client, used by admin pages only (sign-in,
 * saving events, uploads). The public site reads through publicApi.ts.
 */
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './env'
import { STORAGE_BUCKET } from './queries'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

export function storage() {
  return supabase.storage.from(STORAGE_BUCKET)
}
