import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  DirectionalLight,
  Material,
  Mesh,
  MeshStandardNodeMaterial,
  Points,
  SphereGeometry,
  Texture,
} from 'three/webgpu'

import {
  CANDIDATE_PLANET_RADIUS_METERS,
  CANDIDATE_PLANET_LIGHTING,
  CANDIDATE_PLANET_RENDER_LAYER,
  CANDIDATE_PLANET_ROTATION,
  CANDIDATE_PLANET_TEXTURE_SOURCE,
  CANDIDATE_PLANET_VISUAL_TUNING,
  createCandidatePlanetVisual,
} from '../src/space/candidatePlanetVisual.ts'
import {
  advancePlanetLodPresentation,
  createPlanetLodPresentation,
  updatePlanetLodPresentation,
} from '../src/space/planetLod.ts'

const SOURCE_URL = new URL('../src/space/candidatePlanetVisual.ts', import.meta.url)

function materialsFor(object: Mesh | Points): Material[] {
  return Array.isArray(object.material) ? object.material : [object.material]
}

function geometryParameters(mesh: Mesh): SphereGeometry['parameters'] {
  assert.ok(mesh.geometry instanceof SphereGeometry)
  return mesh.geometry.parameters
}

test('builds the six named candidate layers in one real THREE.Group', () => {
  const visual = createCandidatePlanetVisual()

  assert.equal(CANDIDATE_PLANET_RADIUS_METERS, 6_371_000)
  assert.deepEqual(Object.keys(visual.layers), [
    'point',
    'surface',
    'cloud',
    'haze',
    'atmosphere',
    'near',
  ])
  assert.deepEqual(visual.group.children, Object.values(visual.layers))
  assert.ok(visual.layers.point instanceof Points)
  for (const layer of [
    visual.layers.surface,
    visual.layers.cloud,
    visual.layers.haze,
    visual.layers.atmosphere,
    visual.layers.near,
  ]) {
    assert.ok(layer instanceof Mesh)
  }

  visual.dispose()
})

test('uses Plan 03 radii and sufficiently tessellated surface and near geometries', () => {
  const visual = createCandidatePlanetVisual()
  const surface = geometryParameters(visual.layers.surface)
  const cloud = geometryParameters(visual.layers.cloud)
  const haze = geometryParameters(visual.layers.haze)
  const atmosphere = geometryParameters(visual.layers.atmosphere)
  const near = geometryParameters(visual.layers.near)

  assert.equal(surface.radius, 6_371_000)
  assert.ok(surface.widthSegments >= 192)
  assert.ok(surface.heightSegments >= 192)
  assert.equal(
    cloud.radius,
    6_371_000 + CANDIDATE_PLANET_VISUAL_TUNING.cloudAltitudeMeters,
  )
  assert.equal(
    atmosphere.radius,
    6_371_000 + CANDIDATE_PLANET_VISUAL_TUNING.atmosphereAltitudeMeters,
  )
  assert.equal(
    haze.radius,
    6_371_000 + CANDIDATE_PLANET_VISUAL_TUNING.hazeAltitudeMeters,
  )
  assert.ok(haze.radius > cloud.radius)
  assert.ok(haze.radius < atmosphere.radius)
  assert.ok(near.radius > surface.radius)
  assert.ok(near.radius < cloud.radius)
  assert.ok(near.widthSegments > surface.widthSegments)
  assert.ok(near.heightSegments > surface.heightSegments)

  visual.dispose()
})

test('uses procedural candidate node materials and the required atmosphere render state', () => {
  const visual = createCandidatePlanetVisual()

  for (const layer of Object.values(visual.layers)) {
    for (const material of materialsFor(layer)) {
      assert.equal(material.userData.materialSource, 'procedural-candidate')
      assert.equal((material as Material & { isNodeMaterial?: boolean }).isNodeMaterial, true)
    }
  }

  const atmosphereMaterial = materialsFor(visual.layers.atmosphere)[0]!
  const cloudMaterial = materialsFor(visual.layers.cloud)[0]!
  const hazeMaterial = materialsFor(visual.layers.haze)[0]!
  assert.equal(atmosphereMaterial.side, BackSide)
  assert.equal(atmosphereMaterial.transparent, true)
  assert.equal(atmosphereMaterial.depthWrite, false)
  assert.equal(atmosphereMaterial.blending, AdditiveBlending)
  assert.notEqual(
    (atmosphereMaterial as Material & { opacityNode?: unknown }).opacityNode,
    null,
  )
  assert.notEqual(
    (cloudMaterial as Material & { opacityNode?: unknown }).opacityNode,
    null,
  )
  assert.equal(cloudMaterial instanceof MeshStandardNodeMaterial, true)
  assert.equal(hazeMaterial.transparent, true)
  assert.equal(hazeMaterial.depthWrite, false)
  assert.notEqual(
    (hazeMaterial as Material & { opacityNode?: unknown }).opacityNode,
    null,
  )

  visual.dispose()
})

