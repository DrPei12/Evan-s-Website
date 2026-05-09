import { NextRequest, NextResponse } from 'next/server'

import { ADMIN_SESSION_COOKIE, getAdminAuthStatus } from '@/lib/adminAuth'

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
}

export async function GET(request: NextRequest) {
  const auth = getAdminAuthStatus(request)
  return NextResponse.json({ authenticated: auth.ok }, { status: auth.ok ? 200 : 401 })
}

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null)
  const token =
    payload && typeof payload === 'object'
      ? String((payload as { token?: unknown }).token ?? '')
      : ''

  const auth = getAdminAuthStatus(
    new Request(request.url, {
      headers: {
        authorization: `Bearer ${token}`,
      },
    })
  )

  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status })
  }

  const response = NextResponse.json({ authenticated: true })
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    ...cookieOptions,
    maxAge: 60 * 60 * 8,
  })
  return response
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false })
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    ...cookieOptions,
    maxAge: 0,
  })
  return response
}
