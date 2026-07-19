# Atlas Renderer Decision Gates Implementation Plan

> **For implementation agents:** Execute this plan task by task in checkbox order. Do not use Superpowers skills for Atlas work.

**Goal:** Produce public-API capability evidence, final-asset readiness evidence, and a fair end-to-end Space-to-Surface comparison that can approve the user-selected unified WebGL2 + Spark target architecture without starting production `SpaceRuntime` or `PlanetSurfaceRuntime` early.

**Architecture:** Execute three blocking gates in order: Gate R0 proves Spark capabilities with probe-only test assets, Asset Readiness proves the final common-source ship/relic/collider and flagship surface assets, and Gate R1 compares Candidate A (`WebGL2 + Spark` for separately owned Space and Surface runtimes) against Candidate B (`WebGPU` Space followed by a separately owned `WebGL2 + Spark` Surface runtime). Both candidates execute the same flight, atmospheric handoff, first-person surface traversal, and orbit return with no overlapping canvas or GPU runtime. Candidate B remains an evidence comparator, not an automatic production fallback. The spike writes `renderer-decision.json` only when Candidate A passes every hard gate and the user confirms the `primary` environment direction against the completed evidence.

**Tech Stack:** Three.js 0.184, `THREE.WebGLRenderer`, `THREE.WebGPURenderer`, Spark 2.1.0, Rapier 3D, glTF/GLB, KTX2, `.SPZ`, `.RAD`, Worker/Wasm, HTTP Range, Vite, TypeScript, Node test runner, Playwright, real-device browser capture

---

## Mandatory gate order

```text
Plan 00
  → Gate R0 capability
  → Asset Readiness Gate
  → Gate R1 full comparison
  → renderer-decision.json
  → Plan 01
```

- Gate R0 may use declared public probe assets or the deterministic generated probe in Task 2. Probe-only assets can prove APIs and request behavior, but cannot satisfy asset readiness or visual quality.
- Asset Readiness requires Atlas-final content and remains `blocked` when any final asset, license, provenance, hash, node/material contract, limit, or Bruno-level approval is missing.
- Gate R1 consumes only hashes approved by Asset Readiness. In Space, Candidate B's actual rendered coarse/geometry/KTX2 pages and Candidate A's actual paged `.RAD` drive streaming metrics. On the planet, both candidates use the same approved `.RAD` surface plus the same gameplay mesh, navmesh, collider, route timing, and first-person path.
- The user selected `environmentLanguage: 'primary'` as the product direction on 2026-07-19. This is a planning decision, not a substitute for the evidence-bound confirmation artifact. Before decision generation, the execution agent must show the completed R0/Asset/R1 evidence hashes and record the user's confirmation; it must not fabricate the confirmation file from this sentence.
- Candidate A is the only target eligible for production approval. If Candidate A fails, the decision is `blocked`; Candidate B does not become production automatically and the execution agent returns to the user with the failed criteria.
- A failed gate does not authorize a reduced scene, public demo asset, overlapping or stacked canvas, runtime fallback, or a second production backend.

## Non-negotiable representation boundary

- Candidate A uses one active `THREE.WebGLRenderer` canvas at a time. Its Space runtime contains Spark `.RAD` local environments, traditional meshes, procedural shaders, post-processing, and Rapier proxy colliders; after complete disposal, its Surface runtime uses Spark `.RAD` terrain with mesh gameplay layers and Rapier collision.
- Candidate B uses one true `THREE.WebGPURenderer` Space canvas containing renderer-neutral coarse mesh, geometry refinement pages, KTX2/material refinement pages, procedural shaders, post-processing, and the same Rapier proxy colliders. It fully disposes Space before creating the same `THREE.WebGLRenderer + Spark` Surface runtime used by the comparison.
- Deep space, complete orbital planets, atmosphere, black-hole effects, ships, satellites, interactive objects, and collision never become 3DGS. Spark is limited to local orbital environments and the approved flagship C-level surface world.
- Candidate B capability probes do not count as visual streaming evidence. A page counts only after its decoded payload changes `MeshRelic` or planet material state and a rendered frame records the applied page ID.
- Every Spark runtime sets `autoUpdate: false` and performs exactly one awaited `spark.update({ scene, camera })` before exactly one `renderer.render(scene, camera)` per accepted scenario frame.
- The surface scenario is one authored, expandable region traversed on foot in first person. A flyable lander, rover, visible avatar, whole-planet ground map, and the other five planet surfaces are outside the gate.

### Task 1: Define the three-gate evidence contract and hard decision rules

**Files:**
- Create: `spikes/atlas-renderer-decision/src/contracts/gateContracts.ts`
- Create: `spikes/atlas-renderer-decision/src/contracts/decisionRules.ts`
- Create: `spikes/atlas-renderer-decision/tests/decisionRules.test.ts`

- [ ] **Step 1: Write the failing gate-order and decision tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { evaluateRendererDecision } from '../src/contracts/decisionRules.ts'
import type { RendererDecisionInput } from '../src/contracts/gateContracts.ts'

const passingInput = (): RendererDecisionInput => ({
  r0: { status: 'passed', reportSha256: 'a'.repeat(64), allRequiredCapabilitiesConfirmed: true },
  assets: { status: 'passed', assetSetSha256: 'b'.repeat(64), brunoApproval: true, finalAssetSet: true },
  r1: {
    status: 'passed', evidenceSha256: 'c'.repeat(64), bothCandidatesUseApprovedAssets: true,
    bothCandidatesHaveVisualStreamingEvidence: true, bothCandidatesHaveSurfaceEvidence: true,
    bothCandidatesHaveRealDeviceEvidence: true, bothCandidatesHaveCompoundLifecycleEvidence: true,
    maxCanvasCount: 1, gpuRuntimeOverlapCount: 0,
  },
  environmentLanguageConfirmation: {
    value: 'primary', confirmedBy: 'user', confirmedAt: '2026-07-19T12:00:00.000Z',
    decisionContextSha256: 'd'.repeat(64),
  },
  candidates: {
    'split-webgpu-space-webgl2-spark-surface': { passedHardGates: true },
    'unified-webgl2-spark': { passedHardGates: true },
  },
})

test('primary selects unified WebGL2 Spark only after every evidence gate passes', () => {
  assert.deepEqual(evaluateRendererDecision(passingInput()), {
    status: 'selected',
    selectedArchitecture: 'unified-webgl2-spark',
    spaceBackend: 'webgl2-spark',
    surfaceBackend: 'webgl2-spark',
    failures: [],
  })
})

test('missing final assets keeps the renderer decision blocked', () => {
  const input = passingInput()
  input.assets.finalAssetSet = false
  assert.equal(evaluateRendererDecision(input).status, 'blocked')
})

test('an agent-authored environment language confirmation is rejected', () => {
  const input = passingInput()
  input.environmentLanguageConfirmation.confirmedBy = 'agent'
  assert.equal(evaluateRendererDecision(input).status, 'blocked')
})

test('Candidate A failure blocks instead of selecting Candidate B', () => {
  const input = passingInput()
  input.candidates['unified-webgl2-spark'].passedHardGates = false
  assert.deepEqual(evaluateRendererDecision(input), {
    status: 'blocked', failures: ['unified-webgl2-spark-hard-gates'],
  })
})
```

- [ ] **Step 2: Run the tests and verify the missing-module failure**

Run: `node --test spikes/atlas-renderer-decision/tests/decisionRules.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `decisionRules.ts`.

- [ ] **Step 3: Define complete gate and confirmation types**

```ts
export type RendererCandidate =
  | 'unified-webgl2-spark'
  | 'split-webgpu-space-webgl2-spark-surface'
export type EnvironmentLanguage = 'accent' | 'primary'

export type GateR0Evidence = {
  status: 'passed' | 'blocked'
  reportSha256: string
  allRequiredCapabilitiesConfirmed: boolean
}

export type AssetReadinessEvidence = {
  status: 'passed' | 'blocked'
  assetSetSha256: string
  brunoApproval: boolean
  finalAssetSet: boolean
}

export type GateR1Evidence = {
  status: 'passed' | 'blocked'
  evidenceSha256: string
  bothCandidatesUseApprovedAssets: boolean
  bothCandidatesHaveVisualStreamingEvidence: boolean
  bothCandidatesHaveSurfaceEvidence: boolean
  bothCandidatesHaveRealDeviceEvidence: boolean
  bothCandidatesHaveCompoundLifecycleEvidence: boolean
  maxCanvasCount: number
  gpuRuntimeOverlapCount: number
}

export type EnvironmentLanguageConfirmation = {
  value: EnvironmentLanguage
  confirmedBy: 'user' | 'agent'
  confirmedAt: string
  decisionContextSha256: string
}

export type RendererDecisionInput = {
  r0: GateR0Evidence
  assets: AssetReadinessEvidence
  r1: GateR1Evidence
  environmentLanguageConfirmation: EnvironmentLanguageConfirmation
  candidates: Record<RendererCandidate, { passedHardGates: boolean }>
}
```

