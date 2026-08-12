import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Material,
  Mesh,
  MeshBasicNodeMaterial,
  MeshStandardNodeMaterial,
  Points,
  PointsNodeMaterial,
  SphereGeometry,
} from 'three/webgpu'
import {
  color,
  float,
  materialOpacity,
  mix,
  mx_fractal_noise_float,
  normalLocal,
  normalView,
  positionLocal,
  positionViewDirection,
} from 'three/tsl'

import type { PlanetLod, PlanetLodPresentation } from './planetLod.ts'

export const CANDIDATE_PLANET_RADIUS_METERS = 6_371_000
export const CANDIDATE_PLANET_ROTATION = Object.freeze({
  axialTiltRadians: 23.4 * Math.PI / 180,
  surfaceRadiansPerSecond: 0.012,
  cloudRadiansPerSecond: 0.017,
  atmosphereRadiansPerSecond: 0.004,
})
export const CANDIDATE_PLANET_VISUAL_TUNING = Object.freeze({
  researchThresholdStart: 0.9,
  researchThresholdEnd: 0.965,
  researchEmissiveGain: 0.34,
  oceanRoughness: 0.44,
  landRoughness: 0.84,
  cloudOpacityGain: 0.27,
  cloudDetailContribution: 0.16,
  terrainDetailFrequency: 8.5,
  nearTerrainFrequency: 2_200,
  nearMicroFrequency: 18_000,
  surfaceReliefMeters: 0.38,
  nearReliefMeters: 0.54,
})

const SURFACE_SEGMENTS = 128
const NEAR_SEGMENTS = 192
const NEAR_RADIUS_SCALE = 1.0005
const SCALE_PUMP_MINIMUM = 0.985
const SEMANTIC_BANDS: readonly PlanetLod[] = ['point', 'sphere', 'atmosphere', 'near']
const candidateMaterialOpacity = materialOpacity as unknown as ReturnType<typeof float>

type SurfaceMaterial = MeshStandardNodeMaterial | MeshBasicNodeMaterial
type SphereLayer = Mesh<SphereGeometry, SurfaceMaterial>
type PointLayer = Points<BufferGeometry, PointsNodeMaterial>

export type CandidatePlanetLayers = Readonly<{
  point: PointLayer
  surface: SphereLayer
  cloud: SphereLayer
  atmosphere: SphereLayer
  near: SphereLayer
}>

export type CandidatePlanetVisual = Readonly<{
  group: Group
  layers: CandidatePlanetLayers
  applyPresentation: (presentation: PlanetLodPresentation, reducedMotion: boolean) => void
  updateRotation: (deltaSeconds: number) => void
  dispose: () => void
}>

function markCandidateMaterial<T extends Material>(material: T): T {
  material.userData.materialSource = 'procedural-candidate'
  return material
}

function createPointLayer(): PointLayer {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute([0, 0, 0], 3))

  const material = markCandidateMaterial(new PointsNodeMaterial({
    size: 7,
    sizeAttenuation: false,
    transparent: true,
    depthWrite: false,
  }))
  material.colorNode = color(0x9fc9ff)

  const point = new Points(geometry, material)
  point.name = 'candidate-planet-point'
  return point
}

