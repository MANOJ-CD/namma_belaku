import { createClient } from '@supabase/supabase-js';

export const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://tmypjsgaxnauvtwixfac.supabase.co';
export const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_xmzOFrTNE9OmPZLcVP0b4A_9u5ehlPN';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

export const createClerkSupabaseClient = (clerkSessionToken?: string) => {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: clerkSessionToken
        ? { Authorization: `Bearer ${clerkSessionToken}` }
        : {},
    },
  });
};