test('uses one oblique star with a photographic gibbous phase and a physically dark night side', () => {
  const visual = createCandidatePlanetVisual()
  const direction = CANDIDATE_PLANET_LIGHTING.sunDirection
  const magnitude = Math.hypot(direction.x, direction.y, direction.z)
  const phaseAngleDegrees = Math.acos(direction.z) * 180 / Math.PI

  assert.ok(Math.abs(magnitude - 1) < 1e-12)
  assert.ok(direction.x >= 0.45 && direction.x <= 0.55)
  assert.ok(direction.y >= 0.15 && direction.y <= 0.25)
  assert.ok(direction.z >= 0.8 && direction.z <= 0.86)
  assert.ok(phaseAngleDegrees >= 30 && phaseAngleDegrees <= 38)
  assert.ok(CANDIDATE_PLANET_LIGHTING.sunIntensity >= 2)
  assert.ok(CANDIDATE_PLANET_LIGHTING.sunIntensity <= 3.4)
  assert.ok(CANDIDATE_PLANET_LIGHTING.terminatorEnd
    - CANDIDATE_PLANET_LIGHTING.terminatorStart <= 0.09)
  assert.equal(CANDIDATE_PLANET_LIGHTING.nightAlbedoFloor, 0)
  assert.equal(CANDIDATE_PLANET_LIGHTING.nightCloudVisibility, 0)
  assert.equal(CANDIDATE_PLANET_LIGHTING.nightAtmosphereVisibility, 0)
  assert.equal(CANDIDATE_PLANET_LIGHTING.nightHazeVisibility, 0)
  assert.ok(CANDIDATE_PLANET_VISUAL_TUNING.cloudOpacityGain >= 0.58)
  assert.ok(CANDIDATE_PLANET_VISUAL_TUNING.nightEmissionGain >= 0.18)
  assert.ok(CANDIDATE_PLANET_VISUAL_TUNING.nightEmissionGain <= 0.42)
  assert.equal(CANDIDATE_PLANET_RENDER_LAYER, 1)
  assert.equal(visual.sun instanceof DirectionalLight, true)
  assert.equal(visual.sun.visible, false)
  assert.equal(visual.sun.layers.mask, 1 << CANDIDATE_PLANET_RENDER_LAYER)
  assert.equal(visual.group.layers.mask, 1 << CANDIDATE_PLANET_RENDER_LAYER)
  for (const layer of Object.values(visual.layers)) {
    assert.equal(layer.layers.mask, 1 << CANDIDATE_PLANET_RENDER_LAYER)
  }
  for (const layer of [visual.layers.surface, visual.layers.cloud, visual.layers.near]) {
    const material = materialsFor(layer)[0] as Material & {
      lightsNode?: { getLights(): unknown[] } | null
    }
    assert.notEqual(material.lightsNode, null)
    assert.deepEqual(material.lightsNode?.getLights(), [visual.sun])
    assert.equal(material.userData.lightingModel, 'single-star-direct-only')
  }
  assert.equal(
    materialsFor(visual.layers.atmosphere)[0]!.userData.scatteringModel,
    'single-star-limb-scattering',
  )
  assert.equal(
    materialsFor(visual.layers.atmosphere)[0]!.userData.scatteringNormal,
    'unflipped-world-geometry',
  )
  assert.equal(
    materialsFor(visual.layers.haze)[0]!.userData.scatteringModel,
    'single-star-aerial-haze',
  )
  assert.equal(
    materialsFor(visual.layers.haze)[0]!.userData.scatteringNormal,
    'unflipped-world-geometry',
  )

  visual.dispose()
})

