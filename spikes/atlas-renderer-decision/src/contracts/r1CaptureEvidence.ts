import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

import sharp from 'sharp'

import { isSafeEvidenceRelativePath } from './sparkFrameLedger.ts'
import { isValidIso8601 } from './strictIso8601.ts'
import { resolveEvidencePath } from './sparkFrameLedger.ts'

const SHA256_PATTERN = /^[a-f0-9]{64}$/
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{2,127}$/

function unique(failures: string[]): string[] {
  return [...new Set(failures)]
}

export type CaptureSetManifest = {
  version: 1
  captureSetId: string
  runSessionId: string
  gateR1ContextSha256: string
  captures: Array<{
    captureId: string
    path: string
    sha256: string
    width: number
    height: number
    scenario: string
    testDeviceId: string
    sourceEvidenceId: string
    runSessionId: string
    gateR1ContextSha256: string
    frameIndex: number
    routeElapsedMs: number
  }>
}

export type CaptureSourceBinding = {
  evidenceId: string
  runSessionId: string
  testDeviceId: string
  scenario: string
}

export type VisualReview = {
  version: 1
  status: 'approved'
  reviewedBy: 'user'
  reviewedAt: string
  qualityTarget: 'bruno-level'
  captureSetSha256: string
  reviewedDeviceIds: string[]
  reviewedScenarios: string[]
  notes: string
}

function finiteNonnegative(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0
  )
}

function positiveInteger(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0
  )
}

export function validateCaptureSetManifest(
  input: unknown,
  expected: {
    runSessionId: string
    gateR1ContextSha256: string
    sourceEvidenceBindings: readonly CaptureSourceBinding[]
  },
): string[] {
  const manifest =
    input as Partial<CaptureSetManifest> | undefined
  const failures: string[] = []
  if (
    !manifest ||
    manifest.version !== 1 ||
    !ID_PATTERN.test(manifest.captureSetId ?? '') ||
    manifest.runSessionId !== expected.runSessionId ||
    manifest.gateR1ContextSha256 !==
      expected.gateR1ContextSha256 ||
    !Array.isArray(manifest.captures) ||
    manifest.captures.length === 0
  ) {
    failures.push('capture-set-shape')
  }
  const ids = new Set<string>()
  const paths = new Set<string>()
  const sourceEvidenceBindings = new Map(
    expected.sourceEvidenceBindings.map((binding) => [
      binding.evidenceId,
      binding,
    ]),
  )
  for (const capture of manifest?.captures ?? []) {
    const normalizedPath = String(capture?.path ?? '').toLowerCase()
    if (
      !ID_PATTERN.test(capture?.captureId ?? '') ||
      ids.has(capture.captureId) ||
      !isSafeEvidenceRelativePath(capture?.path) ||
      paths.has(normalizedPath) ||
      !SHA256_PATTERN.test(capture?.sha256 ?? '') ||
      !positiveInteger(capture?.width) ||
      !positiveInteger(capture?.height) ||
      typeof capture?.scenario !== 'string' ||
      capture.scenario.length === 0 ||
      !ID_PATTERN.test(capture?.testDeviceId ?? '') ||
      !ID_PATTERN.test(capture?.sourceEvidenceId ?? '') ||
      !ID_PATTERN.test(capture?.runSessionId ?? '') ||
      capture?.gateR1ContextSha256 !==
        expected.gateR1ContextSha256 ||
      !Number.isInteger(capture?.frameIndex) ||
      capture.frameIndex < 0 ||
      !finiteNonnegative(capture?.routeElapsedMs)
    ) {
      failures.push('capture-set-entry')
    }
    const sourceBinding = sourceEvidenceBindings.get(
      capture?.sourceEvidenceId ?? '',
    )
    if (
      !sourceBinding ||
      capture?.runSessionId !== sourceBinding.runSessionId ||
      capture?.testDeviceId !== sourceBinding.testDeviceId ||
      capture?.scenario !== sourceBinding.scenario
    ) {
      failures.push('capture-source-binding')
    }
    ids.add(capture?.captureId ?? '')
    paths.add(normalizedPath)
  }
  return unique(failures)
}

