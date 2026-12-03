import assert from 'node:assert/strict'
import test, { type TestContext } from 'node:test'
import { sendContactMessage } from '../src/lib/contact.ts'

const sample = {
  name: ' Visitor ',
  email: 'visitor@example.test',
  subject: 'Question & comment',
  message: '<strong>Hello</strong>\nThanks',
}
const recipient = 'receiver@example.test'
const sender = 'Site <site@example.test>'

function setDeliveryEnv(t: TestContext, key = 'test-key') {
  const env = { RESEND_API_KEY: key, CONTACT_TO_EMAIL: recipient, CONTACT_FROM_EMAIL: sender }
  for (const [name, value] of Object.entries(env)) {
    const previous = process.env[name]
    process.env[name] = value
    t.after(() => {
      if (previous === undefined) delete process.env[name]
      else process.env[name] = previous
    })
  }
}

test('contact prefers Resend, preserving reply-to and escaping HTML', async (t) => {
  setDeliveryEnv(t)
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, 'https://api.resend.com/emails')
    assert.equal(new Headers(init.headers).get('authorization'), 'Bearer test-key')
    const body = JSON.parse(String(init.body))
    assert.deepEqual(body.to, [recipient])
    assert.equal(body.from, sender)
    assert.equal(body.reply_to, sample.email)
    assert.match(body.html, /&lt;strong&gt;Hello&lt;\/strong&gt;/)
    assert.match(body.text, /From: Visitor /)
    return Response.json({ id: 'message-1' })
  })
  assert.equal((await sendContactMessage(sample)).status, 200)
  assert.equal(fetchMock.mock.callCount(), 1)
})

test('contact falls back to FormSubmit only after explicit Resend rejection', async (t) => {
  setDeliveryEnv(t)
  const calls: string[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push(url)
    if (url === 'https://api.resend.com/emails') return Response.json({}, { status: 403 })
    assert.equal(new Headers(init.headers).has('authorization'), false)
    const form = new URLSearchParams(String(init.body))
    assert.equal(form.get('email'), sample.email)
    assert.equal(form.get('message'), sample.message)
    return Response.json({ success: 'true' })
  })
  assert.equal((await sendContactMessage(sample)).status, 200)
  assert.deepEqual(calls, ['https://api.resend.com/emails', `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`])
})

test('contact does not claim delivery from an HTTP 200 FormSubmit refusal', async (t) => {
  setDeliveryEnv(t, '')
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url: string) => {
    assert.equal(url, `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`)
    return Response.json({ success: 'false', message: 'provider internal detail' })
  })
  const result = await sendContactMessage(sample)
  assert.equal(result.status, 502)
  assert.doesNotMatch(result.message, /provider internal detail/)
  assert.equal(fetchMock.mock.callCount(), 1)
})

test('contact does not resend when Resend acceptance is unknown', async (t) => {
  setDeliveryEnv(t)
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({}, { status: 504 }))
  assert.equal((await sendContactMessage(sample)).status, 502)
  assert.equal(fetchMock.mock.callCount(), 1)
})

test('contact validates input and skips delivery for honeypot submissions', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response())
  assert.equal((await sendContactMessage({ ...sample, subject: 15 })).status, 400)
  assert.equal((await sendContactMessage({ ...sample, subject: 'Subject\nHeader' })).status, 400)
  assert.equal((await sendContactMessage({ ...sample, website: 'bot' })).status, 200)
  assert.equal(fetchMock.mock.callCount(), 0)
})