function createSurfaceLayer(): SphereLayer {
  const material = markCandidateMaterial(new MeshStandardNodeMaterial({
    roughness: 0.78,
    metalness: 0.04,
    transparent: true,
  }))
  material.userData.surfaceFeatures = [
    'deep-ocean',
    'continental-shelf',
    'highlands',
    'polar-ice',
    'research-emissive',
    'meter-scale-relief',
  ]
  const surfaceCoordinates = positionLocal.div(CANDIDATE_PLANET_RADIUS_METERS)
  const continents = mx_fractal_noise_float(
    surfaceCoordinates.mul(2.25),
    5,
    2.05,
    0.52,
  ).mul(0.5).add(0.5).clamp(0, 1)
  const terrain = mx_fractal_noise_float(
    surfaceCoordinates.mul(CANDIDATE_PLANET_VISUAL_TUNING.terrainDetailFrequency),
    4,
    2.1,
    0.48,
  ).mul(0.5).add(0.5).clamp(0, 1)
  const continentalShelf = continents
    .mul(0.9)
    .add(terrain.mul(0.1))
    .smoothstep(0.47, 0.59)
  const highlands = terrain.smoothstep(0.55, 0.82).mul(continentalShelf)
  const polarIce = positionLocal.y
    .div(CANDIDATE_PLANET_RADIUS_METERS)
    .abs()
    .smoothstep(0.69, 0.9)
  const oceanDepth = terrain.smoothstep(0.18, 0.52)
  const oceanColor = mix(color(0x01050f), color(0x062b43), oceanDepth)
  const continentalColor = mix(color(0x123f3f), color(0x738173), highlands)
  const oceanAndLand = mix(oceanColor, continentalColor, continentalShelf)
  material.colorNode = mix(oceanAndLand, color(0xd5e6e6), polarIce)
  material.roughnessNode = mix(
    float(CANDIDATE_PLANET_VISUAL_TUNING.oceanRoughness),
    float(CANDIDATE_PLANET_VISUAL_TUNING.landRoughness),
    continentalShelf,
  )
    .add(highlands.mul(0.1))
    .clamp(0.24, 0.92)
  const researchSignal = mx_fractal_noise_float(
    surfaceCoordinates.mul(48),
    3,
    2.1,
    0.48,
  ).mul(0.5).add(0.5)
    .smoothstep(
      CANDIDATE_PLANET_VISUAL_TUNING.researchThresholdStart,
      CANDIDATE_PLANET_VISUAL_TUNING.researchThresholdEnd,
    )
    .mul(continentalShelf)
    .mul(polarIce.oneMinus())
  material.emissiveNode = color(0x36d8ff).mul(
    researchSignal.mul(CANDIDATE_PLANET_VISUAL_TUNING.researchEmissiveGain),
  )
  const relief = continentalShelf
    .mul(terrain.mul(0.42).add(highlands.mul(0.58)))
    .mul(CANDIDATE_PLANET_VISUAL_TUNING.surfaceReliefMeters)
  material.positionNode = positionLocal.add(normalLocal.mul(relief))

  const surface = new Mesh(
    new SphereGeometry(
      CANDIDATE_PLANET_RADIUS_METERS,
      SURFACE_SEGMENTS,
      SURFACE_SEGMENTS,
    ),
    material,
  )
  surface.name = 'candidate-planet-surface'
  return surface
}

function createCloudLayer(): SphereLayer {
  const material = markCandidateMaterial(new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
  }))
  const cloudCoordinates = positionLocal.div(CANDIDATE_PLANET_RADIUS_METERS)
  const cloudMass = mx_fractal_noise_float(
    cloudCoordinates.mul(3.25),
    5,
    2.15,
    0.52,
  ).mul(0.5).add(0.5).clamp(0, 1)
  const cloudDetail = mx_fractal_noise_float(
    cloudCoordinates.mul(21),
    3,
    2,
    0.45,
  ).mul(0.5).add(0.5).clamp(0, 1)
  const cloudDensity = cloudMass
    .mul(1 - CANDIDATE_PLANET_VISUAL_TUNING.cloudDetailContribution)
    .add(cloudDetail.mul(CANDIDATE_PLANET_VISUAL_TUNING.cloudDetailContribution))
    .smoothstep(0.58, 0.75)
  material.colorNode = mix(color(0x88a9b9), color(0xf2fbfa), cloudDensity)
  material.opacityNode = cloudDensity
    .mul(CANDIDATE_PLANET_VISUAL_TUNING.cloudOpacityGain)
    .add(-0.065)
    .clamp(0, 1)
    .mul(candidateMaterialOpacity)

  const cloud = new Mesh(
    new SphereGeometry(
      CANDIDATE_PLANET_RADIUS_METERS * 1.006,
      SURFACE_SEGMENTS,
      SURFACE_SEGMENTS,
    ),
    material,
  )
  cloud.name = 'candidate-planet-cloud'
  return cloud
}

function createAtmosphereLayer(): SphereLayer {
  const material = markCandidateMaterial(new MeshBasicNodeMaterial({
    side: BackSide,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  }))
  const fresnel = normalView
    .dot(positionViewDirection)
    .abs()
    .oneMinus()
    .pow(2.2)
    .clamp(0, 1)
  material.colorNode = color(0x4ca8ff).mul(fresnel.add(0.08))
  material.opacityNode = fresnel
    .mul(0.9)
    .add(0.04)
    .clamp(0, 1)
    .mul(candidateMaterialOpacity)

  const atmosphere = new Mesh(
    new SphereGeometry(
      CANDIDATE_PLANET_RADIUS_METERS * 1.035,
      SURFACE_SEGMENTS,
      SURFACE_SEGMENTS,
    ),
    material,
  )
  atmosphere.name = 'candidate-planet-atmosphere'
  return atmosphere
}

