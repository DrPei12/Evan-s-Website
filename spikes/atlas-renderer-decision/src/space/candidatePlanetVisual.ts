import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  Material,
  Mesh,
  MeshBasicNodeMaterial,
  MeshStandardNodeMaterial,
  Points,
  PointsNodeMaterial,
  SphereGeometry,
  Texture,
} from 'three/webgpu'
import {
  color,
  float,
  materialOpacity,
  lights,
  mix,
  mx_fractal_noise_float,
  normalLocal,
  normalViewGeometry,
  normalWorld,
  normalWorldGeometry,
  positionLocal,
  positionViewDirection,
  bumpMap,
  texture as textureNode,
  vec3,
} from 'three/tsl'

import type { PlanetLod, PlanetLodPresentation } from './planetLod.ts'

export const CANDIDATE_PLANET_RADIUS_METERS = 6_371_000
export const CANDIDATE_PLANET_TEXTURE_SOURCE = 'nasa-bmng-orbital-candidate-v1' as const
export const CANDIDATE_PLANET_RENDER_LAYER = 1
export const CANDIDATE_PLANET_LIGHTING = Object.freeze({
  sunDirection: Object.freeze({
    x: 0.5,
    y: 0.2,
    z: Math.sqrt(0.71),
  }),
  sunIntensity: 2.9,
  terminatorStart: -0.02,
  terminatorEnd: 0.05,
  nightAlbedoFloor: 0,
  nightCloudVisibility: 0,
  nightAtmosphereVisibility: 0,
  nightHazeVisibility: 0,
})
export const CANDIDATE_PLANET_ROTATION = Object.freeze({
  axialTiltRadians: 23.4 * Math.PI / 180,
  surfaceInitialRadians: -1.82,
  cloudInitialRadians: -1.72,
  siderealRadiansPerSecond: 7.2722e-5,
  presentationTimeScale: 3.2,
  surfaceRadiansPerSecond: 7.2722e-5 * 3.2,
  cloudRadiansPerSecond: 7.2722e-5 * 3.65,
  atmosphereRadiansPerSecond: 7.2722e-5 * 1.6,
})
export const CANDIDATE_PLANET_VISUAL_TUNING = Object.freeze({
  researchThresholdStart: 0.9,
  researchThresholdEnd: 0.965,
  researchEmissiveGain: 0.34,
  nightEmissionGain: 0.34,
  oceanRoughness: 0.22,
  landRoughness: 0.84,
  cloudOpacityGain: 0.62,
  nearCloudWeight: 1,
  nearHazeWeight: 0.14,
  nearAtmosphereWeight: 0.3,
  surfaceMacroDetailGain: 0.07,
  nearMacroDetailGain: 0.09,
  surfaceBumpStrength: 0.3,
  nearBumpStrength: 0.55,
  cloudDetailContribution: 0.16,
  terrainDetailFrequency: 8.5,
  nearTerrainFrequency: 2_200,
  nearMicroFrequency: 18_000,
  surfaceReliefMeters: 1_200,
  nearReliefMeters: 2_800,
  nearShellAltitudeMeters: 350,
  cloudAltitudeMeters: 14_500,
  hazeAltitudeMeters: 20_000,
  atmosphereAltitudeMeters: 80_000,
})

const SURFACE_SEGMENTS = 192
const NEAR_SEGMENTS = 256
const SCALE_PUMP_MINIMUM = 0.985
const SEMANTIC_BANDS: readonly PlanetLod[] = ['point', 'sphere', 'atmosphere', 'near']
const candidateMaterialOpacity = materialOpacity as unknown as ReturnType<typeof float>
const candidateSunDirection = vec3(
  CANDIDATE_PLANET_LIGHTING.sunDirection.x,
  CANDIDATE_PLANET_LIGHTING.sunDirection.y,
  CANDIDATE_PLANET_LIGHTING.sunDirection.z,
)

type SurfaceMaterial = MeshStandardNodeMaterial | MeshBasicNodeMaterial
type SphereLayer = Mesh<SphereGeometry, SurfaceMaterial>
type PointLayer = Points<BufferGeometry, PointsNodeMaterial>

