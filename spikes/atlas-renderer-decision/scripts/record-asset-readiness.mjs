import { createHash } from 'node:crypto'
import { readFileSync, statSync, writeFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { Box3, Matrix4, Quaternion, Vector3 } from 'three'
import {
  deriveAssetReadinessState,
} from './asset-readiness-state.mjs'
import { isValidIso8601 } from '../src/contracts/strictIso8601.ts'

const { values } = parseArgs({
  options: {
    r0: { type: 'string' },
    assets: { type: 'string' },
    toolchain: { type: 'string' },
    captures: { type: 'string' },
    reproducibility: { type: 'string' },
    review: { type: 'string' },
    'surface-review': { type: 'string' },
    'surface-evidence': { type: 'string' },
    'surface-approval': { type: 'string' },
    output: { type: 'string' },
    approval: { type: 'string' },
  },
})

for (const [option, description] of [
  ['r0', '<path to the Gate R0 report>'],
  ['assets', '<path to the generated Space asset root>'],
  ['toolchain', '<path to the Space toolchain evidence>'],
  ['captures', '<path to the Space review capture manifest>'],
  ['reproducibility', '<path to the Space reproducibility evidence>'],
  ['review', '<path to the Space review document>'],
  ['surface-review', '<path to the Surface review document>'],
  ['output', '<path to asset-readiness.json>'],
]) {
  if (!values[option]) {
    throw new Error(
      `record-asset-readiness requires --${option} ${description}`,
    )
  }
}

const repositoryRoot = resolve(
  fileURLToPath(new URL('../../..', import.meta.url)),
)
const r0Path = resolve(values.r0)
const assetRoot = resolve(values.assets)
const toolchainPath = resolve(values.toolchain)
const captureManifestPath = resolve(values.captures)
const reproducibilityPath = resolve(values.reproducibility)
const reviewPath = resolve(values.review)
const surfaceReviewPath = resolve(values['surface-review'])
const outputPath = resolve(values.output)
const provenancePath = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision/assets/source/provenance.json',
)
const sha256 = (path) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')
const repositoryPath = (path) =>
  relative(repositoryRoot, path).replaceAll('\\', '/')
const json = (path) => JSON.parse(readFileSync(path, 'utf8'))
const SHA256_PATTERN = /^[a-f0-9]{64}$/

function computeAssetSetSha256(assets) {
  return createHash('sha256')
    .update(
      JSON.stringify(
        assets.map(({ id, sha256: outputSha256 }) => ({
          id,
          sha256: outputSha256,
        })),
      ),
    )
    .digest('hex')
}

function readApproval(path) {
  if (!path) {
    return {
      approved: false,
      reviewer: '',
      reviewedAt: '',
    }
  }
  const supplied = json(resolve(path))
  if (
    supplied.approved !== true ||
    typeof supplied.reviewer !== 'string' ||
    supplied.reviewer.length === 0 ||
    !isValidIso8601(supplied.reviewedAt)
  ) {
    throw new Error('Approval evidence is incomplete')
  }
  return supplied
}

function validateRecordedSurfaceAsset(asset) {
  const source = resolve(repositoryRoot, asset.sourcePath)
  const output = resolve(repositoryRoot, asset.outputPath)
  if (
    !SHA256_PATTERN.test(asset.sourceSha256) ||
    !SHA256_PATTERN.test(asset.sha256) ||
    sha256(source) !== asset.sourceSha256 ||
    sha256(output) !== asset.sha256 ||
    statSync(output).size !== asset.bytes ||
    asset.bytes < 1 ||
    asset.bytes > asset.maxBytes ||
    !asset.license ||
    !Array.isArray(asset.toolchain) ||
    asset.toolchain.length === 0
  ) {
    throw new Error(`Surface asset evidence is invalid: ${asset.id}`)
  }
}

