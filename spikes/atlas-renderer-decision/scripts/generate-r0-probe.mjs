import { createWriteStream, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    count: { type: 'string' },
    output: { type: 'string' },
  },
})

const count = Number.parseInt(values.count ?? '', 10)
if (!Number.isSafeInteger(count) || count <= 0 || count % 4 !== 0) {
  throw new Error('count must be a positive integer divisible by four')
}
if (!values.output) throw new Error('output path is required')

const outputPath = resolve(values.output)
mkdirSync(dirname(outputPath), { recursive: true })

const properties = [
  'x',
  'y',
  'z',
  'nx',
  'ny',
  'nz',
  'f_dc_0',
  'f_dc_1',
  'f_dc_2',
  'opacity',
  'scale_0',
  'scale_1',
  'scale_2',
  'rot_0',
  'rot_1',
  'rot_2',
  'rot_3',
]

const header = [
  'ply',
  'format binary_little_endian 1.0',
  'comment deterministic Atlas Gate R0 probe-only asset',
  `element vertex ${count}`,
  ...properties.map((property) => `property float ${property}`),
  'end_header',
  '',
].join('\n')

const stream = createWriteStream(outputPath)
stream.write(Buffer.from(header, 'ascii'))

const clusters = [
  { x: -1.5, y: -0.7, z: -0.8, color: [0.8, 0.15, 0.1] },
  { x: 1.4, y: -0.5, z: -0.2, color: [0.1, 0.7, 0.2] },
  { x: -0.8, y: 1.2, z: 0.5, color: [0.12, 0.3, 0.9] },
  { x: 1.1, y: 1.0, z: 1.0, color: [0.85, 0.65, 0.12] },
]

const perCluster = count / clusters.length
const floatsPerVertex = properties.length
const verticesPerChunk = 4096
const bytesPerVertex = floatsPerVertex * Float32Array.BYTES_PER_ELEMENT

for (let first = 0; first < count; first += verticesPerChunk) {
  const chunkCount = Math.min(verticesPerChunk, count - first)
  const buffer = Buffer.allocUnsafe(chunkCount * bytesPerVertex)
  for (let local = 0; local < chunkCount; local += 1) {
    const index = first + local
    const clusterIndex = Math.floor(index / perCluster)
    const cluster = clusters[clusterIndex]
    const inCluster = index % perCluster
    const ix = inCluster % 64
    const iy = Math.floor(inCluster / 64) % 32
    const iz = Math.floor(inCluster / (64 * 32)) % 32
    const jitter = Math.sin(index * 12.9898) * 0.0025
    const valuesForVertex = [
      cluster.x + (ix / 63 - 0.5) * 1.2 + jitter,
      cluster.y + (iy / 31 - 0.5) * 0.8 - jitter,
      cluster.z + (iz / 31 - 0.5) * 0.9 + jitter * 0.5,
      0,
      0,
      0,
      cluster.color[0],
      cluster.color[1],
      cluster.color[2],
      2.2,
      -4.7,
      -4.7,
      -4.7,
      1,
      0,
      0,
      0,
    ]
    const byteOffset = local * bytesPerVertex
    valuesForVertex.forEach((value, propertyIndex) => {
      buffer.writeFloatLE(
        value,
        byteOffset + propertyIndex * Float32Array.BYTES_PER_ELEMENT,
      )
    })
  }
  if (!stream.write(buffer)) {
    await new Promise((resolveDrain) => stream.once('drain', resolveDrain))
  }
}

await new Promise((resolveFinish, reject) => {
  stream.once('error', reject)
  stream.end(resolveFinish)
})

console.log(`Generated ${count} deterministic splats at ${outputPath}`)
