import { contactEmail } from './profile.ts'
import { siteUrl } from './site.ts'

export type ContactPayload = {
  name?: unknown
  email?: unknown
  subject?: unknown
  message?: unknown
  website?: unknown
}

type Message = { name: string; email: string; subject: string; message: string }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const deliveryTimeoutMs = 8_000
const delivered = {
  ok: true,
  status: 200,
  message: 'Message sent successfully! I will get back to you soon.',
}
const deliveryFailed = {
  ok: false,
  status: 502,
  message: 'Unable to send your message right now. Please email me directly instead.',
}

function sanitize(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function sendViaResend(
  { name, email, subject, message }: Message,
  apiKey: string,
  toEmail: string
): Promise<'accepted' | 'rejected' | 'unknown'> {
  const fromEmail =
    sanitize(process.env.CONTACT_FROM_EMAIL) ||
    'Evan Payne Website <onboarding@resend.dev>'

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111827; line-height: 1.65; max-width: 600px;">
      <h2 style="margin: 0 0 12px; font-size: 18px;">[evanpayne.space] ${escapeHtml(subject)}</h2>
      <p style="margin: 0 0 8px; color: #4b5563; font-size: 14px;">
        <strong>From:</strong> ${escapeHtml(name)} (&lt;${escapeHtml(email)}&gt;)
      </p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
      <div style="white-space: pre-wrap; font-size: 15px;">${escapeHtml(message)}</div>
    </div>
  `.trim()

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: email,
      subject: `[evanpayne.space] ${subject}`,
      html,
      text: `From: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
    }),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(deliveryTimeoutMs),
  })

  // Only fail over on explicit rejection. A timeout, server error or invalid
  // success response leaves acceptance unknown and resending can duplicate mail.
  if ([400, 401, 402, 403, 422, 429].includes(response.status)) return 'rejected'
  if (!response.ok) return 'unknown'
  const result = (await response.json().catch(() => null)) as { id?: unknown } | null
  return typeof result?.id === 'string' && result.id ? 'accepted' : 'unknown'
}

async function sendViaFormSubmit(
  { name, email, subject, message }: Message,
  toEmail: string
) {
  const formBody = new URLSearchParams({
    name,
    email,
    subject,
    message,
    _subject: `[evanpayne.space] ${subject}`,
    _template: 'table',
  })

  const response = await fetch(
    `https://formsubmit.co/ajax/${encodeURIComponent(toEmail)}`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        Origin: siteUrl,
        Referer: `${siteUrl}/contact`,
      },
      body: formBody.toString(),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(deliveryTimeoutMs),
    }
  )
  if (!response.ok) return deliveryFailed

  const result = (await response.json().catch(() => null)) as { success?: unknown } | null
  return result?.success === true || result?.success === 'true' ? delivered : deliveryFailed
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
    return { ok: false, status: 400, message: 'Please complete all required fields.' }
  }
  if (!emailPattern.test(email)) {
    return { ok: false, status: 400, message: 'Please provide a valid email address.' }
  }
  if (name.length > 100 || email.length > 200 || subject.length > 200 || /[\r\n]/.test(subject)) {
    return { ok: false, status: 400, message: 'Please provide a single-line subject and check the field lengths.' }
  }
  if (message.length > 5000) {
    return { ok: false, status: 400, message: 'Message is too long.' }
  }

  const data = { name, email, subject, message }
  const resendApiKey = sanitize(process.env.RESEND_API_KEY)
  const toEmail = sanitize(process.env.CONTACT_TO_EMAIL) || contactEmail

  try {
    if (resendApiKey) {
      const outcome = await sendViaResend(data, resendApiKey, toEmail)
      if (outcome === 'accepted') return delivered
      if (outcome === 'unknown') return deliveryFailed
    }
    return await sendViaFormSubmit(data, toEmail)
  } catch {
    return deliveryFailed
  }
}