function glbJson(path) {
  const bytes = readFileSync(path)
  if (
    bytes.toString('ascii', 0, 4) !== 'glTF' ||
    bytes.readUInt32LE(4) !== 2 ||
    bytes.readUInt32LE(8) !== bytes.length
  ) {
    throw new Error(`${repositoryPath(path)} is not a valid GLB 2.0 file`)
  }
  const jsonLength = bytes.readUInt32LE(12)
  if (bytes.toString('ascii', 16, 20) !== 'JSON') {
    throw new Error(`${repositoryPath(path)} has no GLB JSON chunk`)
  }
  return JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength).trim())
}

function glbBounds(path) {
  const document = glbJson(path)
  const bounds = new Box3()
  const identity = new Matrix4()

  function visit(nodeIndex, parentMatrix) {
    const node = document.nodes[nodeIndex]
    const local = new Matrix4()
    if (node.matrix) {
      local.fromArray(node.matrix)
    } else {
      local.compose(
        new Vector3(...(node.translation ?? [0, 0, 0])),
        new Quaternion(...(node.rotation ?? [0, 0, 0, 1])),
        new Vector3(...(node.scale ?? [1, 1, 1])),
      )
    }
    const world = parentMatrix.clone().multiply(local)
    if (node.mesh !== undefined) {
      for (const primitive of document.meshes[node.mesh].primitives) {
        const accessor =
          document.accessors[primitive.attributes.POSITION]
        if (!accessor.min || !accessor.max) {
          throw new Error(
            `${repositoryPath(path)} POSITION accessor has no bounds`,
          )
        }
        for (const x of [accessor.min[0], accessor.max[0]]) {
          for (const y of [accessor.min[1], accessor.max[1]]) {
            for (const z of [accessor.min[2], accessor.max[2]]) {
              bounds.expandByPoint(
                new Vector3(x, y, z).applyMatrix4(world),
              )
            }
          }
        }
      }
    }
    for (const child of node.children ?? []) {
      visit(child, world)
    }
  }

  const scene = document.scenes[document.scene ?? 0]
  for (const rootNode of scene.nodes ?? []) {
    visit(rootNode, identity)
  }
  if (bounds.isEmpty()) {
    throw new Error(`${repositoryPath(path)} has no mesh bounds`)
  }
  return bounds.getSize(new Vector3()).toArray().map((value) =>
    Number(value.toFixed(5)),
  )
}

const r0 = json(r0Path)
if (
  r0.status !== 'evaluated' ||
  r0.allRequiredCapabilitiesConfirmed !== false
) {
  throw new Error(
    'Asset Readiness requires the evaluated R0 WebGPU-only eligible set',
  )
}
const toolchain = json(toolchainPath)
const provenance = json(provenancePath)
const pageManifestPath = resolve(
  assetRoot,
  'mesh-pages/navigation-relic/page-manifest.json',
)
const pageManifest = json(pageManifestPath)
const sourceByPath = new Map(
  provenance.sources.map((source) => [source.path, source]),
)
const sourceRoot =
  'spikes/atlas-renderer-decision/assets/source'
const shipSource = `${sourceRoot}/atlas-scout.blend`
const relicSource = `${sourceRoot}/navigation-relic.blend`
const shipPath = resolve(assetRoot, 'models/atlas-spike-scout.glb')
const relicPath = resolve(assetRoot, 'models/navigation-relic-final.glb')
const colliderPath = resolve(
  assetRoot,
  'models/navigation-relic-collider.glb',
)
const pagesRoot = resolve(assetRoot, 'mesh-pages/navigation-relic')
const shipBounds = glbBounds(shipPath)
const relicBounds = glbBounds(relicPath)

function source(path) {
  const record = sourceByPath.get(path)
  if (!record) {
    throw new Error(`Source provenance is missing ${path}`)
  }
  const absolute = resolve(repositoryRoot, path)
  if (sha256(absolute) !== record.sha256) {
    throw new Error(`Source hash does not match provenance: ${path}`)
  }
  return record
}