- [ ] **Step 4: Implement the blocking decision rule**

```ts
export function evaluateRendererDecision(input: RendererDecisionInput) {
  const failures: string[] = []
  if (input.r0.status !== 'passed' || !input.r0.allRequiredCapabilitiesConfirmed) failures.push('gate-r0')
  if (input.assets.status !== 'passed' || !input.assets.finalAssetSet || !input.assets.brunoApproval) failures.push('asset-readiness')
  if (input.r1.status !== 'passed') failures.push('gate-r1')
  if (!input.r1.bothCandidatesUseApprovedAssets) failures.push('approved-asset-hash')
  if (!input.r1.bothCandidatesHaveVisualStreamingEvidence) failures.push('visual-streaming-evidence')
  if (!input.r1.bothCandidatesHaveSurfaceEvidence) failures.push('surface-evidence')
  if (!input.r1.bothCandidatesHaveRealDeviceEvidence) failures.push('real-device-evidence')
  if (!input.r1.bothCandidatesHaveCompoundLifecycleEvidence) failures.push('compound-lifecycle-evidence')
  if (input.r1.maxCanvasCount !== 1 || input.r1.gpuRuntimeOverlapCount !== 0) failures.push('runtime-overlap')
  if (input.environmentLanguageConfirmation.confirmedBy !== 'user') failures.push('user-environment-language-confirmation')
  if (failures.length) return { status: 'blocked' as const, failures }

  if (input.environmentLanguageConfirmation.value !== 'primary') {
    return { status: 'blocked' as const, failures: ['product-direction-not-primary'] }
  }
  const selectedArchitecture = 'unified-webgl2-spark' as const
  if (!input.candidates[selectedArchitecture].passedHardGates) return {
    status: 'blocked' as const, failures: [`${selectedArchitecture}-hard-gates`],
  }
  return {
    status: 'selected' as const,
    selectedArchitecture,
    spaceBackend: 'webgl2-spark' as const,
    surfaceBackend: 'webgl2-spark' as const,
    failures: [],
  }
}
```

- [ ] **Step 5: Run the contract tests**

Run: `node --test spikes/atlas-renderer-decision/tests/decisionRules.test.ts`

Expected: PASS, 4 tests.

- [ ] **Step 6: Commit the gate contracts**

```powershell
git add spikes/atlas-renderer-decision/src/contracts spikes/atlas-renderer-decision/tests/decisionRules.test.ts
git commit -m "test: define Atlas renderer gate order"
```

### Task 2: Build the isolated Gate R0 public-API probe harness

**Files:**
- Create: `spikes/atlas-renderer-decision/package.json`
- Create: `spikes/atlas-renderer-decision/package-lock.json`
- Create: `spikes/atlas-renderer-decision/.gitignore`
- Create: `spikes/atlas-renderer-decision/tsconfig.json`
- Create: `spikes/atlas-renderer-decision/vite.config.ts`
- Create: `spikes/atlas-renderer-decision/index.html`
- Create: `spikes/atlas-renderer-decision/src/r0/main.ts`
- Create: `spikes/atlas-renderer-decision/src/r0/ProbeOnlyAssets.ts`
- Create: `spikes/atlas-renderer-decision/scripts/generate-r0-probe.mjs`
- Create: `spikes/atlas-renderer-decision/public/r0-assets/probe-source.ply`
- Create: `spikes/atlas-renderer-decision/public/r0-assets/probe-source-lod.rad`
- Create: `spikes/atlas-renderer-decision/public/r0-assets/LICENSE.txt`
- Create: `spikes/atlas-renderer-decision/src/server/requestLedger.ts`
- Create: `spikes/atlas-renderer-decision/tests/r0Harness.test.ts`

- [ ] **Step 1: Write the failing R0 harness test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('R0 identifies test assets as probe-only and never as final visual evidence', () => {
  const assets = read('../src/r0/ProbeOnlyAssets.ts')
  assert.match(assets, /purpose: 'r0-probe-only'/)
  assert.match(assets, /licenseUrl/)
  assert.doesNotMatch(assets, /asset-readiness.*passed|brunoApproval: true/)
})

test('the request ledger records Range, order, bytes, abort, and close', () => {
  const ledger = read('../src/server/requestLedger.ts')
  for (const field of ['range', 'sequence', 'bytesWritten', 'clientAborted', 'closedAt']) {
    assert.match(ledger, new RegExp(field))
  }
})
```

- [ ] **Step 2: Create the isolated package and lockfile**

```json
{
  "name": "atlas-renderer-decision-spike",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "tsc --noEmit && vite build",
    "test": "node --test tests/*.test.ts"
  },
  "dependencies": {
    "@dimforge/rapier3d": "0.19.3",
    "@sparkjsdev/spark": "2.1.0",
    "three": "0.184.0"
  },
  "devDependencies": {
    "typescript": "5.9.3",
    "vite": "7.2.2"
  }
}
```

Run: `npm install --prefix spikes/atlas-renderer-decision`

Expected: `package-lock.json` is created; the root dependency list is unchanged.

- [ ] **Step 3: Add the spike-local ignore rules**

```gitignore
node_modules/
dist/
.spark-build/
.asset-tools/
```

- [ ] **Step 4: Define probe-only public asset metadata**

```ts
export type ProbeOnlyAsset = {
  id: string
  url: string
  licenseUrl: string
  source: 'deterministic-generated' | 'licensed-public'
  purpose: 'r0-probe-only'
}

export const PROBE_ONLY_ASSETS: readonly ProbeOnlyAsset[] = [
  {
    id: 'atlas-deterministic-r0-probe',
    url: '/r0-assets/probe-source-lod.rad',
    licenseUrl: '/r0-assets/LICENSE.txt',
    source: 'deterministic-generated',
    purpose: 'r0-probe-only',
  },
]
```

Generate the probe and its paged `.RAD` before running R0:

```powershell
node spikes/atlas-renderer-decision/scripts/generate-r0-probe.mjs --count 262144 --output spikes/atlas-renderer-decision/public/r0-assets/probe-source.ply
git clone --depth 1 --branch v2.1.0 https://github.com/sparkjsdev/spark.git spikes/atlas-renderer-decision/.spark-build
cargo run --release --manifest-path spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml -- spikes/atlas-renderer-decision/public/r0-assets/probe-source.ply --quality
```

`generate-r0-probe.mjs` writes a deterministic standard 3DGS PLY containing four spatial detail clusters and exactly `262,144` splats, so the builder produces multiple 65,536-splat pages. `LICENSE.txt` identifies the generated fixture as project-owned test data. The execution agent may substitute a licensed public `.RAD` only by setting `source: 'licensed-public'`, recording its license and SHA-256, and keeping `purpose: 'r0-probe-only'`. `verify-atlas-renderer-assets.mjs` rejects every `r0-probe-only` asset from the final visual set.

- [ ] **Step 5: Implement observable HTTP Range instrumentation**

`requestLedger.ts` serves probe files with `206`, `Accept-Ranges: bytes`, exact `Content-Range`, and exact content length. It records request ID, monotonic `sequence`, URL, Range header, requested interval, bytes written, start/end timestamps, `clientAborted`, and `closedAt`; read-only `/__atlas-spike/r0/requests` and reset-only `/__atlas-spike/r0/reset` expose the ledger.

- [ ] **Step 6: Run the harness test and build**

```powershell
node --test spikes/atlas-renderer-decision/tests/r0Harness.test.ts
npm --prefix spikes/atlas-renderer-decision run build
```

Expected: 2 tests pass; TypeScript and Vite exit `0`.

- [ ] **Step 7: Commit Gate R0 harness setup**

```powershell
git add spikes/atlas-renderer-decision
git commit -m "test: add Atlas Gate R0 probe harness"
```

### Task 3: Execute Gate R0 Spark capability verification

**Files:**
- Create: `spikes/atlas-renderer-decision/src/r0/capabilityTypes.ts`
- Create: `spikes/atlas-renderer-decision/src/r0/prefetchScenarios.ts`
- Create: `spikes/atlas-renderer-decision/src/r0/SparkCapabilityProbe.ts`
- Create: `spikes/atlas-renderer-decision/src/r0/DisposalProbe.ts`
- Create: `spikes/atlas-renderer-decision/tests/r0Capability.test.ts`
- Create: `scripts/run-atlas-renderer-r0.mjs`
- Create: `scripts/verify-atlas-renderer-r0.mjs`
- Create: `docs/atlas-renderer-decision/gate-r0-capabilities.schema.json`
- Create: `docs/atlas-renderer-decision/gate-r0-capabilities.json`

- [ ] **Step 1: Write the failing capability-shape and public-API tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { REQUIRED_R0_CAPABILITIES, createEmptyR0Report } from '../src/r0/capabilityTypes.ts'

test('Gate R0 requires every Atlas Spark capability before expensive work', () => {
  assert.deepEqual(REQUIRED_R0_CAPABILITIES, [
    'cameraFoveationPriority', 'targetHeaderPrefetch', 'targetRootPrefetch',
    'velocityCorridorPrefetch', 'requestReprioritization', 'requestCancellation',
    'residentPageTelemetry', 'requestedPageTelemetry', 'decodedPageTelemetry',
    'evictedPageTelemetry', 'globalBudgetControl', 'disposal', 'reinitialization',
  ])
  assert.equal(Object.values(createEmptyR0Report().capabilities).every((value) => value === 'unsupported'), true)
})

test('Spark probe uses public APIs and observable evidence only', () => {
  const source = readFileSync(new URL('../src/r0/SparkCapabilityProbe.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /\._|\[['"][^'"]+['"]\]|private|monkeyPatch|prototype\[/)
  assert.match(source, /SparkRenderer|SplatMesh|SplatPager/)
  assert.match(source, /requestLedger/)
})
```

