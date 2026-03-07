import { NextResponse } from 'next/server'
import { sendContactMessage } from '@/lib/contact'

export async function POST(request: Request) {
  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json(
      { message: 'Invalid request body.' },
      { status: 400 }
    )
  }

  const result = await sendContactMessage(payload as Parameters<typeof sendContactMessage>[0])
  return NextResponse.json({ message: result.message }, { status: result.status })
}
