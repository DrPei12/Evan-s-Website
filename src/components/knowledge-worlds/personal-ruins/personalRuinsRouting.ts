import {
  PERSONAL_DEPTHS,
  PERSONAL_MEMORY_NODES,
  type PersonalDepthSlug,
} from '../../../lib/knowledge-worlds/personalRuinsData.ts'

export type PersonalRuinsState = {
  depthSlug: PersonalDepthSlug
  memorySlug?: string
  invalidReason?: string
}

export function parsePersonalRuinsState(input: string | URLSearchParams): PersonalRuinsState {
  const params = input instanceof URLSearchParams ? input : new URLSearchParams(input)
  const requestedDepth = params.get('depth')
  const requestedMemory = params.get('memory')
  const depth = PERSONAL_DEPTHS.find((candidate) => candidate.slug === requestedDepth)

  if (!depth) {
    return {
      depthSlug: 'surface-gate',
      memorySlug: undefined,
      invalidReason: requestedDepth
        ? `Unknown depth “${requestedDepth}”. Sonar returned to the Surface Gate.`
        : undefined,
    }
  }

  if (!requestedMemory) {
    return { depthSlug: depth.slug, memorySlug: undefined, invalidReason: undefined }
  }

  const memoryAtDepth = PERSONAL_MEMORY_NODES.some(
    (candidate) => candidate.depthSlug === depth.slug && candidate.entrySlug === requestedMemory
  )
  if (!memoryAtDepth) {
    return {
      depthSlug: depth.slug,
      memorySlug: undefined,
      invalidReason: `Memory “${requestedMemory}” is not recorded at ${depth.title.en}. The depth remains available.`,
    }
  }

  return { depthSlug: depth.slug, memorySlug: requestedMemory, invalidReason: undefined }
}

export function serializePersonalRuinsState(
  state: Pick<PersonalRuinsState, 'depthSlug' | 'memorySlug'>
) {
  const params = new URLSearchParams({ depth: state.depthSlug })
  if (state.memorySlug) params.set('memory', state.memorySlug)
  return `/knowledge/personal-systems?${params.toString()}`
}