- [ ] **Step 2: Define the exact R0 report**

```ts
export type CapabilityState = 'confirmed' | 'unsupported' | 'failed'

export const REQUIRED_R0_CAPABILITIES = [
  'cameraFoveationPriority', 'targetHeaderPrefetch', 'targetRootPrefetch',
  'velocityCorridorPrefetch', 'requestReprioritization', 'requestCancellation',
  'residentPageTelemetry', 'requestedPageTelemetry', 'decodedPageTelemetry',
  'evictedPageTelemetry', 'globalBudgetControl', 'disposal', 'reinitialization',
] as const

export type GateR0Report = {
  status: 'passed' | 'blocked'
  sparkVersion: '2.1.0'
  threeVersion: '0.184.0'
  publicProbeAssetSha256: string
  capabilities: Record<(typeof REQUIRED_R0_CAPABILITIES)[number], CapabilityState>
  requestLedgerSha256: string
  browserEvidenceSha256: string
}
```

- [ ] **Step 3: Implement deterministic navigation capability scenarios**

`prefetchScenarios.ts` exports five timestamped inputs: target selection requests header/root; speed/direction/ETA changes the velocity corridor; retargeting reorders queued requests; cancellation aborts stale requests within `500ms` and `1MB`; and disposal/reinitialization returns pages, workers, requests, listeners, and canvas counts to baseline before a new renderer loads the same probe asset.

- [ ] **Step 4: Implement the public Spark probe**

Use only documented constructor options and methods on `SparkRenderer`, `SplatMesh`, and publicly exported `SplatPager`, plus browser/server observations. Camera/foveation requires changed request or residency priority after camera rotation. Target and velocity capabilities require an explicit public invocation plus matching request-ledger order. Page telemetry requires exact requested/decoded/resident/evicted counts, not estimates from total bytes. Global budget requires a measurable fixed `maxPagedSplats` ceiling. Unsupported API surfaces remain `unsupported`; exceptions become `failed`.

- [ ] **Step 5: Implement disposal and reinitialization evidence**

`DisposalProbe` records before/after canvas, worker, request, listener, page, geometry, texture, physics, and Spark renderer counts. It disposes `SplatMesh` and `SparkRenderer`, exits the route, creates a new WebGL2 + Spark runtime with a distinct scene/camera/coordinate frame, reloads the probe asset, returns once to the first runtime class, and requires every pre-reinitialization delta to be zero. This proves public disposal and reinitialization mechanics needed for Space-to-Surface routing without claiming that the probe asset passes the visual gate.

- [ ] **Step 6: Run Gate R0 through a managed server**

Run:

```powershell
node --test spikes/atlas-renderer-decision/tests/r0Capability.test.ts
node scripts/run-atlas-renderer-r0.mjs --port 4317
node scripts/verify-atlas-renderer-r0.mjs
```

`run-atlas-renderer-r0.mjs` starts Vite hidden, waits for `/__atlas-spike/health`, runs the browser probe, writes the capability and request-ledger artifacts, and stops Vite in `finally`.

Expected: tests pass; the runner releases port `4317`; the verifier exits `0` only when all required capabilities are `confirmed`. Otherwise it writes `status: blocked`, exits `1`, and Asset Readiness does not start.

- [ ] **Step 7: Commit Gate R0 evidence**

```powershell
git add spikes/atlas-renderer-decision/src/r0 spikes/atlas-renderer-decision/tests/r0Capability.test.ts scripts/run-atlas-renderer-r0.mjs scripts/verify-atlas-renderer-r0.mjs docs/atlas-renderer-decision/gate-r0-capabilities.schema.json docs/atlas-renderer-decision/gate-r0-capabilities.json
git commit -m "test: verify Atlas Spark capabilities at Gate R0"
```

### Task 4: Complete the Asset Readiness Gate

**Files:**
- Create: `spikes/atlas-renderer-decision/assets/source/atlas-scout.blend`
- Create: `spikes/atlas-renderer-decision/assets/source/navigation-relic.blend`
- Create: `spikes/atlas-renderer-decision/assets/source/navigation-relic-material-coarse.png`
- Create: `spikes/atlas-renderer-decision/assets/source/navigation-relic-material-medium.png`
- Create: `spikes/atlas-renderer-decision/assets/source/navigation-relic-material-fine.png`
- Create: `spikes/atlas-renderer-decision/assets/source/navigation-relic-capture/transforms.json`
- Create: `spikes/atlas-renderer-decision/assets/source/navigation-relic-capture/images/`
- Create: `spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin.blend`
- Create: `spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin-gameplay-materials.png`
- Create: `spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin-capture/transforms.json`
- Create: `spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin-capture/images/`
- Create: `spikes/atlas-renderer-decision/public/models/atlas-spike-scout.glb`
- Create: `spikes/atlas-renderer-decision/public/models/navigation-relic-collider.glb`
- Create: `spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/coarse.glb`
- Create: `spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/geometry-1.glb`
- Create: `spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/geometry-2.glb`
- Create: `spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-coarse.ktx2`
- Create: `spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-medium.ktx2`
- Create: `spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-fine.ktx2`
- Create: `spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/page-manifest.json`
- Create: `spikes/atlas-renderer-decision/public/splats/navigation-relic-source.spz`
- Create: `spikes/atlas-renderer-decision/public/splats/navigation-relic.rad`
- Create: `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-source.spz`
- Create: `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.rad`
- Create: `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-gameplay.glb`
- Create: `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-collider.glb`
- Create: `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-navmesh.glb`
- Create: `spikes/atlas-renderer-decision/public/surfaces/ai-research/gameplay-materials.ktx2`
- Create: `spikes/atlas-renderer-decision/scripts/capture-toolchain.mjs`
- Create: `spikes/atlas-renderer-decision/scripts/export-relic-assets.py`
- Create: `spikes/atlas-renderer-decision/scripts/export-ship-assets.py`
- Create: `spikes/atlas-renderer-decision/scripts/render-relic-capture.py`
- Create: `spikes/atlas-renderer-decision/scripts/export-surface-gameplay-assets.py`
- Create: `spikes/atlas-renderer-decision/scripts/render-surface-capture.py`
- Create: `spikes/atlas-renderer-decision/scripts/build-page-manifest.mjs`
- Create: `spikes/atlas-renderer-decision/scripts/record-asset-readiness.mjs`
- Create: `spikes/atlas-renderer-decision/scripts/verify-rad.mjs`
- Create: `scripts/verify-atlas-renderer-assets.mjs`
- Create: `tests/atlasRendererAssetReadiness.test.ts`
- Create: `docs/atlas-renderer-decision/asset-readiness.schema.json`
- Create: `docs/atlas-renderer-decision/asset-readiness.json`
- Create: `docs/atlas-renderer-decision/asset-readiness-review.md`

- [ ] **Step 1: Write the failing provenance and final-asset tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const manifest = JSON.parse(readFileSync(new URL('../docs/atlas-renderer-decision/asset-readiness.json', import.meta.url), 'utf8'))

test('Asset Readiness records final provenance, licenses, hashes, contracts, limits, and approval', () => {
  assert.equal(manifest.status, 'passed')
  assert.equal(manifest.assetSet, 'atlas-final-r1')
  assert.equal(manifest.commonRelicDesignSource.id, 'navigation-relic-source-v1')
  assert.equal(manifest.flagshipSurfaceDesignSource.id, 'ai-research-landing-basin-source-v1')
  assert.equal(manifest.assets.some((asset: { id: string }) => asset.id === 'ai-research-landing-basin-rad'), true)
  assert.equal(manifest.assets.some((asset: { id: string }) => asset.id === 'ai-research-landing-basin-collider'), true)
  assert.equal(manifest.assets.some((asset: { id: string }) => asset.id === 'ai-research-landing-basin-navmesh'), true)
  assert.match(manifest.assetSetSha256, /^[a-f0-9]{64}$/)
  assert.equal(manifest.assets.every((asset: { sha256: string }) => /^[a-f0-9]{64}$/.test(asset.sha256)), true)
  assert.equal(manifest.assets.every((asset: { license: { id: string; source: string } }) => asset.license.id && asset.license.source), true)
  assert.equal(manifest.brunoApproval.approved, true)
})

