import { createHash } from 'node:crypto'
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import sharp from 'sharp'

const { values } = parseArgs({
  options: {
    blender: { type: 'string' },
    ship: { type: 'string' },
    relic: { type: 'string' },
    pages: { type: 'string' },
    collider: { type: 'string' },
    source: { type: 'string' },
    output: { type: 'string' },
  },
})

for (const option of [
  'blender',
  'ship',
  'relic',
  'pages',
  'collider',
  'source',
  'output',
]) {
  if (!values[option]) {
    throw new Error(`render-asset-review requires --${option}`)
  }
}

const repositoryRoot = resolve(
  fileURLToPath(new URL('../../..', import.meta.url)),
)
const blender = resolve(values.blender)
const ship = resolve(values.ship)
const relic = resolve(values.relic)
const pages = resolve(values.pages)
const collider = resolve(values.collider)
const source = resolve(values.source)
const output = resolve(values.output)
const reviewScript = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision/scripts/render-asset-review.py',
)
const sha256 = (path) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')

if (!output.startsWith(resolve(repositoryRoot, 'output'))) {
  throw new Error('Review output must remain under repository output/')
}
rmSync(output, { recursive: true, force: true })
mkdirSync(output, { recursive: true })

const result = spawnSync(
  blender,
  [
    '--background',
    '--factory-startup',
    '--python',
    reviewScript,
    '--',
    '--ship',
    ship,
    '--relic',
    relic,
    '--coarse',
    resolve(pages, 'coarse.glb'),
    '--geometry-1',
    resolve(pages, 'geometry-1.glb'),
    '--geometry-2',
    resolve(pages, 'geometry-2.glb'),
    '--collider',
    collider,
    '--source',
    source,
    '--output',
    output,
  ],
  {
    cwd: repositoryRoot,
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 32 * 1024 * 1024,
  },
)
if (result.status !== 0) {
  throw new Error(
    `Blender review render failed (${result.status})\n${result.stdout}\n${result.stderr}`,
  )
}

async function contactSheet(prefix, destination) {
  const files = readdirSync(output)
    .filter((name) => name.startsWith(prefix) && name.endsWith('.png'))
    .sort()
  if (files.length !== 8) {
    throw new Error(`${prefix} expected 8 frames, got ${files.length}`)
  }
  const tile = 512
  const composites = await Promise.all(
    files.map(async (name, index) => ({
      input: await sharp(resolve(output, name))
        .resize(tile, tile, { fit: 'contain', background: '#000000' })
        .png()
        .toBuffer(),
      left: (index % 4) * tile,
      top: Math.floor(index / 4) * tile,
    })),
  )
  await sharp({
    create: {
      width: tile * 4,
      height: tile * 2,
      channels: 4,
      background: '#000000',
    },
  })
    .composite(composites)
    .png()
    .toFile(resolve(output, destination))
}

async function sideBySide(leftName, rightName, destination) {
  const tile = 768
  const left = await sharp(resolve(output, leftName))
    .resize(tile, tile, { fit: 'contain', background: '#000000' })
    .png()
    .toBuffer()
  const right = await sharp(resolve(output, rightName))
    .resize(tile, tile, { fit: 'contain', background: '#000000' })
    .png()
    .toBuffer()
  await sharp({
    create: {
      width: tile * 2,
      height: tile,
      channels: 4,
      background: '#000000',
    },
  })
    .composite([
      { input: left, left: 0, top: 0 },
      { input: right, left: tile, top: 0 },
    ])
    .png()
    .toFile(resolve(output, destination))
}

await contactSheet('ship-turntable-', 'ship-turntable.png')
await contactSheet('station-turntable-', 'station-turntable.png')
await sideBySide(
  'station-fully-refined-pages.png',
  'station-final-reference.png',
  'station-pages-vs-final.png',
)
await sideBySide(
  'station-material-coarse.png',
  'station-material-fine.png',
  'station-material-refinement.png',
)

const captures = Object.fromEntries(
  readdirSync(output)
    .filter((name) => name.endsWith('.png'))
    .sort()
    .map((name) => {
      const path = resolve(output, name)
      return [
        name,
        {
          bytes: statSync(path).size,
          sha256: sha256(path),
        },
      ]
    }),
)
const evidence = {
  version: 1,
  renderer: 'Blender 4.5.11 LTS / EEVEE Next',
  background: 'true-black',
  lighting: 'fixed Atlas stellar key/fill/rim',
  sourceAssetHashes: {
    ship: sha256(ship),
    relic: sha256(relic),
    collider: sha256(collider),
    coarse: sha256(resolve(pages, 'coarse.glb')),
    geometry1: sha256(resolve(pages, 'geometry-1.glb')),
    geometry2: sha256(resolve(pages, 'geometry-2.glb')),
  },
  captures,
}
const manifest = resolve(output, 'review-captures.json')
writeFileSync(manifest, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8')
console.log(
  JSON.stringify({
    output,
    captures: Object.keys(captures).length,
    evidenceSha256: sha256(manifest),
  }),
)