const blenderTool = {
  name: toolchain.tools.blender.name,
  version: toolchain.tools.blender.expectedVersion,
  command: toolchain.deterministicCommands.ship,
}
const relicTool = {
  name: toolchain.tools.blender.name,
  version: toolchain.tools.blender.expectedVersion,
  command: toolchain.deterministicCommands.relic,
}
const materialTool = {
  name: toolchain.tools.toktx.name,
  version: toolchain.tools.toktx.expectedVersion,
}
const manifestTool = {
  name: toolchain.tools.node.name,
  version: toolchain.tools.node.versionOutput,
  command: toolchain.deterministicCommands.manifest,
}
const license = {
  id: provenance.license.id,
  source: provenance.license.source,
  author: provenance.author,
}
const shipNodes = [
  'Ship.Root',
  'Hull',
  'Canopy',
  'Engine.Main.Left',
  'Engine.Main.Right',
  'RCS.Pitch.Up',
  'RCS.Pitch.Down',
  'RCS.Yaw.Left',
  'RCS.Yaw.Right',
  'RCS.Roll.Left',
  'RCS.Roll.Right',
  'Collision.Hull',
  'Camera.ChaseAnchor',
  'Camera.LookAnchor',
]
const stationNodes = [
  'Station.Root',
  'Station.Hub',
  'Station.Ring.Inner',
  'Station.Ring.Outer',
  'Station.DockingLights',
  'Station.DockingBay',
  'Safety.Approach',
  'Navigation.Docking',
]
const colliderNodes = [
  'Station.Hub',
  'Station.Ring.Inner',
  'Station.Ring.Outer',
  'Station.DockingBay',
  'Safety.Approach',
  'Navigation.Docking',
]
const pbrLayers = [
  'baseColor',
  'normal',
  'metalness',
  'roughness',
  'emissive',
]

function asset({
  id,
  kind,
  sourcePath,
  output,
  maxBytes,
  boundsMeters,
  requiredNodes = [],
  materialLayers = [],
  tools,
}) {
  const sourceRecord = source(sourcePath)
  return {
    id,
    purpose: 'atlas-first-release-r1',
    candidate: 'webgpu-mesh',
    kind,
    sourcePath,
    sourceSha256: sourceRecord.sha256,
    outputPath: repositoryPath(output),
    sha256: sha256(output),
    bytes: statSync(output).size,
    maxBytes,
    boundsMeters,
    requiredNodes,
    materialLayers,
    license,
    toolchain: tools,
  }
}

function materialToolFor(sourcePath, output) {
  return {
    ...materialTool,
    command:
      `toktx --t2 --encode uastc --threads 1 --genmipmap ` +
      `${repositoryPath(output).replace('spikes/atlas-renderer-decision/', '')} ` +
      `${sourcePath.replace('spikes/atlas-renderer-decision/', '')}`,
  }
}