export async function verifyCaptureSetFiles(options: {
  manifest: unknown
  evidenceRoot: string
  expectedRunSessionId: string
  expectedGateR1ContextSha256: string
  sourceEvidenceBindings: readonly CaptureSourceBinding[]
}): Promise<{ failures: string[] }> {
  const failures = validateCaptureSetManifest(options.manifest, {
    runSessionId: options.expectedRunSessionId,
    gateR1ContextSha256:
      options.expectedGateR1ContextSha256,
    sourceEvidenceBindings: options.sourceEvidenceBindings,
  })
  const manifest = options.manifest as
    | CaptureSetManifest
    | undefined
  if (!manifest?.captures) return { failures: unique(failures) }

  for (const capture of manifest.captures) {
    const absolutePath = resolveEvidencePath(
      options.evidenceRoot,
      capture.path,
    )
    if (!absolutePath) {
      failures.push('capture-image-path')
      continue
    }
    let bytes: Buffer
    try {
      bytes = await readFile(absolutePath)
    } catch {
      failures.push('capture-image-missing')
      continue
    }
    if (
      bytes.length === 0 ||
      createHash('sha256').update(bytes).digest('hex') !==
        capture.sha256
    ) {
      failures.push('capture-image-hash')
      continue
    }
    if (
      bytes.length < 8 ||
      !bytes
        .subarray(0, 8)
        .equals(
          Buffer.from([
            0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
          ]),
        )
    ) {
      failures.push('capture-image-decode')
      continue
    }
    try {
      const image = sharp(bytes, { failOn: 'error' })
      const metadata = await image.metadata()
      if (
        metadata.format !== 'png' ||
        metadata.width !== capture.width ||
        metadata.height !== capture.height ||
        !positiveInteger(metadata.width) ||
        !positiveInteger(metadata.height)
      ) {
        failures.push('capture-image-dimensions')
        continue
      }
      const { data, info } = await image
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })
      let firstVisiblePixel: string | undefined
      let visiblePixelVariation = false
      let hasVisibleColor = false
      for (let index = 0; index < data.length; index += 4) {
        const alpha = data[index + 3] / 255
        const visibleChannels: number[] = []
        for (let channel = 0; channel < 3; channel += 1) {
          visibleChannels.push(
            Math.round(data[index + channel] * alpha),
          )
        }
        if (visibleChannels.some((channel) => channel > 0)) {
          hasVisibleColor = true
        }
        const visiblePixel = visibleChannels.join(',')
        if (firstVisiblePixel === undefined) {
          firstVisiblePixel = visiblePixel
        } else if (visiblePixel !== firstVisiblePixel) {
          visiblePixelVariation = true
        }
      }
      if (
        info.width <= 0 ||
        info.height <= 0 ||
        !hasVisibleColor ||
        !visiblePixelVariation
      ) {
        failures.push('capture-image-blank')
      }
    } catch {
      failures.push('capture-image-decode')
    }
  }
  return { failures: unique(failures) }
}

export function validateVisualReview(
  input: unknown,
  expected: {
    captureSetSha256: string
    supportedDeviceIds: string[]
    requiredScenarios: string[]
    captureDeviceIds: string[]
    captureScenarios: string[]
  },
): string[] {
  const confirmation =
    input as Partial<VisualReview> | undefined
  const failures: string[] = []
  const expectedKeys = [
    'version',
    'status',
    'reviewedBy',
    'reviewedAt',
    'qualityTarget',
    'captureSetSha256',
    'reviewedDeviceIds',
    'reviewedScenarios',
    'notes',
  ].sort()
  if (
    !confirmation ||
    Object.keys(confirmation).sort().join('\n') !==
      expectedKeys.join('\n') ||
    confirmation.version !== 1 ||
    confirmation.status !== 'approved' ||
    confirmation.reviewedBy !== 'user' ||
    !isValidIso8601(confirmation.reviewedAt) ||
    confirmation.qualityTarget !== 'bruno-level' ||
    !Array.isArray(confirmation.reviewedDeviceIds) ||
    confirmation.reviewedDeviceIds.length === 0 ||
    !Array.isArray(confirmation.reviewedScenarios) ||
    confirmation.reviewedScenarios.length === 0 ||
    typeof confirmation.notes !== 'string'
  ) {
    failures.push('visual-review-shape')
  }
  if (
    confirmation?.captureSetSha256 !==
      expected.captureSetSha256
  ) {
    failures.push('visual-review-binding')
  }
  if (
    [...(confirmation?.reviewedDeviceIds ?? [])]
      .sort()
      .join('\n') !==
      [...expected.supportedDeviceIds].sort().join('\n') ||
    expected.requiredScenarios.some(
      (scenario) =>
        !confirmation?.reviewedScenarios?.includes(scenario),
    )
  ) {
    failures.push('visual-review-coverage')
  }
  const reviewedDeviceIds = [
    ...new Set(confirmation?.reviewedDeviceIds ?? []),
  ].sort()
  const reviewedScenarios = [
    ...new Set(confirmation?.reviewedScenarios ?? []),
  ].sort()
  if (
    reviewedDeviceIds.join('\n') !==
      [...new Set(expected.captureDeviceIds)].sort().join('\n') ||
    reviewedScenarios.join('\n') !==
      [...new Set(expected.captureScenarios)].sort().join('\n')
  ) {
    failures.push('visual-review-capture-coverage')
  }
  return unique(failures)
}