export type CandidatePlanetLayers = Readonly<{
  point: PointLayer
  surface: SphereLayer
  cloud: SphereLayer
  haze: SphereLayer
  atmosphere: SphereLayer
  near: SphereLayer
}>

export type CandidatePlanetTextureSet = Readonly<{
  surfaceAlbedo: Texture
  cloudCoverage: Texture
  nightEmission: Texture
  source: typeof CANDIDATE_PLANET_TEXTURE_SOURCE
  dispose(): void
}>

export type CandidatePlanetVisual = Readonly<{
  group: Group
  sun: DirectionalLight
  layers: CandidatePlanetLayers
  applyPresentation: (presentation: PlanetLodPresentation, reducedMotion: boolean) => void
  updateRotation: (deltaSeconds: number) => void
  dispose: () => void
}>

function markCandidateMaterial<T extends Material>(material: T): T {
  material.userData.materialSource = 'procedural-candidate'
  return material
}

function assertTextureSet(
  textures: CandidatePlanetTextureSet | undefined,
): asserts textures is CandidatePlanetTextureSet | undefined {
  if (textures === undefined) return
  if (!(textures.surfaceAlbedo instanceof Texture)) {
    throw new TypeError('surfaceAlbedo must be a Three Texture')
  }
  if (!(textures.cloudCoverage instanceof Texture)) {
    throw new TypeError('cloudCoverage must be a Three Texture')
  }
  if (!(textures.nightEmission instanceof Texture)) {
    throw new TypeError('nightEmission must be a Three Texture')
  }
  if (textures.source !== CANDIDATE_PLANET_TEXTURE_SOURCE) {
    throw new TypeError('candidate planet texture source is unsupported')
  }
  if (typeof textures.dispose !== 'function') {
    throw new TypeError('candidate planet textures must expose dispose()')
  }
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

function createSurfaceLayer(textures?: CandidatePlanetTextureSet): SphereLayer {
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
    'day-night-terminator',
    'orbital-scale-relief',
  ]
  material.userData.lightingModel = 'single-star-direct-only'
  if (textures !== undefined) {
    material.map = textures.surfaceAlbedo
    material.userData.textureSource = textures.source
    material.userData.detailSource = 'procedural-resolution-independent'
  }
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
  const proceduralSurfaceColor = mix(oceanAndLand, color(0xd5e6e6), polarIce)
  const surfaceTexture = textures === undefined
    ? undefined
    : textureNode(textures.surfaceAlbedo)
  const textureOceanMask = surfaceTexture === undefined
    ? undefined
    : surfaceTexture.b.sub(surfaceTexture.r).smoothstep(0.035, 0.13)
  material.colorNode = textures === undefined
    ? proceduralSurfaceColor
    : surfaceTexture!.rgb
  material.normalNode = bumpMap(
    terrain.mul(0.64).add(highlands.mul(0.36)),
    float(
      textures === undefined
        ? CANDIDATE_PLANET_VISUAL_TUNING.surfaceBumpStrength
        : 0.11,
    ),
  )
  material.roughnessNode = textures === undefined
    ? mix(
        float(CANDIDATE_PLANET_VISUAL_TUNING.oceanRoughness),
        float(CANDIDATE_PLANET_VISUAL_TUNING.landRoughness),
        continentalShelf,
      ).add(highlands.mul(0.1)).clamp(0.24, 0.92)
    : mix(
        float(CANDIDATE_PLANET_VISUAL_TUNING.landRoughness),
        float(CANDIDATE_PLANET_VISUAL_TUNING.oceanRoughness),
        textureOceanMask!,
      ).clamp(0.18, 0.9)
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
    .mul(textureOceanMask === undefined ? continentalShelf : textureOceanMask.oneMinus())
    .mul(polarIce.oneMinus())
  const nightMask = normalWorld
    .dot(candidateSunDirection)
    .smoothstep(-0.22, -0.02)
    .oneMinus()
  const authoredNightEmission = textures === undefined
    ? undefined
    : textureNode(textures.nightEmission).rgb
  material.emissiveNode = authoredNightEmission === undefined
    ? color(0x36d8ff).mul(
        researchSignal
          .mul(nightMask)
          .mul(CANDIDATE_PLANET_VISUAL_TUNING.researchEmissiveGain),
      )
    : authoredNightEmission
        .mul(nightMask.pow(1.7))
        .mul(CANDIDATE_PLANET_VISUAL_TUNING.nightEmissionGain)
  if (textures !== undefined) {
    material.userData.nightEmissionSource = 'nasa-black-marble-2016'
  }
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

function createCloudLayer(textures?: CandidatePlanetTextureSet): SphereLayer {
  const material = markCandidateMaterial(new MeshStandardNodeMaterial({
    roughness: 0.96,
    metalness: 0,
    transparent: true,
    depthWrite: false,
  }))
  material.userData.lightingModel = 'single-star-direct-only'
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
  const proceduralCloudDensity = cloudMass
    .mul(1 - CANDIDATE_PLANET_VISUAL_TUNING.cloudDetailContribution)
    .add(cloudDetail.mul(CANDIDATE_PLANET_VISUAL_TUNING.cloudDetailContribution))
    .smoothstep(0.58, 0.75)
  const cloudDensity = textures === undefined
    ? proceduralCloudDensity
    : textureNode(textures.cloudCoverage).r.smoothstep(0.3, 0.82)
  const daylight = normalWorld
    .dot(candidateSunDirection)
    .smoothstep(
      CANDIDATE_PLANET_LIGHTING.terminatorStart,
      CANDIDATE_PLANET_LIGHTING.terminatorEnd,
    )
  const cloudVisibility = daylight
    .mul(1 - CANDIDATE_PLANET_LIGHTING.nightCloudVisibility)
    .add(CANDIDATE_PLANET_LIGHTING.nightCloudVisibility)
  material.colorNode = mix(color(0xc6d0d5), color(0xffffff), daylight)
  material.opacityNode = cloudDensity
    .mul(CANDIDATE_PLANET_VISUAL_TUNING.cloudOpacityGain)
    .mul(cloudVisibility)
    .clamp(0, 1)
    .mul(candidateMaterialOpacity)
  material.normalNode = bumpMap(cloudDensity, float(0.1))
  if (textures !== undefined) {
    material.userData.textureSource = textures.source
    material.userData.detailSource = 'nasa-blue-marble-cloud-composite'
  }

  const cloud = new Mesh(
    new SphereGeometry(
      CANDIDATE_PLANET_RADIUS_METERS
        + CANDIDATE_PLANET_VISUAL_TUNING.cloudAltitudeMeters,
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
  material.userData.scatteringModel = 'single-star-limb-scattering'
  material.userData.scatteringNormal = 'unflipped-world-geometry'
  const fresnel = normalViewGeometry
    .dot(positionViewDirection)
    .abs()
    .oneMinus()
    .pow(2.2)
    .clamp(0, 1)
  const sunFacing = normalWorldGeometry.dot(candidateSunDirection)
  const daylight = sunFacing.smoothstep(-0.08, 0.28)
  const terminatorWarmth = sunFacing
    .smoothstep(-0.1, 0.03)
    .mul(sunFacing.smoothstep(0.03, 0.24).oneMinus())
    .mul(0.48)
  const horizonScattering = fresnel.pow(1.45).mul(0.055)
  const rayleighColor = mix(color(0x2d6f9e), color(0x72bde6), daylight)
  material.colorNode = mix(rayleighColor, color(0xffb77d), terminatorWarmth)
  material.opacityNode = horizonScattering
    .mul(
      daylight
        .mul(1 - CANDIDATE_PLANET_LIGHTING.nightAtmosphereVisibility)
        .add(CANDIDATE_PLANET_LIGHTING.nightAtmosphereVisibility),
    )
    .clamp(0, 1)
    .mul(candidateMaterialOpacity)

  const atmosphere = new Mesh(
    new SphereGeometry(
      CANDIDATE_PLANET_RADIUS_METERS
        + CANDIDATE_PLANET_VISUAL_TUNING.atmosphereAltitudeMeters,
      SURFACE_SEGMENTS,
      SURFACE_SEGMENTS,
    ),
    material,
  )
  atmosphere.name = 'candidate-planet-atmosphere'
  return atmosphere
}

function createHazeLayer(): SphereLayer {
  const material = markCandidateMaterial(new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
  }))
  material.userData.scatteringModel = 'single-star-aerial-haze'
  material.userData.scatteringNormal = 'unflipped-world-geometry'
  const grazingView = normalViewGeometry
    .dot(positionViewDirection)
    .abs()
    .oneMinus()
    .pow(0.85)
    .clamp(0, 1)
  const sunFacing = normalWorldGeometry.dot(candidateSunDirection)
  const daylight = sunFacing.smoothstep(-0.06, 0.22)
  const terminatorWarmth = sunFacing
    .smoothstep(-0.08, 0.03)
    .mul(sunFacing.smoothstep(0.03, 0.2).oneMinus())
    .mul(0.35)
  const scatteringDensity = grazingView
    .mul(
      daylight
        .mul(0.055 - CANDIDATE_PLANET_LIGHTING.nightHazeVisibility)
        .add(CANDIDATE_PLANET_LIGHTING.nightHazeVisibility),
    )
    .clamp(0, 0.2)
  const aerialColor = mix(color(0x355f73), color(0x9fcddd), daylight)
  material.colorNode = mix(aerialColor, color(0xffc08a), terminatorWarmth)
  material.opacityNode = scatteringDensity.mul(candidateMaterialOpacity)

  const haze = new Mesh(
    new SphereGeometry(
      CANDIDATE_PLANET_RADIUS_METERS
        + CANDIDATE_PLANET_VISUAL_TUNING.hazeAltitudeMeters,
      SURFACE_SEGMENTS,
      SURFACE_SEGMENTS,
    ),
    material,
  )
  haze.name = 'candidate-planet-aerial-haze'
  return haze
}

function createNearLayer(textures?: CandidatePlanetTextureSet): SphereLayer {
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
    'day-night-terminator',
    'orbital-scale-relief',
  ]
  material.userData.lightingModel = 'single-star-direct-only'
  if (textures !== undefined) {
    material.map = textures.surfaceAlbedo
    material.userData.textureSource = textures.source
    material.userData.detailSource = 'procedural-resolution-independent'
  }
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
  const proceduralNearColor = mix(
    mix(oceanColor, continentalColor, continentalShelf),
    color(0xe1eeee),
    polarIce,
  )
  const nearTexture = textures === undefined
    ? undefined
    : textureNode(textures.surfaceAlbedo)
  const nearTextureOceanMask = nearTexture === undefined
    ? undefined
    : nearTexture.b.sub(nearTexture.r).smoothstep(0.035, 0.13)
  material.colorNode = textures === undefined
    ? proceduralNearColor
    : nearTexture!.rgb
  material.normalNode = bumpMap(
    nearTerrain.mul(textures === undefined ? 0.45 : 0.22)
      .add(nearMicro.mul(textures === undefined ? 0.55 : 0.78)),
    float(
      textures === undefined
        ? CANDIDATE_PLANET_VISUAL_TUNING.nearBumpStrength
        : 0.14,
    ),
  )
  material.roughnessNode = textures === undefined
    ? mix(
        float(CANDIDATE_PLANET_VISUAL_TUNING.oceanRoughness),
        float(CANDIDATE_PLANET_VISUAL_TUNING.landRoughness),
        continentalShelf,
      ).add(nearMicro.mul(0.08)).clamp(0.22, 0.94)
    : mix(
        float(CANDIDATE_PLANET_VISUAL_TUNING.landRoughness),
        float(CANDIDATE_PLANET_VISUAL_TUNING.oceanRoughness),
        nearTextureOceanMask!,
      ).add(nearMicro.mul(0.025)).clamp(0.18, 0.9)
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
    .mul(
      nearTextureOceanMask === undefined
        ? continentalShelf
        : nearTextureOceanMask.oneMinus(),
    )
    .mul(polarIce.oneMinus())
  const nightMask = normalWorld
    .dot(candidateSunDirection)
    .smoothstep(-0.22, -0.02)
    .oneMinus()
  const authoredNightEmission = textures === undefined
    ? undefined
    : textureNode(textures.nightEmission).rgb
  material.emissiveNode = authoredNightEmission === undefined
    ? color(0x2cd8ff).mul(
        researchSignal
          .mul(nightMask)
          .mul(CANDIDATE_PLANET_VISUAL_TUNING.researchEmissiveGain),
      )
    : authoredNightEmission
        .mul(nightMask.pow(1.7))
        .mul(CANDIDATE_PLANET_VISUAL_TUNING.nightEmissionGain)
  if (textures !== undefined) {
    material.userData.nightEmissionSource = 'nasa-black-marble-2016'
  }
  const relief = continentalShelf
    .mul(nearTerrain.mul(0.4).add(highlands.mul(0.6)))
    .add(nearMicro.mul(0.05))
    .mul(CANDIDATE_PLANET_VISUAL_TUNING.nearReliefMeters)
  material.positionNode = positionLocal.add(normalLocal.mul(relief))

  const near = new Mesh(
    new SphereGeometry(
      CANDIDATE_PLANET_RADIUS_METERS
        + CANDIDATE_PLANET_VISUAL_TUNING.nearShellAltitudeMeters,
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

export function createCandidatePlanetVisual(
  textures?: CandidatePlanetTextureSet,
): CandidatePlanetVisual {
  assertTextureSet(textures)
  const group = new Group()
  group.name = 'candidate-planet-visual'
  group.rotation.z = CANDIDATE_PLANET_ROTATION.axialTiltRadians
  group.layers.set(CANDIDATE_PLANET_RENDER_LAYER)

  const layers: CandidatePlanetLayers = Object.freeze({
    point: createPointLayer(),
    surface: createSurfaceLayer(textures),
    cloud: createCloudLayer(textures),
    haze: createHazeLayer(),
    atmosphere: createAtmosphereLayer(),
    near: createNearLayer(textures),
  })
  const sun = new DirectionalLight(
    0xfff8ed,
    CANDIDATE_PLANET_LIGHTING.sunIntensity,
  )
  sun.name = 'candidate-planet-sun'
  sun.position.set(
    CANDIDATE_PLANET_LIGHTING.sunDirection.x * 100,
    CANDIDATE_PLANET_LIGHTING.sunDirection.y * 100,
    CANDIDATE_PLANET_LIGHTING.sunDirection.z * 100,
  )
  sun.layers.set(CANDIDATE_PLANET_RENDER_LAYER)
  sun.visible = false
  sun.updateMatrixWorld(true)
  sun.target.updateMatrixWorld(true)
  const planetLights = lights([sun])
  layers.surface.material.lightsNode = planetLights
  layers.cloud.material.lightsNode = planetLights
  layers.near.material.lightsNode = planetLights
  layers.surface.rotation.y = CANDIDATE_PLANET_ROTATION.surfaceInitialRadians
  layers.near.rotation.y = CANDIDATE_PLANET_ROTATION.surfaceInitialRadians
  layers.cloud.rotation.y = CANDIDATE_PLANET_ROTATION.cloudInitialRadians
  group.add(...Object.values(layers))
  for (const layer of Object.values(layers)) {
    layer.layers.set(CANDIDATE_PLANET_RENDER_LAYER)
  }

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
      presentation.weights.atmosphere
      + presentation.weights.near * CANDIDATE_PLANET_VISUAL_TUNING.nearCloudWeight
    const atmosphereWeight =
      presentation.weights.atmosphere
      + presentation.weights.near * CANDIDATE_PLANET_VISUAL_TUNING.nearAtmosphereWeight
    const hazeWeight =
      presentation.weights.atmosphere
      + presentation.weights.near * CANDIDATE_PLANET_VISUAL_TUNING.nearHazeWeight

    applyLayerWeight(layers.point, presentation.weights.point, reducedMotion)
    applyLayerWeight(layers.surface, surfaceWeight, reducedMotion)
    applyLayerWeight(layers.cloud, cloudWeight, reducedMotion)
    applyLayerWeight(layers.haze, hazeWeight, reducedMotion)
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
    textures?.dispose()
    sun.removeFromParent()
    group.clear()
  }

  applyPresentation({
    current: 'point',
    incoming: null,
    elapsedMs: 0,
    weights: { point: 1, sphere: 0, atmosphere: 0, near: 0 },
  }, false)

  return Object.freeze({ group, sun, layers, applyPresentation, updateRotation, dispose })
}