test('binds high-resolution surface, independent clouds, and night emission to the rotating visual', () => {
  const surfaceAlbedo = new Texture()
  const cloudCoverage = new Texture()
  const nightEmission = new Texture()
  let textureDisposals = 0
  const visual = createCandidatePlanetVisual({
    surfaceAlbedo,
    cloudCoverage,
    nightEmission,
    source: CANDIDATE_PLANET_TEXTURE_SOURCE,
    dispose() {
      textureDisposals += 1
      surfaceAlbedo.dispose()
      cloudCoverage.dispose()
      nightEmission.dispose()
    },
  })

  const surfaceMaterial = materialsFor(visual.layers.surface)[0]! as Material & {
    colorNode?: unknown
    emissiveNode?: unknown
    map?: Texture | null
    normalNode?: unknown
  }
  const nearMaterial = materialsFor(visual.layers.near)[0]! as Material & {
    colorNode?: unknown
    emissiveNode?: unknown
    map?: Texture | null
    normalNode?: unknown
  }
  const cloudMaterial = materialsFor(visual.layers.cloud)[0]! as Material & {
    opacityNode?: unknown
    normalNode?: unknown
  }

  assert.equal(surfaceMaterial.map, surfaceAlbedo)
  assert.equal(nearMaterial.map, surfaceAlbedo)
  assert.notEqual(surfaceMaterial.colorNode, null)
  assert.notEqual(surfaceMaterial.colorNode, undefined)
  assert.notEqual(nearMaterial.colorNode, null)
  assert.notEqual(nearMaterial.colorNode, undefined)
  assert.notEqual(surfaceMaterial.normalNode, null)
  assert.notEqual(surfaceMaterial.normalNode, undefined)
  assert.notEqual(surfaceMaterial.emissiveNode, null)
  assert.notEqual(surfaceMaterial.emissiveNode, undefined)
  assert.notEqual(nearMaterial.normalNode, null)
  assert.notEqual(nearMaterial.normalNode, undefined)
  assert.notEqual(nearMaterial.emissiveNode, null)
  assert.notEqual(nearMaterial.emissiveNode, undefined)
  assert.equal(surfaceMaterial.userData.textureSource, CANDIDATE_PLANET_TEXTURE_SOURCE)
  assert.equal(nearMaterial.userData.textureSource, CANDIDATE_PLANET_TEXTURE_SOURCE)
  assert.equal(surfaceMaterial.userData.detailSource, 'procedural-resolution-independent')
  assert.equal(nearMaterial.userData.detailSource, 'procedural-resolution-independent')
  assert.equal(surfaceMaterial.userData.nightEmissionSource, 'nasa-black-marble-2016')
  assert.equal(nearMaterial.userData.nightEmissionSource, 'nasa-black-marble-2016')
  assert.notEqual(cloudMaterial.opacityNode, null)
  assert.notEqual(cloudMaterial.opacityNode, undefined)
  assert.notEqual(cloudMaterial.normalNode, null)
  assert.notEqual(cloudMaterial.normalNode, undefined)
  assert.equal(
    cloudMaterial.userData.detailSource,
    'nasa-blue-marble-cloud-composite',
  )

  visual.dispose()
  visual.dispose()
  assert.equal(textureDisposals, 1)
})

test('surface and near bands expose layered terrain, relief, and research-light nodes', () => {
  const visual = createCandidatePlanetVisual()
  for (const layer of [visual.layers.surface, visual.layers.near]) {
    const material = materialsFor(layer)[0]! as Material & {
      positionNode?: unknown
      roughnessNode?: unknown
      emissiveNode?: unknown
    }
    assert.notEqual(material.positionNode, null)
    assert.notEqual(material.positionNode, undefined)
    assert.notEqual(material.roughnessNode, null)
    assert.notEqual(material.roughnessNode, undefined)
    assert.notEqual(material.emissiveNode, null)
    assert.notEqual(material.emissiveNode, undefined)
    assert.deepEqual(material.userData.surfaceFeatures, [
      'deep-ocean',
      'continental-shelf',
      'highlands',
      'polar-ice',
      'research-emissive',
      'day-night-terminator',
      'orbital-scale-relief',
    ])
  }
  visual.dispose()
})

test('caps procedural highlights to a sparse, controlled showpiece budget', () => {
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.researchThresholdStart >= 0.88, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.researchThresholdEnd >= 0.94, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.researchEmissiveGain <= 0.42, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.oceanRoughness >= 0.22, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.oceanRoughness <= 0.32, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.cloudOpacityGain >= 0.58, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.cloudOpacityGain <= 0.68, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.nearCloudWeight, 1)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.nearHazeWeight >= 0.08, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.nearHazeWeight <= 0.22, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.nearAtmosphereWeight >= 0.2, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.nearAtmosphereWeight <= 0.4, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.cloudDetailContribution <= 0.18, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.terrainDetailFrequency <= 9, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.surfaceReliefMeters >= 1_000, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.surfaceReliefMeters <= 2_000, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.nearReliefMeters >= 2_000, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.nearReliefMeters <= 12_000, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.cloudAltitudeMeters <= 20_000, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.hazeAltitudeMeters >= 16_000, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.hazeAltitudeMeters <= 24_000, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.atmosphereAltitudeMeters >= 72_000, true)
  assert.equal(CANDIDATE_PLANET_VISUAL_TUNING.atmosphereAltitudeMeters <= 84_000, true)
})

