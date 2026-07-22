import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  deriveDesktopPerformanceTrace,
  deriveSoakRecoveryTrace,
  deriveSpaceStreamingTrace,
  deriveSurfaceStreamingTrace,
  deriveTransitionLifecycleTrace,
  deriveVisualMeasurementTrace,
  validateEvidenceContentEnvelope,
  validateGateR1EvidenceBundle,
} from '../spikes/atlas-renderer-decision/src/contracts/r1EvidenceBundle.ts'
import {
  validateVisualReview,
  verifyCaptureSetFiles,
} from '../spikes/atlas-renderer-decision/src/contracts/r1CaptureEvidence.ts'
import {
  isValidSha256,
  validateGateR1Evidence,
} from '../spikes/atlas-renderer-decision/src/contracts/r1EvidenceRules.ts'
import { isValidIso8601 } from '../spikes/atlas-renderer-decision/src/contracts/strictIso8601.ts'
import {
  resolveEvidencePath,
  sha256File,
  verifySparkFrameLedgerFile,
} from '../spikes/atlas-renderer-decision/src/contracts/sparkFrameLedger.ts'
import {
  deriveAlignmentCheckpoints,
  deriveInteractionLedger,
  deriveMovementLedger,
} from '../spikes/atlas-renderer-decision/src/contracts/surfaceFirstPersonEvidence.ts'

const repositoryRoot = resolve(
  fileURLToPath(new URL('..', import.meta.url)),
)
const spikeRoot = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision',
)
const spikeRequire = createRequire(resolve(spikeRoot, 'package.json'))
const Ajv2020Module = spikeRequire('ajv/dist/2020')
const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module

const EXPECTED_BINDING_KINDS = {
  desktopPerformance: 'desktop-performance-trace',
  spaceStreaming: 'space-streaming-network-trace',
  surfaceStreaming: 'surface-streaming-network-trace',
  transitions: 'transition-lifecycle-trace',
  soakRecovery: 'soak-recovery-trace',
  sparkFrameLedger: 'spark-frame-ledger',
  movementLedger: 'surface-movement-ledger',
  interactionLedger: 'surface-interaction-ledger',
  alignmentCheckpoints: 'surface-alignment-checkpoints',
  visualMeasurement: 'visual-measurement',
}

const KIND_SCHEMA_FILES = {
  'desktop-performance-trace': 'desktop-performance-trace.schema.json',
  'space-streaming-network-trace':
    'space-streaming-network-trace.schema.json',
  'surface-streaming-network-trace':
    'surface-streaming-network-trace.schema.json',
  'transition-lifecycle-trace':
    'transition-lifecycle-trace.schema.json',
  'soak-recovery-trace': 'soak-recovery-trace.schema.json',
  'spark-frame-ledger': 'spark-frame-ledger.schema.json',
  'surface-movement-ledger': 'surface-movement-ledger.schema.json',
  'surface-interaction-ledger': 'surface-interaction-ledger.schema.json',
  'surface-alignment-checkpoints':
    'surface-alignment-checkpoints.schema.json',
  'visual-measurement': 'visual-measurement.schema.json',
}

