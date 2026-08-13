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
const vendorArchivePath = path.join(
  spikeRoot,
  'assets',
  'source',
  'vendor',
  '4060b-spaceship',
  'spaceship-pbrt-v4.zip',
)
const vendorLicensePath = path.join(
  spikeRoot,
  'assets',
  'source',
  'vendor',
  '4060b-spaceship',
  'LICENSE.txt',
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
    primaryForms: string[]
    motionSystems: string[]
    metrics: { meshes: number; materials: number; vertices: number }
    vendorSource: {
      name: string
      author: string
      license: string
      sourceUrl: string
      conversionUrl: string
      archive: { path: string; sha256: string; bytes: number }
      retainedMeshes: number
      discardedMeshes: string[]
    }
  }
  assert.equal(manifest.version, 'atlas-candidate-hero-scout/v3')
  assert.equal(manifest.deterministicClaim, false)
  assert.equal(manifest.artDirection, 'premium-light-retrofuturist-research-skiff')
  assert.equal(manifest.palette.family, 'porcelain-fog-sky-apricot')
  assert.equal(manifest.palette.bodyLightnessFloor >= 0.62, true)
  assert.deepEqual(manifest.vendorSource, {
    name: '4060.b Spaceship',
    author: 'thecali',
    license: 'CC0-1.0',
    sourceUrl: 'https://blendswap.com/blend/13489',
    conversionUrl:
      'https://benedikt-bitterli.me/resources/pbrt-v4/spaceship.zip',
    archive: {
      path: 'assets/source/vendor/4060b-spaceship/spaceship-pbrt-v4.zip',
      sha256: '068c8ba17bd956723fa6fedc6ddcb9020c59367ab1749e4089371520e9ebe5fc',
      bytes: 9_937_028,
    },
    retainedMeshes: 76,
    discardedMeshes: [
      'Mesh002',
      'Mesh003',
      'Mesh004',
      'Mesh005',
      'Mesh006',
      'Mesh008',
      'Mesh014',
      'Mesh032',
      'Mesh037',
      'Mesh045',
      'Mesh049',
      'Mesh050',
    ],
  })
  const [vendorArchiveBytes, vendorLicense] = await Promise.all([
    readFile(vendorArchivePath),
    readFile(vendorLicensePath, 'utf8'),
  ])
  assert.equal(vendorArchiveBytes.length, manifest.vendorSource.archive.bytes)
  assert.equal(sha256(vendorArchiveBytes), manifest.vendorSource.archive.sha256)
  assert.match(vendorLicense, /4060\.b Spaceship/i)
  assert.match(vendorLicense, /thecali/i)
  assert.match(vendorLicense, /CC0/i)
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
  assert.equal(manifest.metrics.meshes >= 80, true)
  assert.equal(manifest.metrics.meshes <= 140, true)
  assert.equal(manifest.metrics.materials >= 8, true)
  assert.equal(manifest.metrics.vertices >= 180_000, true)
  assert.equal(manifest.metrics.vertices <= 420_000, true)
  assert.deepEqual(manifest.primaryForms, [
    'professionally-authored-retrofuturist-hull',
    'continuous-bubble-canopy',
    'radial-propulsion-cluster',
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
      pbrMetallicRoughness?: { baseColorFactor?: number[] }
    }>
  }
  const nodeNames = new Set((document.nodes ?? []).map((node) => node.name))
  const materialNames = new Set((document.materials ?? []).map((material) => material.name))
  for (const nodeName of [
    'Ship.Root',
    'Ship.Visual',
    'Ship.Motion',
    'Hero.Hull.Detail',
    'Hero.Canopy',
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
      (node?.translation?.[0] ?? 0) > 0,
      true,
      `${nodeName} must live on the authored +X exhaust side`,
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
  for (const removedNode of manifest.vendorSource.discardedMeshes.map(
    (name) => `Hero.Vendor.${name}`,
  )) {
    assert.equal(nodeNames.has(removedNode), false, `${removedNode} breaks the compact silhouette`)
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
  assert.ok(glassRgba[3]! >= 0.68 && glassRgba[3]! <= 0.9)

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

  const accessorCount = (meshName: string): number => {
    const mesh = (document.meshes ?? []).find((candidate) => candidate.name === meshName)
    const positionAccessor = mesh?.primitives?.[0]?.attributes?.POSITION
    return positionAccessor === undefined
      ? 0
      : document.accessors?.[positionAccessor]?.count ?? 0
  }
  assert.ok(
    accessorCount('Hero.Vendor.Mesh056') >= 5_000,
    'main pressure hull must retain the professionally authored curved topology',
  )
  assert.ok(
    accessorCount('Hero.Canopy') >= 5_000,
    'canopy must retain the continuous high-resolution bubble form',
  )
  assert.ok(
    accessorCount('Hero.Vendor.Mesh066') >= 20_000,
    'propulsion and service detail must survive browser optimization',
  )
})
