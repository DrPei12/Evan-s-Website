import type { BlogPostSummary } from './blog.ts'
import { getPublicAtlasEntries } from './knowledgeAtlas.ts'
import type { ProjectSummary } from './projects.ts'
import type {
  AtlasEntry,
  AtlasPlanet,
  AtlasPlanetSlug,
} from './knowledgeAtlasTypes.ts'

export type AtlasVisualMetrics = {
  planetSlug: AtlasPlanetSlug
  postCount: number
  projectCount: number
  sourceLinkCount: number
  stableThesisCount: number
  openQuestionCount: number
  workingHypothesisCount: number
  recentActivityScore: number
  crossDomainConnectionCount: number
  contentScore: number
  placeholderMetrics?: boolean
}

export type AtlasVisualEncoding = {
  planetRadius: number
  satelliteCount: number
  ringCount: number
  glowIntensity: number
  darkPatchCount: number
  orbitSpeed: number
  rotationSpeed: number
  orbitRadius: number
  orbitInclination: number
  orbitTilt: number
  connectionWeight: number
  placeholderMetrics?: boolean
}

export type AtlasOrbitLayout = {
  planetSlug: AtlasPlanetSlug
  radius: number
  orbitRadius: number
  orbitSemiMinorAxis: number
  orbitInclination: number
  orbitTilt: number
  orbitalPhase: number
  orbitSpeed: number
  rotationSpeed: number
  axialTilt: number
  satelliteOrbitRadius: number
  connectionAnchorPhase: number
}

export type AtlasCrossDomainConnection = {
  sourcePlanetSlug: AtlasPlanetSlug
  targetPlanetSlug: AtlasPlanetSlug
  entrySlugs: string[]
  weight: number
}

export type AtlasVisualContext = {
  maxRecentActivityScore?: number
  baseOrbitSpeed?: number
  baseRotationSpeed?: number
}

type SolarOrbitPreset = {
  radius: number
  eccentricity: number
  inclination: number
  nodeTilt: number
  phase: number
  speed: number
  rotation: number
  axialTilt: number
}

const SOLAR_ORBIT_PRESETS: Record<AtlasPlanetSlug, SolarOrbitPreset> = {
  'personal-systems': { radius: 142, eccentricity: 0.975, inclination: 1.8, nodeTilt: 0, phase: 18, speed: 0.112, rotation: 0.23, axialTilt: 7 },
  'product-judgment': { radius: 202, eccentricity: 0.965, inclination: 1.1, nodeTilt: 0.15, phase: 142, speed: 0.078, rotation: 0.17, axialTilt: 25 },
  rag: { radius: 270, eccentricity: 0.985, inclination: 0.25, nodeTilt: -0.1, phase: 245, speed: 0.058, rotation: 0.15, axialTilt: 23 },
  'ai-agents': { radius: 355, eccentricity: 0.97, inclination: 1.1, nodeTilt: 0.25, phase: 325, speed: 0.041, rotation: 0.2, axialTilt: 4 },
  'developer-tools': { radius: 450, eccentricity: 0.955, inclination: 2, nodeTilt: -0.3, phase: 205, speed: 0.03, rotation: 0.12, axialTilt: 27 },
  'ai-research': { radius: 560, eccentricity: 0.97, inclination: 1.3, nodeTilt: 0.35, phase: 70, speed: 0.021, rotation: 0.1, axialTilt: 29 },
}

const DEFAULT_NOW = new Date('2026-06-11T00:00:00.000Z')

export function clamp(min: number, max: number, value: number) {
  return Math.min(max, Math.max(min, value))
}

function stableHash(value: string) {
  let hash = 0

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }

  return hash
}

function uniqueCount(values: string[]) {
  return new Set(values.filter(Boolean)).size
}

function daysBetween(left: Date, right: Date) {
  return Math.abs(right.getTime() - left.getTime()) / (1000 * 60 * 60 * 24)
}

function getRecentScore(entries: AtlasEntry[], now = DEFAULT_NOW) {
  return entries.reduce((score, entry) => {
    const daysOld = daysBetween(new Date(entry.lastUpdated), now)

    if (daysOld <= 30) {
      return score + 8
    }

    if (daysOld <= 60) {
      return score + 4
    }

    if (daysOld <= 120) {
      return score + 1
    }

    return score
  }, 0)
}

export function computeAtlasVisualMetrics(
  planet: AtlasPlanet,
  entries = getPublicAtlasEntries(),
  _posts: BlogPostSummary[] = [],
  _projects: ProjectSummary[] = []
): AtlasVisualMetrics {
  void _posts
  void _projects

  const planetEntries = entries.filter((entry) =>
    entry.planetSlugs.includes(planet.slug)
  )
  const postCount = uniqueCount(
    planetEntries.flatMap((entry) => entry.relatedPostSlugs)
  )
  const projectCount = uniqueCount(
    planetEntries.flatMap((entry) => entry.relatedProjectSlugs)
  )
  const sourceLinkCount = uniqueCount(
    planetEntries.flatMap((entry) => entry.sourceLinks.map((link) => link.url))
  )
  const stableThesisCount = planetEntries.filter(
    (entry) =>
      entry.type === 'thesis' &&
      ['in-practice', 'verified', 'revised'].includes(entry.status)
  ).length
  const openQuestionCount = planetEntries.filter(
    (entry) => entry.type === 'open-question'
  ).length
  const workingHypothesisCount = planetEntries.filter(
    (entry) => entry.status === 'working-hypothesis'
  ).length
  const crossDomainConnectionCount = planetEntries.filter(
    (entry) => entry.planetSlugs.length > 1
  ).length
  const recentActivityScore = getRecentScore(planetEntries)
  const contentScore =
    postCount * 1 +
    projectCount * 2 +
    stableThesisCount * 1.5 +
    openQuestionCount * 0.5

  return {
    planetSlug: planet.slug,
    postCount,
    projectCount,
    sourceLinkCount,
    stableThesisCount,
    openQuestionCount,
    workingHypothesisCount,
    recentActivityScore,
    crossDomainConnectionCount,
    contentScore,
    placeholderMetrics: planetEntries.some((entry) => Boolean(entry.placeholder)),
  }
}

