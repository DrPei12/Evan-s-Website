import { isSpacePlanetId, type SpacePlanetId } from './entityDefinitions.ts'

export const LAUNCH_INTENT_VERSION = 1 as const

export type LaunchIntent =
  | {
      version: typeof LAUNCH_INTENT_VERSION
      mode: 'explore'
      autopilot: false
      source: 'orbit-hub'
    }
  | {
      version: typeof LAUNCH_INTENT_VERSION
      mode: 'targeted'
      targetId: SpacePlanetId
      autopilot: true
      source: 'orbit-hub'
    }

export type LaunchRequest =
  | { mode: 'explore' }
  | { mode: 'targeted'; targetId: SpacePlanetId }

export type LaunchIntentParseResult = {
  intent: LaunchIntent
  invalidReason?: string
}

const exploreIntent: LaunchIntent = {
  version: LAUNCH_INTENT_VERSION,
  mode: 'explore',
  autopilot: false,
  source: 'orbit-hub',
}

function recoverToExploration(invalidReason: string): LaunchIntentParseResult {
  return { intent: exploreIntent, invalidReason }
}

export function buildSpaceHref(request: LaunchRequest) {
  const params = new URLSearchParams({
    v: String(LAUNCH_INTENT_VERSION),
    mode: request.mode,
  })
  if (request.mode === 'targeted') params.set('target', request.targetId)
  return `/knowledge/space?${params.toString()}`
}

export function parseLaunchIntent(
  params: URLSearchParams
): LaunchIntentParseResult {
  const version = params.get('v')
  const mode = params.get('mode')
  const targetId = params.get('target')

  // A direct route visit is a supported recovery path, not a malformed handoff.
  if (version === null && mode === null && targetId === null) {
    return { intent: exploreIntent }
  }

  if (version === null) {
    return recoverToExploration(
      'Launch intent version is missing. Free exploration remains available.'
    )
  }
  if (version !== String(LAUNCH_INTENT_VERSION)) {
    return recoverToExploration(
      `Unsupported launch intent version “${version}”. Free exploration remains available.`
    )
  }

  if (mode === 'explore') {
    if (targetId !== null) {
      return recoverToExploration(
        'Explore launch cannot include a target. Free exploration remains available.'
      )
    }
    return { intent: exploreIntent }
  }

  if (mode !== 'targeted') {
    return recoverToExploration(
      `Unsupported launch mode “${mode ?? ''}”. Free exploration remains available.`
    )
  }

  if (targetId === null || targetId.length === 0) {
    return recoverToExploration(
      'Targeted launch is missing a target. Free exploration remains available.'
    )
  }
  if (!isSpacePlanetId(targetId)) {
    return recoverToExploration(
      `Unknown Atlas space target “${targetId}”. Free exploration remains available.`
    )
  }

  return {
    intent: {
      version: LAUNCH_INTENT_VERSION,
      mode: 'targeted',
      targetId,
      autopilot: true,
      source: 'orbit-hub',
    },
  }
}