const MiB = 1024 * 1024
const assets = [
  asset({
    id: 'atlas-scout-final',
    kind: 'pbr-ship',
    sourcePath: shipSource,
    output: shipPath,
    maxBytes: 30 * MiB,
    boundsMeters: shipBounds,
    requiredNodes: shipNodes,
    materialLayers: pbrLayers,
    tools: [blenderTool],
  }),
  asset({
    id: 'navigation-relic-final',
    kind: 'final-relic-mesh',
    sourcePath: relicSource,
    output: relicPath,
    maxBytes: 64 * MiB,
    boundsMeters: relicBounds,
    requiredNodes: stationNodes,
    materialLayers: pbrLayers,
    tools: [relicTool],
  }),
  asset({
    id: 'navigation-relic-coarse',
    kind: 'coarse-mesh-page',
    sourcePath: relicSource,
    output: resolve(pagesRoot, 'coarse.glb'),
    maxBytes: 2 * MiB,
    boundsMeters: relicBounds,
    requiredNodes: stationNodes,
    materialLayers: pbrLayers,
    tools: [relicTool],
  }),
  ...['geometry-1', 'geometry-2'].map((level) =>
    asset({
      id: `navigation-relic-${level}`,
      kind: 'geometry-refinement-page',
      sourcePath: relicSource,
      output: resolve(pagesRoot, `${level}.glb`),
      maxBytes: 16 * MiB,
      boundsMeters: relicBounds,
      materialLayers: pbrLayers,
      tools: [relicTool],
    }),
  ),
  ...['coarse', 'medium', 'fine'].map((level) => {
    const sourcePath =
      `${sourceRoot}/navigation-relic-material-${level}.png`
    const output = resolve(pagesRoot, `material-${level}.ktx2`)
    return asset({
      id: `navigation-relic-material-${level}`,
      kind: 'material-refinement-page',
      sourcePath,
      output,
      maxBytes: 48 * MiB,
      boundsMeters: relicBounds,
      materialLayers: pbrLayers,
      tools: [materialToolFor(sourcePath, output)],
    })
  }),
  asset({
    id: 'navigation-relic-page-manifest',
    kind: 'renderer-neutral-page-manifest',
    sourcePath: relicSource,
    output: pageManifestPath,
    maxBytes: 1 * MiB,
    boundsMeters: relicBounds,
    requiredNodes: stationNodes,
    materialLayers: pbrLayers,
    tools: [manifestTool],
  }),
  asset({
    id: 'navigation-relic-collider',
    kind: 'rapier-collider',
    sourcePath: relicSource,
    output: colliderPath,
    maxBytes: 2 * MiB,
    boundsMeters: glbBounds(colliderPath),
    requiredNodes: colliderNodes,
    materialLayers: [],
    tools: [relicTool],
  }),
]

if (
  pageManifest.sourceDesign.sha256 !== source(relicSource).sha256 ||
  pageManifest.finalReference.sha256 !== sha256(relicPath)
) {
  throw new Error('Page manifest does not link to the current relic source')
}

const assetSetSha256 = computeAssetSetSha256(assets)
const approval = readApproval(values.approval)
const surfaceApproval = readApproval(values['surface-approval'])