test('maps a settled semantic band to nonblank visibility and opacity', () => {
  const visual = createCandidatePlanetVisual()

  visual.applyPresentation(createPlanetLodPresentation('sphere'), false)

  assert.equal(visual.layers.surface.visible, true)
  assert.equal(materialsFor(visual.layers.surface)[0]!.opacity, 1)
  assert.equal(visual.layers.point.visible, false)
  assert.equal(visual.layers.cloud.visible, false)
  assert.equal(visual.layers.haze.visible, false)
  assert.equal(visual.layers.atmosphere.visible, false)
  assert.equal(visual.layers.near.visible, false)
  assert.ok(Object.values(visual.layers).some((layer) => layer.visible))

  visual.dispose()
})

test('atmosphere and near bands retain an opaque planet with persistent shells', () => {
  const visual = createCandidatePlanetVisual()

  visual.applyPresentation(createPlanetLodPresentation('atmosphere'), false)
  assert.equal(visual.layers.surface.visible, true)
  assert.equal(materialsFor(visual.layers.surface)[0]!.opacity, 1)
  assert.equal(visual.layers.cloud.visible, true)
  assert.equal(visual.layers.haze.visible, true)
  assert.equal(visual.layers.atmosphere.visible, true)
  assert.equal(visual.layers.near.visible, false)

  visual.applyPresentation(createPlanetLodPresentation('near'), false)
  assert.equal(visual.layers.surface.visible, false)
  assert.equal(visual.layers.near.visible, true)
  assert.equal(materialsFor(visual.layers.near)[0]!.opacity, 1)
  assert.equal(visual.layers.cloud.visible, true)
  assert.equal(visual.layers.haze.visible, true)
  assert.equal(visual.layers.atmosphere.visible, true)
  assert.equal(materialsFor(visual.layers.cloud)[0]!.opacity >= 0.4, true)
  assert.equal(materialsFor(visual.layers.haze)[0]!.opacity >= 0.08, true)
  assert.equal(materialsFor(visual.layers.atmosphere)[0]!.opacity >= 0.08, true)

  visual.dispose()
})

test('crossfades only adjacent semantic bands and keeps atmosphere shells synchronized', () => {
  const visual = createCandidatePlanetVisual()
  const started = updatePlanetLodPresentation(createPlanetLodPresentation('sphere'), {
    projectedDiameterPx: 430,
    incomingCoarseResident: true,
    deltaMs: 0,
  })
  const halfway = advancePlanetLodPresentation(started, 300)

  visual.applyPresentation(halfway, false)

  assert.equal(materialsFor(visual.layers.surface)[0]!.opacity, 1)
  assert.equal(materialsFor(visual.layers.cloud)[0]!.opacity, 0.5)
  assert.equal(materialsFor(visual.layers.haze)[0]!.opacity, 0.5)
  assert.equal(materialsFor(visual.layers.atmosphere)[0]!.opacity, 0.5)
  assert.equal(visual.layers.point.visible, false)
  assert.equal(visual.layers.near.visible, false)
  assert.equal(halfway.weights.sphere + halfway.weights.atmosphere, 1)

  visual.dispose()
})

test('reduced motion preserves alpha blending while disabling the scale pump', () => {
  const visual = createCandidatePlanetVisual()
  const started = updatePlanetLodPresentation(createPlanetLodPresentation('point'), {
    projectedDiameterPx: 2,
    incomingCoarseResident: true,
    deltaMs: 300,
  })

  visual.applyPresentation(started, false)
  assert.equal(materialsFor(visual.layers.surface)[0]!.opacity, 0.5)
  assert.notEqual(visual.layers.surface.scale.x, 1)

  visual.applyPresentation(started, true)
  assert.equal(materialsFor(visual.layers.surface)[0]!.opacity, 0.5)
  assert.equal(visual.layers.surface.scale.x, 1)
  assert.equal(visual.layers.surface.scale.y, 1)
  assert.equal(visual.layers.surface.scale.z, 1)

  visual.dispose()
})

