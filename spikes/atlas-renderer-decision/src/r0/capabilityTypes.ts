export type CapabilityState = 'confirmed' | 'unsupported' | 'failed'

export type CapabilityBasis =
  | 'public-api'
  | 'browser-observation'
  | 'request-ledger'

export type CapabilityEvidence = {
  status: CapabilityState
  reason: string
  evidenceRefs: readonly string[]
  basis: readonly CapabilityBasis[]
}

export const REQUIRED_R0_CAPABILITIES = [
  'cameraFoveationPriority',
  'targetHeaderPrefetch',
  'targetRootPrefetch',
  'velocityCorridorPrefetch',
  'requestReprioritization',
  'requestCancellation',
  'requestedPageTelemetry',
  'decodedPageTelemetry',
  'residentPageTelemetry',
  'evictedPageTelemetry',
  'globalBudgetControl',
  'disposal',
  'reinitialization',
] as const

export type R0Capability = (typeof REQUIRED_R0_CAPABILITIES)[number]

export type GateR0Report = {
  status: 'evaluated' | 'blocked'
  sparkVersion: '2.1.0'
  threeVersion: '0.184.0'
  publicProbeAssetSha256: string
  capabilities: Record<R0Capability, CapabilityEvidence>
  allRequiredCapabilitiesConfirmed: boolean
  requestLedgerSha256: string
  browserEvidenceSha256: string
  integrity: {
    publicApiOnly: boolean
    sparkSourceUnmodified: boolean
    inferredTelemetryUsed: false
  }
  cleanup: {
    browserClosed: boolean
    serverStopped: boolean
    workersAtBaseline: boolean
    requestsAtBaseline: boolean
    canvasesAtBaseline: boolean
    portReleased: boolean
  }
}

const unsupported = (): CapabilityEvidence => ({
  status: 'unsupported',
  reason: 'The capability has not been evaluated.',
  evidenceRefs: [],
  basis: [],
})

export function createEmptyR0Report(): GateR0Report {
  return {
    status: 'blocked',
    sparkVersion: '2.1.0',
    threeVersion: '0.184.0',
    publicProbeAssetSha256:
      'fa551741b687c9ec96f63450ffb57d8a7ed9a8f45d14930618fbb1a5c369c92c',
    capabilities: Object.fromEntries(
      REQUIRED_R0_CAPABILITIES.map((capability) => [
        capability,
        unsupported(),
      ]),
    ) as Record<R0Capability, CapabilityEvidence>,
    allRequiredCapabilitiesConfirmed: false,
    requestLedgerSha256: '0'.repeat(64),
    browserEvidenceSha256: '0'.repeat(64),
    integrity: {
      publicApiOnly: false,
      sparkSourceUnmodified: false,
      inferredTelemetryUsed: false,
    },
    cleanup: {
      browserClosed: false,
      serverStopped: false,
      workersAtBaseline: false,
      requestsAtBaseline: false,
      canvasesAtBaseline: false,
      portReleased: false,
    },
  }
}

export function allCapabilitiesConfirmed(
  capabilities: GateR0Report['capabilities'],
): boolean {
  return REQUIRED_R0_CAPABILITIES.every(
    (capability) => capabilities[capability].status === 'confirmed',
  )
}