const surfaceMissing = [
  {
    id: 'landing-basin-design-source',
    requiredPath:
      'spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend',
    buildCommand:
      'blender --background --python spikes/atlas-renderer-decision/scripts/author-ai-research-landing-basin.py -- --output spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend',
  },
  {
    id: 'landing-basin-capture-source',
    requiredPath:
      'spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin-capture/capture-manifest.json',
    buildCommand:
      'node spikes/atlas-renderer-decision/scripts/capture-atlas-surface-source.mjs --scene spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --output spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin-capture',
  },
  {
    id: 'landing-basin-source-ply',
    requiredPath:
      'spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-source.ply',
    buildCommand:
      'node spikes/atlas-renderer-decision/scripts/build-atlas-surface-source.mjs --capture spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin-capture --format ply --output spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-source.ply',
  },
  {
    id: 'landing-basin-spz',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.spz',
    buildCommand:
      'node spikes/atlas-renderer-decision/scripts/build-atlas-surface-source.mjs --capture spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin-capture --format spz --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.spz',
  },
  {
    id: 'landing-basin-rad',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.rad',
    buildCommand:
      'powershell -NoProfile -ExecutionPolicy Bypass -File spikes/atlas-renderer-decision/scripts/build-atlas-surface-rad.ps1 -Source spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-source.ply -Output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.rad',
  },
  {
    id: 'landing-basin-gameplay',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-gameplay.glb',
    buildCommand:
      'blender --background spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --python spikes/atlas-renderer-decision/scripts/export-atlas-surface-assets.py -- --kind gameplay --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-gameplay.glb',
  },
  {
    id: 'landing-basin-collider',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-collider.glb',
    buildCommand:
      'blender --background spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --python spikes/atlas-renderer-decision/scripts/export-atlas-surface-assets.py -- --kind collider --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-collider.glb',
  },
  {
    id: 'landing-basin-navmesh',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-navmesh.glb',
    buildCommand:
      'blender --background spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --python spikes/atlas-renderer-decision/scripts/export-atlas-surface-assets.py -- --kind navmesh --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-navmesh.glb',
  },
  {
    id: 'landing-basin-gameplay-materials',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/gameplay-materials.ktx2',
    buildCommand:
      'toktx --t2 --encode uastc --threads 1 --genmipmap spikes/atlas-renderer-decision/public/surfaces/ai-research/gameplay-materials.ktx2 spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-gameplay-materials.png',
  },
  {
    id: 'landing-basin-region-manifest',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/region-manifest.json',
    buildCommand:
      'node spikes/atlas-renderer-decision/scripts/build-atlas-surface-manifest.mjs --root spikes/atlas-renderer-decision/public/surfaces/ai-research --output spikes/atlas-renderer-decision/public/surfaces/ai-research/region-manifest.json',
  },
  {
    id: 'landing-basin-coordinate-frame-and-anchors',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/coordinate-frame-and-anchors.json',
    buildCommand:
      'node spikes/atlas-renderer-decision/scripts/export-atlas-surface-coordinate-frame.mjs --source spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --output spikes/atlas-renderer-decision/public/surfaces/ai-research/coordinate-frame-and-anchors.json',
  },
  {
    id: 'landing-basin-interaction-proxy',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-interaction-proxy.glb',
    buildCommand:
      'blender --background spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --python spikes/atlas-renderer-decision/scripts/export-atlas-surface-assets.py -- --kind interaction-proxy --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-interaction-proxy.glb',
  },
  {
    id: 'landing-basin-world-state-mechanism',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-access-gate.glb',
    buildCommand:
      'blender --background spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --python spikes/atlas-renderer-decision/scripts/export-atlas-surface-assets.py -- --kind access-gate --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-access-gate.glb',
  },
  {
    id: 'landing-basin-blocked-open-route',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/blocked-open-route.json',
    buildCommand:
      'node spikes/atlas-renderer-decision/scripts/record-atlas-surface-route.mjs --manifest spikes/atlas-renderer-decision/public/surfaces/ai-research/region-manifest.json --output spikes/atlas-renderer-decision/public/surfaces/ai-research/blocked-open-route.json',
  },
  {
    id: 'landing-basin-alignment-checkpoints',
    requiredPath:
      'spikes/atlas-renderer-decision/public/surfaces/ai-research/alignment-checkpoints.json',
    buildCommand:
      'node spikes/atlas-renderer-decision/scripts/record-atlas-surface-alignment.mjs --source spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --output spikes/atlas-renderer-decision/public/surfaces/ai-research/alignment-checkpoints.json',
  },
  {
    id: 'landing-basin-offline-review-captures',
    requiredPath:
      'spikes/atlas-renderer-decision/assets/review/surfaces/ai-research/captures.json',
    buildCommand:
      'node spikes/atlas-renderer-decision/scripts/render-atlas-surface-review.mjs --manifest spikes/atlas-renderer-decision/public/surfaces/ai-research/region-manifest.json --output spikes/atlas-renderer-decision/assets/review/surfaces/ai-research/captures.json',
  },
].map((entry) => ({
  ...entry,
  producerStatus: 'not-implemented',
}))

