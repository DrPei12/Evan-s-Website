import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import sharp from 'sharp'
import {
  deriveAssetReadinessState,
} from '../spikes/atlas-renderer-decision/scripts/asset-readiness-state.mjs'
import {
  isValidIso8601,
} from '../spikes/atlas-renderer-decision/src/contracts/strictIso8601.ts'
import {
  verifyProductionIsolationForRepository as verifyRepositoryPredecisionIsolation,
} from '../spikes/atlas-renderer-decision/src/contracts/productionIsolation.ts'
import { validateSurfaceProductScope } from '../spikes/atlas-renderer-decision/src/contracts/surfaceProductScope.ts'
import {
  ASSET_REPRODUCIBILITY_ARTIFACTS,
  ASSET_REPRODUCIBILITY_INPUTS,
  ASSET_REPRODUCIBILITY_VERSION,
} from '../spikes/atlas-renderer-decision/scripts/asset-reproducibility-contract.mjs'
import { inspectPortableToolchainEvidence } from '../spikes/atlas-renderer-decision/scripts/portable-toolchain.mjs'

const repositoryRoot = resolve(
  fileURLToPath(new URL('..', import.meta.url)),
)
const spikeRoot = resolve(
  repositoryRoot,
  'spikes/atlas-renderer-decision',
)
const spikeRequire = createRequire(resolve(spikeRoot, 'package.json'))
const Ajv2020Module = spikeRequire('ajv/dist/2020')
const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module
const manifestPath = resolve(
  repositoryRoot,
  'docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json',
)
const schemaPath = resolve(
  repositoryRoot,
  'docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.schema.json',
)
const reviewPath = resolve(
  repositoryRoot,
  'docs/atlas-deep-space/evidence/renderer-decision/asset-readiness-space-review.md',
)
const surfaceReviewPath = resolve(
  repositoryRoot,
  'docs/atlas-deep-space/evidence/renderer-decision/asset-readiness-surface-review.md',
)
const r0Path = resolve(
  repositoryRoot,
  'docs/atlas-deep-space/evidence/renderer-decision/gate-r0-capabilities.json',
)
const provenancePath = resolve(
  spikeRoot,
  'assets/source/provenance.json',
)
const pageManifestPath = resolve(
  spikeRoot,
  'public/mesh-pages/navigation-relic/page-manifest.json',
)
const reviewEvidencePath = resolve(
  repositoryRoot,
  'output/atlas-renderer-decision/asset-review/review-captures.json',
)
const reproducibilityPath = resolve(
  repositoryRoot,
  'output/atlas-renderer-decision/asset-reproducibility.json',
)
const toolchainPath = resolve(
  repositoryRoot,
  'output/atlas-renderer-decision/asset-toolchain.json',
)
const verificationPath = resolve(
  repositoryRoot,
  'output/atlas-renderer-decision/asset-verification.json',
)
const sha256Bytes = (bytes) =>
  createHash('sha256').update(bytes).digest('hex')
const sha256 = (path) => sha256Bytes(readFileSync(path))
const json = (path) => JSON.parse(readFileSync(path, 'utf8'))
const freezeJson = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeJson(child)
    Object.freeze(value)
  }
  return value
}
const snapshotEvidenceFile = (path, { parseJson = false } = {}) => {
  const bytes = readFileSync(path)
  return Object.freeze({
    sha256: sha256Bytes(bytes),
    ...(parseJson
      ? { json: freezeJson(JSON.parse(bytes.toString('utf8'))) }
      : {}),
  })
}
const computeAssetSetSha256 = (assets) =>
  createHash('sha256')
    .update(
      JSON.stringify(
        assets.map(({ id, sha256: outputSha256 }) => ({
          id,
          sha256: outputSha256,
        })),
      ),
    )
    .digest('hex')
const repositoryPath = (path) =>
  relative(repositoryRoot, path).replaceAll('\\', '/')
let checks = []

function check(condition, name, details = undefined) {
  if (!condition) {
    throw new Error(
      `Asset verification failed: ${name}${
        details ? `: ${JSON.stringify(details)}` : ''
      }`,
    )
  }
  checks.push({ name, status: 'confirmed', ...(details ? { details } : {}) })
}

