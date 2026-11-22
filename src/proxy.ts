import { NextResponse, type NextRequest } from 'next/server'

import { getAdminAuthStatus } from '@/lib/adminAuth'
import { UNIVERSE_PATH } from '@/lib/universeRoute'
import {
  getLanguageForCountryCode,
  isSupportedLanguage,
  LANGUAGE_COOKIE_MAX_AGE_SECONDS,
  LANGUAGE_SOURCE_COOKIE_KEY,
  LANGUAGE_STORAGE_KEY,
  MANUAL_LANGUAGE_SOURCE,
  REQUEST_LANGUAGE_HEADER,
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
  const explicitLanguage = request.nextUrl.searchParams.get('lang')
  if (isSupportedLanguage(explicitLanguage)) {
    const options = { maxAge: LANGUAGE_COOKIE_MAX_AGE_SECONDS, path: '/', sameSite: 'lax' as const }
    response.cookies.set(LANGUAGE_STORAGE_KEY, explicitLanguage, options)
    response.cookies.set(LANGUAGE_SOURCE_COOKIE_KEY, MANUAL_LANGUAGE_SOURCE, options)
    return
  }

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

  // Normalize only case variants; a case-insensitive config redirect would loop.
  const { pathname } = request.nextUrl
  if (pathname !== UNIVERSE_PATH && pathname.toLowerCase() === UNIVERSE_PATH.toLowerCase()) {
    const destination = request.nextUrl.clone()
    destination.pathname = UNIVERSE_PATH
    const response = NextResponse.redirect(destination, 308)
    applyLanguagePreference(request, response)
    return response
  }

  const requestHeaders = new Headers(request.headers)
  const explicitLanguage = request.nextUrl.searchParams.get('lang')
  // Always overwrite this internal header; never trust a caller-supplied value.
  requestHeaders.set(
    REQUEST_LANGUAGE_HEADER,
    isSupportedLanguage(explicitLanguage) ? explicitLanguage : ''
  )
  const response = NextResponse.next({ request: { headers: requestHeaders } })
  applyLanguagePreference(request, response)

  return response
}

export const config = {
  matcher: [
    '/api/admin/content/:path*',
    '/api/admin/git/:path*',
    '/api/github/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|rss.xml|llms.txt|icon.png|apple-icon.png|images/|fonts/|videos/|universe-player/).*)',
  ],
}
