import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const rawSupabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

function isValidConfiguredUrl(value: string): boolean {
  if (!value || value.includes('seu-projeto.supabase.co')) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidAnonKey(value: string): boolean {
  if (!value || value === 'sua-anon-public-key') return false;
  return value.length >= 20;
}

export const SUPABASE_PUBLIC_URL = isValidConfiguredUrl(rawSupabaseUrl) ? rawSupabaseUrl : '';
export const isSupabaseConfigured =
  Boolean(SUPABASE_PUBLIC_URL) && isValidAnonKey(rawSupabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_PUBLIC_URL, rawSupabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const STORAGE_BUCKET_NAME = 'forca-ancestral-media';