function glb(path) {
  const bytes = readFileSync(path)
  check(bytes.toString('ascii', 0, 4) === 'glTF', 'GLB magic', {
    path: repositoryPath(path),
  })
  check(bytes.readUInt32LE(4) === 2, 'GLB version 2', {
    path: repositoryPath(path),
  })
  check(bytes.readUInt32LE(8) === bytes.length, 'GLB declared length', {
    path: repositoryPath(path),
  })
  const jsonLength = bytes.readUInt32LE(12)
  check(bytes.toString('ascii', 16, 20) === 'JSON', 'GLB JSON chunk', {
    path: repositoryPath(path),
  })
  const document = JSON.parse(
    bytes.toString('utf8', 20, 20 + jsonLength).trim(),
  )
  const binHeader = 20 + jsonLength
  check(
    bytes.toString('ascii', binHeader + 4, binHeader + 7) === 'BIN',
    'GLB BIN chunk',
    { path: repositoryPath(path) },
  )
  return {
    bytes,
    document,
    binOffset: binHeader + 8,
  }
}

function visualGlb(path, requiredNodes) {
  const parsed = glb(path)
  const { document } = parsed
  const nodeNames = new Set(
    (document.nodes ?? []).map((node) => node.name).filter(Boolean),
  )
  for (const node of requiredNodes) {
    check(nodeNames.has(node), `required node ${node}`, {
      path: repositoryPath(path),
    })
  }
  const primitives = (document.meshes ?? []).flatMap(
    (mesh) => mesh.primitives ?? [],
  )
  check(primitives.length > 0, 'visual GLB has mesh primitives', {
    path: repositoryPath(path),
  })
  check(
    primitives.every(
      (primitive) =>
        primitive.attributes?.POSITION !== undefined &&
        primitive.attributes?.NORMAL !== undefined &&
        primitive.attributes?.TEXCOORD_0 !== undefined,
    ),
    'visual GLB has positions, normals, and authored UVs',
    { path: repositoryPath(path), primitives: primitives.length },
  )
  check(
    (document.materials ?? []).some(
      (material) =>
        material.pbrMetallicRoughness?.baseColorTexture &&
        material.pbrMetallicRoughness?.metallicRoughnessTexture &&
        material.normalTexture &&
        material.emissiveTexture,
    ),
    'visual GLB contains complete PBR texture layers',
    { path: repositoryPath(path) },
  )
  return parsed
}

function accessorValues(parsed, accessorIndex) {
  const { bytes, document, binOffset } = parsed
  const accessor = document.accessors[accessorIndex]
  const view = document.bufferViews[accessor.bufferView]
  const components = {
    SCALAR: 1,
    VEC2: 2,
    VEC3: 3,
    VEC4: 4,
  }[accessor.type]
  const componentBytes = {
    5121: 1,
    5123: 2,
    5125: 4,
    5126: 4,
  }[accessor.componentType]
  if (!components || !componentBytes) {
    throw new Error(`Unsupported GLB accessor ${accessorIndex}`)
  }
  const stride = view.byteStride ?? components * componentBytes
  const start =
    binOffset + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0)
  const read = (offset) => {
    if (accessor.componentType === 5121) return bytes.readUInt8(offset)
    if (accessor.componentType === 5123) return bytes.readUInt16LE(offset)
    if (accessor.componentType === 5125) return bytes.readUInt32LE(offset)
    return bytes.readFloatLE(offset)
  }
  return Array.from({ length: accessor.count }, (_, index) =>
    Array.from({ length: components }, (__, component) =>
      read(start + index * stride + component * componentBytes),
    ),
  )
}

function colliderTopology(path, requiredNodes) {
  const parsed = glb(path)
  const { document } = parsed
  check((document.materials ?? []).length === 0, 'collider has no material', {
    path: repositoryPath(path),
  })
  const nodeNames = new Set(
    (document.nodes ?? []).map((node) => node.name).filter(Boolean),
  )
  for (const node of requiredNodes) {
    check(nodeNames.has(node), `collider node ${node}`)
  }

  let triangles = 0
  for (const mesh of document.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      check(
        (primitive.mode ?? 4) === 4 && primitive.indices !== undefined,
        'collider uses indexed triangles',
        { mesh: mesh.name },
      )
      const positions = accessorValues(
        parsed,
        primitive.attributes.POSITION,
      )
      const indices = accessorValues(parsed, primitive.indices).flat()
      const edgeCounts = new Map()
      const vertexKey = (index) =>
        positions[index].map((value) => value.toFixed(5)).join(',')
      const edge = (a, b) => {
        const pair = [vertexKey(a), vertexKey(b)].sort()
        const key = pair.join('|')
        edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1)
      }
      for (let index = 0; index < indices.length; index += 3) {
        edge(indices[index], indices[index + 1])
        edge(indices[index + 1], indices[index + 2])
        edge(indices[index + 2], indices[index])
        triangles += 1
      }
      const openEdges = [...edgeCounts.values()].filter(
        (count) => count !== 2,
      )
      check(openEdges.length === 0, 'collider mesh is closed and manifold', {
        mesh: mesh.name,
        edges: edgeCounts.size,
      })
    }
  }
  check(triangles > 0, 'collider contains triangle geometry', { triangles })
}

