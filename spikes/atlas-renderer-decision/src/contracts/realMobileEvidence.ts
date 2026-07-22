import { createHash } from 'node:crypto'

import {
  deriveRawFrameRoute,
  deriveRawSoakTrace,
  deriveRawTransitionTrace,
} from './r1RawEvidence.ts'
import { isValidIso8601 } from './strictIso8601.ts'

export const R1_ARCHITECTURE =
  'split-webgpu-space-webgl2-spark-surface' as const

const SHA256_PATTERN = /^[a-f0-9]{64}$/
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{2,127}$/

export type RealMobileDeviceEvidence = {
  version: 1
  kind: 'real-mobile-device-run'
  evidenceId: string
  candidate: typeof R1_ARCHITECTURE
  architectureTarget: typeof R1_ARCHITECTURE
  scenario: 'candidate-s-real-mobile-full-route'
  capturedAt: string
  gateR1ContextSha256: string
  runSessionId: string
  device: {
    testDeviceId: string
    deviceIdSource: 'user-input'
    platform: string
    osVersion: string
    browser: { name: string; version: string }
    gpu: { adapter: string; vendor: string; device: string }
    capabilities: { webgpu: true; webgl2: true }
  }
  foreground: {
    visibilityEvents: Array<{
      atMs: number
      state: 'visible'
    }>
  }
  power: {
    samples: Array<{
      atMs: number
      batteryApiAvailable: boolean
      charging: boolean | null
      batteryLevel: number | null
    }>
  }
  warmup: { startedAtMs: number; completedAtMs: number }
  routes: { space: unknown; surface: unknown }
  transitions: { spaceToSurface: unknown; surfaceToSpace: unknown }
  soak: unknown
  integrity: {
    algorithm: 'sha256'
    canonicalPayloadSha256: string
  }
}

export type DerivedRoutePerformance = {
  durationMs: number
  renderedFrames: number
  fps: number
  frameTimeP95Ms: number
  droppedFrameRate: number
  longFrameRate: number
  controlKeyframes: number
  physicsSteps: number
  fixedPhysicsHz: number
}

export type DerivedRealMobileMetrics = {
  space: DerivedRoutePerformance
  surface: DerivedRoutePerformance
  minimumFps: number
  maximumFrameTimeP95Ms: number
  maximumDroppedFrameRate: number
  maximumLongFrameRate: number
  warmupMs: number
  compoundSoakMs: number
  webgpuRecoveryMs: number
  webglRecoveryMs: number
  routeReentryResourceDelta: number
  uploadInterruptionRecovered: boolean
  uploadResumeLatencyMs: number
  cleanupAtBaseline: boolean
  maxCanvasCount: number
  gpuRuntimeOverlapCount: number
}

function finiteNonnegative(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0
  )
}

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function unique(failures: string[]): string[] {
  return [...new Set(failures)]
}

function canonicalize(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalize).join(',')}]`
  }
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(
        ([key, child]) =>
          `${JSON.stringify(key)}:${canonicalize(child)}`,
      )
      .join(',')}}`
  }
  return JSON.stringify(value)
}

export function computeRealMobileIntegritySha256(
  input: unknown,
): string {
  if (!input || typeof input !== 'object') {
    return createHash('sha256').update('null').digest('hex')
  }
  const payload = {
    ...(input as Record<string, unknown>),
  }
  delete payload.integrity
  return createHash('sha256')
    .update(canonicalize(payload))
    .digest('hex')
}

function validateDevice(
  evidence: Partial<RealMobileDeviceEvidence> | undefined,
): string[] {
  const failures: string[] = []
  const device = evidence?.device
  if (
    !device ||
    !nonempty(device.testDeviceId) ||
    device.deviceIdSource !== 'user-input' ||
    !nonempty(device.platform) ||
    !nonempty(device.osVersion) ||
    !nonempty(device.browser?.name) ||
    !nonempty(device.browser?.version) ||
    !nonempty(device.gpu?.adapter) ||
    !nonempty(device.gpu?.vendor) ||
    !nonempty(device.gpu?.device) ||
    device.capabilities?.webgpu !== true ||
    device.capabilities?.webgl2 !== true
  ) {
    failures.push('real-mobile-device-metadata')
  }
  if (device?.deviceIdSource !== 'user-input') {
    failures.push('real-mobile-device-id-source')
  }
  return failures
}

function validateForegroundAndPower(
  evidence: Partial<RealMobileDeviceEvidence> | undefined,
): string[] {
  const failures: string[] = []
  const visibility = evidence?.foreground?.visibilityEvents
  if (
    !Array.isArray(visibility) ||
    visibility.length < 2 ||
    visibility.some(
      (event, index) =>
        !finiteNonnegative(event.atMs) ||
        event.state !== 'visible' ||
        (index > 0 && event.atMs < visibility[index - 1].atMs),
    )
  ) {
    failures.push('real-mobile-foreground')
  }
  const samples = evidence?.power?.samples
  if (
    !Array.isArray(samples) ||
    samples.length === 0 ||
    samples.some(
      (sample) =>
        !finiteNonnegative(sample.atMs) ||
        typeof sample.batteryApiAvailable !== 'boolean' ||
        !(
          sample.charging === null ||
          typeof sample.charging === 'boolean'
        ) ||
        !(
          sample.batteryLevel === null ||
          (finiteNonnegative(sample.batteryLevel) &&
            sample.batteryLevel <= 1)
        ) ||
        (sample.batteryApiAvailable &&
          (sample.charging === null ||
            sample.batteryLevel === null)),
    )
  ) {
    failures.push('real-mobile-power')
  }
  return failures
}

