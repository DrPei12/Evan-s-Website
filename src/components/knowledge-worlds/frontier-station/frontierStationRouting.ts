import {
  FRONTIER_DECKS,
  FRONTIER_SIGNAL_NODES,
  type FrontierDeckSlug,
} from '../../../lib/knowledge-worlds/frontierStationData.ts'

export type FrontierStationState = {
  deckSlug: FrontierDeckSlug
  signalSlug?: string
  invalidReason?: string
}

export function parseFrontierStationState(
  input: string | URLSearchParams
): FrontierStationState {
  const params =
    typeof input === 'string'
      ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
      : input
  const requestedDeck = params.get('deck')?.trim()
  const requestedSignal = params.get('signal')?.trim()
  const deck = FRONTIER_DECKS.find((item) => item.slug === requestedDeck)
  const signal = FRONTIER_SIGNAL_NODES.find(
    (item) => item.entrySlug === requestedSignal
  )

  return {
    deckSlug: deck?.slug ?? signal?.deckSlug ?? 'docking-ring',
    signalSlug: signal?.entrySlug,
    invalidReason:
      requestedDeck && !deck
        ? `Unknown station deck ${requestedDeck}.`
        : requestedSignal && !signal
          ? `Unknown frontier signal ${requestedSignal}.`
          : undefined,
  }
}

export function serializeFrontierStationState(
  state: Pick<FrontierStationState, 'deckSlug' | 'signalSlug'>
) {
  const params = new URLSearchParams({ deck: state.deckSlug })
  if (state.signalSlug) {
    params.set('signal', state.signalSlug)
  }
  return `/knowledge/ai-research?${params.toString()}`
}