function createNearLayer(): SphereLayer {
  const material = markCandidateMaterial(new MeshStandardNodeMaterial({
    roughness: 0.68,
    metalness: 0.08,
    transparent: true,
  }))
  material.userData.surfaceFeatures = [
    'deep-ocean',
    'continental-shelf',
    'highlands',
    'polar-ice',
    'research-emissive',
    'meter-scale-relief',
  ]
  const nearCoordinates = positionLocal.div(CANDIDATE_PLANET_RADIUS_METERS)
  const nearMacro = mx_fractal_noise_float(
    nearCoordinates.mul(2.25),
    5,
    2.05,
    0.52,
  ).mul(0.5).add(0.5).clamp(0, 1)
  const nearTerrain = mx_fractal_noise_float(
    nearCoordinates.mul(CANDIDATE_PLANET_VISUAL_TUNING.nearTerrainFrequency),
    4,
    2.1,
    0.48,
  ).mul(0.5).add(0.5).clamp(0, 1)
  const nearMicro = mx_fractal_noise_float(
    nearCoordinates.mul(CANDIDATE_PLANET_VISUAL_TUNING.nearMicroFrequency),
    4,
    2.2,
    0.46,
  ).mul(0.5).add(0.5).clamp(0, 1)
  const continentalShelf = nearMacro
    .mul(0.9)
    .add(nearTerrain.mul(0.1))
    .smoothstep(0.47, 0.59)
  const highlands = nearTerrain
    .mul(0.82)
    .add(nearMicro.mul(0.18))
    .smoothstep(0.56, 0.8)
    .mul(continentalShelf)
  const polarIce = positionLocal.y
    .div(CANDIDATE_PLANET_RADIUS_METERS)
    .abs()
    .smoothstep(0.69, 0.9)
  const oceanColor = mix(
    color(0x01040d),
    color(0x07334d),
    nearTerrain.smoothstep(0.16, 0.54),
  )
  const continentalColor = mix(
    color(0x103b3c),
    color(0x8d9383),
    highlands,
  )
  material.colorNode = mix(
    mix(oceanColor, continentalColor, continentalShelf),
    color(0xe1eeee),
    polarIce,
  )
  material.roughnessNode = mix(
    float(CANDIDATE_PLANET_VISUAL_TUNING.oceanRoughness),
    float(CANDIDATE_PLANET_VISUAL_TUNING.landRoughness),
    continentalShelf,
  )
    .add(nearMicro.mul(0.08))
    .clamp(0.22, 0.94)
  const researchSignal = mx_fractal_noise_float(
    nearCoordinates.mul(52),
    3,
    2.15,
    0.47,
  ).mul(0.5).add(0.5)
    .smoothstep(
      CANDIDATE_PLANET_VISUAL_TUNING.researchThresholdStart,
      CANDIDATE_PLANET_VISUAL_TUNING.researchThresholdEnd,
    )
    .mul(continentalShelf)
    .mul(polarIce.oneMinus())
  material.emissiveNode = color(0x2cd8ff).mul(
    researchSignal.mul(CANDIDATE_PLANET_VISUAL_TUNING.researchEmissiveGain),
  )
  const relief = continentalShelf
    .mul(nearTerrain.mul(0.4).add(highlands.mul(0.6)))
    .add(nearMicro.mul(0.05))
    .mul(CANDIDATE_PLANET_VISUAL_TUNING.nearReliefMeters)
  material.positionNode = positionLocal.add(normalLocal.mul(relief))

  const near = new Mesh(
    new SphereGeometry(
      CANDIDATE_PLANET_RADIUS_METERS * NEAR_RADIUS_SCALE,
      NEAR_SEGMENTS,
      NEAR_SEGMENTS,
    ),
    material,
  )
  near.name = 'candidate-planet-near'
  return near
}