test('probe-only assets cannot satisfy the final visual gate', () => {
  assert.equal(manifest.assets.some((asset: { purpose: string }) => asset.purpose === 'r0-probe-only'), false)
})
```

- [ ] **Step 2: Verify the absent-manifest failure**

Run: `node --test tests/atlasRendererAssetReadiness.test.ts`

Expected: FAIL with `ENOENT` for `asset-readiness.json`.

- [ ] **Step 3: Define the final asset record**

```ts
export type FinalAssetRecord = {
  id: string
  purpose: 'atlas-final-r1'
  sourcePath: string
  outputPath: string
  sha256: string
  bytes: number
  maxBytes: number
  boundsMeters: readonly [number, number, number]
  requiredNodes: readonly string[]
  materialLayers: readonly string[]
  license: { id: string; source: string; author: string }
  toolchain: readonly { name: string; version: string; command: string }[]
}
```

`asset-readiness.schema.json` requires the PBR ship; relic coarse/geometry/KTX2 mesh pages, collider, SPZ, and RAD; and the flagship surface RAD, source SPZ, gameplay GLB/KTX2, collider, and navmesh. It records the shared `navigation-relic-source-v1` design ID and the `ai-research-landing-basin-source-v1` design ID; source hashes; SPZ reconstruction/export commands; RAD builder tag, commit, and command; GLB/KTX2/collider/navmesh tools; licenses; hashes; required nodes; material layers; coordinate frames; bounds; byte limits; reviewer; date; artifact paths; and Bruno-level approval. Every object uses `additionalProperties: false`.

- [ ] **Step 4: Capture exact toolchain versions and commands**

Run:

```powershell
git clone --depth 1 --branch v2.1.0 https://github.com/sparkjsdev/spark.git spikes/atlas-renderer-decision/.spark-build
blender --version
toktx --version
npx @gltf-transform/cli --version
ns-train --version
git -C spikes/atlas-renderer-decision/.spark-build rev-parse HEAD
```

`capture-toolchain.mjs` records stdout plus the exact commands below. Empty versions or a Spark commit that does not resolve from tag `v2.1.0` block the gate.

- [ ] **Step 5: Build mesh, collider, KTX2, SPZ, and RAD from the recorded source**

```powershell
blender -b spikes/atlas-renderer-decision/assets/source/atlas-scout.blend -P spikes/atlas-renderer-decision/scripts/export-ship-assets.py -- --output spikes/atlas-renderer-decision/public/models/atlas-spike-scout.glb
blender -b spikes/atlas-renderer-decision/assets/source/navigation-relic.blend -P spikes/atlas-renderer-decision/scripts/export-relic-assets.py -- --output spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic --collider spikes/atlas-renderer-decision/public/models/navigation-relic-collider.glb
blender -b spikes/atlas-renderer-decision/assets/source/navigation-relic.blend -P spikes/atlas-renderer-decision/scripts/render-relic-capture.py -- --output spikes/atlas-renderer-decision/assets/source/navigation-relic-capture --views 240 --width 1920 --height 1080
toktx --t2 --encode uastc --genmipmap spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-coarse.ktx2 spikes/atlas-renderer-decision/assets/source/navigation-relic-material-coarse.png
toktx --t2 --encode uastc --genmipmap spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-medium.ktx2 spikes/atlas-renderer-decision/assets/source/navigation-relic-material-medium.png
toktx --t2 --encode uastc --genmipmap spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-fine.ktx2 spikes/atlas-renderer-decision/assets/source/navigation-relic-material-fine.png
ns-train splatfacto --data spikes/atlas-renderer-decision/assets/source/navigation-relic-capture --output-dir spikes/atlas-renderer-decision/.asset-tools/nerfstudio
ns-export gaussian-splat --load-config spikes/atlas-renderer-decision/.asset-tools/nerfstudio/config.yml --output-dir spikes/atlas-renderer-decision/.asset-tools/gaussian
npm --prefix spikes/atlas-renderer-decision/.spark-build run assets:compress -- spikes/atlas-renderer-decision/.asset-tools/gaussian/point_cloud.ply
Copy-Item -LiteralPath spikes/atlas-renderer-decision/.asset-tools/gaussian/point_cloud.spz -Destination spikes/atlas-renderer-decision/public/splats/navigation-relic-source.spz
cargo run --release --manifest-path spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml -- spikes/atlas-renderer-decision/public/splats/navigation-relic-source.spz --quality
Move-Item -LiteralPath spikes/atlas-renderer-decision/public/splats/navigation-relic-source-lod.rad -Destination spikes/atlas-renderer-decision/public/splats/navigation-relic.rad
node spikes/atlas-renderer-decision/scripts/build-page-manifest.mjs --root spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic
blender -b spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin.blend -P spikes/atlas-renderer-decision/scripts/export-surface-gameplay-assets.py -- --gameplay spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-gameplay.glb --collider spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-collider.glb --navmesh spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-navmesh.glb
blender -b spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin.blend -P spikes/atlas-renderer-decision/scripts/render-surface-capture.py -- --output spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin-capture --views 480 --width 1920 --height 1080
ns-train splatfacto --data spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin-capture --output-dir spikes/atlas-renderer-decision/.asset-tools/surface-nerfstudio
ns-export gaussian-splat --load-config spikes/atlas-renderer-decision/.asset-tools/surface-nerfstudio/config.yml --output-dir spikes/atlas-renderer-decision/.asset-tools/surface-gaussian
npm --prefix spikes/atlas-renderer-decision/.spark-build run assets:compress -- spikes/atlas-renderer-decision/.asset-tools/surface-gaussian/point_cloud.ply
Copy-Item -LiteralPath spikes/atlas-renderer-decision/.asset-tools/surface-gaussian/point_cloud.spz -Destination spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-source.spz
cargo run --release --manifest-path spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml -- spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-source.spz --quality
Move-Item -LiteralPath spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-source-lod.rad -Destination spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.rad
toktx --t2 --encode uastc --genmipmap spikes/atlas-renderer-decision/public/surfaces/ai-research/gameplay-materials.ktx2 spikes/atlas-renderer-decision/assets/source/ai-research-landing-basin-gameplay-materials.png
```

The build scripts copy and rename only verified outputs. `asset-readiness.json` records the resolved commands and hashes. The relic mesh pages and relic 3DGS capture derive from one `navigation-relic.blend` composition, scale, coordinate frame, and design-source hash. The surface `.RAD`, gameplay GLB, collider, and navmesh derive from one `ai-research-landing-basin.blend` design source and use the same planet-local meter frame.

- [ ] **Step 6: Enforce exact asset limits and contracts**

`verify-atlas-renderer-assets.mjs` requires: ship GLB at most `30 MiB`; coarse relic at most `2 MiB`; each geometry page at most `16 MiB`; relic KTX2 pages combined at most `48 MiB`; relic collider at most `2 MiB`; relic SPZ at most `128 MiB`; relic RAD at most `160 MiB`; surface gameplay GLB at most `32 MiB`; surface collider at most `12 MiB`; navmesh at most `4 MiB`; surface gameplay KTX2 at most `48 MiB`; surface SPZ at most `384 MiB`; and surface RAD at most `512 MiB`. It validates GLB/KTX2/RAD signatures, HTTP Range access to both RAD header/root/page intervals, bounds, common coordinate frames, collider closure, navmesh connectivity, `Ship.Root`, `Engine.Main`, all RCS nodes, `Collision.Relic`, `Safety.Approach`, `Navigation.Docking`, `Surface.Spawn`, `Surface.ReturnBeacon`, PBR metal/rough layers, page-manifest ranges, and no collider render material.

- [ ] **Step 7: Complete Bruno-level human asset approval**

`asset-readiness-review.md` records reviewer/date/reference browser/GPU, common-source proof, ship PBR response, relic mesh/splat parity, surface splat/gameplay/collider/navmesh alignment, surface walking scale, silhouette, macro detail, close detail, material layers, collider alignment, black-background edges, and side-by-side motion captures. Every row is pass/fail and cites an artifact hash. Missing final assets or any failed row keeps `status: blocked`.

After the review is complete, generate the machine-readable gate from measured files rather than editing hashes by hand:

```powershell
node spikes/atlas-renderer-decision/scripts/capture-toolchain.mjs --output output/atlas-renderer-decision/asset-toolchain.json
node spikes/atlas-renderer-decision/scripts/record-asset-readiness.mjs --assets spikes/atlas-renderer-decision/public --toolchain output/atlas-renderer-decision/asset-toolchain.json --review docs/atlas-renderer-decision/asset-readiness-review.md --output docs/atlas-renderer-decision/asset-readiness.json
```

- [ ] **Step 8: Run and commit the Asset Readiness Gate**

```powershell
node --test tests/atlasRendererAssetReadiness.test.ts
node scripts/verify-atlas-renderer-assets.mjs
node spikes/atlas-renderer-decision/scripts/verify-rad.mjs
git add spikes/atlas-renderer-decision/assets/source spikes/atlas-renderer-decision/public spikes/atlas-renderer-decision/scripts docs/atlas-renderer-decision/asset-readiness.schema.json docs/atlas-renderer-decision/asset-readiness.json docs/atlas-renderer-decision/asset-readiness-review.md scripts/verify-atlas-renderer-assets.mjs tests/atlasRendererAssetReadiness.test.ts
git commit -m "assets: pass the Atlas renderer asset readiness gate"
```

Expected: tests and verifiers exit `0`; every artifact is `atlas-final-r1`; Asset Readiness reports `passed`.

### Task 5: Build the Gate R1 common sequential Space-to-Surface harness

**Files:**
- Create: `spikes/atlas-renderer-decision/src/r1/main.ts`
- Create: `spikes/atlas-renderer-decision/src/r1/RendererAdapter.ts`
- Create: `spikes/atlas-renderer-decision/src/r1/ScenarioController.ts`
- Create: `spikes/atlas-renderer-decision/src/r1/RecordedFlight.ts`
- Create: `spikes/atlas-renderer-decision/src/r1/ColliderProxy.ts`
- Create: `spikes/atlas-renderer-decision/src/r1/SharedSceneContent.ts`
- Create: `spikes/atlas-renderer-decision/src/r1/SurfaceScenario.ts`
- Create: `spikes/atlas-renderer-decision/src/r1/RuntimeTransitionProbe.ts`
- Create: `spikes/atlas-renderer-decision/tests/r1Harness.test.ts`

- [ ] **Step 1: Write the final-asset and one-canvas tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('Gate R1 consumes only Asset Readiness hashes', () => {
  const main = source('../src/r1/main.ts')
  assert.match(main, /asset-readiness\.json/)
  assert.match(main, /assertApprovedAssetHashes/)
  assert.doesNotMatch(main, /ProbeOnlyAssets|r0-probe-only/)
})

test('each candidate has at most one active canvas across Space and Surface', () => {
  const main = source('../src/r1/main.ts')
  assert.match(main, /await spaceAdapter\.dispose\(\)/)
  assert.match(main, /assertNoActiveGpuRuntime\(\)/)
  assert.ok(main.indexOf('await spaceAdapter.dispose()') < main.indexOf('await surfaceAdapter.initialize()'))
  assert.doesNotMatch(main, /overlayCanvas|secondaryCanvas|compositeCanvas/)
})

test('the comparison includes the approved first-person surface path', () => {
  const scenario = source('../src/r1/SurfaceScenario.ts')
  assert.match(scenario, /ai-research-landing-basin/)
  assert.match(scenario, /first-person/)
  assert.doesNotMatch(scenario, /rover|flyableLander|visibleAvatar/)
})
```

