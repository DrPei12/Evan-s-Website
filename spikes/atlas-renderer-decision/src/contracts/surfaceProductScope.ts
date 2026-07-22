import type { SurfaceProductScope } from './gateContracts.ts'

export const SURFACE_SCOPE_EXCLUSIONS = [
  'shooting',
  'projectiles',
  'explosions',
  'terrain-destruction',
  'splat-native-rigid-body-physics',
  'frame-critical-splat-raycasts',
  'vehicles',
  'npcs',
  'missions',
  'knowledge-presentation',
] as const

const REQUIRED_REQUIREMENTS = [
  'boundedFreeWalking',
  'running',
  'authoredVisibleBoundary',
  'gameplayMesh',
  'collider',
  'navmesh',
  'interactionProxy',
  'proximityCue',
  'focus',
  'explicitActivate',
  'persistentMeshWorldState',
  'routeBlockedBeforeActivation',
  'routeTraversableAfterActivation',
  'returnBeacon',
  'alignmentCheckpoints',
  'movementLedger',
  'interactionLedger',
  'activatedStateRecovery',
  'deliberateSurfaceExitReset',
  'spaceSurfaceSpaceLifecycle',
] as const

export function validateSurfaceProductScope(input: unknown): string[] {
  const value = input as Partial<SurfaceProductScope> | undefined
  if (
    !value ||
    value.scopeVersion !==
      'ai-research-landing-basin-first-person-v2' ||
    value.status !== 'accepted' ||
    value.movement !== 'first-person-walk-run' ||
    value.boundary !== 'authored-visible-capture-complete-region' ||
    value.interactionAuthority !== 'independent-gameplay-proxy' ||
    value.worldStateMechanism !== 'persistent-mesh-mechanism' ||
    value.routeState !==
      'blocked-before-activation-open-after-activation' ||
    value.lifecycle !== 'space-surface-space' ||
    !value.requirements ||
    REQUIRED_REQUIREMENTS.some(
      (key) => value.requirements?.[key] !== true,
    ) ||
    !Array.isArray(value.exclusions) ||
    value.exclusions.length !== SURFACE_SCOPE_EXCLUSIONS.length ||
    SURFACE_SCOPE_EXCLUSIONS.some(
      (entry, index) => value.exclusions?.[index] !== entry,
    ) ||
    !Array.isArray(value.constraints) ||
    value.constraints.length === 0 ||
    value.constraints.some(
      (entry) => typeof entry !== 'string' || entry.trim().length === 0,
    ) ||
    !Array.isArray(value.retestTriggers) ||
    value.retestTriggers.length === 0 ||
    value.retestTriggers.some(
      (entry) => typeof entry !== 'string' || entry.trim().length === 0,
    ) ||
    !Array.isArray(value.publicApiConfirmed) ||
    value.publicApiConfirmed.length !== 4 ||
    !Array.isArray(value.publicApiUnsupported) ||
    value.publicApiUnsupported.length !== 9 ||
    !Array.isArray(value.substituteEvidence) ||
    value.substituteEvidence.length === 0
  ) {
    return ['surface-product-scope']
  }
  return []
}
