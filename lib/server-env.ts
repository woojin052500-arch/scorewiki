import { getPublicSupabaseEnv } from '@/lib/supabase-env'

export function getServiceRoleEnv() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''

  if (
    !serviceRoleKey ||
    serviceRoleKey.includes('service_role_key') ||
    serviceRoleKey.includes('placeholder')
  ) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is invalid. Check .env.local and set a real service role key.'
    )
  }

  return {
    ...getPublicSupabaseEnv(),
    serviceRoleKey,
  }
}
