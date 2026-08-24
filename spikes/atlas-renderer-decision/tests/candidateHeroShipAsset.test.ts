import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const spikeRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifestPath = path.join(
  spikeRoot,
  'assets',
  'source',
  'atlas-candidate-hero-scout-manifest.json',
)
const glbPath = path.join(
  spikeRoot,
  'public',
  'models',
  'atlas-candidate-hero-scout.glb',
)
const brunoVehiclePath = path.join(
  spikeRoot,
  'assets',
  'source',
  'vendor',
  'bruno-folio-2025',
  'default.glb',
)
const brunoLicensePath = path.join(
  spikeRoot,
  'assets',
  'source',
  'vendor',
  'bruno-folio-2025',
  'LICENSE.md',
)
const brunoVisualVehiclePath = path.join(
  spikeRoot,
  'assets',
  'source',
  'vendor',
  'bruno-folio-2025',
  'VisualVehicle.js',
)

function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex')
}

function parseGlbJson(bytes: Buffer): Record<string, unknown> {
  assert.equal(bytes.subarray(0, 4).toString('ascii'), 'glTF')
  assert.equal(bytes.readUInt32LE(4), 2)
  assert.equal(bytes.readUInt32LE(8), bytes.length)
  const jsonLength = bytes.readUInt32LE(12)
  assert.equal(bytes.subarray(16, 20).toString('ascii'), 'JSON')
  return JSON.parse(bytes.subarray(20, 20 + jsonLength).toString('utf8'))
}

