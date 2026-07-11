import {
  ATRIUM_NODES,
  ATRIUM_STOPS,
  type AtriumStopSlug,
} from '../../../lib/knowledge-worlds/libraryAtriumData.ts'

export type LibraryAtriumState = {
  stopSlug: AtriumStopSlug
  nodeSlug?: string
  invalidReason?: string
}

export function parseLibraryAtriumState(
  input: string | URLSearchParams
): LibraryAtriumState {
  const params =
    typeof input === 'string'
      ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
      : input
  const requestedStop = params.get('stop')?.trim()
  const requestedNode = params.get('node')?.trim()
  const stop = ATRIUM_STOPS.find(
    (candidate) => candidate.slug === requestedStop
  )

  if (requestedStop && !stop) {
    return {
      stopSlug: 'entry-hall',
      nodeSlug: undefined,
      invalidReason: `Unknown library stop ${requestedStop}.`,
    }
  }

  const stopSlug = stop?.slug ?? 'entry-hall'
  if (!requestedNode) {
    return {
      stopSlug,
      nodeSlug: undefined,
      invalidReason: undefined,
    }
  }

  const node = ATRIUM_NODES.find(
    (candidate) =>
      candidate.stopSlug === stopSlug &&
      candidate.entrySlug === requestedNode
  )

  if (!node) {
    return {
      stopSlug,
      nodeSlug: undefined,
      invalidReason: `Node ${requestedNode} is not available at ${stopSlug}.`,
    }
  }

  return {
    stopSlug,
    nodeSlug: node.entrySlug,
    invalidReason: undefined,
  }
}

export function serializeLibraryAtriumState(
  state: Pick<LibraryAtriumState, 'stopSlug' | 'nodeSlug'>
) {
  const params = new URLSearchParams({ stop: state.stopSlug })
  if (state.nodeSlug) {
    params.set('node', state.nodeSlug)
  }
  return `/knowledge/rag?${params.toString()}`
}