test('uses a visibly tilted axis and deterministic differential rotation', () => {
  const visual = createCandidatePlanetVisual()

  assert.equal(CANDIDATE_PLANET_ROTATION.presentationTimeScale, 3.2)
  assert.ok(Math.abs(
    CANDIDATE_PLANET_ROTATION.surfaceRadiansPerSecond
      - CANDIDATE_PLANET_ROTATION.siderealRadiansPerSecond * 3.2,
  ) < 1e-12)

  assert.equal(
    visual.group.rotation.z,
    CANDIDATE_PLANET_ROTATION.axialTiltRadians,
  )
  assert.equal(
    visual.layers.surface.rotation.y,
    CANDIDATE_PLANET_ROTATION.surfaceInitialRadians,
  )
  assert.equal(
    visual.layers.near.rotation.y,
    CANDIDATE_PLANET_ROTATION.surfaceInitialRadians,
  )
  assert.equal(
    visual.layers.cloud.rotation.y,
    CANDIDATE_PLANET_ROTATION.cloudInitialRadians,
  )

  visual.updateRotation(30)
  const surfaceDelta = visual.layers.surface.rotation.y
    - CANDIDATE_PLANET_ROTATION.surfaceInitialRadians
  const cloudDelta = visual.layers.cloud.rotation.y
    - CANDIDATE_PLANET_ROTATION.cloudInitialRadians
  assert.ok(surfaceDelta >= 0.006)
  assert.ok(surfaceDelta <= 0.008)
  assert.ok(cloudDelta > surfaceDelta)

  visual.updateRotation(7.5)
  assert.ok(Math.abs(
    visual.layers.surface.rotation.y
      - CANDIDATE_PLANET_ROTATION.surfaceInitialRadians
      - surfaceDelta * 1.25,
  ) < 1e-12)
  assert.throws(() => visual.updateRotation(-1), /deltaSeconds/)
  assert.throws(() => visual.updateRotation(Number.NaN), /deltaSeconds/)

  visual.dispose()
})

test('disposes every owned geometry and material exactly once', () => {
  const visual = createCandidatePlanetVisual()
  let geometryDisposals = 0
  let materialDisposals = 0

  for (const layer of Object.values(visual.layers)) {
    assert.ok(layer.geometry instanceof BufferGeometry)
    layer.geometry.addEventListener('dispose', () => { geometryDisposals += 1 })
    for (const material of materialsFor(layer)) {
      material.addEventListener('dispose', () => { materialDisposals += 1 })
    }
  }

  visual.dispose()
  visual.dispose()

  assert.equal(geometryDisposals, 6)
  assert.equal(materialDisposals, 6)
  assert.equal(visual.group.children.length, 0)
})

test('contains no renderer-locking or fake production asset escape hatch', () => {
  const source = readFileSync(SOURCE_URL, 'utf8')

  assert.doesNotMatch(source, /@sparkjsdev|rapier/i)
  assert.doesNotMatch(source, /\.ktx2|production[-_ ]texture/i)
  assert.doesNotMatch(source, /ShaderMaterial|onBeforeCompile/)
  assert.match(source, /from 'three\/tsl'/)
  assert.match(source, /materialOpacity/)
  assert.match(source, /normalWorld/)
  assert.match(source, /normalWorldGeometry/)
  assert.match(source, /nightMask/)
  assert.doesNotMatch(
    source,
    /\.rgb\.mul\(CANDIDATE_PLANET_LIGHTING\.nightAlbedoFloor\)/,
  )
  assert.match(source, /nightCloudVisibility/)
  assert.match(source, /\.r\.smoothstep\(0\.3, 0\.82\)/)
  assert.match(source, /fresnel\.pow\(1\.45\)\.mul\(0\.055\)/)
  assert.doesNotMatch(source, /fresnel\.add\(/)
  assert.equal((source.match(/\.mul\(candidateMaterialOpacity\)/g) ?? []).length, 3)
})

test('uses multi-octave spatial noise instead of visible coordinate sine bands', () => {
  const source = readFileSync(SOURCE_URL, 'utf8')

  assert.match(source, /mx_fractal_noise_float/)
  assert.equal((source.match(/mx_fractal_noise_float/g) ?? []).length >= 5, true)
  assert.doesNotMatch(source, /\.mul\(Math\.PI \* 7\)[\s\S]{0,40}\.sin\(\)/)
  assert.doesNotMatch(source, /\.mul\(38\)[\s\S]{0,40}\.sin\(\)/)
})

test('builds thresholded macro terrain instead of one uniformly mixed noise field', () => {
  const source = readFileSync(SOURCE_URL, 'utf8')

  assert.match(source, /normalLocal/)
  assert.equal((source.match(/\.smoothstep\(/g) ?? []).length >= 6, true)
  assert.equal((source.match(/\.positionNode\s*=/g) ?? []).length, 2)
  assert.equal((source.match(/\.roughnessNode\s*=/g) ?? []).length, 2)
  assert.equal((source.match(/\.emissiveNode\s*=/g) ?? []).length, 2)
  assert.match(source, /continentalShelf/)
  assert.match(source, /researchSignal/)
})