export function validateRealMobileEvidence(
  input: unknown,
  expectedGateR1ContextSha256: string,
): string[] {
  const evidence =
    input as Partial<RealMobileDeviceEvidence> | undefined
  const failures: string[] = []
  if (
    !evidence ||
    evidence.version !== 1 ||
    evidence.kind !== 'real-mobile-device-run' ||
    !ID_PATTERN.test(evidence.evidenceId ?? '') ||
    evidence.candidate !== R1_ARCHITECTURE ||
    evidence.architectureTarget !== R1_ARCHITECTURE ||
    evidence.scenario !== 'candidate-s-real-mobile-full-route' ||
    !isValidIso8601(evidence.capturedAt) ||
    !ID_PATTERN.test(evidence.runSessionId ?? '')
  ) {
    failures.push('real-mobile-envelope')
  }
  if (
    !SHA256_PATTERN.test(expectedGateR1ContextSha256) ||
    evidence?.gateR1ContextSha256 !==
      expectedGateR1ContextSha256
  ) {
    failures.push('real-mobile-context')
  }
  failures.push(
    ...validateDevice(evidence),
    ...validateForegroundAndPower(evidence),
  )
  if (
    !finiteNonnegative(evidence?.warmup?.startedAtMs) ||
    !finiteNonnegative(evidence?.warmup?.completedAtMs) ||
    evidence.warmup.completedAtMs -
      evidence.warmup.startedAtMs !==
      180_000
  ) {
    failures.push('real-mobile-warmup')
  }
  const space = deriveRawFrameRoute(
    evidence?.routes?.space,
    75_000,
    4_500,
    30,
  )
  const surface = deriveRawFrameRoute(
    evidence?.routes?.surface,
    90_000,
    5_400,
    30,
  )
  if (space.failures.length > 0 || surface.failures.length > 0) {
    failures.push('real-mobile-route-timing')
  }
  const forward = deriveRawTransitionTrace(
    evidence?.transitions?.spaceToSurface,
  )
  const reverse = deriveRawTransitionTrace(
    evidence?.transitions?.surfaceToSpace,
  )
  if (
    forward.failures.length > 0 ||
    reverse.failures.length > 0
  ) {
    failures.push('real-mobile-transitions')
  }
  const soak = deriveRawSoakTrace(evidence?.soak)
  if (soak.failures.length > 0) {
    failures.push('real-mobile-soak-recovery')
  }
  if (
    evidence?.integrity?.algorithm !== 'sha256' ||
    !SHA256_PATTERN.test(
      evidence.integrity.canonicalPayloadSha256 ?? '',
    ) ||
    evidence.integrity.canonicalPayloadSha256 !==
      computeRealMobileIntegritySha256(evidence)
  ) {
    failures.push('real-mobile-integrity')
  }
  return unique(failures)
}

export function deriveRealMobileEvidence(
  input: unknown,
  expectedGateR1ContextSha256: string,
): {
  failures: string[]
  metrics?: DerivedRealMobileMetrics
} {
  const failures = validateRealMobileEvidence(
    input,
    expectedGateR1ContextSha256,
  )
  if (failures.length > 0) return { failures }
  const evidence = input as RealMobileDeviceEvidence
  const space = deriveRawFrameRoute(
    evidence.routes.space,
    75_000,
    4_500,
    30,
  ).metrics as DerivedRoutePerformance
  const surface = deriveRawFrameRoute(
    evidence.routes.surface,
    90_000,
    5_400,
    30,
  ).metrics as DerivedRoutePerformance
  const soak = deriveRawSoakTrace(evidence.soak).metrics!
  return {
    failures: [],
    metrics: {
      space,
      surface,
      minimumFps: Math.min(space.fps, surface.fps),
      maximumFrameTimeP95Ms: Math.max(
        space.frameTimeP95Ms,
        surface.frameTimeP95Ms,
      ),
      maximumDroppedFrameRate: Math.max(
        space.droppedFrameRate,
        surface.droppedFrameRate,
      ),
      maximumLongFrameRate: Math.max(
        space.longFrameRate,
        surface.longFrameRate,
      ),
      warmupMs:
        evidence.warmup.completedAtMs -
        evidence.warmup.startedAtMs,
      compoundSoakMs: soak.durationMs,
      webgpuRecoveryMs: soak.webgpuRecoveryMs!,
      webglRecoveryMs: soak.webglRecoveryMs!,
      routeReentryResourceDelta: soak.cleanupAtBaseline ? 0 : 1,
      uploadInterruptionRecovered:
        soak.uploadResumeLatencyMs !== undefined,
      uploadResumeLatencyMs: soak.uploadResumeLatencyMs!,
      cleanupAtBaseline: soak.cleanupAtBaseline,
      maxCanvasCount: soak.maxCanvasCount,
      gpuRuntimeOverlapCount: soak.gpuRuntimeOverlapCount,
    },
  }
}