function unique(values) {
  return [...new Set(values)]
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

function schemaValidator(schema) {
  const ajv = new Ajv2020({
    allErrors: true,
    strict: true,
    formats: {
      'date-time': {
        type: 'string',
        validate: isValidIso8601,
      },
    },
  })
  return ajv.compile(schema)
}

function loadBoundJson({
  evidenceRoot,
  relativePath,
  expectedSha256,
  missingFailure,
  hashFailure,
  jsonFailure,
}) {
  const absolutePath = resolveEvidencePath(
    evidenceRoot,
    relativePath ?? '',
  )
  if (!absolutePath || !existsSync(absolutePath)) {
    return { failures: [missingFailure] }
  }
  if (
    !isValidSha256(expectedSha256) ||
    sha256File(absolutePath) !== expectedSha256
  ) {
    return { failures: [hashFailure] }
  }
  try {
    return {
      failures: [],
      value: readJson(absolutePath),
      absolutePath,
    }
  } catch {
    return { failures: [jsonFailure] }
  }
}

function loadKindSchemas() {
  const schemas = new Map()
  const failures = []
  for (const [kind, name] of Object.entries(KIND_SCHEMA_FILES)) {
    try {
      schemas.set(
        kind,
        readJson(
          resolve(
            repositoryRoot,
            'docs/atlas-deep-space/evidence/renderer-decision',
            name,
          ),
        ),
      )
    } catch {
      failures.push('gate-r1-evidence-kind-schema')
    }
  }
  return { schemas, failures: unique(failures) }
}

function approximatelyEqual(left, right) {
  return (
    typeof left === 'number' &&
    typeof right === 'number' &&
    Number.isFinite(left) &&
    Number.isFinite(right) &&
    Math.abs(left - right) <= 0.000_001
  )
}

function measuredEquals(metric, expected) {
  if (typeof expected === 'number') {
    return approximatelyEqual(metric?.measured, expected)
  }
  return metric?.measured === expected
}

function metricMatches(metric, expected, descriptor) {
  return (
    measuredEquals(metric, expected) &&
    metric?.evidenceSha256 === descriptor?.sha256
  )
}

function loadTypedBundle({
  bundlePath,
  expectedBundleSha256,
  bundleSchemaPath,
  evidenceRoot,
  expectedContextSha256,
  kindSchemas,
}) {
  const failures = []
  const absolute = resolveEvidencePath(evidenceRoot, bundlePath)
  if (!absolute) {
    return {
      failures: ['gate-r1-evidence-bundle-path'],
      descriptors: new Map(),
      contents: new Map(),
    }
  }
  if (!existsSync(absolute)) {
    return {
      failures: ['gate-r1-evidence-bundle-missing'],
      descriptors: new Map(),
      contents: new Map(),
    }
  }
  if (
    !isValidSha256(expectedBundleSha256) ||
    sha256File(absolute) !== expectedBundleSha256
  ) {
    return {
      failures: ['gate-r1-evidence-bundle-hash'],
      descriptors: new Map(),
      contents: new Map(),
    }
  }

  let bundle
  try {
    bundle = readJson(absolute)
  } catch {
    return {
      failures: ['gate-r1-evidence-bundle-json'],
      descriptors: new Map(),
      contents: new Map(),
    }
  }
  try {
    const validate = schemaValidator(readJson(bundleSchemaPath))
    if (!validate(bundle)) {
      failures.push('gate-r1-evidence-bundle-schema')
    }
  } catch {
    failures.push('gate-r1-evidence-bundle-schema')
  }
  failures.push(
    ...validateGateR1EvidenceBundle(
      bundle,
      expectedContextSha256,
    ),
  )

  const descriptors = new Map()
  const contents = new Map()
  for (const descriptor of bundle?.files ?? []) {
    if (typeof descriptor?.evidenceId !== 'string') continue
    descriptors.set(descriptor.evidenceId, descriptor)
    const contentPath = resolveEvidencePath(
      evidenceRoot,
      descriptor.path,
    )
    if (!contentPath || !existsSync(contentPath)) {
      failures.push('gate-r1-evidence-file-missing')
      continue
    }
    if (
      !isValidSha256(descriptor.sha256) ||
      sha256File(contentPath) !== descriptor.sha256
    ) {
      failures.push('gate-r1-evidence-file-hash')
      continue
    }
    try {
      const content = readJson(contentPath)
      const kindSchema = kindSchemas.get(descriptor.kind)
      try {
        if (
          !kindSchema ||
          !schemaValidator(kindSchema)(content)
        ) {
          failures.push('gate-r1-evidence-kind-schema')
        }
      } catch {
        failures.push('gate-r1-evidence-kind-schema')
      }
      failures.push(
        ...validateEvidenceContentEnvelope(
          content,
          descriptor,
          expectedContextSha256,
        ),
      )
      contents.set(descriptor.evidenceId, {
        content,
        absolutePath: contentPath,
      })
    } catch {
      failures.push('gate-r1-evidence-file-json')
    }
  }
  return {
    failures: unique(failures),
    bundle,
    descriptors,
    contents,
  }
}

function validateBindings(summary, descriptors) {
  const failures = []
  const bindings = summary?.evidenceBindings
  for (const [bindingName, expectedKind] of Object.entries(
    EXPECTED_BINDING_KINDS,
  )) {
    const descriptor = descriptors.get(bindings?.[bindingName])
    if (descriptor?.kind !== expectedKind) {
      failures.push('gate-r1-evidence-kind-binding')
    }
  }
  return unique(failures)
}

function descriptorFor(summary, descriptors, bindingName) {
  return descriptors.get(summary.evidenceBindings[bindingName])
}

function ledgerMatchesSurfaceTimeline(ledger, frames) {
  if (
    !Array.isArray(ledger?.frames) ||
    !Array.isArray(frames) ||
    ledger.frames.length !== frames.length
  ) {
    return false
  }
  for (let index = 0; index < frames.length; index += 1) {
    const frame = ledger.frames[index]
    if (
      frame?.acceptedFrameIndex !== index ||
      !approximatelyEqual(
        frame.routeElapsedMs,
        frames[index]?.routeElapsedMs,
      )
    ) {
      return false
    }
  }
  return approximatelyEqual(frames.at(-1)?.frameEndMs, 90_000)
}

function repositoryGateR1ContextBindings() {
  const docsRoot = resolve(
    repositoryRoot,
    'docs/atlas-deep-space/evidence/renderer-decision',
  )
  const paths = {
    r0: resolve(docsRoot, 'gate-r0-capabilities.json'),
    assets: resolve(docsRoot, 'asset-readiness.json'),
    timing: resolve(
      spikeRoot,
      'src/contracts/r1TimingContract.ts',
    ),
  }
  if (Object.values(paths).some((path) => !existsSync(path))) {
    return undefined
  }
  return {
    gateR0ReportSha256: sha256File(paths.r0),
    assetReadinessDocumentSha256: sha256File(paths.assets),
    r1TimingThresholdContractSha256: sha256File(paths.timing),
    surfaceProductScope: readJson(paths.assets).surfaceProductScope,
  }
}

function contextBindingsMatch(context, expected) {
  if (!expected) return true
  return Object.entries(expected).every(
    ([key, value]) =>
      typeof value === 'object'
        ? JSON.stringify(context?.[key]) === JSON.stringify(value)
        : context?.[key] === value,
  )
}

export async function verifyAtlasRendererR1(options = {}) {
  const defaultSummaryPath = resolve(
    repositoryRoot,
    'docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.json',
  )
  const summaryPath = options.summaryPath ?? defaultSummaryPath
  const schemaPath =
    options.schemaPath ??
    resolve(
      repositoryRoot,
      'docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.schema.json',
    )
  const bundleSchemaPath =
    options.bundleSchemaPath ??
    resolve(
      repositoryRoot,
      'docs/atlas-deep-space/evidence/renderer-decision/gate-r1-evidence-bundle.schema.json',
    )
  const evidenceRoot = options.evidenceRoot ?? repositoryRoot
  const failures = []

  if (!existsSync(summaryPath)) {
    return { ok: false, failures: ['gate-r1-summary-missing'] }
  }

  let summary
  try {
    summary = readJson(summaryPath)
  } catch {
    return { ok: false, failures: ['gate-r1-summary-json'] }
  }

  let summarySchemaValid = false
  try {
    const validate = schemaValidator(readJson(schemaPath))
    summarySchemaValid = validate(summary)
    if (!summarySchemaValid) failures.push('gate-r1-schema')
  } catch {
    failures.push('gate-r1-schema')
  }
  failures.push(...validateGateR1Evidence(summary))
  if (!summarySchemaValid) {
    return { ok: false, failures: unique(failures) }
  }

  const kindSchemaResult = loadKindSchemas()
  failures.push(...kindSchemaResult.failures)
  const bundleResult = loadTypedBundle({
    bundlePath: summary.gateR1EvidenceBundlePath,
    expectedBundleSha256: summary.gateR1EvidenceBundleSha256,
    bundleSchemaPath,
    evidenceRoot,
    expectedContextSha256: summary.gateR1ContextSha256,
    kindSchemas: kindSchemaResult.schemas,
  })
  failures.push(...bundleResult.failures)
  const expectedContextBindings =
    options.expectedContextBindings ??
    (summaryPath === defaultSummaryPath
      ? repositoryGateR1ContextBindings()
      : undefined)
  if (
    !contextBindingsMatch(
      bundleResult.bundle?.context,
      expectedContextBindings,
    )
  ) {
    failures.push('gate-r1-context-binding')
  }
  failures.push(
    ...validateBindings(summary, bundleResult.descriptors),
  )

  const getContent = (bindingName) =>
    bundleResult.contents.get(
      summary.evidenceBindings?.[bindingName],
    )?.content
  const desktopDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'desktopPerformance',
  )
  const desktop = deriveDesktopPerformanceTrace(
    getContent('desktopPerformance'),
    summary.gateR1ContextSha256,
  )
  failures.push(...desktop.failures)
  if (
    JSON.stringify(summary.referencePc) !==
      JSON.stringify(getContent('desktopPerformance')?.referencePc) ||
    JSON.stringify(summary.referencePc) !==
      JSON.stringify(bundleResult.bundle?.context?.referencePc)
  ) {
    failures.push('gate-r1-reference-pc-binding')
  }

  const movementDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'movementLedger',
  )
  const interactionDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'interactionLedger',
  )
  const alignmentDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'alignmentCheckpoints',
  )
  const movement = deriveMovementLedger(getContent('movementLedger'))
  const interaction = deriveInteractionLedger(getContent('interactionLedger'))
  const alignment = deriveAlignmentCheckpoints(
    getContent('alignmentCheckpoints'),
  )
  failures.push(
    ...movement.failures,
    ...interaction.failures,
    ...alignment.failures,
  )

  const spaceDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'spaceStreaming',
  )
  const surfaceDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'surfaceStreaming',
  )
  const spaceStreaming = deriveSpaceStreamingTrace(
    getContent('spaceStreaming'),
    summary.gateR1ContextSha256,
  )
  const surfaceStreaming = deriveSurfaceStreamingTrace(
    getContent('surfaceStreaming'),
    summary.gateR1ContextSha256,
  )
  failures.push(
    ...spaceStreaming.failures,
    ...surfaceStreaming.failures,
  )

  const transitionDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'transitions',
  )
  const transitions = deriveTransitionLifecycleTrace(
    getContent('transitions'),
    summary.gateR1ContextSha256,
  )
  failures.push(...transitions.failures)

  const soakDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'soakRecovery',
  )
  const soak = deriveSoakRecoveryTrace(
    getContent('soakRecovery'),
    summary.gateR1ContextSha256,
  )
  failures.push(...soak.failures)

  const visualDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'visualMeasurement',
  )
  const visualContent = getContent('visualMeasurement')
  const visual = deriveVisualMeasurementTrace(
    visualContent,
    summary.gateR1ContextSha256,
  )
  failures.push(...visual.failures)
  const captureSetResult = loadBoundJson({
    evidenceRoot,
    relativePath: visualContent?.captureSetPath,
    expectedSha256: visualContent?.captureSetSha256,
    missingFailure: 'gate-r1-capture-set-missing',
    hashFailure: 'gate-r1-capture-set-hash',
    jsonFailure: 'gate-r1-capture-set-json',
  })
  failures.push(...captureSetResult.failures)
  let captureDeviceIds = []
  let captureScenarios = []
  if (captureSetResult.value) {
    captureDeviceIds = [
      ...new Set(
        (captureSetResult.value.captures ?? []).map(
          (capture) => capture.testDeviceId,
        ),
      ),
    ]
    captureScenarios = [
      ...new Set(
        (captureSetResult.value.captures ?? []).map(
          (capture) => capture.scenario,
        ),
      ),
    ]
    try {
      const captureSchemaPath = resolve(
        repositoryRoot,
        'docs/atlas-deep-space/evidence/renderer-decision/capture-set.schema.json',
      )
      if (
        !captureSchemaPath ||
        !schemaValidator(readJson(captureSchemaPath))(
          captureSetResult.value,
        )
      ) {
        failures.push('gate-r1-capture-set-schema')
      }
    } catch {
      failures.push('gate-r1-capture-set-schema')
    }
    failures.push(
      ...(
        await verifyCaptureSetFiles({
          manifest: captureSetResult.value,
          evidenceRoot,
          expectedRunSessionId: visualContent.runSessionId,
          expectedGateR1ContextSha256:
            summary.gateR1ContextSha256,
          sourceEvidenceBindings: [
            ...bundleResult.descriptors.values(),
          ].map((descriptor) => ({
            evidenceId: descriptor.evidenceId,
            runSessionId: descriptor.runSessionId,
            testDeviceId: descriptor.testDeviceId,
            scenario: descriptor.scenario,
          })),
        })
      ).failures,
    )
  }

  const reviewResult = loadBoundJson({
    evidenceRoot,
    relativePath: summary.visual?.userVisualApproval?.reviewPath,
    expectedSha256: summary.visual?.userVisualApproval?.reviewSha256,
    missingFailure: 'gate-r1-visual-review-missing',
    hashFailure: 'gate-r1-visual-review-hash',
    jsonFailure: 'gate-r1-visual-review-json',
  })
  failures.push(...reviewResult.failures)
  if (reviewResult.value) {
    try {
      const reviewSchemaPath = resolve(
        repositoryRoot,
        'docs/atlas-deep-space/evidence/renderer-decision/visual-review.schema.json',
      )
      if (
        !reviewSchemaPath ||
        !schemaValidator(readJson(reviewSchemaPath))(
          reviewResult.value,
        )
      ) {
        failures.push('gate-r1-visual-review-schema')
      }
    } catch {
      failures.push('gate-r1-visual-review-schema')
    }
    failures.push(
      ...validateVisualReview(reviewResult.value, {
        captureSetSha256: visualContent?.captureSetSha256 ?? '',
        supportedDeviceIds: [summary.referencePc.deviceId],
        requiredScenarios: ['candidate-s-cross-runtime-visual'],
        captureDeviceIds,
        captureScenarios,
      }),
    )
  }
  if (
    summary.visual?.userVisualApproval?.reviewSha256 !==
      (reviewResult.absolutePath
        ? sha256File(reviewResult.absolutePath)
        : undefined) ||
    summary.visual?.userVisualApproval?.approved !==
      (reviewResult.value?.status === 'approved') ||
    summary.visual?.userVisualApproval?.reviewedBy !==
      reviewResult.value?.reviewedBy ||
    summary.visual?.userVisualApproval?.reviewedAt !==
      reviewResult.value?.reviewedAt
  ) {
    failures.push('gate-r1-review-summary-mismatch')
  }

  const ledgerDescriptor = descriptorFor(
    summary,
    bundleResult.descriptors,
    'sparkFrameLedger',
  )
  const surfaceAccounting = summary.sparkAccounting?.surface
  const ledgerContent = getContent('sparkFrameLedger')
  const ledgerResult = verifySparkFrameLedgerFile({
    evidenceRoot,
    ledgerPath: summary.sparkAccounting?.frameLedgerPath ?? '',
    expectedSha256: ledgerDescriptor?.sha256 ?? '',
  })
  failures.push(...ledgerResult.failures)
  const desktopContent = getContent('desktopPerformance')
  if (
    desktopContent?.surfaceSparkFrameLedgerEvidenceId !==
      ledgerDescriptor?.evidenceId ||
    summary.sparkAccounting?.frameLedgerPath !==
      ledgerDescriptor?.path ||
    surfaceAccounting?.evidenceId !== ledgerDescriptor?.evidenceId ||
    surfaceAccounting?.evidenceSha256 !== ledgerDescriptor?.sha256 ||
    surfaceAccounting?.frameLedgerSha256 !== ledgerDescriptor?.sha256 ||
    ledgerResult.accounting?.renderedFrames !==
      desktop.metrics?.surface.renderedFrames ||
    !ledgerMatchesSurfaceTimeline(
      ledgerContent,
      desktopContent?.routes?.surface?.frames,
    )
  ) {
    failures.push('spark-frame-ledger-surface-trace-binding')
  }
  if (ledgerResult.accounting && surfaceAccounting) {
    for (const key of [
      'renderedFrames',
      'sparkUpdateCalls',
      'framesWithZeroSparkUpdates',
      'framesWithMultipleSparkUpdates',
      'maxSparkUpdatesInOneFrame',
    ]) {
      if (
        surfaceAccounting[key] !== ledgerResult.accounting[key]
      ) {
        failures.push('spark-frame-ledger-accounting-mismatch')
        break
      }
    }
    if (
      !metricMatches(
        summary.performance?.sparkUpdateLatencyP95Ms,
        ledgerResult.updateLatencyP95Ms,
        ledgerDescriptor,
      )
    ) {
      failures.push('spark-frame-ledger-latency-mismatch')
    }
  }

  if (desktop.metrics) {
    const performance = summary.performance
    for (const [metric, expected] of [
      [
        performance.referenceDesktopFps,
        desktop.metrics.minimumFps,
      ],
      [
        performance.referenceDesktopFrameTimeP95Ms,
        desktop.metrics.maximumFrameTimeP95Ms,
      ],
      [
        performance.referenceDesktopDroppedFrameRate,
        desktop.metrics.maximumDroppedFrameRate,
      ],
      [
        performance.referenceDesktopLongFrameRate,
        desktop.metrics.maximumLongFrameRate,
      ],
    ]) {
      if (!metricMatches(metric, expected, desktopDescriptor)) {
        failures.push('gate-r1-desktop-derived-mismatch')
        break
      }
    }
    if (
      summary.timing?.spaceRoute?.durationMs !==
        desktop.metrics.space.durationMs ||
      summary.timing?.surfaceRoute?.durationMs !==
        desktop.metrics.surface.durationMs ||
      summary.timing?.spaceRoute?.evidenceSha256 !==
        desktopDescriptor?.sha256 ||
      summary.timing?.surfaceRoute?.evidenceSha256 !==
        desktopDescriptor?.sha256 ||
      summary.timing?.evidenceSha256 !== desktopDescriptor?.sha256
    ) {
      failures.push('gate-r1-timing-derived-mismatch')
    }
  }

  const playability = summary.surfacePlayability
  const playabilityChecks = [
    [
      playability?.proxyToSourceAlignmentErrorMax,
      alignment.metrics.proxyToSourceAlignmentErrorMax,
      alignmentDescriptor,
    ],
    ...[
      'intendedActivationSuccessRate',
      'falseActivationCount',
      'duplicateStateTransitionCount',
      'pcInteractionAcknowledgementP95Ms',
      'proximityCueObserved',
      'focusAcquired',
      'routeBlockedBeforeActivation',
      'routeTraversableAfterActivation',
      'persistentStateRecovered',
      'deliberateSurfaceExitReset',
      'returnBeaconActivated',
      'spaceSurfaceSpaceLifecycleCompleted',
    ].map((key) => [
      playability?.[key],
      interaction.metrics[key],
      interactionDescriptor,
    ]),
    ...[
      'fallThroughCount',
      'unintendedBoundaryEscapeCount',
      'hardStuckIntervalsOver500Ms',
      'unexplainedPositionJumpsOver075M',
      'rapidTurnBlankRenderedFrames',
    ].map((key) => [
      playability?.[key],
      movement.metrics[key],
      movementDescriptor,
    ]),
  ]
  if (
    playabilityChecks.some(
      ([metric, expected, descriptor]) =>
        !metricMatches(metric, expected, descriptor),
    )
  ) {
    failures.push('gate-r1-surface-playability-derived-mismatch')
  }

  if (
    transitions.metrics &&
    ([
      'spaceDisposeMs',
      'surfaceInitializeMs',
      'surfaceRecognizableMs',
      'totalMs',
      'readyContentDelayMs',
      'maxCanvasCount',
      'gpuRuntimeOverlapCount',
      'colorExposureDelta',
      'colorExposureDeltaUnit',
    ].some((key) => {
      const expected = transitions.metrics.spaceToSurface[key]
      const actual = summary.transitions?.spaceToSurface?.[key]
      return typeof expected === 'number'
        ? !approximatelyEqual(actual, expected)
        : actual !== expected
    }) ||
      [
        'surfaceDisposeMs',
        'spaceInitializeMs',
        'spaceRecognizableMs',
        'totalMs',
        'readyContentDelayMs',
        'maxCanvasCount',
        'gpuRuntimeOverlapCount',
        'colorExposureDelta',
        'colorExposureDeltaUnit',
      ].some((key) => {
        const expected = transitions.metrics.surfaceToSpace[key]
        const actual = summary.transitions?.surfaceToSpace?.[key]
        return typeof expected === 'number'
          ? !approximatelyEqual(actual, expected)
          : actual !== expected
      }) ||
      summary.transitions.spaceToSurface.evidenceSha256 !==
        transitionDescriptor?.sha256 ||
      summary.transitions.surfaceToSpace.evidenceSha256 !==
        transitionDescriptor?.sha256)
  ) {
    failures.push('gate-r1-transition-derived-mismatch')
  }

  if (spaceStreaming.metrics && surfaceStreaming.metrics) {
    const streaming = summary.streaming
    const combinedStaleRequestCount = Math.max(
      spaceStreaming.metrics.cancellation.staleRequestCount,
      surfaceStreaming.metrics.cancellation.staleRequestCount,
    )
    const combinedStaleBytes = Math.max(
      spaceStreaming.metrics.cancellation.staleBytes,
      surfaceStreaming.metrics.cancellation.staleBytes,
    )
    const combinedCancellationLatency = Math.max(
      spaceStreaming.metrics.cancellation.latencyMs,
      surfaceStreaming.metrics.cancellation.latencyMs,
    )
    const combinedMidflightCancellation =
      spaceStreaming.metrics.cancellation.abortControllerUsed &&
      surfaceStreaming.metrics.cancellation.abortControllerUsed
    const combinedRefinementDiscontinuity = Math.max(
      spaceStreaming.metrics.current.refinementDiscontinuity,
      spaceStreaming.metrics.slow.refinementDiscontinuity,
      surfaceStreaming.metrics.current.refinementDiscontinuity,
      surfaceStreaming.metrics.slow.refinementDiscontinuity,
    )
    const staleBytesDescriptor =
      surfaceStreaming.metrics.cancellation.staleBytes >
      spaceStreaming.metrics.cancellation.staleBytes
        ? surfaceDescriptor
        : spaceDescriptor
    const cancellationLatencyDescriptor =
      surfaceStreaming.metrics.cancellation.latencyMs >
      spaceStreaming.metrics.cancellation.latencyMs
        ? surfaceDescriptor
        : spaceDescriptor
    const refinementDescriptor =
      Math.max(
        surfaceStreaming.metrics.current.refinementDiscontinuity,
        surfaceStreaming.metrics.slow.refinementDiscontinuity,
      ) >
      Math.max(
        spaceStreaming.metrics.current.refinementDiscontinuity,
        spaceStreaming.metrics.slow.refinementDiscontinuity,
      )
        ? surfaceDescriptor
        : spaceDescriptor
    const spaceChecks = [
      [streaming.currentNetwork, true],
      [streaming.slowNetwork, true],
      [
        streaming.midflightCancellation,
        combinedMidflightCancellation,
      ],
      [streaming.staleRequestCount, combinedStaleRequestCount],
      [
        streaming.spaceRecognizableMs,
        spaceStreaming.metrics.current.recognizableMs,
      ],
      [streaming.abruptPoppingAbsent, true],
      [
        streaming.spaceRequestedPageCount,
        spaceStreaming.metrics.requestedPages,
      ],
      [
        streaming.spaceDecodedPageCount,
        spaceStreaming.metrics.decodedPages,
      ],
      [
        streaming.spaceResidentPageCount,
        spaceStreaming.metrics.residentPages,
      ],
      [
        streaming.spaceEvictedPageCount,
        spaceStreaming.metrics.evictedPages,
      ],
    ]
    if (
      spaceChecks.some(
        ([metric, expected]) =>
          !metricMatches(metric, expected, spaceDescriptor),
      )
    ) {
      failures.push('gate-r1-space-streaming-derived-mismatch')
    }
    if (
      !metricMatches(
        streaming.staleBytes,
        combinedStaleBytes,
        staleBytesDescriptor,
      ) ||
      !metricMatches(
        streaming.cancellationLatencyMs,
        combinedCancellationLatency,
        cancellationLatencyDescriptor,
      ) ||
      !metricMatches(
        streaming.refinementDiscontinuity,
        combinedRefinementDiscontinuity,
        refinementDescriptor,
      )
    ) {
      failures.push('gate-r1-combined-streaming-derived-mismatch')
    }
    const surfaceChecks = [
      [
        streaming.surfaceRecognizableMs,
        surfaceStreaming.metrics.current.recognizableMs,
      ],
      [
        streaming.surfaceRangeRequestCount,
        surfaceStreaming.metrics.httpRangeRequestCount,
      ],
      [
        streaming.surfaceRequestedBytes,
        surfaceStreaming.metrics.requestedBytes,
      ],
      [
        streaming.surfaceActiveSplatMeshCount,
        surfaceStreaming.metrics.activeSplatMeshCount,
      ],
      [
        streaming.surfaceMaxPagedSplats,
        surfaceStreaming.metrics.maxPagedSplats,
      ],
    ]
    if (
      surfaceChecks.some(
        ([metric, expected]) =>
          !metricMatches(metric, expected, surfaceDescriptor),
      ) ||
      streaming.appOwnedPrefetchReuse?.result !==
        surfaceStreaming.metrics.appOwnedPrefetchReuse ||
      streaming.appOwnedPrefetchReuse?.assumedReuse !== false ||
      streaming.appOwnedPrefetchReuse?.evidenceSha256 !==
        surfaceDescriptor?.sha256
    ) {
      failures.push('gate-r1-surface-streaming-derived-mismatch')
    }
  }

  if (visual.metrics) {
    const summaryVisual = summary.visual
    const visualChecks = [
      [
        summaryVisual.trueBlackContamination,
        visual.metrics.trueBlackContamination,
      ],
      [
        summaryVisual.splatBlackEdgeContamination,
        visual.metrics.splatBlackEdgeContamination,
      ],
      [
        summary.performance.transparentOverdrawRatio,
        visual.metrics.transparentOverdrawRatio,
      ],
      [
        summaryVisual.meshSplatOcclusion,
        visual.metrics.meshSplatOcclusion,
      ],
      [
        summaryVisual.bloomPostProcessing,
        visual.metrics.bloomPostProcessing,
      ],
      [
        summaryVisual.dynamicLightingCompatibility,
        visual.metrics.dynamicLightingCompatibility,
      ],
    ]
    if (
      visualChecks.some(
        ([metric, expected]) =>
          !metricMatches(metric, expected, visualDescriptor),
      ) ||
      summaryVisual.colorPipeline.spaceRenderer.evidenceSha256 !==
        visualDescriptor?.sha256 ||
      summaryVisual.colorPipeline.surfaceRenderer.evidenceSha256 !==
        visualDescriptor?.sha256 ||
      summaryVisual.colorPipeline.textureMaterialAnnotations
        .evidenceSha256 !== visualDescriptor?.sha256 ||
      summaryVisual.colorPipeline.postProcessingOutput
        .evidenceSha256 !== visualDescriptor?.sha256 ||
      summaryVisual.colorPipeline
        .crossRuntimeComparisonEvidenceSha256 !==
        visualDescriptor?.sha256
    ) {
      failures.push('gate-r1-visual-derived-mismatch')
    }
  }

  if (soak.metrics) {
    const lifecycle = summary.lifecycle
    const lifecycleChecks = [
      [lifecycle.soakDurationMs, soak.metrics.durationMs],
      [
        lifecycle.cpuMemoryGrowthPercent,
        soak.metrics.cpuMemoryGrowthPercent,
      ],
      [
        lifecycle.gpuMemoryGrowthPercent,
        soak.metrics.gpuMemoryGrowthPercent,
      ],
      [
        lifecycle.routeReentryResourceDelta,
        soak.metrics.routeReentryResourceDelta,
      ],
      [lifecycle.workersAtBaseline, true],
      [lifecycle.requestsAtBaseline, true],
      [lifecycle.listenersAtBaseline, true],
      [lifecycle.physicsWorldsAtBaseline, true],
      [lifecycle.pagesAtBaseline, true],
      [lifecycle.canvasesAtBaseline, true],
      [lifecycle.gpuRuntimesAtBaseline, true],
      [lifecycle.uploadInterruptionRecovered, true],
      [lifecycle.maxCanvasCount, 1],
      [lifecycle.gpuRuntimeOverlapCount, 0],
    ]
    if (
      lifecycleChecks.some(
        ([metric, expected]) =>
          !metricMatches(metric, expected, soakDescriptor),
      )
    ) {
      failures.push('gate-r1-lifecycle-derived-mismatch')
    }
    if (
      !metricMatches(
        lifecycle.webgpuRecoveryMs,
        soak.metrics.webgpuRecoveryMs,
        soakDescriptor,
      ) ||
      !metricMatches(
        lifecycle.webglRecoveryMs,
        soak.metrics.webglRecoveryMs,
        soakDescriptor,
      )
    ) {
      failures.push('gate-r1-recovery-derived-mismatch')
    }
  }

  const finalFailures = unique(failures)
  return {
    ok: finalFailures.length === 0,
    failures: finalFailures,
    ...(ledgerResult.accounting
      ? {
          derivedSparkAccounting: ledgerResult.accounting,
          sparkUpdateLatencyP95Ms:
            ledgerResult.updateLatencyP95Ms,
        }
      : {}),
  }
}

export async function main() {
  const result = await verifyAtlasRendererR1()
  if (!result.ok) {
    console.error(result.failures.join(','))
    process.exitCode = 1
    return
  }
  console.log(
    JSON.stringify({
      status: 'passed',
      derivedSparkAccounting: result.derivedSparkAccounting,
      sparkUpdateLatencyP95Ms: result.sparkUpdateLatencyP95Ms,
    }),
  )
}

const directInvocation =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
if (directInvocation) {
  await main()
}