export function computeAtlasVisualEncoding(
  metrics: AtlasVisualMetrics,
  context: AtlasVisualContext = {}
): AtlasVisualEncoding {
  const maxRecentActivityScore = Math.max(1, context.maxRecentActivityScore ?? 1)
  const baseOrbitSpeed = context.baseOrbitSpeed ?? 0.042
  const baseRotationSpeed = context.baseRotationSpeed ?? 0.18
  const hash = stableHash(metrics.planetSlug)
  const orbitRadius = 188 + (hash % 6) * 42 + metrics.crossDomainConnectionCount * 8
  const satelliteSignalCount =
    metrics.projectCount +
    Math.ceil(metrics.postCount / 3) +
    Math.ceil(metrics.sourceLinkCount / 3) +
    Math.min(metrics.openQuestionCount, 2) +
    (metrics.recentActivityScore > 0 ? 1 : 0)

  return {
    planetRadius: clamp(30, 56, 28 + Math.sqrt(metrics.contentScore) * 6),
    satelliteCount: clamp(1, 4, satelliteSignalCount),
    ringCount: Math.min(metrics.stableThesisCount, 3),
    glowIntensity: clamp(
      0.15,
      0.9,
      metrics.recentActivityScore / maxRecentActivityScore
    ),
    darkPatchCount: Math.min(
      metrics.openQuestionCount + metrics.workingHypothesisCount,
      5
    ),
    orbitSpeed:
      baseOrbitSpeed *
      clamp(0.8, 1.25, 1 + metrics.recentActivityScore * 0.04),
    rotationSpeed:
      baseRotationSpeed *
      clamp(0.75, 1.35, 1 + metrics.recentActivityScore * 0.03),
    orbitRadius,
    orbitInclination: -8 + (hash % 17),
    orbitTilt: -12 + ((hash >> 4) % 25),
    connectionWeight: metrics.crossDomainConnectionCount,
    placeholderMetrics: metrics.placeholderMetrics,
  }
}

export function computeAtlasOrbitLayout(
  planet: AtlasPlanet,
  encoding: AtlasVisualEncoding,
  _index: number
): AtlasOrbitLayout {
  void _index
  const hash = stableHash(planet.slug)
  const preset = SOLAR_ORBIT_PRESETS[planet.slug]

  return {
    planetSlug: planet.slug,
    radius: encoding.planetRadius,
    orbitRadius: preset.radius,
    orbitSemiMinorAxis: preset.radius * preset.eccentricity,
    orbitInclination: preset.inclination,
    orbitTilt: preset.nodeTilt,
    orbitalPhase: (preset.phase * Math.PI) / 180,
    orbitSpeed: preset.speed,
    rotationSpeed: preset.rotation,
    axialTilt: preset.axialTilt,
    satelliteOrbitRadius: encoding.planetRadius * 0.58 + 22 + encoding.satelliteCount * 2.5,
    connectionAnchorPhase: (((hash >> 3) % 360) * Math.PI) / 180,
  }
}

export function computeCrossDomainConnections(
  entries = getPublicAtlasEntries()
): AtlasCrossDomainConnection[] {
  const connections = new Map<string, AtlasCrossDomainConnection>()

  for (const entry of entries) {
    const slugs = [...new Set(entry.planetSlugs)].sort()

    if (slugs.length < 2) {
      continue
    }

    for (let leftIndex = 0; leftIndex < slugs.length; leftIndex += 1) {
      for (
        let rightIndex = leftIndex + 1;
        rightIndex < slugs.length;
        rightIndex += 1
      ) {
        const sourcePlanetSlug = slugs[leftIndex]
        const targetPlanetSlug = slugs[rightIndex]
        const key = `${sourcePlanetSlug}:${targetPlanetSlug}`
        const existing = connections.get(key)

        if (existing) {
          existing.entrySlugs.push(entry.slug)
          existing.weight = existing.entrySlugs.length
          continue
        }

        connections.set(key, {
          sourcePlanetSlug,
          targetPlanetSlug,
          entrySlugs: [entry.slug],
          weight: 1,
        })
      }
    }
  }

  return Array.from(connections.values()).sort((left, right) =>
    `${left.sourcePlanetSlug}:${left.targetPlanetSlug}`.localeCompare(
      `${right.sourcePlanetSlug}:${right.targetPlanetSlug}`
    )
  )
}

export function getAtlasVisualSystem(planets: AtlasPlanet[]) {
  const metrics = planets.map((planet) => computeAtlasVisualMetrics(planet))
  const maxRecentActivityScore = Math.max(
    1,
    ...metrics.map((metric) => metric.recentActivityScore)
  )

  return planets.map((planet, index) => {
    const planetMetrics = metrics[index]
    const encoding = computeAtlasVisualEncoding(planetMetrics, {
      maxRecentActivityScore,
    })

    return {
      planet,
      metrics: planetMetrics,
      encoding,
      layout: computeAtlasOrbitLayout(planet, encoding, index),
    }
  })
}
