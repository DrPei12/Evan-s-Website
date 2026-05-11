import { NextResponse, type NextRequest } from 'next/server'

import { getAdminAuthStatus } from '@/lib/adminAuth'
import {
  getLanguageForCountryCode,
  isSupportedLanguage,
  LANGUAGE_COOKIE_MAX_AGE_SECONDS,
  LANGUAGE_SOURCE_COOKIE_KEY,
  LANGUAGE_STORAGE_KEY,
  MANUAL_LANGUAGE_SOURCE,
} from '@/lib/languagePreference'

const ADMIN_MATCHERS = [
  '/api/admin/content',
  '/api/admin/git',
  '/api/github',
]

function requiresAdminAuth(pathname: string) {
  return ADMIN_MATCHERS.some(
    (matcher) => pathname === matcher || pathname.startsWith(`${matcher}/`)
  )
}

function applyLanguagePreference(request: NextRequest, response: NextResponse) {
  const existingLanguage = request.cookies.get(LANGUAGE_STORAGE_KEY)?.value
  const languageSource = request.cookies.get(LANGUAGE_SOURCE_COOKIE_KEY)?.value

  if (
    languageSource === MANUAL_LANGUAGE_SOURCE &&
    isSupportedLanguage(existingLanguage)
  ) {
    return
  }

  const countryCode =
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry')

  if (!countryCode) {
    return
  }

  response.cookies.set(
    LANGUAGE_STORAGE_KEY,
    getLanguageForCountryCode(countryCode),
    {
      maxAge: LANGUAGE_COOKIE_MAX_AGE_SECONDS,
      path: '/',
      sameSite: 'lax',
    }
  )
}

export function proxy(request: NextRequest) {
  if (requiresAdminAuth(request.nextUrl.pathname)) {
    const auth = getAdminAuthStatus(request)

    if (auth.ok) {
      return NextResponse.next()
    }

    return NextResponse.json({ error: auth.message }, { status: auth.status })
  }

  const response = NextResponse.next()
  applyLanguagePreference(request, response)

  return response
}

export const config = {
  matcher: [
    '/api/admin/content/:path*',
    '/api/admin/git/:path*',
    '/api/github/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|rss.xml|.*\\..*).*)',
  ],
}
