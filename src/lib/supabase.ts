import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

function buildPortalClient(storageKey?: string): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) return null;
  return createClient<Database>(supabaseUrl, supabasePublishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      ...(storageKey ? { storageKey } : {}),
    },
  });
}

// Public client (Home, About, Stories, Join registration)
export const supabase = buildPortalClient('tu-sb-public-auth');

// Session-isolated clients so Admin, Alumni, and Student portals can stay logged in concurrently
export const adminSupabase = buildPortalClient('tu-sb-admin-auth');
export const alumniSupabase = buildPortalClient('tu-sb-alumni-auth');
export const studentSupabase = buildPortalClient('tu-sb-student-auth');

