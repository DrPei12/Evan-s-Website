import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  Material,
  Mesh,
  Points,
  SphereGeometry,
} from 'three/webgpu'

import {
  CANDIDATE_PLANET_RADIUS_METERS,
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

test('builds the five named candidate layers in one real THREE.Group', () => {
  const visual = createCandidatePlanetVisual()

  assert.equal(CANDIDATE_PLANET_RADIUS_METERS, 64)
  assert.deepEqual(Object.keys(visual.layers), [
    'point',
    'surface',
    'cloud',
    'atmosphere',
    'near',
  ])
  assert.deepEqual(visual.group.children, Object.values(visual.layers))
  assert.ok(visual.layers.point instanceof Points)
  for (const layer of [
    visual.layers.surface,
    visual.layers.cloud,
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
  const atmosphere = geometryParameters(visual.layers.atmosphere)
  const near = geometryParameters(visual.layers.near)

  assert.equal(surface.radius, 64)
  assert.ok(surface.widthSegments >= 128)
  assert.ok(surface.heightSegments >= 128)
  assert.equal(cloud.radius, 64 * 1.006)
  assert.equal(atmosphere.radius, 64 * 1.035)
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

  visual.dispose()
})

test('maps a settled semantic band to nonblank visibility and opacity', () => {
  const visual = createCandidatePlanetVisual()

  visual.applyPresentation(createPlanetLodPresentation('sphere'), false)

  assert.equal(visual.layers.surface.visible, true)
  assert.equal(materialsFor(visual.layers.surface)[0]!.opacity, 1)
  assert.equal(visual.layers.point.visible, false)
  assert.equal(visual.layers.cloud.visible, false)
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
  assert.equal(visual.layers.atmosphere.visible, true)
  assert.equal(visual.layers.near.visible, false)

  visual.applyPresentation(createPlanetLodPresentation('near'), false)
  assert.equal(visual.layers.surface.visible, false)
  assert.equal(visual.layers.near.visible, true)
  assert.equal(materialsFor(visual.layers.near)[0]!.opacity, 1)
  assert.equal(visual.layers.cloud.visible, true)
  assert.equal(visual.layers.atmosphere.visible, true)

  visual.dispose()
})

test('crossfades only adjacent semantic bands and keeps atmosphere shells synchronized', () => {
  const visual = createCandidatePlanetVisual()
  const started = updatePlanetLodPresentation(createPlanetLodPresentation('sphere'), {
    projectedDiameterPx: 96,
    incomingCoarseResident: true,
    deltaMs: 0,
  })
  const halfway = advancePlanetLodPresentation(started, 300)

  visual.applyPresentation(halfway, false)

  assert.equal(materialsFor(visual.layers.surface)[0]!.opacity, 1)
  assert.equal(materialsFor(visual.layers.cloud)[0]!.opacity, 0.5)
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

test('updates deterministic differential rotation from an explicit delta', () => {
  const visual = createCandidatePlanetVisual()

  visual.updateRotation(2)
  const surfaceRotation = visual.layers.surface.rotation.y
  const cloudRotation = visual.layers.cloud.rotation.y
  assert.ok(surfaceRotation > 0)
  assert.ok(cloudRotation > surfaceRotation)

  visual.updateRotation(0.5)
  assert.ok(Math.abs(visual.layers.surface.rotation.y - surfaceRotation * 1.25) < 1e-12)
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

  assert.equal(geometryDisposals, 5)
  assert.equal(materialDisposals, 5)
  assert.equal(visual.group.children.length, 0)
})

test('contains no renderer-locking or fake production asset escape hatch', () => {
  const source = readFileSync(SOURCE_URL, 'utf8')

  assert.doesNotMatch(source, /@sparkjsdev|rapier/i)
  assert.doesNotMatch(source, /\.ktx2|production[-_ ]texture/i)
  assert.doesNotMatch(source, /ShaderMaterial|onBeforeCompile/)
  assert.match(source, /from 'three\/tsl'/)
  assert.match(source, /materialOpacity/)
  assert.equal((source.match(/\.mul\(candidateMaterialOpacity\)/g) ?? []).length, 2)
})
