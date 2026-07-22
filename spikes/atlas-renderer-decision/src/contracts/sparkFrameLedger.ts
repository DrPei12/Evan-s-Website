import { createHash } from 'node:crypto'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { isAbsolute, relative, resolve, win32 } from 'node:path'

import type { SparkFrameAccounting } from './r1TimingContract.ts'

const SHA256_PATTERN = /^[a-f0-9]{64}$/

export type SparkFrameLedgerEntry = {
  acceptedFrameIndex: number
  routeElapsedMs: number
  sparkUpdateCalls: number
  updateStartedMs: number
  updateCompletedMs: number
  renderStartedMs: number
}

export type SparkFrameLedger = {
  version: 1
  frames: SparkFrameLedgerEntry[]
}

export type SparkFrameLedgerDerivation = {
  failures: string[]
  accounting?: SparkFrameAccounting
  updateLatencyP95Ms?: number
}

export function isSafeEvidenceRelativePath(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.includes('\\') ||
    value.includes('\0') ||
    isAbsolute(value) ||
    win32.isAbsolute(value)
  ) {
    return false
  }
  const segments = value.split('/')
  return segments.every(
    (segment) =>
      segment.length > 0 &&
      segment !== '.' &&
      segment !== '..' &&
      !segment.includes(':'),
  )
}

export function resolveEvidencePath(
  evidenceRoot: string,
  relativePath: string,
): string | undefined {
  if (!isSafeEvidenceRelativePath(relativePath)) return undefined
  const root = resolve(evidenceRoot)
  const absolute = resolve(root, relativePath)
  const fromRoot = relative(root, absolute)
  if (
    fromRoot === '' ||
    fromRoot === '..' ||
    fromRoot.startsWith(`..\\`) ||
    fromRoot.startsWith('../') ||
    isAbsolute(fromRoot)
  ) {
    return undefined
  }
  if (existsSync(root) && existsSync(absolute)) {
    const realRoot = realpathSync(root)
    const realAbsolute = realpathSync(absolute)
    const realRelative = relative(realRoot, realAbsolute)
    if (
      realRelative === '' ||
      realRelative === '..' ||
      realRelative.startsWith(`..\\`) ||
      realRelative.startsWith('../') ||
      isAbsolute(realRelative)
    ) {
      return undefined
    }
  }
  return absolute
}

export function sha256File(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

function isFiniteNonnegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function p95(values: number[]): number {
  const sorted = [...values].sort((left, right) => left - right)
  return sorted[Math.max(0, Math.ceil(sorted.length * 0.95) - 1)]
}

export function deriveSparkFrameLedger(
  input: unknown,
): SparkFrameLedgerDerivation {
  const failures: string[] = []
  const ledger = input as Partial<SparkFrameLedger> | undefined
  if (
    !ledger ||
    ledger.version !== 1 ||
    !Array.isArray(ledger.frames) ||
    ledger.frames.length === 0
  ) {
    return { failures: ['spark-frame-ledger-shape'] }
  }

  let previousRouteElapsedMs = -1
  let previousRenderStartedMs = -1
  let sparkUpdateCalls = 0
  let framesWithZeroSparkUpdates = 0
  let framesWithMultipleSparkUpdates = 0
  let maxSparkUpdatesInOneFrame = 0
  const latencies: number[] = []

  for (let index = 0; index < ledger.frames.length; index += 1) {
    const frame = ledger.frames[index] as
      | Partial<SparkFrameLedgerEntry>
      | undefined
    if (
      !frame ||
      frame.acceptedFrameIndex !== index ||
      typeof frame.sparkUpdateCalls !== 'number' ||
      !Number.isInteger(frame.sparkUpdateCalls) ||
      frame.sparkUpdateCalls < 0 ||
      !isFiniteNonnegative(frame.routeElapsedMs) ||
      !isFiniteNonnegative(frame.updateStartedMs) ||
      !isFiniteNonnegative(frame.updateCompletedMs) ||
      !isFiniteNonnegative(frame.renderStartedMs)
    ) {
      failures.push('spark-frame-ledger-entry')
      continue
    }
    if (
      frame.routeElapsedMs < previousRouteElapsedMs ||
      frame.updateStartedMs < previousRenderStartedMs ||
      frame.updateCompletedMs < frame.updateStartedMs ||
      frame.renderStartedMs < frame.updateCompletedMs
    ) {
      failures.push('spark-frame-ledger-order')
    }
    previousRouteElapsedMs = frame.routeElapsedMs
    previousRenderStartedMs = frame.renderStartedMs
    sparkUpdateCalls += frame.sparkUpdateCalls
    framesWithZeroSparkUpdates += frame.sparkUpdateCalls === 0 ? 1 : 0
    framesWithMultipleSparkUpdates += frame.sparkUpdateCalls > 1 ? 1 : 0
    maxSparkUpdatesInOneFrame = Math.max(
      maxSparkUpdatesInOneFrame,
      frame.sparkUpdateCalls,
    )
    if (frame.sparkUpdateCalls === 1) {
      latencies.push(frame.updateCompletedMs - frame.updateStartedMs)
    }
  }

  if (
    framesWithZeroSparkUpdates !== 0 ||
    framesWithMultipleSparkUpdates !== 0 ||
    sparkUpdateCalls !== ledger.frames.length
  ) {
    failures.push('spark-frame-ledger-update-count')
  }
  if (latencies.length !== ledger.frames.length) {
    failures.push('spark-frame-ledger-latency')
  }

  const uniqueFailures = [...new Set(failures)]
  if (uniqueFailures.length > 0) return { failures: uniqueFailures }
  return {
    failures: [],
    accounting: {
      renderedFrames: ledger.frames.length,
      sparkUpdateCalls,
      framesWithZeroSparkUpdates,
      framesWithMultipleSparkUpdates,
      maxSparkUpdatesInOneFrame,
    },
    updateLatencyP95Ms: p95(latencies),
  }
}

export function verifySparkFrameLedgerFile(input: {
  evidenceRoot: string
  ledgerPath: string
  expectedSha256: string
}): SparkFrameLedgerDerivation {
  const absolutePath = resolveEvidencePath(
    input.evidenceRoot,
    input.ledgerPath,
  )
  if (!absolutePath) return { failures: ['spark-frame-ledger-path'] }
  if (!existsSync(absolutePath)) {
    return { failures: ['spark-frame-ledger-missing'] }
  }
  if (
    !SHA256_PATTERN.test(input.expectedSha256) ||
    sha256File(absolutePath) !== input.expectedSha256
  ) {
    return { failures: ['spark-frame-ledger-hash'] }
  }
  try {
    return deriveSparkFrameLedger(
      JSON.parse(readFileSync(absolutePath, 'utf8')),
    )
  } catch {
    return { failures: ['spark-frame-ledger-json'] }
  }
}
