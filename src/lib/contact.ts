import { contactEmail } from '@/lib/profile'

export type ContactPayload = {
  name?: string
  email?: string
  subject?: string
  message?: string
  website?: string
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function sanitize(value: string | undefined) {
  return value?.trim() ?? ''
}

export async function sendContactMessage(payload: ContactPayload) {
  const name = sanitize(payload.name)
  const email = sanitize(payload.email)
  const subject = sanitize(payload.subject)
  const message = sanitize(payload.message)
  const website = sanitize(payload.website)

  if (website) {
    return {
      ok: true,
      status: 200,
      message: 'Thanks, your message has been received.',
    }
  }

  if (!name || !email || !subject || !message) {
    return {
      ok: false,
      status: 400,
      message: 'Please complete all required fields.',
    }
  }

  if (!emailPattern.test(email)) {
    return {
      ok: false,
      status: 400,
      message: 'Please provide a valid email address.',
    }
  }

  if (name.length > 100 || email.length > 200 || subject.length > 200) {
    return {
      ok: false,
      status: 400,
      message: 'One or more fields are too long.',
    }
  }

  if (message.length > 5000) {
    return {
      ok: false,
      status: 400,
      message: 'Message is too long.',
    }
  }

  const formBody = new URLSearchParams({
    name,
    email,
    subject,
    message,
    _subject: `[evanpayne.space] ${subject}`,
    _template: 'table',
    _captcha: 'false',
  })

  try {
    const response = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(contactEmail)}`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
        cache: 'no-store',
      }
    )

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        ok: false,
        status: 502,
        message:
          result?.message ?? 'Unable to send your message right now. Please try again later.',
      }
    }

    return {
      ok: true,
      status: 200,
      message: 'Message sent successfully! I will get back to you soon.',
    }
  } catch {
    return {
      ok: false,
      status: 502,
      message:
        'Unable to send your message right now. Please email me directly instead.',
    }
  }
}