const requiredSurfaceKinds = [
  'design-source',
  'source-ply',
  'source-spz',
  'paged-rad',
  'gameplay-glb',
  'rapier-collider',
  'navigation-mesh',
  'gameplay-ktx2',
  'region-manifest',
  'capture-source-manifest',
  'coordinate-frame-and-anchors',
  'interaction-proxy',
  'mesh-world-state-mechanism',
  'blocked-open-route',
  'alignment-checkpoints',
  'offline-review-captures',
]
let surfaceEvidence = {
  automatedStatus: 'blocked',
  assets: [],
  missing: surfaceMissing,
}
if (values['surface-evidence']) {
  const supplied = json(resolve(values['surface-evidence']))
  if (
    !['passed', 'blocked'].includes(supplied.automatedStatus) ||
    !Array.isArray(supplied.assets) ||
    !Array.isArray(supplied.missing)
  ) {
    throw new Error('Surface automated evidence is incomplete')
  }
  for (const recordedAsset of supplied.assets) {
    validateRecordedSurfaceAsset(recordedAsset)
  }
  const suppliedAssetSetSha256 = computeAssetSetSha256(supplied.assets)
  if (
    supplied.assets.length > 0 &&
    supplied.assetSetSha256 !== suppliedAssetSetSha256
  ) {
    throw new Error('Surface asset-set SHA-256 is invalid')
  }
  if (supplied.automatedStatus === 'passed') {
    const kinds = supplied.assets.map((entry) => entry.kind)
    if (
      supplied.missing.length !== 0 ||
      requiredSurfaceKinds.some(
        (kind) =>
          kinds.filter((candidate) => candidate === kind).length !== 1,
      ) ||
      !SHA256_PATTERN.test(supplied.assetSetSha256)
    ) {
      throw new Error(
        'Passed Surface evidence requires all nine final asset kinds',
      )
    }
  }
  surfaceEvidence = {
    automatedStatus: supplied.automatedStatus,
    assets: structuredClone(supplied.assets),
    missing: structuredClone(supplied.missing),
    ...(supplied.assetSetSha256
      ? { assetSetSha256: supplied.assetSetSha256 }
      : {}),
  }
}

