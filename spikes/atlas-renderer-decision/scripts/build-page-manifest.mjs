import { createHash } from 'node:crypto'
import {
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    root: { type: 'string' },
    'final-mesh': { type: 'string' },
    source: { type: 'string' },
  },
})

if (!values.root || !values['final-mesh']) {
  throw new Error('build-page-manifest requires --root and --final-mesh')
}

const repositoryRoot = resolve(
  fileURLToPath(new URL('../../..', import.meta.url)),
)
const root = resolve(values.root)
const finalMesh = resolve(values['final-mesh'])
const source = resolve(
  values.source ??
    'spikes/atlas-renderer-decision/assets/source/navigation-relic.blend',
)
const output = resolve(root, 'page-manifest.json')
const sha256 = (path) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')
const pageUrl = (path) =>
  `/mesh-pages/navigation-relic/${basename(path)}`
const modelUrl = (path) => `/models/${basename(path)}`

function glbJson(path) {
  const bytes = readFileSync(path)
  if (bytes.toString('ascii', 0, 4) !== 'glTF') {
    throw new Error(`${basename(path)} does not have GLB magic`)
  }
  const jsonLength = bytes.readUInt32LE(12)
  const jsonType = bytes.toString('ascii', 16, 20)
  if (jsonType !== 'JSON') {
    throw new Error(`${basename(path)} has no JSON chunk`)
  }
  return JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength).trim())
}

function glbDecodedBytes(path) {
  const json = glbJson(path)
  return (json.buffers ?? []).reduce(
    (sum, buffer) => sum + buffer.byteLength,
    0,
  )
}

function glbNodes(path) {
  return (glbJson(path).nodes ?? [])
    .map((node) => node.name)
    .filter(Boolean)
    .sort()
}

function ktxInfo(path) {
  const bytes = readFileSync(path)
  const magic = bytes.subarray(0, 12).toString('hex')
  if (magic !== 'ab4b5458203230bb0d0a1a0a') {
    throw new Error(`${basename(path)} does not have KTX2 magic`)
  }
  const width = bytes.readUInt32LE(20)
  const height = bytes.readUInt32LE(24)
  const layers = Math.max(1, bytes.readUInt32LE(32))
  const levels = Math.max(1, bytes.readUInt32LE(40))
  let decodedBytes = 0
  for (let level = 0; level < levels; level += 1) {
    const levelWidth = Math.max(1, width >> level)
    const levelHeight = Math.max(1, height >> level)
    decodedBytes +=
      Math.ceil(levelWidth / 4) *
      Math.ceil(levelHeight / 4) *
      16 *
      layers
  }
  return { width, height, layers, levels, decodedBytes }
}

const definitions = [
  {
    id: 'relic-coarse',
    file: 'coarse.glb',
    kind: 'coarse-mesh',
    dependencies: [],
    threshold: 0.005,
    role: 'recognizable station silhouette, Hub, rings, docking bay, and lights',
  },
  {
    id: 'relic-geometry-1',
    file: 'geometry-1.glb',
    kind: 'geometry-refinement',
    dependencies: ['relic-coarse'],
    threshold: 0.025,
    role: 'primary trusses, armor panels, and radiator fins',
  },
  {
    id: 'relic-geometry-2',
    file: 'geometry-2.glb',
    kind: 'geometry-refinement',
    dependencies: ['relic-coarse', 'relic-geometry-1'],
    threshold: 0.08,
    role: 'service modules, antennae, rails, and close detail',
  },
  {
    id: 'relic-material-coarse',
    file: 'material-coarse.ktx2',
    kind: 'material-refinement',
    dependencies: ['relic-coarse'],
    threshold: 0.012,
    role: 'coarse four-layer PBR identity',
  },
  {
    id: 'relic-material-medium',
    file: 'material-medium.ktx2',
    kind: 'material-refinement',
    dependencies: ['relic-material-coarse', 'relic-geometry-1'],
    threshold: 0.04,
    role: 'medium four-layer PBR refinement',
  },
  {
    id: 'relic-material-fine',
    file: 'material-fine.ktx2',
    kind: 'material-refinement',
    dependencies: [
      'relic-material-coarse',
      'relic-material-medium',
      'relic-geometry-2',
    ],
    threshold: 0.12,
    role: 'final four-layer PBR refinement',
  },
]

const pages = definitions.map((definition) => {
  const path = resolve(root, definition.file)
  const bytes = statSync(path).size
  const isGlb = path.toLowerCase().endsWith('.glb')
  const ktx = isGlb ? undefined : ktxInfo(path)
  return {
    id: definition.id,
    kind: definition.kind,
    url: pageUrl(path),
    bytes,
    randomAccess: {
      protocol: 'http-range',
      byteRange: [0, bytes - 1],
      abortable: true,
    },
    sha256: sha256(path),
    decodedBytes: isGlb ? glbDecodedBytes(path) : ktx.decodedBytes,
    dependencies: definition.dependencies,
    projectedScreenContributionThreshold: definition.threshold,
    refinementRole: definition.role,
    ...(isGlb
      ? { nodeNames: glbNodes(path) }
      : {
          dimensions: [ktx.width, ktx.height],
          layers: ktx.layers,
          mipLevels: ktx.levels,
          materialLayerOrder: ['baseColor', 'normal', 'orm', 'emissive'],
          transferFunction: 'linear; shader decodes color layers explicitly',
        }),
  }
})

const finalNodes = glbNodes(finalMesh)
const pageNodes = new Set(
  pages
    .filter((page) => Array.isArray(page.nodeNames))
    .flatMap((page) => page.nodeNames),
)
const missingFromFinal = [...pageNodes].filter(
  (node) => !finalNodes.includes(node),
)
if (missingFromFinal.length > 0) {
  throw new Error(
    `Page nodes missing from final reference: ${missingFromFinal.join(', ')}`,
  )
}

const manifest = {
  version: 1,
  assetSet: 'atlas-first-release-webgpu-mesh',
  candidate: 'webgpu-mesh',
  sourceDesign: {
    path: relative(repositoryRoot, source).replaceAll('\\', '/'),
    sha256: sha256(source),
    coordinateSystem: 'right-handed-y-up-meters',
  },
  finalReference: {
    url: modelUrl(finalMesh),
    bytes: statSync(finalMesh).size,
    sha256: sha256(finalMesh),
    nodeNames: finalNodes,
  },
  refinementOrder: [
    'relic-coarse',
    'relic-material-coarse',
    'relic-geometry-1',
    'relic-material-medium',
    'relic-geometry-2',
    'relic-material-fine',
  ],
  pages,
  fullyRefinedStructuralMatch: {
    pageNodesSubsetOfFinal: true,
    finalReferenceNodeCount: finalNodes.length,
    combinedPageNodeCount: pageNodes.size,
  },
}

writeFileSync(output, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
console.log(
  JSON.stringify({
    output,
    sha256: sha256(output),
    pageCount: pages.length,
  }),
)
