// Root and server discovery only. World routes must not import this module.

import { serializeAgentResearchState } from '../components/knowledge-worlds/agent-research-station/agentResearchRouting.ts'
import { serializeDeveloperGreenhouseState } from '../components/knowledge-worlds/developer-greenhouse/developerGreenhouseRouting.ts'
import { serializeFrontierStationState } from '../components/knowledge-worlds/frontier-station/frontierStationRouting.ts'
import { serializeLibraryAtriumState } from '../components/knowledge-worlds/library-atrium/libraryAtriumRouting.ts'
import { serializePersonalRuinsState } from '../components/knowledge-worlds/personal-ruins/personalRuinsRouting.ts'
import { serializeProductMuseumState } from '../components/knowledge-worlds/product-museum/productMuseumRouting.ts'
import { AGENT_LABS, AGENT_TRACE_NODES } from './knowledge-worlds/agentResearchData.ts'
import { GREENHOUSE_PLANTS, GREENHOUSE_ZONES } from './knowledge-worlds/developerGreenhouseData.ts'
import { FRONTIER_DECKS, FRONTIER_SIGNAL_NODES } from './knowledge-worlds/frontierStationData.ts'
import { ATRIUM_NODES, ATRIUM_STOPS } from './knowledge-worlds/libraryAtriumData.ts'
import { PERSONAL_DEPTHS, PERSONAL_MEMORY_NODES } from './knowledge-worlds/personalRuinsData.ts'
import { MUSEUM_EXHIBITS, MUSEUM_GALLERIES } from './knowledge-worlds/productMuseumData.ts'
import type { AtlasPlanetSlug } from './knowledgeAtlasTypes.ts'

export type KnowledgeWorldEntryTarget = {
  planetSlug: AtlasPlanetSlug
  entrySlug?: string
  legacyContinentSlug?: string
}

export function buildKnowledgeWorldEntryHref(target: KnowledgeWorldEntryTarget): string {
  switch (target.planetSlug) {
    case 'ai-research': {
      const requestedDeck = FRONTIER_DECKS.find((deck) => deck.legacyContinentSlugs.includes(target.legacyContinentSlug ?? ''))
      const exact = FRONTIER_SIGNAL_NODES.find((node) => node.entrySlug === target.entrySlug && (!requestedDeck || node.deckSlug === requestedDeck.slug))
      const any = FRONTIER_SIGNAL_NODES.find((node) => node.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      return serializeFrontierStationState({ deckSlug: chosen?.deckSlug ?? requestedDeck?.slug ?? 'docking-ring', signalSlug: chosen?.entrySlug })
    }
    case 'ai-agents': {
      const requestedLab = AGENT_LABS.find((lab) => lab.legacyContinentSlugs.includes(target.legacyContinentSlug ?? ''))
      const exact = AGENT_TRACE_NODES.find((node) => node.entrySlug === target.entrySlug && (!requestedLab || node.labSlug === requestedLab.slug))
      const any = AGENT_TRACE_NODES.find((node) => node.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      return serializeAgentResearchState({ labSlug: chosen?.labSlug ?? requestedLab?.slug ?? 'mission-control', traceSlug: chosen?.entrySlug })
    }
    case 'rag': {
      const requestedStop = ATRIUM_STOPS.find((stop) => stop.legacyContinentSlugs.includes(target.legacyContinentSlug ?? ''))
      const exact = ATRIUM_NODES.find((node) => node.entrySlug === target.entrySlug && (!requestedStop || node.stopSlug === requestedStop.slug))
      const any = ATRIUM_NODES.find((node) => node.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      return serializeLibraryAtriumState({ stopSlug: chosen?.stopSlug ?? requestedStop?.slug ?? 'entry-hall', nodeSlug: chosen?.entrySlug })
    }
    case 'developer-tools': {
      const requestedZone = GREENHOUSE_ZONES.find((zone) => zone.legacyContinentSlugs.includes(target.legacyContinentSlug ?? ''))
      const exact = GREENHOUSE_PLANTS.find((plant) => plant.entrySlug === target.entrySlug && (!requestedZone || plant.zoneSlug === requestedZone.slug))
      const any = GREENHOUSE_PLANTS.find((plant) => plant.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      return serializeDeveloperGreenhouseState({ zoneSlug: chosen?.zoneSlug ?? requestedZone?.slug ?? 'seed-bench', toolSlug: chosen?.entrySlug })
    }
    case 'product-judgment': {
      const requestedGallery = MUSEUM_GALLERIES.find((gallery) => gallery.legacyContinentSlugs.includes(target.legacyContinentSlug ?? ''))
      const exact = MUSEUM_EXHIBITS.find((exhibit) => exhibit.entrySlug === target.entrySlug && (!requestedGallery || exhibit.gallerySlug === requestedGallery.slug))
      const any = MUSEUM_EXHIBITS.find((exhibit) => exhibit.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      return serializeProductMuseumState({ gallerySlug: chosen?.gallerySlug ?? requestedGallery?.slug ?? 'orientation-hall', exhibitSlug: chosen?.entrySlug })
    }
    case 'personal-systems': {
      const requestedDepth = PERSONAL_DEPTHS.find((depth) => depth.legacyContinentSlugs.includes(target.legacyContinentSlug ?? ''))
      const exact = PERSONAL_MEMORY_NODES.find((memory) => memory.entrySlug === target.entrySlug && (!requestedDepth || memory.depthSlug === requestedDepth.slug))
      const any = PERSONAL_MEMORY_NODES.find((memory) => memory.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      return serializePersonalRuinsState({ depthSlug: chosen?.depthSlug ?? requestedDepth?.slug ?? 'surface-gate', memorySlug: chosen?.entrySlug })
    }
  }
}
