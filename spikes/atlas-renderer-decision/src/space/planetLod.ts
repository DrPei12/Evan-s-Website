export type PlanetLod = 'point' | 'sphere' | 'atmosphere' | 'near'

type DetailedPlanetLod = Exclude<PlanetLod, 'point'>

export type PlanetLodWeights = Readonly<Record<PlanetLod, number>>

export type PlanetLodPresentation = Readonly<{
  current: PlanetLod
  incoming: PlanetLod | null
  elapsedMs: number
  weights: PlanetLodWeights
}>

export const PLANET_LOD_BLEND_MS = 600

export const PLANET_LOD_ENTER_PX: Readonly<Record<DetailedPlanetLod, number>> = Object.freeze({
  sphere: 2,
  atmosphere: 430,
  near: 1_250,
})

const PLANET_LOD_ORDER: readonly PlanetLod[] = Object.freeze([
  'point',
  'sphere',
  'atmosphere',
  'near',
])

const INSIDE_SPHERE_PROJECTED_DIAMETER_PX = Number.MAX_SAFE_INTEGER

function assertPlanetLod(value: unknown, field: string): asserts value is PlanetLod {
  if (typeof value !== 'string' || !PLANET_LOD_ORDER.includes(value as PlanetLod)) {
    throw new TypeError(`${field} must be a known PlanetLod`)
  }
}

function assertFiniteNonNegative(value: unknown, field: string): asserts value is number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${field} must be finite and non-negative`)
  }
}

function assertFinitePositive(value: unknown, field: string): asserts value is number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${field} must be finite and positive`)
  }
}

function detailedEnterThreshold(lod: DetailedPlanetLod): number {
  return PLANET_LOD_ENTER_PX[lod]
}

function exitOrPreloadThreshold(lod: DetailedPlanetLod): number {
  return detailedEnterThreshold(lod) * 4 / 5
}

function nextPlanetLod(lod: PlanetLod): PlanetLod | null {
  const next = PLANET_LOD_ORDER[PLANET_LOD_ORDER.indexOf(lod) + 1]
  return next ?? null
}

function previousPlanetLod(lod: PlanetLod): PlanetLod | null {
  const index = PLANET_LOD_ORDER.indexOf(lod)
  return index > 0 ? PLANET_LOD_ORDER[index - 1]! : null
}

function isAdjacentPlanetLod(left: PlanetLod, right: PlanetLod): boolean {
  return Math.abs(PLANET_LOD_ORDER.indexOf(left) - PLANET_LOD_ORDER.indexOf(right)) === 1
}

function createWeights(current: PlanetLod, incoming: PlanetLod | null, progress: number): PlanetLodWeights {
  const weights: Record<PlanetLod, number> = {
    point: 0,
    sphere: 0,
    atmosphere: 0,
    near: 0,
  }
  weights[current] = incoming === null ? 1 : 1 - progress
  if (incoming !== null) weights[incoming] = progress
  return Object.freeze(weights)
}

function freezePresentation(
  current: PlanetLod,
  incoming: PlanetLod | null,
  elapsedMs: number,
): PlanetLodPresentation {
  const progress = incoming === null ? 0 : elapsedMs / PLANET_LOD_BLEND_MS
  return Object.freeze({
    current,
    incoming,
    elapsedMs,
    weights: createWeights(current, incoming, progress),
  })
}

function assertPresentation(state: unknown): asserts state is PlanetLodPresentation {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a PlanetLodPresentation')
  }

  const candidate = state as Partial<PlanetLodPresentation>
  assertPlanetLod(candidate.current, 'current')
  if (candidate.incoming !== null) assertPlanetLod(candidate.incoming, 'incoming')
  assertFiniteNonNegative(candidate.elapsedMs, 'elapsedMs')

  if (candidate.incoming === null && candidate.elapsedMs !== 0) {
    throw new RangeError('elapsedMs must be zero without an incoming band')
  }
  if (candidate.incoming !== null) {
    if (!isAdjacentPlanetLod(candidate.current, candidate.incoming)) {
      throw new RangeError('incoming must be adjacent to current')
    }
    if (candidate.elapsedMs >= PLANET_LOD_BLEND_MS) {
      throw new RangeError('elapsedMs must be below the blend duration during a transition')
    }
  }

  if (typeof candidate.weights !== 'object' || candidate.weights === null) {
    throw new TypeError('weights must be a PlanetLodWeights record')
  }
  const expectedWeights = createWeights(
    candidate.current,
    candidate.incoming ?? null,
    candidate.incoming === null ? 0 : candidate.elapsedMs / PLANET_LOD_BLEND_MS,
  )
  for (const lod of PLANET_LOD_ORDER) {
    const weight = candidate.weights[lod]
    assertFiniteNonNegative(weight, `weights.${lod}`)
    if (weight !== expectedWeights[lod]) {
      throw new RangeError(`weights.${lod} does not match presentation progress`)
    }
  }
}

