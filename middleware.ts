import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getPublicSupabaseEnv } from '@/lib/supabase-env'

const { url, anonKey } = getPublicSupabaseEnv()

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()

  const supabase = createServerClient(
    url,
    anonKey,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // /admin 경로 보호
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!user) {
      return NextResponse.redirect(new URL('/wiki', request.url))
    }

    // app_meta_data에서 role 체크 (DB 조회 없이)
    const role = user.app_metadata?.role
    if (role !== 'admin' && role !== 'sub_admin') {
      return NextResponse.redirect(new URL('/wiki', request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*']
}