function ktx2(path) {
  const bytes = readFileSync(path)
  check(
    bytes.subarray(0, 12).toString('hex') ===
      'ab4b5458203230bb0d0a1a0a',
    'KTX2 signature',
    { path: repositoryPath(path) },
  )
  const width = bytes.readUInt32LE(20)
  const height = bytes.readUInt32LE(24)
  const layers = Math.max(1, bytes.readUInt32LE(32))
  const levels = Math.max(1, bytes.readUInt32LE(40))
  check(width > 0 && height > 0, 'KTX2 dimensions', {
    path: repositoryPath(path),
    width,
    height,
  })
  check(layers === 4, 'KTX2 contains four PBR layers', {
    path: repositoryPath(path),
    layers,
  })
  check(levels > 1, 'KTX2 contains mip refinement', {
    path: repositoryPath(path),
    levels,
  })
  return { width, height, layers, levels }
}

/**
 * Official Asset CLI isolation predicate. Asset verification is predecision
 * only; selected production isolation is invoked exclusively by the completed
 * renderer-decision verifier.
 */
export function verifyProductionIsolationForRepository({
  productionRoot = repositoryRoot,
} = {}) {
  return verifyRepositoryPredecisionIsolation({
    productionRoot,
  })
}

export async function verifyAtlasRendererAssets({
  mode = 'automated',
  writeReport = false,
  productionRoot = repositoryRoot,
  verifyPredecisionProductionIsolation = true,
  manifestFile = manifestPath,
  reviewDocumentFile = reviewPath,
  r0File = r0Path,
  surfaceReviewDocumentFile = surfaceReviewPath,
  reviewEvidenceFile = reviewEvidencePath,
  reproducibilityFile = reproducibilityPath,
  toolchainFile = toolchainPath,
  assetToolRoot = resolve(spikeRoot, '.asset-tools'),
  toolchainInspector = inspectPortableToolchainEvidence,
  afterEvidenceSnapshotForTest = undefined,
} = {}) {
if (!['automated', 'gate'].includes(mode)) {
  throw new Error(`Unknown Asset Readiness verifier mode: ${mode}`)
}
const evidenceSnapshots = Object.freeze({
  manifest: snapshotEvidenceFile(manifestFile, { parseJson: true }),
  reviewDocument: snapshotEvidenceFile(reviewDocumentFile),
  r0: snapshotEvidenceFile(r0File, { parseJson: true }),
  surfaceReviewDocument: snapshotEvidenceFile(
    surfaceReviewDocumentFile,
  ),
  reviewEvidence: snapshotEvidenceFile(reviewEvidenceFile, {
    parseJson: true,
  }),
  toolchain: snapshotEvidenceFile(toolchainFile, { parseJson: true }),
  reproducibility: snapshotEvidenceFile(reproducibilityFile, {
    parseJson: true,
  }),
})
if (afterEvidenceSnapshotForTest) {
  await afterEvidenceSnapshotForTest()
}
checks = []
const manifest = evidenceSnapshots.manifest.json
const space = manifest.space
const surface = manifest.surface
const schema = json(schemaPath)
const ajv = new Ajv2020({ allErrors: true, strict: true })
ajv.addFormat('date-time', {
  type: 'string',
  validate: isValidIso8601,
})
const validate = ajv.compile(schema)
check(validate(manifest), 'asset-readiness JSON passes schema', {
  errors: validate.errors ?? [],
})

const r0 = evidenceSnapshots.r0.json
check(r0.status === 'evaluated', 'immutable Gate R0 is evaluated')
check(
  r0.allRequiredCapabilitiesConfirmed === false,
  'Gate R0 leaves Spark primary capabilities incomplete',
)
check(
  manifest.gateR0ReportSha256 === evidenceSnapshots.r0.sha256,
  'Asset Readiness links the immutable Gate R0 report',
)
check(
  manifest.version === 3 &&
    manifest.architectureTarget ===
      'split-webgpu-space-webgl2-spark-surface' &&
    manifest.productionSelectionStatus === 'not-selected',
  'Asset Readiness records the unselected split architecture target',
)
check(
  space.backend === 'webgpu-mesh' &&
    space.automatedStatus === 'passed' &&
    space.assetSet === 'atlas-first-release-webgpu-mesh',
  'Space WebGPU automated subset is retained',
)
const spaceReviewEvidence = space.humanApproval.evidence
const currentReviewDocumentSha256 =
  evidenceSnapshots.reviewDocument.sha256
const currentGateR0ReportSha256 = evidenceSnapshots.r0.sha256
const currentSpaceAssetSetSha256 = computeAssetSetSha256(space.assets)
check(
  space.humanApproval.reviewSha256 === currentReviewDocumentSha256 &&
    spaceReviewEvidence.reviewDocumentSha256 ===
      currentReviewDocumentSha256,
  'Space human approval review document SHA-256 is current',
)
check(
  spaceReviewEvidence.spaceAssetSetSha256 ===
    currentSpaceAssetSetSha256 &&
    space.assetSetSha256 === currentSpaceAssetSetSha256,
  'Space human approval asset-set SHA-256 is current',
)
check(
  spaceReviewEvidence.gateR0ReportSha256 ===
    currentGateR0ReportSha256,
  'Space human approval Gate R0 report SHA-256 is current',
)
check(
  spaceReviewEvidence.captureManifestSha256 ===
    evidenceSnapshots.reviewEvidence.sha256,
  'Space human approval capture manifest SHA-256 is current',
)
check(
  spaceReviewEvidence.toolchainEvidenceSha256 ===
    evidenceSnapshots.toolchain.sha256,
  'Space human approval toolchain evidence SHA-256 is current',
)
check(
  spaceReviewEvidence.reproducibilityEvidenceSha256 ===
    evidenceSnapshots.reproducibility.sha256,
  'Space human approval reproducibility evidence SHA-256 is current',
)
check(
  manifest.surface.humanApproval.reviewSha256 ===
    evidenceSnapshots.surfaceReviewDocument.sha256,
  'Surface review SHA-256 is current',
)
const derivedState = deriveAssetReadinessState({
  space,
  surface: manifest.surface,
})
const combinedReady = derivedState.status === 'passed'
check(
  manifest.status === derivedState.status,
  'combined gate status follows Space and Surface evidence',
)
check(
  validateSurfaceProductScope(manifest.surfaceProductScope).length === 0,
  'Surface first-person-v2 product scope is explicit and complete',
)
check(
  manifest.unifiedComparisonReference.candidate ===
    'unified-webgl2-spark' &&
    manifest.unifiedComparisonReference.productionEligible === false &&
    manifest.unifiedComparisonReference.gateBlocking === false,
  'Candidate U is comparison-only and production-ineligible',
)
check(
  manifest.surface.backend === 'webgl2-spark',
  'Surface subset uses the isolated WebGL2 Spark backend',
)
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
for (const surfaceAsset of manifest.surface.assets) {
  const source = resolve(repositoryRoot, surfaceAsset.sourcePath)
  const output = resolve(repositoryRoot, surfaceAsset.outputPath)
  check(
    existsSync(source) &&
      existsSync(output) &&
      surfaceAsset.sourceSha256 === sha256(source) &&
      surfaceAsset.sha256 === sha256(output) &&
      surfaceAsset.bytes === statSync(output).size &&
      surfaceAsset.bytes > 0 &&
      surfaceAsset.bytes <= surfaceAsset.maxBytes &&
      surfaceAsset.license?.author === 'Atlas project' &&
      surfaceAsset.toolchain.length > 0 &&
      surfaceAsset.toolchain.every(
        (tool) =>
          tool.name.length > 0 &&
          tool.version.length > 0 &&
          tool.command.length > 0 &&
          !/<[^>]+>/.test(tool.command),
      ),
    'Surface asset has real paths, hashes, limits, license, and toolchain',
    { id: surfaceAsset.id },
  )
}
if (manifest.surface.automatedStatus === 'passed') {
  const surfaceKinds = manifest.surface.assets.map((asset) => asset.kind)
  const surfaceAssetByKind = new Map(
    manifest.surface.assets.map((asset) => [asset.kind, asset]),
  )
  const surfaceJson = (kind) =>
    json(resolve(repositoryRoot, surfaceAssetByKind.get(kind).outputPath))
  const coordinateEvidence = surfaceJson('coordinate-frame-and-anchors')
  const finitePoint = (point) =>
    Array.isArray(point) &&
    point.length === 3 &&
    point.every((value) => Number.isFinite(value))
  check(
    typeof coordinateEvidence.coordinateFrame === 'string' &&
      coordinateEvidence.coordinateFrame.length > 0 &&
      finitePoint(coordinateEvidence.anchors?.spawn) &&
      finitePoint(coordinateEvidence.anchors?.researchBeacon) &&
      finitePoint(coordinateEvidence.anchors?.returnBeacon),
    'Surface coordinate frame has real spawn, research beacon, and return beacon anchors',
  )
  const routeEvidence = surfaceJson('blocked-open-route')
  check(
    routeEvidence.blockedBeforeActivation === true &&
      routeEvidence.traversableAfterActivation === true,
    'Surface route is blocked before activation and traversable after activation',
  )
  const alignmentEvidence = surfaceJson('alignment-checkpoints')
  check(
    Array.isArray(alignmentEvidence.checkpoints) &&
      alignmentEvidence.checkpoints.length > 0 &&
      alignmentEvidence.checkpoints.every(
        (checkpoint) =>
          finitePoint(checkpoint.proxyPositionMeters) &&
          finitePoint(checkpoint.sourcePositionMeters) &&
          Number.isFinite(checkpoint.errorMeters) &&
          checkpoint.errorMeters <= 0.1,
      ),
    'Surface proxy-to-source alignment checkpoints are complete and within 0.10 m',
  )
  const captureSourceEvidence = surfaceJson('capture-source-manifest')
  const reviewCaptureEvidence = surfaceJson('offline-review-captures')
  check(
    Array.isArray(captureSourceEvidence.captures) &&
      captureSourceEvidence.captures.length > 0,
    'Surface capture source manifest names real captures',
  )
  check(
    Array.isArray(reviewCaptureEvidence.captures) &&
      reviewCaptureEvidence.captures.length > 0,
    'Surface offline review capture manifest names real captures',
  )
  for (const kind of [
    'gameplay-glb',
    'rapier-collider',
    'navigation-mesh',
    'interaction-proxy',
    'mesh-world-state-mechanism',
  ]) {
    glb(resolve(repositoryRoot, surfaceAssetByKind.get(kind).outputPath))
  }
  const expectedSurfaceAssetSetSha256 = createHash('sha256')
    .update(
      JSON.stringify(
        manifest.surface.assets.map(
          ({ id, sha256: outputSha256 }) => ({
            id,
            sha256: outputSha256,
          }),
        ),
      ),
    )
    .digest('hex')
  check(
    manifest.surface.missing.length === 0 &&
      requiredSurfaceKinds.every(
        (kind) =>
          surfaceKinds.filter((candidate) => candidate === kind)
            .length === 1,
      ) &&
      manifest.surface.assetSetSha256 ===
        expectedSurfaceAssetSetSha256,
    'passed Surface evidence has all final kinds and its asset-set hash',
  )
} else {
  check(
    manifest.surface.missing.length > 0,
    'blocked Surface evidence lists its missing final assets',
  )
  for (const missing of manifest.surface.missing) {
    check(
      !existsSync(resolve(repositoryRoot, missing.requiredPath)) &&
        missing.producerStatus === 'not-implemented' &&
        missing.buildCommand.length > 0 &&
        !/<[^>]+>/.test(missing.buildCommand),
      'Surface missing record has an absent responsibility path and command',
      { id: missing.id, path: missing.requiredPath },
    )
  }
}
const radBuilder = manifest.surface.radBuilder
check(
  radBuilder.repository === 'https://github.com/sparkjsdev/spark' &&
    radBuilder.tag === 'v2.1.0' &&
    radBuilder.commit ===
      'f22236f95fdd8078f0c12e3aab479523d401daf6' &&
    radBuilder.cargoManifestPath ===
      'spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml' &&
    radBuilder.cargoLockSha256 ===
      '2573bc2125a8afc4df6fca7bb243340be0135c054ae3539d00cec027405121f9' &&
    radBuilder.rustToolchain ===
      '1.88.0-x86_64-pc-windows-msvc' &&
    !/<[^>]+>/.test(radBuilder.command),
  'official Spark RAD builder provenance is pinned',
)
const localRadManifest = resolve(
  repositoryRoot,
  radBuilder.cargoManifestPath,
)
const localRadLock = resolve(
  repositoryRoot,
  radBuilder.checkoutPath,
  'rust/Cargo.lock',
)
const localRadBuilderPresent =
  existsSync(localRadManifest) && existsSync(localRadLock)
check(
  localRadBuilderPresent
    ? sha256(localRadLock) === radBuilder.cargoLockSha256
    : manifest.surface.automatedStatus === 'blocked',
  'local ignored Spark builder is pinned when Surface production is attempted',
)
check(
  !/"(?:requested|decoded|resident|evicted)Pages"\s*:\s*0/.test(
    JSON.stringify(manifest.surfaceProductScope),
  ),
  'unsupported Spark page telemetry is not inferred as zero',
)

const requiredKinds = [
  'pbr-ship',
  'final-relic-mesh',
  'coarse-mesh-page',
  'geometry-refinement-page',
  'material-refinement-page',
  'renderer-neutral-page-manifest',
  'rapier-collider',
]
const actualKinds = new Set(space.assets.map((asset) => asset.kind))
check(
  requiredKinds.every((kind) => actualKinds.has(kind)),
  'all seven required asset kinds are present',
)
const forbidden = /r0-probe-only|\.spz|\.rad|3dgs-capture|spark-builder/i
check(
  !forbidden.test(JSON.stringify(space)),
  'Space subset contains no excluded Spark asset field',
)

const provenance = json(provenancePath)
check(
  provenance.author === 'Atlas project' &&
    provenance.ownership === 'project-owned original asset' &&
    provenance.license.repositoryAndDeploymentAllowed === true,
  'source provenance and deployment license are recorded',
)
for (const source of provenance.sources) {
  const path = resolve(repositoryRoot, source.path)
  check(existsSync(path), 'provenance source exists', { path: source.path })
  check(
    source.bytes === statSync(path).size && source.sha256 === sha256(path),
    'provenance source hash and size',
    { path: source.path },
  )
}

for (const asset of space.assets) {
  const source = resolve(repositoryRoot, asset.sourcePath)
  const output = resolve(repositoryRoot, asset.outputPath)
  check(existsSync(source) && existsSync(output), 'asset paths exist', {
    id: asset.id,
  })
  check(asset.sourceSha256 === sha256(source), 'asset source hash', {
    id: asset.id,
  })
  check(
    asset.sha256 === sha256(output) &&
      asset.bytes === statSync(output).size,
    'asset output hash and size',
    { id: asset.id },
  )
  check(asset.bytes <= asset.maxBytes, 'asset size limit', {
    id: asset.id,
    bytes: asset.bytes,
    maxBytes: asset.maxBytes,
  })
  check(
    asset.license.id === provenance.license.id &&
      asset.license.author === provenance.author &&
      asset.toolchain.length > 0,
    'asset license and toolchain provenance',
    { id: asset.id },
  )
}

check(
  space.assetSetSha256 === currentSpaceAssetSetSha256,
  'asset-set SHA-256',
)

const ship = space.assets.find((asset) => asset.kind === 'pbr-ship')
const relic = space.assets.find(
  (asset) => asset.kind === 'final-relic-mesh',
)
const coarse = space.assets.find(
  (asset) => asset.kind === 'coarse-mesh-page',
)
const geometry = space.assets.filter(
  (asset) => asset.kind === 'geometry-refinement-page',
)
const material = space.assets.filter(
  (asset) => asset.kind === 'material-refinement-page',
)
const collider = space.assets.find(
  (asset) => asset.kind === 'rapier-collider',
)
visualGlb(resolve(repositoryRoot, ship.outputPath), ship.requiredNodes)
visualGlb(resolve(repositoryRoot, relic.outputPath), relic.requiredNodes)
visualGlb(resolve(repositoryRoot, coarse.outputPath), coarse.requiredNodes)
for (const page of geometry) {
  visualGlb(resolve(repositoryRoot, page.outputPath), page.requiredNodes)
}
colliderTopology(
  resolve(repositoryRoot, collider.outputPath),
  collider.requiredNodes,
)
const materialInfo = material.map((page) =>
  ktx2(resolve(repositoryRoot, page.outputPath)),
)
check(
  material.reduce((sum, page) => sum + page.bytes, 0) <= 48 * 1024 * 1024,
  'combined KTX2 pages remain within 48 MiB',
)
check(
  JSON.stringify(materialInfo.map((entry) => entry.width)) ===
    JSON.stringify([512, 1024, 2048]),
  'material refinement dimensions increase deterministically',
)

const pageManifest = json(pageManifestPath)
check(
  pageManifest.assetSet === space.assetSet &&
    pageManifest.candidate === 'webgpu-mesh' &&
    pageManifest.sourceDesign.coordinateSystem ===
      'right-handed-y-up-meters',
  'renderer-neutral page manifest identity and coordinate frame',
)
check(
  pageManifest.sourceDesign.sha256 ===
    sha256(resolve(repositoryRoot, pageManifest.sourceDesign.path)),
  'page manifest source-design hash',
)
check(
  pageManifest.finalReference.sha256 ===
    sha256(
      resolve(
        spikeRoot,
        'public',
        pageManifest.finalReference.url.replace(/^\//, ''),
      ),
    ),
  'page manifest final-reference hash',
)
const pagesById = new Map(pageManifest.pages.map((page) => [page.id, page]))
for (const [order, pageId] of pageManifest.refinementOrder.entries()) {
  const page = pagesById.get(pageId)
  check(Boolean(page), 'refinement page exists', { pageId })
  const path = resolve(
    spikeRoot,
    'public',
    page.url.replace(/^\//, ''),
  )
  check(
    page.sha256 === sha256(path) &&
      page.bytes === statSync(path).size &&
      page.randomAccess.protocol === 'http-range' &&
      page.randomAccess.abortable === true &&
      page.randomAccess.byteRange[0] === 0 &&
      page.randomAccess.byteRange[1] === page.bytes - 1 &&
      page.decodedBytes > 0 &&
      page.projectedScreenContributionThreshold > 0,
    'page hash, Range contract, decoded bytes, and contribution threshold',
    { pageId },
  )
  for (const dependency of page.dependencies) {
    check(
      pageManifest.refinementOrder.indexOf(dependency) < order,
      'page dependency precedes dependent page',
      { pageId, dependency },
    )
  }
}
const finalNodes = new Set(pageManifest.finalReference.nodeNames)
const pageNodes = new Set(
  pageManifest.pages.flatMap((page) => page.nodeNames ?? []),
)
check(
  pageManifest.fullyRefinedStructuralMatch.pageNodesSubsetOfFinal === true &&
    pageManifest.fullyRefinedStructuralMatch.finalReferenceNodeCount ===
      finalNodes.size &&
    pageManifest.fullyRefinedStructuralMatch.combinedPageNodeCount ===
      pageNodes.size &&
    [...pageNodes].every((node) => finalNodes.has(node)) &&
    [...finalNodes].every((node) => pageNodes.has(node)),
  'fully refined pages structurally match the final reference',
)

const toolchain = evidenceSnapshots.toolchain.json
const portableToolchain = toolchainInspector(toolchain, {
  toolRoot: assetToolRoot,
})
check(
  portableToolchain.ok,
  'portable pinned tool identity, executable, live version, and SHA-256',
  {
    failures: portableToolchain.failures,
    provisionCommand:
      toolchain.provisionCommand ??
      'node spikes/atlas-renderer-decision/scripts/provision-asset-tools.mjs',
  },
)

const reproducibility = evidenceSnapshots.reproducibility.json
check(
  reproducibility.version === ASSET_REPRODUCIBILITY_VERSION,
  'reproducibility evidence uses the current input-bound contract',
)
check(
  reproducibility.commandsUseFixedTools === true &&
    reproducibility.wholeFileHashesStable === true &&
    reproducibility.mismatches.length === 0 &&
    reproducibility.toolchainEvidenceSha256 ===
      evidenceSnapshots.toolchain.sha256,
  'two clean exports have stable whole-file hashes',
)
check(
  JSON.stringify(Object.keys(reproducibility.artifacts).sort()) ===
    JSON.stringify([...ASSET_REPRODUCIBILITY_ARTIFACTS].sort()),
  'reproducibility evidence covers the exact ten runtime artifacts',
)
check(
  JSON.stringify(Object.keys(reproducibility.inputHashes ?? {}).sort()) ===
    JSON.stringify([...ASSET_REPRODUCIBILITY_INPUTS].sort()),
  'reproducibility evidence covers every source and producer input',
)
for (const inputPath of ASSET_REPRODUCIBILITY_INPUTS) {
  check(
    reproducibility.inputHashes[inputPath] ===
      sha256(resolve(repositoryRoot, inputPath)),
    'reproducibility input hash is current',
    { inputPath },
  )
}
const executableHashes = Object.fromEntries(
  Object.entries(toolchain.tools).map(([key, tool]) => [
    key,
    tool.executable.sha256,
  ]),
)
check(
  JSON.stringify(reproducibility.toolExecutableSha256) ===
    JSON.stringify(executableHashes),
  'reproducibility evidence binds every canonical tool executable',
)
for (const [artifactPath, artifact] of Object.entries(
  reproducibility.artifacts,
)) {
  const committedPath = resolve(spikeRoot, 'public', artifactPath)
  check(
    artifact.runA.sha256 === artifact.runB.sha256 &&
      artifact.runA.sha256 === artifact.committed.sha256 &&
      artifact.committed.sha256 === sha256(committedPath) &&
      artifact.committed.bytes === statSync(committedPath).size,
    'reproducibility artifact hashes match',
    { artifactPath },
  )
}

const reviewEvidence = evidenceSnapshots.reviewEvidence.json
check(
  reviewEvidence.background === 'true-black' &&
    Object.keys(reviewEvidence.captures).length >= 14,
  'review package declares true-black and contains required captures',
)
for (const [name, evidence] of Object.entries(
  reviewEvidence.captures,
)) {
  const path = resolve(dirname(reviewEvidenceFile), name)
  check(
    existsSync(path) &&
      evidence.bytes === statSync(path).size &&
      evidence.sha256 === sha256(path),
    'review capture hash and size',
    { name },
  )
}
for (const name of [
  'ship-turntable.png',
  'ship-material-close.png',
  'station-turntable.png',
  'station-silhouette.png',
  'station-macro-detail.png',
  'station-close-detail.png',
  'station-true-black-edge.png',
  'station-coarse-only.png',
  'station-coarse-geometry-1.png',
  'station-fully-refined-pages.png',
  'station-final-reference.png',
  'station-pages-vs-final.png',
  'station-material-refinement.png',
  'station-collider-overlay.png',
]) {
  check(reviewEvidence.captures[name]?.bytes > 0, 'required review capture', {
    name,
  })
}
for (const name of [
  'ship-material-close.png',
  'station-silhouette.png',
  'station-true-black-edge.png',
]) {
  const path = resolve(dirname(reviewEvidenceFile), name)
  const { data, info } = await sharp(path)
    .raw()
    .toBuffer({ resolveWithObject: true })
  check(
    data[0] === 0 &&
      data[1] === 0 &&
      data[2] === 0 &&
      data[info.channels - 1] === 255,
    'review capture corner is true-black opaque',
    { name },
  )
}

if (verifyPredecisionProductionIsolation) {
  const isolationFailures = verifyProductionIsolationForRepository({
    productionRoot,
  })
  check(
    isolationFailures.length === 0,
    'phase-aware production backend isolation',
    { phase: 'predecision', failures: isolationFailures },
  )
}

const verification = {
  version: 3,
  mode,
  productionIsolation:
    verifyPredecisionProductionIsolation
      ? 'predecision-verified'
      : 'not-evaluated',
  status: combinedReady
    ? 'combined-gate-passed'
    : 'automated-evidence-valid-combined-gate-blocked',
  assetReadinessStatus: manifest.status,
  assetReadinessDocumentSha256: evidenceSnapshots.manifest.sha256,
  gateR0ReportSha256: evidenceSnapshots.r0.sha256,
  spaceAssetSetSha256: space.assetSetSha256,
  surfaceAssetSetSha256: surface.assetSetSha256 ?? null,
  reviewSha256: evidenceSnapshots.reviewDocument.sha256,
  reviewCapturesSha256: evidenceSnapshots.reviewEvidence.sha256,
  reproducibilitySha256: evidenceSnapshots.reproducibility.sha256,
  toolchainSha256: evidenceSnapshots.toolchain.sha256,
  checks,
}
if (writeReport) {
  mkdirSync(dirname(verificationPath), { recursive: true })
  writeFileSync(
    verificationPath,
    `${JSON.stringify(verification, null, 2)}\n`,
    'utf8',
  )
}
return {
  verification,
  combinedReady,
  blockers: derivedState.blockers,
  manifest,
}
}

async function main() {
  const { values } = parseArgs({
    options: {
      mode: { type: 'string', default: 'automated' },
    },
  })
  const result = await verifyAtlasRendererAssets({
    mode: values.mode,
    writeReport: true,
  })
  console.log(
    JSON.stringify({
      status: result.verification.status,
      checks: result.verification.checks.length,
      assets: result.manifest.space.assets.length,
      report: repositoryPath(verificationPath),
    }),
  )
  if (values.mode === 'gate' && !result.combinedReady) {
    console.error(
      `Asset Readiness gate blocked: ${result.blockers.join(',')}`,
    )
    process.exitCode = 1
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main()
}
