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
    metrics: { meshes: number; materials: number; vertices: number; softenedMeshes: number }
  }
  assert.equal(manifest.version, 'atlas-candidate-hero-scout/v1')
  assert.equal(manifest.deterministicClaim, false)
  assert.equal(manifest.artDirection, 'soft-minimal-pastel-spacecraft')
  assert.equal(manifest.palette.family, 'ivory-mist-coral')
  assert.equal(manifest.palette.bodyLightnessFloor >= 0.55, true)
  assert.equal(manifest.artifact.path, 'public/models/atlas-candidate-hero-scout.glb')
  assert.equal(manifest.artifact.bytes, glbBytes.length)
  assert.equal(manifest.artifact.sha256, sha256(glbBytes))
  assert.equal(manifest.metrics.meshes >= 80, true)
  assert.equal(manifest.metrics.materials >= 8, true)
  assert.equal(manifest.metrics.vertices >= 20_000, true)
  assert.equal(manifest.metrics.softenedMeshes >= 20, true)

  const document = parseGlbJson(glbBytes) as {
    asset?: { generator?: string }
    nodes?: Array<{ name?: string }>
    meshes?: unknown[]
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
    'Hero.WingBlade.Left',
    'Hero.WingBlade.Right',
    'Hero.EngineCore.Left',
    'Hero.EngineCore.Right',
    'Hero.EngineGimbal.Left',
    'Hero.EngineGimbal.Right',
    'Hero.NozzleRing.Left',
    'Hero.NozzleRing.Right',
    'Hero.Wingtip.Left',
    'Hero.Wingtip.Right',
    'Hero.CanopyFrame.Center',
    'Hero.Sensor.Array',
    'Hero.HullPlate.Dorsal.00',
    'Hero.HullBelt.Left',
    'Hero.RearBulkhead',
    'Hero.ReactorCore',
    'Hero.ReactorDome',
    'Hero.ReactorGlowRing',
    'Hero.RearVane.00',
  ]) {
    assert.equal(nodeNames.has(nodeName), true, `missing hero node ${nodeName}`)
  }
  for (const materialName of [
    'Hero.Ceramic',
    'Hero.Graphite',
    'Hero.Carbon',
    'Hero.Accent.Orange',
    'Hero.Glass',
    'Hero.Nozzle',
    'Hero.Emissive.Cyan',
    'Hero.Emissive.Warm',
  ]) {
    assert.equal(materialNames.has(materialName), true, `missing ${materialName}`)
  }
  assert.equal((document.meshes ?? []).length >= 80, true)
  for (const materialName of ['Hero.Ceramic', 'Hero.Graphite', 'Hero.Carbon']) {
    const material = (document.materials ?? []).find((candidate) => candidate.name === materialName)
    const rgb = material?.pbrMetallicRoughness?.baseColorFactor?.slice(0, 3) ?? []
    assert.equal(rgb.length, 3, `${materialName} must expose a PBR base color`)
    assert.equal(
      rgb.reduce((sum, channel) => sum + channel, 0) / 3 >= 0.55,
      true,
      `${materialName} must stay in the light minimal palette`,
    )
  }
})
