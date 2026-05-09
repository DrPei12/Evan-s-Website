export const ADMIN_SESSION_COOKIE = 'evan_admin_session'
export const ADMIN_TOKEN_HEADER = 'x-admin-token'

type EnvLike = Record<string, string | undefined>

export type AdminAuthStatus =
  | { ok: true }
  | { ok: false; status: 401 | 503; message: string }

function normalizeToken(value: string | null) {
  return value?.trim() ?? ''
}

function getBearerToken(request: Request) {
  const header = request.headers.get('authorization')
  const match = header?.match(/^Bearer\s+(.+)$/i)
  return normalizeToken(match?.[1] ?? null)
}

function getCookieToken(request: Request) {
  const cookieHeader = request.headers.get('cookie')

  if (!cookieHeader) {
    return ''
  }

  const cookies = cookieHeader.split(';').map((cookie) => cookie.trim())
  const session = cookies.find((cookie) =>
    cookie.startsWith(`${ADMIN_SESSION_COOKIE}=`)
  )

  if (!session) {
    return ''
  }

  return decodeURIComponent(session.slice(ADMIN_SESSION_COOKIE.length + 1))
}

export function getAdminRequestToken(request: Request) {
  return (
    getBearerToken(request) ||
    normalizeToken(request.headers.get(ADMIN_TOKEN_HEADER)) ||
    getCookieToken(request)
  )
}

export function getAdminAuthStatus(
  request: Request,
  env: EnvLike = process.env
): AdminAuthStatus {
  const expectedToken = normalizeToken(env.ADMIN_TOKEN ?? null)

  if (expectedToken.length < 16) {
    return {
      ok: false,
      status: 503,
      message: 'Admin access is not configured.',
    }
  }

  const requestToken = getAdminRequestToken(request)

  if (requestToken !== expectedToken) {
    return {
      ok: false,
      status: 401,
      message: 'Admin authentication required.',
    }
  }

  return { ok: true }
}

export function isAdminRequest(request: Request, env: EnvLike = process.env) {
  return getAdminAuthStatus(request, env).ok
}