function layerMaterials(layer: PointLayer | SphereLayer): Material[] {
  return Array.isArray(layer.material) ? layer.material : [layer.material]
}

function assertPresentationWeights(presentation: PlanetLodPresentation): void {
  const activeIndices: number[] = []
  let total = 0

  for (const [index, band] of SEMANTIC_BANDS.entries()) {
    const weight = presentation.weights[band]
    if (!Number.isFinite(weight) || weight < 0 || weight > 1) {
      throw new RangeError(`presentation.weights.${band} must be between zero and one`)
    }
    total += weight
    if (weight > 0) activeIndices.push(index)
  }

  if (Math.abs(total - 1) > Number.EPSILON * 8) {
    throw new RangeError('presentation weights must sum to one')
  }
  if (
    activeIndices.length > 2
    || (activeIndices.length === 2 && activeIndices[1]! - activeIndices[0]! !== 1)
  ) {
    throw new RangeError('presentation may only blend adjacent semantic bands')
  }
}

function applyLayerWeight(
  layer: PointLayer | SphereLayer,
  weight: number,
  reducedMotion: boolean,
): void {
  layer.visible = weight > 0
  for (const material of layerMaterials(layer)) material.opacity = weight

  const scale = reducedMotion
    ? 1
    : SCALE_PUMP_MINIMUM + ((1 - SCALE_PUMP_MINIMUM) * weight)
  layer.scale.setScalar(scale)
}

export function createCandidatePlanetVisual(): CandidatePlanetVisual {
  const group = new Group()
  group.name = 'candidate-planet-visual'
  group.rotation.z = CANDIDATE_PLANET_ROTATION.axialTiltRadians

  const layers: CandidatePlanetLayers = Object.freeze({
    point: createPointLayer(),
    surface: createSurfaceLayer(),
    cloud: createCloudLayer(),
    atmosphere: createAtmosphereLayer(),
    near: createNearLayer(),
  })
  group.add(...Object.values(layers))

  let disposed = false

  const applyPresentation = (
    presentation: PlanetLodPresentation,
    reducedMotion: boolean,
  ): void => {
    if (disposed) throw new Error('candidate planet visual is disposed')
    if (typeof reducedMotion !== 'boolean') {
      throw new TypeError('reducedMotion must be a boolean')
    }
    assertPresentationWeights(presentation)

    const surfaceWeight =
      presentation.weights.sphere + presentation.weights.atmosphere
    const cloudWeight =
      presentation.weights.atmosphere + presentation.weights.near * 0.28
    const atmosphereWeight =
      presentation.weights.atmosphere + presentation.weights.near * 0.14

    applyLayerWeight(layers.point, presentation.weights.point, reducedMotion)
    applyLayerWeight(layers.surface, surfaceWeight, reducedMotion)
    applyLayerWeight(layers.cloud, cloudWeight, reducedMotion)
    applyLayerWeight(layers.atmosphere, atmosphereWeight, reducedMotion)
    applyLayerWeight(layers.near, presentation.weights.near, reducedMotion)
  }

  const updateRotation = (deltaSeconds: number): void => {
    if (disposed) throw new Error('candidate planet visual is disposed')
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
      throw new RangeError('deltaSeconds must be finite and non-negative')
    }

    layers.surface.rotation.y +=
      deltaSeconds * CANDIDATE_PLANET_ROTATION.surfaceRadiansPerSecond
    layers.near.rotation.y +=
      deltaSeconds * CANDIDATE_PLANET_ROTATION.surfaceRadiansPerSecond
    layers.cloud.rotation.y +=
      deltaSeconds * CANDIDATE_PLANET_ROTATION.cloudRadiansPerSecond
    layers.atmosphere.rotation.y +=
      deltaSeconds * CANDIDATE_PLANET_ROTATION.atmosphereRadiansPerSecond
  }

  const dispose = (): void => {
    if (disposed) return
    disposed = true

    for (const layer of Object.values(layers)) {
      layer.geometry.dispose()
      for (const material of layerMaterials(layer)) material.dispose()
    }
    group.clear()
  }

  applyPresentation({
    current: 'point',
    incoming: null,
    elapsedMs: 0,
    weights: { point: 1, sphere: 0, atmosphere: 0, near: 0 },
  }, false)

  return Object.freeze({ group, layers, applyPresentation, updateRotation, dispose })
}