- [ ] **Step 2: Define the renderer-neutral adapter**

```ts
export interface RendererAdapter {
  readonly candidate:
    | 'unified-webgl2-spark'
    | 'split-webgpu-space-webgl2-spark-surface'
  readonly phase: 'space' | 'surface'
  readonly canvas: HTMLCanvasElement
  initialize(): Promise<void>
  renderScenarioFrame(frame: ScenarioFrame): Promise<RenderedFrameEvidence>
  forceContextLoss(): void
  dispose(): Promise<void>
}
```

- [ ] **Step 3: Implement the fixed compound recording**

`RecordedFlight.ts` exports exactly `4,500` Space samples at `60Hz` for a 75-second flight: station departure, free 6DOF translation, two rolls, rapid `140°` turns, target lock, directed autopilot, acceleration, cruise, braking, glancing collider contact, observation hold, and atmospheric entry. `SurfaceScenario.ts` then exports exactly `5,400` samples at `60Hz` for a 90-second first-person path through `ai-research-landing-basin`: spawn hold, recognizable coarse view, forward/strafe traversal, three rapid turns, collider contact, research-beacon interaction, return-beacon interaction, and orbit return. Both candidates use the same input hashes, fixed Rapier steps, camera transforms, approved asset hashes, exposure intent, network schedule, and capture timestamps.

- [ ] **Step 4: Connect common content and collision**

`SharedSceneContent` creates the PBR ship, procedural planet sphere/atmosphere, star field, and true-black background. In Space, `ColliderProxy` loads only `navigation-relic-collider.glb`; approach, collision, and docking never query splats or rendered mesh detail. On Surface, both candidates load the same approved RAD, gameplay GLB, navmesh, and `landing-basin-collider.glb`; walking collision and interaction never query splats.

`RuntimeTransitionProbe` permits network/CPU prefetch of the surface RAD header/root, gameplay manifest, navmesh, and collider during atmospheric entry, but forbids surface GPU allocation while Space is active. It records Space disposal completion, zero active canvas/renderer/page/physics state, Surface initialization, first recognizable Surface frame, and the inverse sequence on orbit return.

- [ ] **Step 5: Run the R1 harness tests**

```powershell
node --test spikes/atlas-renderer-decision/tests/r1Harness.test.ts
npm --prefix spikes/atlas-renderer-decision run build
```

Expected: tests pass; build exits `0`; both candidate URLs keep at most one active canvas/GPU runtime, traverse the same approved surface, and reject unapproved hashes.

- [ ] **Step 6: Commit the common R1 harness**

```powershell
git add spikes/atlas-renderer-decision/src/r1 spikes/atlas-renderer-decision/tests/r1Harness.test.ts
git commit -m "feat: add the Atlas Gate R1 flight harness"
```

### Task 6: Implement Candidate B visual mesh and material page streaming

**Files:**
- Create: `spikes/atlas-renderer-decision/src/streaming/PageManifest.ts`
- Create: `spikes/atlas-renderer-decision/src/streaming/MeshPageScheduler.ts`
- Create: `spikes/atlas-renderer-decision/src/streaming/MeshPagePool.ts`
- Create: `spikes/atlas-renderer-decision/src/streaming/MeshStreamingWorkerClient.ts`
- Create: `spikes/atlas-renderer-decision/src/streaming/meshStreaming.worker.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/WebGpuMeshAdapter.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/MeshRelic.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/WebGpuPlanet.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/WebGpuPost.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/CandidateBFrameProbe.ts`
- Create: `spikes/atlas-renderer-decision/tests/webGpuVisualStreaming.test.ts`
- Create: `scripts/run-atlas-candidate-b-continuity.mjs`

- [ ] **Step 1: Write the renderer-neutral page-manifest tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { PAGE_STATES, parsePageManifest } from '../src/streaming/PageManifest.ts'

const FINAL_MANIFEST_JSON = readFileSync(
  new URL('../public/mesh-pages/navigation-relic/page-manifest.json', import.meta.url), 'utf8',
)

test('Candidate B manifest has visible coarse, geometry, and KTX2 material pages', () => {
  const manifest = parsePageManifest(FINAL_MANIFEST_JSON)
  assert.equal(manifest.entityId, 'navigation-relic')
  assert.equal(manifest.pages[0].kind, 'coarse-mesh')
  assert.ok(manifest.pages.some((page) => page.kind === 'geometry-refinement'))
  assert.ok(manifest.pages.some((page) => page.kind === 'material-refinement' && page.url.endsWith('.ktx2')))
  assert.equal(manifest.pages.every((page) => page.byteRange[1] > page.byteRange[0]), true)
})

test('every page state is observable', () => {
  assert.deepEqual(PAGE_STATES, ['requested', 'decoded', 'resident', 'evicted'])
})
```

- [ ] **Step 2: Define the complete page contract**

```ts
export type VisualPageKind = 'coarse-mesh' | 'geometry-refinement' | 'material-refinement'
export type VisualPageState = 'requested' | 'decoded' | 'resident' | 'evicted'

export type VisualPage = {
  id: string
  entityId: 'navigation-relic' | 'ai-research-planet'
  kind: VisualPageKind
  url: string
  byteRange: readonly [start: number, endExclusive: number]
  sha256: string
  decodedBytes: number
  dependencies: readonly string[]
  projectedPixelsMin: number
}

