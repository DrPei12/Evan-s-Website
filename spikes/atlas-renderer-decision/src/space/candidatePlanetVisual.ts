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
  normalView,
  positionLocal,
  positionViewDirection,
} from 'three/tsl'

import type { PlanetLod, PlanetLodPresentation } from './planetLod.ts'

export const CANDIDATE_PLANET_RADIUS_METERS = 64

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
  const latitude = positionLocal.y
    .div(CANDIDATE_PLANET_RADIUS_METERS)
    .mul(Math.PI * 7)
    .sin()
    .mul(0.5)
    .add(0.5)
  material.colorNode = mix(color(0x101c35), color(0x315f82), latitude)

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
  const cloudBands = positionLocal.x
    .add(positionLocal.z.mul(0.61))
    .div(CANDIDATE_PLANET_RADIUS_METERS)
    .mul(13)
    .sin()
    .mul(0.5)
    .add(0.5)
  material.colorNode = mix(color(0x36506d), color(0xdcecff), cloudBands)
  material.opacityNode = cloudBands
    .mul(0.42)
    .add(0.05)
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
  const ridges = positionLocal.x
    .add(positionLocal.y.mul(0.37))
    .add(positionLocal.z.mul(0.71))
    .div(CANDIDATE_PLANET_RADIUS_METERS)
    .mul(38)
    .sin()
    .mul(0.5)
    .add(0.5)
  material.colorNode = mix(color(0x172942), color(0x5b91ad), ridges)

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
    const shellWeight =
      presentation.weights.atmosphere + presentation.weights.near

    applyLayerWeight(layers.point, presentation.weights.point, reducedMotion)
    applyLayerWeight(layers.surface, surfaceWeight, reducedMotion)
    applyLayerWeight(layers.cloud, shellWeight, reducedMotion)
    applyLayerWeight(layers.atmosphere, shellWeight, reducedMotion)
    applyLayerWeight(layers.near, presentation.weights.near, reducedMotion)
  }

  const updateRotation = (deltaSeconds: number): void => {
    if (disposed) throw new Error('candidate planet visual is disposed')
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
      throw new RangeError('deltaSeconds must be finite and non-negative')
    }

    layers.surface.rotation.y += deltaSeconds * 0.012
    layers.near.rotation.y += deltaSeconds * 0.012
    layers.cloud.rotation.y += deltaSeconds * 0.017
    layers.atmosphere.rotation.y += deltaSeconds * 0.004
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
