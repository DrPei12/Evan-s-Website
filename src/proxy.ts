import { NextResponse, type NextRequest } from 'next/server'

import { getAdminAuthStatus } from '@/lib/adminAuth'

export function proxy(request: NextRequest) {
  const auth = getAdminAuthStatus(request)

  if (auth.ok) {
    return NextResponse.next()
  }

  return NextResponse.json({ error: auth.message }, { status: auth.status })
}

export const config = {
  matcher: ['/api/admin/content/:path*', '/api/admin/git/:path*', '/api/github/:path*'],
}
