import { createReadStream, existsSync, statSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, join, normalize } from 'node:path'

export type RequestLedgerEntry = {
  id: string
  sequence: number
  url: string
  method: string
  range: string | null
  requestedInterval: readonly [number, number] | null
  statusCode: number
  bytesWritten: number
  startedAt: string
  closedAt: string | null
  clientAborted: boolean
}

const entries: RequestLedgerEntry[] = []
let sequence = 0

const MIME_TYPES: Record<string, string> = {
  '.rad': 'application/octet-stream',
  '.radc': 'application/octet-stream',
  '.ply': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
}

function sendJson(
  response: ServerResponse,
  statusCode: number,
  value: unknown,
): void {
  const body = Buffer.from(`${JSON.stringify(value, null, 2)}\n`, 'utf8')
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.byteLength,
    'Cache-Control': 'no-store',
  })
  response.end(body)
}

function parseRange(
  header: string | undefined,
  size: number,
): readonly [number, number] | null {
  if (!header) return null
  const match = /^bytes=(\d+)-(\d*)$/.exec(header.trim())
  if (!match) return null
  const start = Number.parseInt(match[1], 10)
  const requestedEnd = match[2]
    ? Number.parseInt(match[2], 10)
    : size - 1
  const end = Math.min(requestedEnd, size - 1)
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) {
    return null
  }
  return [start, end]
}

function resolveAssetPath(assetRoot: string, requestPath: string): string | null {
  if (!requestPath.startsWith('/r0-assets/')) return null
  const relative = normalize(requestPath.slice(1))
  if (relative.startsWith('..') || relative.includes(`..\\`)) return null
  const resolved = join(assetRoot, relative)
  return existsSync(resolved) ? resolved : null
}

export function getRequestLedger(): readonly RequestLedgerEntry[] {
  return entries.map((entry) => ({ ...entry }))
}

export function resetRequestLedger(): void {
  entries.length = 0
  sequence = 0
}

export async function handleR0Request(
  request: IncomingMessage,
  response: ServerResponse,
  assetRoot: string,
): Promise<boolean> {
  const requestUrl = new URL(request.url ?? '/', 'http://atlas-r0.local')

  if (requestUrl.pathname === '/__atlas-spike/health') {
    sendJson(response, 200, { status: 'ok' })
    return true
  }

  if (requestUrl.pathname === '/__atlas-spike/r0/requests') {
    sendJson(response, 200, { requests: getRequestLedger() })
    return true
  }

  if (requestUrl.pathname === '/__atlas-spike/r0/reset') {
    if (request.method !== 'POST') {
      sendJson(response, 405, { error: 'method-not-allowed' })
      return true
    }
    resetRequestLedger()
    sendJson(response, 200, { status: 'reset' })
    return true
  }

  const assetPath = resolveAssetPath(assetRoot, requestUrl.pathname)
  if (!assetPath) return false

  const size = statSync(assetPath).size
  const rangeHeader =
    typeof request.headers.range === 'string' ? request.headers.range : undefined
  const interval = parseRange(rangeHeader, size)
  const statusCode = rangeHeader ? (interval ? 206 : 416) : 200
  const entry: RequestLedgerEntry = {
    id: `r0-request-${sequence + 1}`,
    sequence: ++sequence,
    url: requestUrl.pathname,
    method: request.method ?? 'GET',
    range: rangeHeader ?? null,
    requestedInterval: interval,
    statusCode,
    bytesWritten: 0,
    startedAt: new Date().toISOString(),
    closedAt: null,
    clientAborted: false,
  }
  entries.push(entry)

  request.once('aborted', () => {
    entry.clientAborted = true
  })
  response.once('close', () => {
    entry.closedAt ??= new Date().toISOString()
    if (!response.writableEnded) entry.clientAborted = true
  })
  response.once('finish', () => {
    entry.closedAt ??= new Date().toISOString()
  })

  if (statusCode === 416 || !interval && rangeHeader) {
    response.writeHead(416, {
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes */${size}`,
    })
    response.end()
    return true
  }

  const [start, end] = interval ?? [0, size - 1]
  const contentLength = end - start + 1
  const headers: Record<string, string | number> = {
    'Accept-Ranges': 'bytes',
    'Content-Type': MIME_TYPES[extname(assetPath)] ?? 'application/octet-stream',
    'Content-Length': contentLength,
    'Cache-Control': 'no-store',
  }
  if (interval) headers['Content-Range'] = `bytes ${start}-${end}/${size}`
  response.writeHead(statusCode, headers)

  if (request.method === 'HEAD') {
    response.end()
    return true
  }

  await new Promise<void>((resolvePromise, reject) => {
    const stream = createReadStream(assetPath, { start, end })
    stream.on('data', (chunk) => {
      entry.bytesWritten += Buffer.byteLength(chunk)
    })
    stream.once('error', reject)
    response.once('error', reject)
    response.once('finish', resolvePromise)
    response.once('close', resolvePromise)
    stream.pipe(response)
  })
  return true
}