export function selectPlanetLod({
  projectedDiameterPx,
  previous,
}: {
  projectedDiameterPx: number
  previous: PlanetLod
}): PlanetLod {
  assertFiniteNonNegative(projectedDiameterPx, 'projectedDiameterPx')
  assertPlanetLod(previous, 'previous')

  const next = nextPlanetLod(previous)
  if (next !== null && projectedDiameterPx >= detailedEnterThreshold(next as DetailedPlanetLod)) {
    return next
  }

  const lower = previousPlanetLod(previous)
  if (
    lower !== null
    && projectedDiameterPx < exitOrPreloadThreshold(previous as DetailedPlanetLod)
  ) {
    return lower
  }

  return previous
}

export function selectPlanetLodPreload({
  projectedDiameterPx,
  current,
}: {
  projectedDiameterPx: number
  current: PlanetLod
}): PlanetLod | null {
  assertFiniteNonNegative(projectedDiameterPx, 'projectedDiameterPx')
  assertPlanetLod(current, 'current')

  const next = nextPlanetLod(current)
  if (next === null) return null
  return projectedDiameterPx >= exitOrPreloadThreshold(next as DetailedPlanetLod)
    ? next
    : null
}

export function computeProjectedDiameterPx({
  radius,
  distance,
  verticalFovRadians,
  viewportHeightPx,
}: {
  radius: number
  distance: number
  verticalFovRadians: number
  viewportHeightPx: number
}): number {
  assertFinitePositive(radius, 'radius')
  assertFinitePositive(distance, 'distance')
  assertFinitePositive(verticalFovRadians, 'verticalFovRadians')
  assertFinitePositive(viewportHeightPx, 'viewportHeightPx')
  if (verticalFovRadians >= Math.PI) {
    throw new RangeError('verticalFovRadians must be below PI')
  }

  if (distance <= radius) return INSIDE_SPHERE_PROJECTED_DIAMETER_PX

  const radiusDistanceRatio = radius / distance
  const tangentDistanceRatio = Math.sqrt(1 - (radiusDistanceRatio * radiusDistanceRatio))
  const diameter = viewportHeightPx * radiusDistanceRatio
    / (tangentDistanceRatio * Math.tan(verticalFovRadians / 2))
  if (!Number.isFinite(diameter)) return INSIDE_SPHERE_PROJECTED_DIAMETER_PX
  return diameter
}

export function createPlanetLodPresentation(current: PlanetLod): PlanetLodPresentation {
  assertPlanetLod(current, 'current')
  return freezePresentation(current, null, 0)
}

export function advancePlanetLodPresentation(
  state: PlanetLodPresentation,
  deltaMs: number,
): PlanetLodPresentation {
  assertPresentation(state)
  assertFiniteNonNegative(deltaMs, 'deltaMs')

  if (state.incoming === null || deltaMs === 0) {
    return freezePresentation(state.current, state.incoming, state.elapsedMs)
  }

  const elapsedMs = Math.min(PLANET_LOD_BLEND_MS, state.elapsedMs + deltaMs)
  if (elapsedMs === PLANET_LOD_BLEND_MS) {
    return freezePresentation(state.incoming, null, 0)
  }
  return freezePresentation(state.current, state.incoming, elapsedMs)
}

export function updatePlanetLodPresentation(
  state: PlanetLodPresentation,
  {
    projectedDiameterPx,
    incomingCoarseResident,
    deltaMs,
  }: {
    projectedDiameterPx: number
    incomingCoarseResident: boolean
    deltaMs: number
  },
): PlanetLodPresentation {
  assertPresentation(state)
  assertFiniteNonNegative(projectedDiameterPx, 'projectedDiameterPx')
  assertFiniteNonNegative(deltaMs, 'deltaMs')
  if (typeof incomingCoarseResident !== 'boolean') {
    throw new TypeError('incomingCoarseResident must be a boolean')
  }

  if (state.incoming !== null) {
    if (!incomingCoarseResident) {
      throw new Error('Planet LOD transition lost incoming coarse residency')
    }
    return advancePlanetLodPresentation(state, deltaMs)
  }

  const selected = selectPlanetLod({ projectedDiameterPx, previous: state.current })
  if (selected === state.current || !incomingCoarseResident) {
    return freezePresentation(state.current, null, 0)
  }

  return advancePlanetLodPresentation(
    freezePresentation(state.current, selected, 0),
    deltaMs,
  )
}