export type RendererNeutralPageManifest = {
  version: 1
  sourceDesignId: 'navigation-relic-source-v1'
  entityId: VisualPage['entityId']
  pages: readonly VisualPage[]
}
```

- [ ] **Step 3: Implement Range fetch, cancellation, and Worker decode**

`MeshPageScheduler` owns one `AbortController` per request and sends `{ type: 'fetch-decode', page, generation }` to `MeshStreamingWorkerClient`. The worker fetches `Range: bytes=start-end`, requires `206`, verifies `Content-Range` and SHA-256, and decodes meshopt/glTF geometry or KTX2 payloads off the main thread. Retargeting increments generation, reprioritizes queued pages, and aborts obsolete requests. Worker responses contain page ID, source bytes, decoded bytes, decode time, and transferable buffers.

- [ ] **Step 4: Implement the fixed page pool and telemetry**

```ts
export type PageTelemetrySnapshot = {
  requested: number
  decoded: number
  resident: number
  evicted: number
  residentBytes: number
  inFlightBytes: number
  staleBytes: number
  cancellationLatencyMs: number
}
```

`MeshPagePool` installs decoded pages into fixed slots, pins the visible coarse page and active cross-fade pages, and evicts the least-recently-used unpinned page. Every transition emits exactly one state event. The same scheduler and global byte ceiling cover the relic geometry, relic KTX2 pages, and procedural planet material-refinement pages.

- [ ] **Step 5: Connect pages to `MeshRelic` and planet material**

`MeshRelic` shows the coarse GLB as soon as its page becomes resident. Geometry pages replace named mesh primitives through a `600ms` deterministic cross-fade; KTX2 pages replace the same PBR material slots without changing material identity. `WebGpuPlanet` submits its KTX2/material pages to the same scheduler. A page becomes visual evidence only after `MeshRelic.applyGeometryPage()` or `WebGpuPlanet.applyMaterialPage()` returns a rendered-frame token containing `pageId`, `frameId`, and manifest hash.

- [ ] **Step 6: Write actual-frame continuity and cancellation tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { runCandidateBFrameSequence } from '../src/candidates/webgpu/CandidateBFrameProbe.ts'

test('recognizable time comes from the rendered coarse page', async () => {
  const evidence = await runCandidateBFrameSequence('slow-4g')
  assert.equal(evidence.firstRecognizableFrame.appliedPages.includes('relic-coarse'), true)
  assert.ok(evidence.firstRecognizableFrame.pixelCoverage > 0)
})

test('geometry and material refinements change rendered frames without popping', async () => {
  const evidence = await runCandidateBFrameSequence('current')
  assert.ok(evidence.appliedKinds.includes('geometry-refinement'))
  assert.ok(evidence.appliedKinds.includes('material-refinement'))
  assert.ok(evidence.maxNormalizedFrameDiscontinuity <= 0.12)
})

test('retargeting cancels visual page work and stabilizes residency', async () => {
  const evidence = await runCandidateBFrameSequence('midflight-cancel')
  assert.ok(evidence.cancelLatencyMs <= 500)
  assert.ok(evidence.staleBytes <= 1_048_576)
  assert.equal(evidence.finalResidentBytes <= evidence.gpuBudgetBytes, true)
})
```

- [ ] **Step 7: Implement the true WebGPU adapter**

Explicitly request a `GPUAdapter` and `GPUDevice`, pass the device into `THREE.WebGPURenderer`, await initialization, and assert `renderer.backend.isWebGPUBackend === true`. The Candidate B Space adapter does not import Spark or allow Three's WebGL fallback. `renderScenarioFrame()` advances the page scheduler, applies decoded visual pages, renders once, and returns applied page IDs and telemetry for that exact frame. After the 75-second Space recording it destroys the device, canvas, workers, pages, and physics world; only then may the shared WebGL2 + Spark Surface adapter start. This sequential surface step does not make Candidate B eligible as an automatic production fallback.

- [ ] **Step 8: Run Candidate B visual streaming gates**

```powershell
node --test spikes/atlas-renderer-decision/tests/webGpuVisualStreaming.test.ts
node scripts/run-atlas-candidate-b-continuity.mjs --profiles current,slow-4g,midflight-cancel
npm --prefix spikes/atlas-renderer-decision run build
```

Expected: tests and build pass; recognizable time is tied to the coarse rendered frame; geometry and KTX2 pages are visibly applied; requested/decoded/resident/evicted counters are non-zero; continuity, cancellation, and memory thresholds pass.

- [ ] **Step 9: Commit Candidate B visual streaming**

```powershell
git add spikes/atlas-renderer-decision/src/streaming spikes/atlas-renderer-decision/src/candidates/webgpu spikes/atlas-renderer-decision/tests/webGpuVisualStreaming.test.ts scripts/run-atlas-candidate-b-continuity.mjs
git commit -m "feat: stream Candidate B mesh and material pages"
```

### Task 7: Implement Candidate A with one explicit Spark update per frame

**Files:**
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/SparkWebGlAdapter.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/SparkRelic.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/WebGlPlanet.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/WebGlPost.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/SparkFrameProbe.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/SparkSurfaceAdapter.ts`
- Create: `spikes/atlas-renderer-decision/tests/webGlSparkSingleUpdate.test.ts`

- [ ] **Step 1: Write the single-update source and runtime tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { runSparkScenarioCounterProbe } from '../src/candidates/webgl/SparkFrameProbe.ts'

const adapterSource = readFileSync(
  new URL('../src/candidates/webgl/SparkWebGlAdapter.ts', import.meta.url), 'utf8',
)

test('Candidate A disables automatic Spark updates', () => {
  assert.match(adapterSource, /autoUpdate:\s*false/)
})

test('one scenario frame performs one awaited Spark update before one render', () => {
  assert.equal((adapterSource.match(/await this\.spark\.update\(/g) ?? []).length, 1)
  assert.equal((adapterSource.match(/this\.renderer\.render\(/g) ?? []).length, 1)
  assert.ok(adapterSource.indexOf('await this.spark.update') < adapterSource.indexOf('this.renderer.render'))
})

test('the full scenario records exactly one Spark update per frame', async () => {
  const evidence = await runSparkScenarioCounterProbe()
  assert.equal(evidence.scenarioFrames, 9_900)
  assert.equal(evidence.sparkUpdateCalls, 9_900)
  assert.equal(evidence.maxUpdatesInOneFrame, 1)
  assert.deepEqual(evidence.phaseFrames, { space: 4_500, surface: 5_400 })
})
```

- [ ] **Step 2: Verify the missing-adapter failure**

Run: `node --test spikes/atlas-renderer-decision/tests/webGlSparkSingleUpdate.test.ts`

Expected: FAIL with `ENOENT` for `SparkWebGlAdapter.ts`.

- [ ] **Step 3: Implement the unified WebGL2 + Spark adapter**

```ts
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
const spark = new SparkRenderer({
  renderer,
  autoUpdate: false,
  lodSplatCount: 2_500_000,
  maxPagedSplats: 16_777_216,
  numLodFetchers: 3,
})
scene.add(spark)

async function renderScenarioFrame(frame: ScenarioFrame) {
  applyScenarioFrame(frame)
  const updateStarted = performance.now()
  await spark.update({ scene, camera })
  telemetry.recordSparkSortLatency(frame.id, performance.now() - updateStarted)
  renderer.render(scene, camera)
  return telemetry.finishRenderedFrame(frame.id)
}
```

No animation callback, `onBeforeRender`, telemetry hook, or post-processing pass may call `spark.update()` again. Sort latency starts immediately before and ends immediately after the explicit awaited call; it excludes `renderer.render()` and post-processing.

- [ ] **Step 4: Load the approved paged RAD visual**

```ts
const relic = new SplatMesh({
  url: '/splats/navigation-relic.rad',
  paged: true,
  raycastable: false,
  lodScale: 1,
})
scene.add(relic)
```

Verify its hash against Asset Readiness before adding it. Traditional PBR ship, planet sphere/atmosphere, star field, Bloom, and collider remain in the same scene and depth buffer. All gameplay collision uses `navigation-relic-collider.glb`.

After atmospheric entry and complete Space disposal, `SparkSurfaceAdapter` creates a new WebGL2 renderer and Spark instance with `autoUpdate: false`, loads `/surfaces/ai-research/landing-basin.rad`, and runs the same one-update/one-render order for all `5,400` surface frames. It uses first-person camera motion and only the approved gameplay GLB/navmesh/Rapier collider. It never instantiates a lander, rover, visible avatar, or a second simultaneous canvas.

- [ ] **Step 5: Implement context loss, disposal, and reinitialization**

Listen for `webglcontextlost`, call `preventDefault()`, stop the scenario loop, dispose relic and Spark, release renderer/scene/listeners, and create a new adapter instance. Recovery must not reuse disposed Spark or page state.

- [ ] **Step 6: Run Candidate A tests and build**

```powershell
node --test spikes/atlas-renderer-decision/tests/webGlSparkSingleUpdate.test.ts
node spikes/atlas-renderer-decision/scripts/verify-rad.mjs
npm --prefix spikes/atlas-renderer-decision run build
```

Expected: tests pass; scenario count is `9,900/9,900` across `4,500` Space and `5,400` Surface frames; `maxUpdatesInOneFrame` is `1`; each sequential unified canvas renders approved mesh and splat content with correct occlusion.

- [ ] **Step 7: Commit Candidate A**

```powershell
git add spikes/atlas-renderer-decision/src/candidates/webgl spikes/atlas-renderer-decision/tests/webGlSparkSingleUpdate.test.ts
git commit -m "feat: add single-update Atlas Spark candidate"
```

### Task 8: Add Gate R1 rendering, streaming, recovery, and lifecycle telemetry

