import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export default async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables.')
  }

  const pathname = request.nextUrl.pathname
  if (pathname === '/offline') {
    return supabaseResponse
  }

  const isPublicPage =
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/teacher-signup' ||
    pathname === '/teacher-login' ||
    pathname === '/sitemap.xml' ||
    pathname === '/robots.txt'

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    // Delete user-role cookie whenever unauthenticated
    supabaseResponse.cookies.delete('user-role')

    // 1. Protect all /api/** endpoints from unauthenticated access
    if (pathname.startsWith('/api')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    // 2. Protect private pages by redirecting to /login
    if (!isPublicPage) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    return supabaseResponse
  }

  // User is authenticated - resolve role strictly based on user.id & user.user_metadata
  // Cookie format is strictly `${user.id}:${role}` so a cookie from one user NEVER applies to another user!
  const rawCachedCookie = request.cookies.get('user-role')?.value
  let userRole: 'admin' | 'teacher' | 'attendance_staff' | null = null

  if (rawCachedCookie && rawCachedCookie.startsWith(`${user.id}:`)) {
    const roleVal = rawCachedCookie.slice(user.id.length + 1)
    if (roleVal === 'admin' || roleVal === 'teacher' || roleVal === 'attendance_staff') {
      userRole = roleVal
    }
  }

  // If not cached for THIS specific user, resolve accurately
  if (!userRole) {
    const metaRole = user.user_metadata?.role
    if (metaRole === 'attendance_staff') {
      userRole = 'attendance_staff'
    } else if (metaRole === 'teacher') {
      userRole = 'teacher'
    } else {
      // Check teachers table by auth_user_id or email
      try {
        const userEmail = user.email ? encodeURIComponent(user.email) : ''
        const filter = userEmail 
          ? `or=(auth_user_id.eq.${user.id},email.eq.${userEmail})`
          : `auth_user_id=eq.${user.id}`
        const res = await fetch(`${supabaseUrl}/rest/v1/teachers?select=role&${filter}`, {
          headers: {
            'apikey': supabaseServiceKey || supabaseAnonKey,
            'Authorization': `Bearer ${supabaseServiceKey || supabaseAnonKey}`
          }
        })
        if (res.ok) {
          const data = await res.json()
          userRole = (Array.isArray(data) && data.length > 0 && data[0].role) ? data[0].role : 'admin'
        } else {
          userRole = 'admin'
        }
      } catch {
        userRole = 'admin'
      }
    }
  }

  // Persist role in cookie scoped to THIS user id
  supabaseResponse.cookies.set('user-role', `${user.id}:${userRole || 'admin'}`, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'lax',
    httpOnly: false
  })

  // Redirect away from public auth pages if already logged in
  if (isPublicPage) {
    if (userRole === 'teacher') return NextResponse.redirect(new URL('/teacher/attendance', request.url))
    if (userRole === 'attendance_staff') return NextResponse.redirect(new URL('/student-attendance', request.url))
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (!pathname.startsWith('/api')) {
    if (userRole === 'teacher') {
      if (!pathname.startsWith('/teacher')) {
        return NextResponse.redirect(new URL('/teacher/attendance', request.url))
      }
    } else if (userRole === 'attendance_staff') {
      if (!pathname.startsWith('/student-attendance')) {
        return NextResponse.redirect(new URL('/student-attendance', request.url))
      }
    } else {
      // Admin: Has full access to dashboard, settings, student attendance, etc.
      // Only redirect away from teacher-specific portal
      if (pathname.startsWith('/teacher')) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|sw\\.js|manifest\\.json|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|opengraph-image|twitter-image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|json|ico)$).*)',
  ],
}
