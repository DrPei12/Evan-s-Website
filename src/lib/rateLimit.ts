type RateLimitOptions = {
  limit: number
  windowMs: number
}

type Bucket = {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

export function getClientIp(request: Request) {
  const forwardedFor = request.headers.get('x-forwarded-for')
  const firstForwardedIp = forwardedFor?.split(',')[0]?.trim()

  return (
    firstForwardedIp ||
    request.headers.get('x-real-ip') ||
    request.headers.get('cf-connecting-ip') ||
    'unknown'
  )
}

export function checkRateLimit(
  key: string,
  options: RateLimitOptions,
  now = Date.now()
) {
  const current = buckets.get(key)

  if (!current || current.resetAt <= now) {
    buckets.set(key, {
      count: 1,
      resetAt: now + options.windowMs,
    })
    return { allowed: true, remaining: options.limit - 1 }
  }

  if (current.count >= options.limit) {
    return { allowed: false, remaining: 0 }
  }

  current.count += 1
  return { allowed: true, remaining: options.limit - current.count }
}

export function resetRateLimits() {
  buckets.clear()
}