**Files:**
- Create: `spikes/atlas-renderer-decision/src/telemetry/metricTypes.ts`
- Create: `spikes/atlas-renderer-decision/src/telemetry/FrameTelemetry.ts`
- Create: `spikes/atlas-renderer-decision/src/telemetry/StreamingTelemetry.ts`
- Create: `spikes/atlas-renderer-decision/src/telemetry/VisualTelemetry.ts`
- Create: `spikes/atlas-renderer-decision/src/telemetry/LifecycleTelemetry.ts`
- Create: `spikes/atlas-renderer-decision/tests/r1Telemetry.test.ts`

- [ ] **Step 1: Write the complete metric-contract test**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { REQUIRED_R1_METRICS } from '../src/telemetry/metricTypes.ts'

test('Gate R1 records comparable frame, visual-page, network, and lifecycle metrics', () => {
  assert.deepEqual(REQUIRED_R1_METRICS, [
    'frame.cpuMs', 'frame.gpuMs', 'frame.dropped', 'stream.recognizableMs',
    'surface.recognizableMs', 'surface.firstPersonPathCompleted',
    'stream.requestedPages', 'stream.decodedPages', 'stream.residentPages', 'stream.evictedPages',
    'stream.bandwidthBytesPerSecond', 'stream.staleBytes', 'network.cancelLatencyMs',
    'render.sparkUpdateLatencyMs', 'render.transparentOverdraw', 'visual.refinementDiscontinuity',
    'visual.blackEdgeLeak', 'visual.occlusionMismatch', 'memory.cpuBytes', 'memory.gpuBytes',
    'transition.spaceDisposeMs', 'transition.surfaceReadyMs', 'transition.maxCanvasCount',
    'transition.gpuRuntimeOverlapCount', 'transition.colorExposureDelta',
    'recovery.elapsedMs', 'lifecycle.resourceDelta',
  ])
})
```

- [ ] **Step 2: Implement comparable frame and streaming telemetry**

Record CPU/GPU frame distributions and dropped frames separately for Space, transition, and Surface. Candidate A records Spark update latency around only its single awaited update in both Space and Surface. Candidate B records `0` plus backend identity for the WebGPU Space field and records the explicit Spark update for Surface; its Space requested/decoded/resident/evicted counts come from pages actually applied to rendered objects. Missing page telemetry fails rather than being inferred.

- [ ] **Step 3: Implement visual continuity, edge, and occlusion probes**

At fixed poses, render object-ID/depth evidence for mesh-before-local-environment and local-environment-before-mesh. During refinement, compare aligned consecutive frames outside ship motion masks. Require maximum normalized discontinuity ≤ `0.12`, black-edge leak ≤ `0.005`, and zero bidirectional occlusion mismatches.

- [ ] **Step 4: Implement performance and network hard gates**

Reference desktop requires median at least `60 FPS`, p95 frame time at most `18.2ms`; real supported mobile requires median at least `30 FPS`, p95 at most `36.7ms`; recognizable Space environment and recognizable Surface each at most `2s` current and `5s` slow; Spark update latency p95 at most `50ms`; cancellation at most `500ms`; stale bytes at most `1,048,576`; recovery at most `5s`; maximum active canvas count exactly `1`; GPU runtime overlap count exactly `0`; and first-person path completion exactly `true`.

- [ ] **Step 5: Implement lifecycle and long-flight evidence**

Run five complete Space-to-Surface-to-Space cycles, forced context/device loss in both phases, slow-network route exit during both relic and surface decode, reentry, and a 20-minute compound soak: ten minutes of free flight with rolls/retargeting, the atmospheric handoff, then ten minutes of first-person surface traversal. Capture one-second memory/page/request samples. CPU/GPU memory growth after warm-up must stay at most `5%`; final canvas, renderer/device, listener, worker, request, Rapier, geometry, texture, target, page, and audio deltas must be zero.

- [ ] **Step 6: Run telemetry tests and commit**

```powershell
node --test spikes/atlas-renderer-decision/tests/r1Telemetry.test.ts
git add spikes/atlas-renderer-decision/src/telemetry spikes/atlas-renderer-decision/tests/r1Telemetry.test.ts
git commit -m "test: instrument Atlas Gate R1 evidence"
```

Expected: the exact metric contract passes and no metric can be omitted by either candidate.

### Task 9: Execute desktop, network, and explicit real-device evidence

**Files:**
- Create: `spikes/atlas-renderer-decision/src/mobile/realDeviceEvidence.ts`
- Create: `spikes/atlas-renderer-decision/src/mobile/RealDeviceRunner.ts`
- Create: `spikes/atlas-renderer-decision/src/mobile/realDevicePanel.ts`
- Create: `spikes/atlas-renderer-decision/src/mobile/ResumableEvidenceUpload.ts`
- Create: `spikes/atlas-renderer-decision/tests/realDeviceEvidence.test.ts`
- Create: `spikes/atlas-renderer-decision/tests/fixtures/passing-real-device-evidence.json`
- Create: `scripts/run-atlas-renderer-r1.mjs`
- Create: `scripts/verify-atlas-real-mobile-evidence.mjs`
- Create: `docs/atlas-renderer-decision/gate-r1-summary.schema.json`
- Create: `docs/atlas-renderer-decision/gate-r1-summary.json`
- Create: `docs/atlas-renderer-decision/review-matrix.md`
- Modify: `package.json`

- [ ] **Step 1: Write the explicit-device and integrity tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const panelSource = readFileSync(new URL('../src/mobile/realDevicePanel.ts', import.meta.url), 'utf8')
const evidence = JSON.parse(readFileSync(
  new URL('./fixtures/passing-real-device-evidence.json', import.meta.url), 'utf8',
))

test('real-device evidence uses an operator-entered stable ID, not a fingerprint', () => {
  assert.match(panelSource, /data-test-device-id/)
  assert.doesNotMatch(panelSource, /fingerprint|canvasHash|audioHash|deviceIdFromEntropy/)
})

test('both candidates require route, soak, recovery, metadata, and integrity evidence', () => {
  for (const candidate of ['unified-webgl2-spark', 'split-webgpu-space-webgl2-spark-surface']) {
    const run = evidence.candidates[candidate]
    assert.equal(run.testDeviceId, 'atlas-test-phone-01')
    assert.equal(run.spaceRoute.durationSeconds, 75)
    assert.equal(run.surfaceRoute.durationSeconds, 90)
    assert.equal(run.surfaceRoute.controlMode, 'first-person')
    assert.equal(run.soak.durationSeconds, 1_200)
    assert.equal(run.transition.maxCanvasCount, 1)
    assert.equal(run.transition.gpuRuntimeOverlapCount, 0)
    assert.equal(run.recovery.passed, true)
    assert.match(run.integrity.sha256, /^[a-f0-9]{64}$/)
    assert.equal(run.integrity.localSignatureVerified, true)
  }
})
```

- [ ] **Step 2: Define the complete real-device record**

```ts
export type RealDeviceEvidence = {
  testDeviceId: string
  candidate:
    | 'unified-webgl2-spark'
    | 'split-webgpu-space-webgl2-spark-surface'
  browser: { name: string; version: string }
  gpu: { vendor: string; model: string; source: 'web-api' | 'operator-attestation' }
  warmup: { durationSeconds: 180; completed: boolean }
  charging: { source: 'battery-api' | 'operator-attestation'; initial: boolean; final: boolean }
  visibility: { hiddenSampleCount: number; totalSampleCount: number }
  spaceRoute: { durationSeconds: 75; inputSha256: string; metricsSha256: string }
  surfaceRoute: {
    durationSeconds: 90
    controlMode: 'first-person'
    inputSha256: string
    metricsSha256: string
  }
  transition: { maxCanvasCount: 1; gpuRuntimeOverlapCount: 0; metricsSha256: string }
  soak: { durationSeconds: 1_200; metricsSha256: string }
  recovery: { passed: boolean; elapsedMs: number }
  upload: { sessionId: string; receivedChunks: number; totalChunks: number; resumed: boolean }
  integrity: { sha256: string; localSignature: string; localSignatureVerified: boolean }
}
```

- [ ] **Step 3: Implement operator-entered device identity and metadata capture**

`realDevicePanel` requires a stable ID matching `^[a-z0-9][a-z0-9-]{2,31}$`; the operator uses the same ID for both candidates. It records foreground visibility once per second, a `180s` warm-up, charging state, browser name/version, and GPU vendor/model. It never derives identity from fingerprinting; unavailable GPU or battery APIs require explicit operator attestation in the evidence.

- [ ] **Step 4: Implement resumable upload and local integrity signing**

Canonicalize each evidence JSON, compute SHA-256 in the browser, upload fixed numbered chunks under an idempotent `sessionId`, query received chunk indexes after interruption, and resume only missing chunks. The local runner recomputes SHA-256 and signs the canonical digest with its local Ed25519 key; the public key, signature, and verification result are stored beside the evidence. Interrupted upload must resume without rerunning a completed route or soak.

- [ ] **Step 5: Run both candidates on the same real device**

