import {
  GREENHOUSE_PLANTS,
  GREENHOUSE_ZONES,
  type GreenhouseZoneSlug,
} from '../../../lib/knowledge-worlds/developerGreenhouseData.ts'

export type DeveloperGreenhouseState = {
  zoneSlug: GreenhouseZoneSlug
  toolSlug?: string
  invalidReason?: string
}

export function parseDeveloperGreenhouseState(
  input: string | URLSearchParams
): DeveloperGreenhouseState {
  const params =
    typeof input === 'string'
      ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
      : input
  const requestedZone = params.get('zone')?.trim()
  const requestedTool = params.get('tool')?.trim()
  const zone = GREENHOUSE_ZONES.find(
    (candidate) => candidate.slug === requestedZone
  )

  if (requestedZone && !zone) {
    return {
      zoneSlug: 'seed-bench',
      invalidReason: `Unknown greenhouse zone ${requestedZone}.`,
    }
  }

  const zoneSlug = zone?.slug ?? 'seed-bench'
  if (!requestedTool) {
    return { zoneSlug, invalidReason: undefined }
  }

  const tool = GREENHOUSE_PLANTS.find(
    (candidate) =>
      candidate.zoneSlug === zoneSlug && candidate.entrySlug === requestedTool
  )
  return tool
    ? {
        zoneSlug,
        toolSlug: tool.entrySlug,
        invalidReason: undefined,
      }
    : {
        zoneSlug,
        invalidReason: `Tool ${requestedTool} is not available in ${zoneSlug}.`,
      }
}

export function serializeDeveloperGreenhouseState(
  state: Pick<DeveloperGreenhouseState, 'zoneSlug' | 'toolSlug'>
) {
  const params = new URLSearchParams({ zone: state.zoneSlug })
  if (state.toolSlug) {
    params.set('tool', state.toolSlug)
  }
  return `/knowledge/developer-tools?${params.toString()}`
}