test('hero scout is a traceable authored asset with a complete visual rig', async () => {
  const [manifestBytes, glbBytes] = await Promise.all([
    readFile(manifestPath),
    readFile(glbPath),
  ])
  const manifest = JSON.parse(manifestBytes.toString('utf8')) as {
    version: string
    deterministicClaim: boolean
    source: { path: string; sha256: string; bytes: number }
    artifact: { path: string; sha256: string; bytes: number }
    authoringScript: { path: string; sha256: string }
    artDirection: string
    palette: { family: string; bodyLightnessFloor: number }
    proportions: { length: number; height: number; width: number }
    designMetrics: {
      hullLength: number
      hullHeight: number
      hullWidth: number
      lengthToHeight: number
      overallLength: number
      overallHeight: number
      overallWidth: number
    }
    primaryForms: string[]
    motionSystems: string[]
    coordinateFrame: {
      forward: string
      up: string
      exhaust: string
      sourceTransform: string
    }
    metrics: { meshes: number; materials: number; vertices: number }
    derivativeSource: {
      role: string
      name: string
      author: string
      license: string
      sourceUrl: string
      attributionRequired: boolean
      retainedGeometry: string[]
      removedVehicleSystems: string[]
      files: {
        vehicle: { path: string; sha256: string; bytes: number }
        visualVehicle: { path: string; sha256: string; bytes: number }
        license: { path: string; sha256: string; bytes: number }
      }
    }
  }
  assert.equal(manifest.version, 'atlas-candidate-hero-scout/v7')
  assert.equal(manifest.deterministicClaim, false)
  assert.equal(manifest.artDirection, 'premium-light-retrofuturist-research-skiff')
  assert.equal(manifest.palette.family, 'porcelain-fog-sky-apricot')
  assert.equal(manifest.palette.bodyLightnessFloor >= 0.62, true)
  assert.deepEqual(manifest.proportions, { length: 1, height: 1, width: 1 })
  assert.ok(manifest.designMetrics.hullLength >= 2.7)
  assert.ok(manifest.designMetrics.hullHeight <= 1.25)
  assert.ok(manifest.designMetrics.hullWidth >= 1.5)
  assert.ok(manifest.designMetrics.lengthToHeight >= 2.4)
  assert.ok(manifest.designMetrics.overallLength >= manifest.designMetrics.hullLength)
  assert.ok(manifest.designMetrics.overallHeight >= manifest.designMetrics.hullHeight)
  assert.ok(manifest.designMetrics.overallWidth >= manifest.designMetrics.hullWidth)
  assert.equal(manifest.derivativeSource.role, 'licensed-mother-asset')
  assert.equal(manifest.derivativeSource.name, 'Folio 2025 default vehicle')
  assert.equal(manifest.derivativeSource.author, 'Bruno Simon')
  assert.equal(manifest.derivativeSource.license, 'MIT')
  assert.equal(manifest.derivativeSource.sourceUrl, 'https://github.com/brunosimon/folio-2025')
  assert.equal(manifest.derivativeSource.attributionRequired, true)
  assert.deepEqual(manifest.derivativeSource.retainedGeometry, [
    'bodyPainted.001',
    'common',
    'energy.001',
    'cellsCage.003',
    'cellsCage.004',
    'cellsCage.005',
    'cellsEnergy.003',
    'cellsEnergy.004',
    'cellsEnergy.005',
    'wheelGuard.001',
  ])
  assert.deepEqual(manifest.derivativeSource.removedVehicleSystems, [
    'wheels',
    'road-wheel-tires',
    'suspension',
    'automotive-headlights',
    'automotive-stop-lights',
    'automotive-blinkers',
  ])
  const [brunoVehicleBytes, brunoLicenseBytes, brunoVisualVehicleBytes] = await Promise.all([
    readFile(brunoVehiclePath),
    readFile(brunoLicensePath),
    readFile(brunoVisualVehiclePath),
  ])
  assert.deepEqual(manifest.derivativeSource.files, {
    vehicle: {
      path: 'assets/source/vendor/bruno-folio-2025/default.glb',
      sha256: sha256(brunoVehicleBytes),
      bytes: brunoVehicleBytes.length,
    },
    visualVehicle: {
      path: 'assets/source/vendor/bruno-folio-2025/VisualVehicle.js',
      sha256: sha256(brunoVisualVehicleBytes),
      bytes: brunoVisualVehicleBytes.length,
    },
    license: {
      path: 'assets/source/vendor/bruno-folio-2025/LICENSE.md',
      sha256: sha256(brunoLicenseBytes),
      bytes: brunoLicenseBytes.length,
    },
  })
  assert.match(brunoLicenseBytes.toString('utf8'), /MIT License/)
  assert.match(brunoLicenseBytes.toString('utf8'), /Copyright \(c\) 2025 Bruno Simon/)
  assert.match(brunoVisualVehicleBytes.toString('utf8'), /export class VisualVehicle/)
  assert.match(brunoVisualVehicleBytes.toString('utf8'), /setWheels\(\)/)
  assert.equal(manifest.artifact.path, 'public/models/atlas-candidate-hero-scout.glb')
  assert.equal(manifest.artifact.bytes, glbBytes.length)
  assert.equal(manifest.artifact.sha256, sha256(glbBytes))
  assert.equal(manifest.source.path, 'assets/source/atlas-candidate-hero-scout.blend')
  assert.equal(
    manifest.authoringScript.path,
    'scripts/build-atlas-premium-hero-skiff.py',
  )
  const [sourceBytes, authoringScriptBytes] = await Promise.all([
    readFile(path.resolve(spikeRoot, manifest.source.path)),
    readFile(path.resolve(spikeRoot, manifest.authoringScript.path)),
  ])
  assert.equal(sourceBytes.length, manifest.source.bytes)
  assert.equal(sha256(sourceBytes), manifest.source.sha256)
  assert.equal(sha256(authoringScriptBytes), manifest.authoringScript.sha256)
  assert.equal(manifest.metrics.meshes >= 30, true)
  assert.equal(manifest.metrics.meshes <= 90, true)
  assert.equal(manifest.metrics.materials >= 8, true)
  assert.equal(manifest.metrics.vertices >= 15_000, true)
  assert.equal(manifest.metrics.vertices <= 180_000, true)
  assert.deepEqual(manifest.primaryForms, [
    'compact-layered-research-hull',
    'short-wide-directional-silhouette',
    'framed-integrated-glass-cockpit',
    'four-corner-attitude-engine-pods',
    'layered-service-panels',
    'single-large-boost-engine',
    'mechanical-service-detail',
  ])
  assert.deepEqual(manifest.motionSystems, [
    'assisted-body-response',
    'propulsion-cluster-gimbal',
    'sequential-dorsal-airbrakes',
    'reactor-energy-sequence',
    'sensor-focus',
    'main-and-boost-exhaust',
    'attitude-thrusters',
  ])
  assert.deepEqual(manifest.coordinateFrame, {
    forward: '+X',
    up: '+Y',
    exhaust: '-X',
    sourceTransform: 'Bruno +X/+Z -> Atlas +X/+Y',
  })

  const document = parseGlbJson(glbBytes) as {
    asset?: { generator?: string }
    nodes?: Array<{
      name?: string
      rotation?: number[]
      translation?: number[]
      mesh?: number
    }>
    meshes?: Array<{
      name?: string
      primitives?: Array<{ attributes?: { POSITION?: number } }>
    }>
    accessors?: Array<{ count?: number; min?: number[]; max?: number[] }>
    materials?: Array<{
      name?: string
      alphaMode?: string
      pbrMetallicRoughness?: { baseColorFactor?: number[] }
    }>
  }
  const nodeNames = new Set((document.nodes ?? []).map((node) => node.name))
  const materialNames = new Set((document.materials ?? []).map((material) => material.name))
  for (const nodeName of [
    'Ship.Root',
    'Ship.Visual',
    'Ship.Motion',
    'Hero.Derivative.Core',
    'Hero.Hull.Detail',
    'Hero.Hull.Primary',
    'Hero.Canopy',
    'Hero.CanopyFrame.Port',
    'Hero.CanopyFrame.Starboard',
    'Hero.Nose.Panel',
    'Hero.ServiceBay.Dorsal',
    'Hero.AttitudePod.Front.Port',
    'Hero.AttitudePod.Front.Starboard',
    'Hero.AttitudePod.Rear.Port',
    'Hero.AttitudePod.Rear.Starboard',
    'Hero.PodStrut.Front.Port',
    'Hero.PodStrut.Front.Starboard',
    'Hero.PodStrut.Rear.Port',
    'Hero.PodStrut.Rear.Starboard',
    'Hero.PodFairing.Front.Port',
    'Hero.PodFairing.Front.Starboard',
    'Hero.PodFairing.Rear.Port',
    'Hero.PodFairing.Rear.Starboard',
    'Hero.MainEngine.Shroud',
    'Hero.MainEngine.Collar.Front',
    'Hero.MainEngine.Collar.Rear',
    'Hero.Propulsion.Cluster',
    'Hero.EngineGimbal.Center',
    'Hero.BoostAnchor',
    'Hero.Nozzle.Top',
    'Hero.Nozzle.Bottom',
    'Hero.Nozzle.Port',
    'Hero.Nozzle.Starboard',
    'Hero.Airbrake.Top',
    'Hero.Airbrake.Bottom',
    'Hero.Sensor',
    'Hero.ReactorCore',
    'Hero.ReactorGlowRing',
    'Hero.NavLight.Port',
    'Hero.NavLight.Starboard',
    'Hero.RCS.Left',
    'Hero.RCS.Right',
  ]) {
    assert.equal(nodeNames.has(nodeName), true, `missing hero node ${nodeName}`)
  }
  const authoredVisual = (document.nodes ?? []).find(
    (node) => node.name === 'Ship.Visual',
  )
  assert.equal(authoredVisual?.rotation, undefined)
  for (const nodeName of [
    'Hero.BoostAnchor',
    'Hero.Nozzle.Top',
    'Hero.Nozzle.Bottom',
    'Hero.Nozzle.Port',
    'Hero.Nozzle.Starboard',
  ]) {
    const node = (document.nodes ?? []).find((candidate) => candidate.name === nodeName)
    assert.equal(
      (node?.translation?.[0] ?? 0) < 0,
      true,
      `${nodeName} must live on the Bruno-derived -X exhaust side`,
    )
  }
  for (const materialName of [
    'Hero.Porcelain',
    'Hero.Pearl',
    'Hero.Titanium',
    'Hero.Accent.Apricot',
    'Hero.Glass.Sky',
    'Hero.Nozzle',
    'Hero.Emissive.Cyan',
    'Hero.Emissive.Apricot',
  ]) {
    assert.equal(materialNames.has(materialName), true, `missing ${materialName}`)
  }
  for (const forbiddenAutomotiveNode of [
    'wheel.006',
    'wheelPainted',
    'wheelGuard.001',
    'wheelSuspension.002',
    'headlights.001',
    'stopLights.001',
    'blinkerLeft.001',
    'blinkerRight.001',
  ]) {
    assert.equal(
      [...nodeNames].some((name) => name?.includes(forbiddenAutomotiveNode)),
      false,
      `${forbiddenAutomotiveNode} must not survive the spacecraft derivative`,
    )
  }
  assert.equal((document.meshes ?? []).length <= 140, true)
  for (const materialName of ['Hero.Porcelain', 'Hero.Pearl']) {
    const material = (document.materials ?? []).find((candidate) => candidate.name === materialName)
    const rgb = material?.pbrMetallicRoughness?.baseColorFactor?.slice(0, 3) ?? []
    assert.equal(rgb.length, 3, `${materialName} must expose a PBR base color`)
    assert.equal(
      rgb.reduce((sum, channel) => sum + channel, 0) / 3 >= 0.45,
      true,
      `${materialName} must stay in the light minimal palette`,
    )
    assert.equal(
      rgb.reduce((sum, channel) => sum + channel, 0) / 3 <= 0.82,
      true,
      `${materialName} must preserve readable panel contrast instead of clipping to white`,
    )
  }
  const fogMaterial = (document.materials ?? []).find(
    (candidate) => candidate.name === 'Hero.FogInset',
  )
  const fogRgb = fogMaterial?.pbrMetallicRoughness?.baseColorFactor?.slice(0, 3) ?? []
  assert.equal(fogRgb.length, 3)
  assert.equal(
    fogRgb.reduce((sum, channel) => sum + channel, 0) / 3 <= 0.42,
    true,
    'service insets must separate the light hull into readable mechanical layers',
  )
  const glassMaterial = (document.materials ?? []).find(
    (candidate) => candidate.name === 'Hero.Glass.Sky',
  )
  const glassRgba = glassMaterial?.pbrMetallicRoughness?.baseColorFactor ?? []
  assert.equal(glassRgba.length, 4)
  assert.ok(glassRgba[2]! > glassRgba[0]!)
  assert.equal(glassRgba[3], 1)
  assert.equal(glassMaterial?.alphaMode ?? 'OPAQUE', 'OPAQUE')

  for (const nodeName of ['Hero.Airbrake.Top', 'Hero.Airbrake.Bottom']) {
    const node = (document.nodes ?? []).find((candidate) => candidate.name === nodeName)
    const mesh = node?.mesh === undefined ? undefined : document.meshes?.[node.mesh]
    const positionAccessor = mesh?.primitives?.[0]?.attributes?.POSITION
    const accessor = positionAccessor === undefined
      ? undefined
      : document.accessors?.[positionAccessor]
    const extents = accessor?.min?.map(
      (minimum, axis) => (accessor.max?.[axis] ?? minimum) - minimum,
    ) ?? []
    assert.equal(extents.length, 3, `${nodeName} must expose measurable geometry`)
    assert.equal(
      Math.max(...extents) <= 0.52,
      true,
      `${nodeName} must remain an integrated control surface, not a primitive billboard`,
    )
    assert.equal(
      Math.min(...extents) <= 0.06,
      true,
      `${nodeName} must remain a thin articulated panel`,
    )
  }

  for (const nodeName of [
    'Hero.PodFairing.Front.Port',
    'Hero.PodFairing.Front.Starboard',
    'Hero.PodFairing.Rear.Port',
    'Hero.PodFairing.Rear.Starboard',
  ]) {
    const node = (document.nodes ?? []).find((candidate) => candidate.name === nodeName)
    const mesh = node?.mesh === undefined ? undefined : document.meshes?.[node.mesh]
    const accessorIndex = mesh?.primitives?.[0]?.attributes?.POSITION
    const accessor = accessorIndex === undefined ? undefined : document.accessors?.[accessorIndex]
    const extents = accessor?.min?.map(
      (minimum, axis) => (accessor.max?.[axis] ?? minimum) - minimum,
    ) ?? []
    assert.equal(extents.length, 3)
    assert.ok(Math.max(...extents) <= 0.9)
    assert.ok(Math.min(...extents) <= 0.45)
  }

  const accessorCount = (meshName: string): number => {
    const mesh = (document.meshes ?? []).find((candidate) => candidate.name === meshName)
    const positionAccessor = mesh?.primitives?.[0]?.attributes?.POSITION
    return positionAccessor === undefined
      ? 0
      : document.accessors?.[positionAccessor]?.count ?? 0
  }
  assert.ok(
    accessorCount('Hero.Hull.Primary') >= 500,
    'licensed mother hull must preserve its resolved painted body layer',
  )
  assert.ok(
    accessorCount('Hero.Canopy') >= 300,
    'canopy must be a continuous integrated loft rather than a primitive sphere',
  )
  assert.ok(
    accessorCount('Hero.Hull.Detail') >= 2_500,
    'licensed mother detail hierarchy must survive browser optimization',
  )
  for (const fairingName of [
    'Hero.PodFairing.Front.Port',
    'Hero.PodFairing.Front.Starboard',
    'Hero.PodFairing.Rear.Port',
    'Hero.PodFairing.Rear.Starboard',
  ]) {
    assert.ok(
      accessorCount(fairingName) >= 300,
      `${fairingName} must reuse the resolved Bruno wheel-guard topology`,
    )
  }
  for (const strutName of [
    'Hero.PodStrut.Front.Port',
    'Hero.PodStrut.Front.Starboard',
    'Hero.PodStrut.Rear.Port',
    'Hero.PodStrut.Rear.Starboard',
  ]) {
    assert.ok(
      accessorCount(strutName) >= 200,
      `${strutName} must remain a resolved low-profile mechanical bridge`,
    )
  }
})
