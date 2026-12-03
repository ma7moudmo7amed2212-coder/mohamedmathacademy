import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// اتصال عادي بصلاحيات المستخدم
export function supabaseFor(token) {
  if (!url || !anonKey) {
    throw new Error('Supabase environment variables are missing');
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    global: token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {}
  });
}

// اتصال إداري لإنشاء وإدارة الحسابات
export function supabaseAdmin() {
  if (!url || !serviceRoleKey) {
    throw new Error('Supabase admin environment variables are missing');
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}