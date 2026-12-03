import { NextResponse } from 'next/server'

import { sendContactMessage } from '@/lib/contact'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'

export async function POST(request: Request) {
  const clientIp = getClientIp(request)
  const rateLimit = checkRateLimit(`contact:${clientIp}`, {
    limit: 5,
    windowMs: 60 * 60 * 1000,
  })

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { message: 'Too many messages. Please try again later.' },
      { status: 429 }
    )
  }

  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 })
  }

  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 })
  }

  const result = await sendContactMessage(payload)

  return NextResponse.json({ message: result.message }, { status: result.status })
}
