const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

function looksLikePlaceholder(value: string) {
  const normalized = value.trim().toLowerCase()
  return (
    !normalized ||
    normalized.includes('기존') ||
    normalized.includes('placeholder') ||
    normalized.includes('anon_key') ||
    normalized.includes('service_role_key') ||
    normalized === 'your_supabase_anon_key'
  )
}

export function hasValidPublicSupabaseEnv() {
  return (
    SUPABASE_URL.startsWith('https://') &&
    SUPABASE_URL.includes('.supabase.co') &&
    !looksLikePlaceholder(SUPABASE_ANON_KEY) &&
    SUPABASE_ANON_KEY.length > 100
  )
}

export function getPublicSupabaseEnv() {
  if (!hasValidPublicSupabaseEnv()) {
    throw new Error(
      'Supabase env is invalid. Check .env.local and set NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY to real values.'
    )
  }

  return {
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
  }
}
