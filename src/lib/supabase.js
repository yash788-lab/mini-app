import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabaseConfig = Boolean(url && key);

export const supabase = hasSupabaseConfig ? createClient(url, key) : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Missing Supabase credentials. Create a project .env with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }

  return supabase;
}
