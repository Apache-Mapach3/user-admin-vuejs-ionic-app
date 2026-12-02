import { createClient } from '@supabase/supabase-js';
import { CapacitorAuthStorage } from '../storage/CapacitorAuthStorage';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el archivo .env.');
}

export const supabase = createClient(url, anonKey, {
  auth: {
    storage: CapacitorAuthStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
