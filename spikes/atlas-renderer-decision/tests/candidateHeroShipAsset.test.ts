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
  }
  assert.equal(manifest.version, 'atlas-candidate-hero-scout/v2')
  assert.equal(manifest.deterministicClaim, false)
  assert.equal(manifest.artDirection, 'cohesive-lightweight-spaceplane')
  assert.equal(manifest.palette.family, 'porcelain-sky-apricot')
  assert.equal(manifest.palette.bodyLightnessFloor >= 0.58, true)
  assert.equal(manifest.artifact.path, 'public/models/atlas-candidate-hero-scout.glb')
  assert.equal(manifest.artifact.bytes, glbBytes.length)
  assert.equal(manifest.artifact.sha256, sha256(glbBytes))
  assert.equal(manifest.metrics.meshes >= 24, true)
  assert.equal(manifest.metrics.meshes <= 96, true)
  assert.equal(manifest.metrics.materials >= 7, true)
  assert.equal(manifest.metrics.vertices >= 3_000, true)
  assert.deepEqual(manifest.primaryForms, [
    'continuous-lofted-fuselage',
    'sectioned-airfoil-wings',
    'integrated-canopy',
    'tapered-engine-nacelles',
  ])
  assert.deepEqual(manifest.motionSystems, [
    'assisted-body-response',
    'variable-sweep-wings',
    'dual-engine-gimbals',
    'sequential-dorsal-airbrakes',
    'reactor-energy-sequence',
    'sensor-iris',
    'main-and-boost-exhaust',
  ])

  const document = parseGlbJson(glbBytes) as {
    asset?: { generator?: string }
    nodes?: Array<{ name?: string }>
    meshes?: Array<{
      name?: string
      primitives?: Array<{ attributes?: { POSITION?: number } }>
    }>
    accessors?: Array<{ count?: number }>
    materials?: Array<{
      name?: string
      pbrMetallicRoughness?: { baseColorFactor?: number[] }
    }>
  }
  const nodeNames = new Set((document.nodes ?? []).map((node) => node.name))
  const materialNames = new Set((document.materials ?? []).map((material) => material.name))
  for (const nodeName of [
    'Ship.Root',
    'Wing.Left',
    'Wing.Right',
    'Engine.Main.Left',
    'Engine.Main.Right',
    'Hero.Airfoil.Left',
    'Hero.Airfoil.Right',
    'Hero.EngineCore.Left',
    'Hero.EngineCore.Right',
    'Hero.EngineGimbal.Left',
    'Hero.EngineGimbal.Right',
    'Hero.NozzleRing.Left',
    'Hero.NozzleRing.Right',
    'Hero.NozzlePetal.Left.00',
    'Hero.NozzlePetal.Right.07',
    'Hero.ReactorShroud',
    'Hero.DorsalRibbon',
    'Hero.WingPanel.Left',
    'Hero.WingPanel.Right',
    'Hero.TailFin.Left',
    'Hero.TailFin.Right',
    'Hero.Wingtip.Left',
    'Hero.Wingtip.Right',
    'Hero.CanopyFrame.Center',
    'Hero.Sensor.Array',
    'Hero.ReactorCore',
    'Hero.ReactorGlowRing',
    'Hero.ReactorCell.00',
    'Hero.ReactorCell.05',
    'Hero.SensorIris.00',
    'Hero.SensorIris.05',
  ]) {
    assert.equal(nodeNames.has(nodeName), true, `missing hero node ${nodeName}`)
  }
  for (const materialName of [
    'Hero.Ceramic',
    'Hero.Pearl',
    'Hero.Silver',
    'Hero.Accent.Apricot',
    'Hero.Glass',
    'Hero.Nozzle',
    'Hero.Emissive.Cyan',
  ]) {
    assert.equal(materialNames.has(materialName), true, `missing ${materialName}`)
  }
  assert.equal((document.meshes ?? []).length <= 96, true)
  for (const materialName of ['Hero.Ceramic', 'Hero.Pearl', 'Hero.Silver']) {
    const material = (document.materials ?? []).find((candidate) => candidate.name === materialName)
    const rgb = material?.pbrMetallicRoughness?.baseColorFactor?.slice(0, 3) ?? []
    assert.equal(rgb.length, 3, `${materialName} must expose a PBR base color`)
    assert.equal(
      rgb.reduce((sum, channel) => sum + channel, 0) / 3 >= 0.45,
      true,
      `${materialName} must stay in the light minimal palette`,
    )
  }

  const accessorCount = (meshName: string): number => {
    const mesh = (document.meshes ?? []).find((candidate) => candidate.name === meshName)
    const positionAccessor = mesh?.primitives?.[0]?.attributes?.POSITION
    return positionAccessor === undefined
      ? 0
      : document.accessors?.[positionAccessor]?.count ?? 0
  }
  assert.ok(accessorCount('Hull') >= 700, 'main hull must be a continuous authored loft')
  assert.ok(accessorCount('Hero.Airfoil.Left') >= 180, 'left wing must use sectioned airfoil topology')
  assert.ok(accessorCount('Hero.Airfoil.Right') >= 180, 'right wing must use sectioned airfoil topology')
  assert.ok(accessorCount('Canopy') >= 250, 'canopy must be an integrated curved form')
})
