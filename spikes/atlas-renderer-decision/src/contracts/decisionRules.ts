import type {
  RendererDecisionInput,
  RendererDecisionResult,
} from './gateContracts.ts'
import {
  isValidSha256,
  validateGateR1Evidence,
} from './r1EvidenceRules.ts'
import {
  isValidIso8601,
} from './strictIso8601.ts'
import { validateSurfaceProductScope } from './surfaceProductScope.ts'

const SPLIT = 'split-webgpu-space-webgl2-spark-surface' as const
const UNIFIED = 'unified-webgl2-spark' as const

export function evaluateRendererDecision(
  input: RendererDecisionInput,
): RendererDecisionResult {
  const failures: string[] = []
  const fail = (reason: string) => {
    if (!failures.includes(reason)) failures.push(reason)
  }
  const requested = input.requestedCandidate ?? SPLIT

  if (
    input.r0.status !== 'evaluated' ||
    !isValidSha256(input.r0.reportSha256)
  ) {
    fail('gate-r0-evidence')
  }

  if (requested === UNIFIED) {
    fail('unified-candidate-r0-ineligible')
  }

  if (
    input.assets.version !== 2 ||
    input.assets.status !== 'passed' ||
    input.assets.architectureTarget !== SPLIT ||
    input.assets.space.automatedStatus !== 'passed' ||
    !input.assets.space.humanApproval ||
    !isValidSha256(input.assets.space.assetSetSha256) ||
    input.assets.surface.automatedStatus !== 'passed' ||
    !input.assets.surface.humanApproval ||
    !isValidSha256(input.assets.surface.assetSetSha256) ||
    !isValidSha256(input.assetReadinessDocumentSha256)
  ) {
    fail('combined-asset-readiness')
  }

  if (input.assets.gateR0ReportSha256 !== input.r0.reportSha256) {
    fail('asset-r0-evidence')
  }

  const surfaceScope = input.assets.surfaceProductScope
  if (validateSurfaceProductScope(surfaceScope).length > 0) {
    fail('surface-product-scope')
  }

  for (const failure of validateGateR1Evidence(input.r1)) {
    fail(failure)
  }
  if (!isValidSha256(input.gateR1SummarySha256)) {
    fail('gate-r1-summary')
  }

  const decision = input.userDecision
  if (
    decision.environmentLanguage !== 'primary' ||
    decision.decidedBy !== 'user' ||
    !isValidIso8601(decision.decidedAt) ||
    typeof decision.rationale !== 'string' ||
    decision.rationale.trim().length === 0 ||
    decision.acceptedSurfaceScopeVersion !==
      surfaceScope.scopeVersion ||
    !Array.isArray(decision.acceptedConstraints) ||
    decision.acceptedConstraints.length !==
      surfaceScope.constraints.length ||
    !decision.acceptedConstraints.every(
      (constraint, index) =>
        constraint === surfaceScope.constraints[index],
    )
  ) {
    fail('plain-user-renderer-decision')
  }

  if (!input.candidates[SPLIT]?.passedHardGates) {
    fail('split-candidate-hard-gates')
  }

  if (failures.length > 0) {
    return { status: 'blocked', failures }
  }

  return {
    status: 'selected',
    selectedArchitecture: SPLIT,
    spaceBackend: 'webgpu-mesh',
    surfaceBackend: 'webgl2-spark',
    environmentLanguage: 'primary',
    maxCanvasCount: 1,
    gpuRuntimeOverlapCount: 0,
    decidedBy: decision.decidedBy,
    decidedAt: decision.decidedAt,
    rationale: decision.rationale,
    acceptedSurfaceScopeVersion:
      decision.acceptedSurfaceScopeVersion,
    acceptedConstraints: [...decision.acceptedConstraints],
    gateR0ReportSha256: input.r0.reportSha256,
    assetReadinessDocumentSha256:
      input.assetReadinessDocumentSha256,
    spaceAssetSetSha256: input.assets.space.assetSetSha256,
    surfaceAssetSetSha256:
      input.assets.surface.assetSetSha256,
    gateR1SummarySha256: input.gateR1SummarySha256,
    failures: [],
  }
}