The device opens each candidate URL with the operator-entered ID. Each candidate independently completes `180s` warm-up, the exact 75-second Space route, the atmospheric transition, the exact 90-second first-person Surface route, orbit return, the 20-minute compound soak, forced recovery in both runtimes, and signed resumable upload. Any hidden foreground sample, charging-state change, runtime overlap, incomplete upload, missing metadata, failed recovery, or missing candidate fails real-device evidence.

- [ ] **Step 6: Implement the managed R1 matrix**

`run-atlas-renderer-r1.mjs` runs both candidates under current, slow-4g, and midflight-cancel profiles; verifies approved Space and Surface asset/input/collider/navmesh hashes; captures seven fixed Space frames, six transition frames, and eight fixed Surface frames; runs recovery, five full lifecycle cycles, desktop compound soak, and real-device evidence verification; and stops every server in `finally`.

It writes `gate-r1-summary.json` with `status`, both candidate evidence hashes, approved Space/Surface asset-manifest hash, input/collider/navmesh hashes, `bothCandidatesHaveVisualStreamingEvidence`, `bothCandidatesHaveSurfaceEvidence`, `bothCandidatesHaveRealDeviceEvidence`, `bothCandidatesHaveCompoundLifecycleEvidence`, `maxCanvasCount`, `gpuRuntimeOverlapCount`, hard-gate failures, review-matrix hash, and evidence commit. The schema rejects unrecognized fields and requires every evidence boolean to be `true`, `maxCanvasCount` to equal `1`, and `gpuRuntimeOverlapCount` to equal `0` when status is `passed`.

- [ ] **Step 7: Complete the human comparison matrix**

`review-matrix.md` records pass/fail for ship PBR, common-source relic parity, actual coarse-to-fine refinement, rapid-roll stability, black edges, mesh/environment occlusion, atmosphere, Bloom, lighting, motion feedback, Space-to-Surface scale contrast, first recognizable surface, surface walking scale, splat/gameplay-layer alignment, transition continuity, and Bruno-level finish. Comments cite immutable capture and evidence hashes.

- [ ] **Step 8: Run and commit the full Gate R1 matrix**

```powershell
node --test spikes/atlas-renderer-decision/tests/realDeviceEvidence.test.ts
node scripts/run-atlas-renderer-r1.mjs
node scripts/verify-atlas-real-mobile-evidence.mjs
git add package.json spikes/atlas-renderer-decision/src/mobile spikes/atlas-renderer-decision/tests/realDeviceEvidence.test.ts scripts/run-atlas-renderer-r1.mjs scripts/verify-atlas-real-mobile-evidence.mjs docs/atlas-renderer-decision/gate-r1-summary.schema.json docs/atlas-renderer-decision/gate-r1-summary.json docs/atlas-renderer-decision/review-matrix.md
git commit -m "test: complete Atlas Gate R1 comparison evidence"
```

Expected: both candidates have desktop/network/recovery/lifecycle and same-device real-mobile evidence; missing either candidate exits non-zero.

### Task 10: Record user confirmation and enforce the renderer decision

**Files:**
- Create: `docs/atlas-renderer-decision/environment-language-recommendation.json`
- Create: `docs/atlas-renderer-decision/environment-language-confirmation.schema.json`
- Create: `docs/atlas-renderer-decision/environment-language-confirmation.json`
- Create: `docs/atlas-renderer-decision/renderer-decision.schema.json`
- Create: `docs/atlas-renderer-decision/renderer-decision.json`
- Create: `docs/atlas-renderer-decision/renderer-decision.md`
- Create: `scripts/record-atlas-environment-confirmation.mjs`
- Create: `scripts/decide-atlas-renderer.mjs`
- Create: `scripts/verify-atlas-renderer-decision.mjs`
- Modify: `docs/superpowers/plans/2026-07-15-atlas-deep-space-roadmap.md`

- [ ] **Step 1: Write the recommendation without treating it as confirmation**

```json
{
  "version": 1,
  "recommended": "primary",
  "targetArchitecture": "unified-webgl2-spark",
  "reason": "The first release now treats high-fidelity local orbital environments and the flagship planet surface as a primary 3DGS language while complete planets and gameplay entities remain mesh/shader content.",
  "mayGenerateDecision": false
}
```

- [ ] **Step 2: Request and record explicit user confirmation**

Pause execution and present the `primary` recommendation plus R0, Asset Gate, R1, desktop, and real-device evidence hashes to the user. The plan records the user's 2026-07-19 directional choice, but only the response to this evidence review authorizes the artifact. After the user explicitly confirms `primary`, run:

```powershell
node scripts/record-atlas-environment-confirmation.mjs --value primary --context output/atlas-renderer-decision/decision-context.json --output docs/atlas-renderer-decision/environment-language-confirmation.json
```

If the user declines `primary` or requests `accent`, stop with `status: blocked` and revise the architecture plan; do not select Candidate B automatically. The recorder validates the value, hashes the exact displayed context, sets `confirmedBy: 'user'`, and captures `new Date().toISOString()` at invocation. The verifier rejects missing hashes, `confirmedBy: 'agent'`, a value other than `primary`, or a context hash that differs from the evidence shown to the user. The execution agent must not infer confirmation from this plan or the recommendation file.

```js
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    value: { type: 'string' }, context: { type: 'string' }, output: { type: 'string' },
  },
})
if (values.value !== 'primary') throw new Error('environment-language-primary-required')
if (!values.context || !values.output) throw new Error('confirmation-path-missing')
const context = readFileSync(values.context)
const confirmation = {
  version: 1,
  value: values.value,
  confirmedBy: 'user',
  confirmedAt: new Date().toISOString(),
  decisionContextSha256: createHash('sha256').update(context).digest('hex'),
}
writeFileSync(values.output, `${JSON.stringify(confirmation, null, 2)}\n`, 'utf8')
```

- [ ] **Step 3: Write the failing decision-verifier test**

The verifier rejects: Gate R0 not passed; Asset Readiness not passed; public probe assets in the final set; Gate R1 not passed; either candidate lacking actual visual streaming, compound lifecycle, or real-device evidence; unapproved Space/Surface asset, input, collider, or navmesh hashes; missing, non-primary, or agent-authored environment confirmation; Candidate A failed hard gates; multiple production architectures; overlapping canvases; or any selected production architecture other than `unified-webgl2-spark`.

Run: `node scripts/verify-atlas-renderer-decision.mjs`

Expected: FAIL until the confirmation and decision artifacts exist.

- [ ] **Step 4: Generate the decision from verified evidence and confirmation**

```powershell
node scripts/decide-atlas-renderer.mjs --r0 docs/atlas-renderer-decision/gate-r0-capabilities.json --assets docs/atlas-renderer-decision/asset-readiness.json --r1 docs/atlas-renderer-decision/gate-r1-summary.json --confirmation docs/atlas-renderer-decision/environment-language-confirmation.json
```

For confirmed `primary`, select `unified-webgl2-spark` only if Candidate A passes all Space, Surface, transition, lifecycle, visual, network, and real-device hard gates and every Gate R0 capability. Write `spaceBackend: "webgl2-spark"` and `surfaceBackend: "webgl2-spark"` explicitly. Otherwise write `status: blocked`; do not select Candidate B, a lower-quality scene, or an unconfirmed alternative.

- [ ] **Step 5: Verify the final renderer lock**

```powershell
node scripts/verify-atlas-renderer-r0.mjs
node scripts/verify-atlas-renderer-assets.mjs
node scripts/verify-atlas-real-mobile-evidence.mjs
node scripts/verify-atlas-renderer-decision.mjs
npm --prefix spikes/atlas-renderer-decision test
npm --prefix spikes/atlas-renderer-decision run build
git diff --check
```

Expected: all commands exit `0`; exactly one architecture and one backend family are selected for production; the decision cites R0, Asset Gate, R1, compound real-device, user-confirmation, and evidence hashes.

- [ ] **Step 6: Update the roadmap lock record**

Replace the pending decision marker with the selected architecture, both route backend fields, decision hash, confirmation hash, evidence commit, and date. Do not copy Candidate B or other experimental adapters into production or the roadmap.

- [ ] **Step 7: Commit the evidence-backed decision**

```powershell
git add docs/atlas-renderer-decision docs/superpowers/plans/2026-07-15-atlas-deep-space-roadmap.md scripts/decide-atlas-renderer.mjs scripts/verify-atlas-renderer-decision.mjs
git commit -m "docs: lock Atlas renderer after R0 assets and R1"
```

## Official references

- [SparkRenderer API](https://sparkjs.dev/docs/spark-renderer/)
- [Spark LoD getting started](https://sparkjs.dev/docs/lod-getting-started/)
- [Spark performance tuning](https://sparkjs.dev/docs/performance/)
- [Spark repository](https://github.com/sparkjsdev/spark/)
- [World Labs Spark 2.0 technical deep dive](https://www.worldlabs.ai/blog/spark-2.0)
- [World Labs ICARE hybrid case study](https://www.worldlabs.ai/case-studies/icare)