const manifest = {
  version: 3,
  status: 'blocked',
  architectureTarget: 'split-webgpu-space-webgl2-spark-surface',
  productionSelectionStatus: 'not-selected',
  gateR0ReportSha256: sha256(r0Path),
  space: {
    backend: 'webgpu-mesh',
    automatedStatus: 'passed',
    assetSet: 'atlas-first-release-webgpu-mesh',
    assets,
    assetSetSha256,
    humanApproval: {
      approved: approval.approved,
      reviewer: approval.reviewer,
      reviewedAt: approval.reviewedAt,
      reviewSha256: sha256(reviewPath),
      evidence: {
        reviewDocumentSha256: sha256(reviewPath),
        spaceAssetSetSha256: assetSetSha256,
        gateR0ReportSha256: sha256(r0Path),
        captureManifestSha256: sha256(captureManifestPath),
        toolchainEvidenceSha256: sha256(toolchainPath),
        reproducibilityEvidenceSha256: sha256(reproducibilityPath),
      },
    },
  },
  unifiedComparisonReference: {
    candidate: 'unified-webgl2-spark',
    backend: 'webgl2-spark',
    automatedStatus: 'blocked',
    productionEligible: false,
    gateBlocking: false,
    sourceDesignPath: relicSource,
    sourceDesignSha256: source(relicSource).sha256,
    artifacts: [],
    missing: [
      'final-quality source capture from the navigation relic design',
      'source SPZ with coordinate and scale parity evidence',
      'official-builder paged RAD with tag, commit, command, size, and SHA-256',
      'mesh and RAD side-by-side comparison captures',
      'comparison-only 75/90-second wall-clock lifecycle trace',
    ],
  },
  surface: {
    backend: 'webgl2-spark',
    automatedStatus: surfaceEvidence.automatedStatus,
    assetSet: 'atlas-ai-research-landing-basin',
    radBuilder: {
      repository: 'https://github.com/sparkjsdev/spark',
      tag: 'v2.1.0',
      commit: 'f22236f95fdd8078f0c12e3aab479523d401daf6',
      checkoutPath: 'spikes/atlas-renderer-decision/.spark-build',
      cargoManifestPath:
        'spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml',
      cargoLockSha256:
        '2573bc2125a8afc4df6fca7bb243340be0135c054ae3539d00cec027405121f9',
      rustToolchain: '1.88.0-x86_64-pc-windows-msvc',
      command:
        'cargo +1.88.0 run --release --locked --manifest-path spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml -- spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-source.ply --quality',
    },
    assets: surfaceEvidence.assets,
    missing: surfaceEvidence.missing,
    ...(surfaceEvidence.assetSetSha256
      ? { assetSetSha256: surfaceEvidence.assetSetSha256 }
      : {}),
    humanApproval: {
      approved: surfaceApproval.approved,
      reviewer: surfaceApproval.reviewer,
      reviewedAt: surfaceApproval.reviewedAt,
      reviewSha256: sha256(surfaceReviewPath),
    },
  },
  surfaceProductScope: {
    scopeVersion: 'ai-research-landing-basin-first-person-v2',
    status: 'accepted',
    movement: 'first-person-walk-run',
    boundary: 'authored-visible-capture-complete-region',
    interactionAuthority: 'independent-gameplay-proxy',
    worldStateMechanism: 'persistent-mesh-mechanism',
    routeState: 'blocked-before-activation-open-after-activation',
    lifecycle: 'space-surface-space',
    requirements: {
      boundedFreeWalking: true,
      running: true,
      authoredVisibleBoundary: true,
      gameplayMesh: true,
      collider: true,
      navmesh: true,
      interactionProxy: true,
      proximityCue: true,
      focus: true,
      explicitActivate: true,
      persistentMeshWorldState: true,
      routeBlockedBeforeActivation: true,
      routeTraversableAfterActivation: true,
      returnBeacon: true,
      alignmentCheckpoints: true,
      movementLedger: true,
      interactionLedger: true,
      activatedStateRecovery: true,
      deliberateSurfaceExitReset: true,
      spaceSurfaceSpaceLifecycle: true,
    },
    exclusions: [
      'shooting',
      'projectiles',
      'explosions',
      'terrain-destruction',
      'splat-native-rigid-body-physics',
      'frame-critical-splat-raycasts',
      'vehicles',
      'npcs',
      'missions',
      'knowledge-presentation',
    ],
    constraints: [
      'one bounded first-person landing-basin region',
      'Spark renders visual surface detail only',
      'gameplay collision and navigation use independent mesh proxies',
      'no promise of Spark internal page telemetry or app-directed paging',
    ],
    retestTriggers: [
      'vehicle or high-speed surface traversal',
      'adjacent or substantially larger surface regions',
      'flight-to-ground streaming without a runtime transition',
      'Spark paging API or asset format changes',
    ],
    publicApiConfirmed: [
      'camera-foveation-priority',
      'global-max-paged-splats-budget',
      'disposal',
      'reinitialization',
    ],
    publicApiUnsupported: [
      'target-header-prefetch',
      'target-root-prefetch',
      'velocity-corridor-prefetch',
      'request-reprioritization',
      'stale-request-cancellation',
      'exact-requested-page-telemetry',
      'exact-decoded-page-telemetry',
      'exact-resident-page-telemetry',
      'exact-evicted-page-telemetry',
    ],
    substituteEvidence: [
      'http-range-ledger',
      'requested-ranges-and-network-bytes',
      'app-owned-prefetch-with-reuse-proof',
      'app-owned-prefetch-abort-controller',
      'configured-max-paged-splats',
      'gpu-and-cpu-memory-trend',
      'active-splat-mesh-count',
      'recognizable-time-and-refinement-continuity',
      'spark-update-latency',
      'overdraw-and-black-edge-contamination',
      'context-and-route-recovery',
      'twenty-minute-memory-stability',
    ],
  },
}

const derivedState = deriveAssetReadinessState({
  space: manifest.space,
  surface: manifest.surface,
})
manifest.status = derivedState.status

writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
console.log(
  JSON.stringify({
    output: repositoryPath(outputPath),
    status: manifest.status,
    assets: assets.length,
    assetSetSha256,
  }),
)
