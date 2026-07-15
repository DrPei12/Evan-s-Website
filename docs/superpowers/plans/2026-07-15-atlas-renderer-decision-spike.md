# Atlas Renderer Decision Spike Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce reproducible evidence that selects exactly one production renderer for Atlas SpaceRuntime: unified WebGL2 with Spark 2.x, or WebGPU with mesh/shader/texture streaming.

**Architecture:** Run both candidates in an isolated, single-canvas harness with identical flight, physics, ship, planet, route, camera, collider, lighting, post-processing, network scenarios, and quality review. Spark remains confined to the spike package until the decision is recorded; the production repository receives only a decision artifact and later implements the selected backend.

**Tech Stack:** Three.js 0.184, `THREE.WebGLRenderer`, `THREE.WebGPURenderer`, Spark 2.1.0, Rapier 3D, Vite, TypeScript, Node test runner, Playwright, real-device browser capture

---

## Non-negotiable experiment boundary

- Candidate A is one `THREE.WebGLRenderer` canvas containing Spark `.RAD`, traditional mesh, procedural shader content, and Rapier proxy colliders.
- Candidate B is one `THREE.WebGPURenderer` canvas containing mesh, procedural shader, and texture/material LoD content without Spark.
- A WebGPU canvas overlaid with a WebGL Spark canvas is forbidden. The harness test rejects a second canvas.
- Both candidates use the same semantic entities, transforms, 60–90 second route, flight input recording, physics tuning, camera, PBR ship, procedural planet, atmosphere, collision proxy, target-directed autopilot, lighting intent, Bloom intent, network schedule, and capture timestamps.
- Candidate A represents the navigation relic as `.RAD`; Candidate B represents the same relic as authored PBR glTF. Gameplay collision is the same invisible Rapier proxy in both candidates.
- Neither candidate may pass by substituting a simpler scene, fewer entities, different material intent, disabled interaction, or a lower quality asset family.
- The spike package is isolated under `spikes/atlas-renderer-decision/`. Do not add `@sparkjsdev/spark` to the root `package.json` during this plan.

### Task 1: Define the experiment contract and hard decision rules

**Files:**
- Create: `spikes/atlas-renderer-decision/src/contracts/experimentContract.ts`
- Create: `spikes/atlas-renderer-decision/src/contracts/decisionRules.ts`
- Create: `spikes/atlas-renderer-decision/tests/decisionRules.test.ts`
- Create: `docs/atlas-renderer-decision/renderer-decision.schema.json`

- [ ] **Step 1: Write the failing decision-rule tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { evaluateRendererDecision } from '../src/contracts/decisionRules.ts'
import type { CandidateEvidence } from '../src/contracts/experimentContract.ts'

const passing = (candidate: CandidateEvidence['candidate']): CandidateEvidence => ({
  candidate,
  desktop: { medianFps: 60.5, p95FrameMs: 16.6, droppedFrameRatio: 0.005 },
  mobile: { medianFps: 31, p95FrameMs: 32, droppedFrameRatio: 0.01 },
  recognizableMs: { currentNetwork: 900, slowNetwork: 3200 },
  maxRefinementDiscontinuity: 0.08,
  sortLatencyP95Ms: candidate === 'webgl2-spark' ? 42 : 0,
  blackEdgeLeakRatio: 0.002,
  occlusionMismatchCount: 0,
  memoryGrowthRatio: 0.02,
  contextRecoveryMs: 2800,
  lifecycleResourceDelta: 0,
  staleBytesAfterCancel: 320_000,
  requestCancelLatencyMs: 220,
  postColorLightingPass: true,
  brunoQualityPass: true,
  realMobileEvidence: true,
  sparkApi: candidate === 'webgl2-spark' ? {
    targetPrefetch: true,
    velocityPrefetch: true,
    requestReprioritization: true,
    requestCancellation: true,
    pageTelemetry: true,
    globalBudgetControl: true,
  } : undefined,
})

test('accent-level 3DGS selects WebGPU when both candidates pass', () => {
  assert.deepEqual(evaluateRendererDecision({
    environmentLanguage: 'accent',
    webgl2Spark: passing('webgl2-spark'),
    webgpuMesh: passing('webgpu-mesh'),
  }).selected, 'webgpu-mesh')
})

test('primary 3DGS environment language selects unified WebGL2 only with complete Spark API evidence', () => {
  assert.deepEqual(evaluateRendererDecision({
    environmentLanguage: 'primary',
    webgl2Spark: passing('webgl2-spark'),
    webgpuMesh: passing('webgpu-mesh'),
  }).selected, 'webgl2-spark')
})

test('a failed hard gate blocks selection instead of authorizing a reduced scene', () => {
  const webgl = passing('webgl2-spark')
  webgl.sparkApi!.requestCancellation = false
  const webgpu = passing('webgpu-mesh')
  webgpu.desktop.medianFps = 54
  const result = evaluateRendererDecision({ environmentLanguage: 'primary', webgl2Spark: webgl, webgpuMesh: webgpu })
  assert.equal(result.status, 'blocked')
  assert.equal(result.selected, undefined)
})
```

- [ ] **Step 2: Run the rule test and verify the missing-module failure**

Run: `node --test spikes/atlas-renderer-decision/tests/decisionRules.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `decisionRules.ts`.

- [ ] **Step 3: Implement the shared evidence types**

```ts
export type RendererCandidate = 'webgl2-spark' | 'webgpu-mesh'
export type EnvironmentLanguage = 'accent' | 'primary'

export type FrameEvidence = {
  medianFps: number
  p95FrameMs: number
  droppedFrameRatio: number
}

export type SparkApiEvidence = {
  targetPrefetch: boolean
  velocityPrefetch: boolean
  requestReprioritization: boolean
  requestCancellation: boolean
  pageTelemetry: boolean
  globalBudgetControl: boolean
}

export type CandidateEvidence = {
  candidate: RendererCandidate
  desktop: FrameEvidence
  mobile: FrameEvidence
  recognizableMs: { currentNetwork: number; slowNetwork: number }
  maxRefinementDiscontinuity: number
  sortLatencyP95Ms: number
  blackEdgeLeakRatio: number
  occlusionMismatchCount: number
  memoryGrowthRatio: number
  contextRecoveryMs: number
  lifecycleResourceDelta: number
  staleBytesAfterCancel: number
  requestCancelLatencyMs: number
  postColorLightingPass: boolean
  brunoQualityPass: boolean
  realMobileEvidence: boolean
  sparkApi?: SparkApiEvidence
}

export type RendererDecisionInput = {
  environmentLanguage: EnvironmentLanguage
  webgl2Spark: CandidateEvidence
  webgpuMesh: CandidateEvidence
}

export type RendererDecisionResult = {
  status: 'selected' | 'blocked'
  selected?: RendererCandidate
  failures: Record<RendererCandidate, string[]>
}
```

- [ ] **Step 4: Implement the hard gates and selection policy**

```ts
import type {
  CandidateEvidence,
  RendererCandidate,
  RendererDecisionInput,
  RendererDecisionResult,
} from './experimentContract.ts'

function hardGateFailures(evidence: CandidateEvidence): string[] {
  const failures: string[] = []
  if (evidence.desktop.medianFps < 60 || evidence.desktop.p95FrameMs > 18.2) failures.push('desktop-60fps')
  if (evidence.mobile.medianFps < 30 || evidence.mobile.p95FrameMs > 36.7) failures.push('mobile-30fps')
  if (evidence.recognizableMs.currentNetwork > 2_000 || evidence.recognizableMs.slowNetwork > 5_000) failures.push('recognizable-time')
  if (evidence.maxRefinementDiscontinuity > 0.12) failures.push('continuous-refinement')
  if (evidence.candidate === 'webgl2-spark' && evidence.sortLatencyP95Ms > 50) failures.push('splat-sort-latency')
  if (evidence.blackEdgeLeakRatio > 0.005) failures.push('black-edge-contamination')
  if (evidence.occlusionMismatchCount !== 0) failures.push('bidirectional-occlusion')
  if (evidence.memoryGrowthRatio > 0.05) failures.push('memory-stability')
  if (evidence.contextRecoveryMs > 5_000) failures.push('context-recovery')
  if (evidence.lifecycleResourceDelta !== 0) failures.push('lifecycle-leak')
  if (evidence.staleBytesAfterCancel > 1_048_576 || evidence.requestCancelLatencyMs > 500) failures.push('network-cancellation')
  if (!evidence.postColorLightingPass) failures.push('post-color-lighting')
  if (!evidence.brunoQualityPass) failures.push('bruno-quality')
  if (!evidence.realMobileEvidence) failures.push('real-mobile-evidence')
  return failures
}

function sparkApiFailures(evidence: CandidateEvidence): string[] {
  if (evidence.candidate !== 'webgl2-spark') return []
  const api = evidence.sparkApi
  if (!api) return ['spark-api-report']
  return (Object.entries(api) as Array<[keyof typeof api, boolean]>)
    .filter(([, supported]) => !supported)
    .map(([name]) => `spark-api-${name}`)
}

export function evaluateRendererDecision(input: RendererDecisionInput): RendererDecisionResult {
  const failures: Record<RendererCandidate, string[]> = {
    'webgl2-spark': [...hardGateFailures(input.webgl2Spark), ...sparkApiFailures(input.webgl2Spark)],
    'webgpu-mesh': hardGateFailures(input.webgpuMesh),
  }
  const webglPass = failures['webgl2-spark'].length === 0
  const webgpuPass = failures['webgpu-mesh'].length === 0
  if (input.environmentLanguage === 'accent' && webgpuPass) return { status: 'selected', selected: 'webgpu-mesh', failures }
  if (input.environmentLanguage === 'primary' && webglPass) return { status: 'selected', selected: 'webgl2-spark', failures }
  return { status: 'blocked', failures }
}
```

- [ ] **Step 5: Add the decision artifact schema**

The JSON schema requires `version: 1`, `status`, `environmentLanguage`, both evidence file paths, both tested package versions, `selected` only when status is `selected`, the rejected candidate, hard-gate failures, reviewer, review date, and evidence commit. It permits only `webgl2-spark` or `webgpu-mesh`; `additionalProperties` is `false` at every object level.

- [ ] **Step 6: Run tests and commit the contract**

Run: `node --test spikes/atlas-renderer-decision/tests/decisionRules.test.ts`

Expected: PASS, 3 tests.

```powershell
git add spikes/atlas-renderer-decision/src/contracts spikes/atlas-renderer-decision/tests/decisionRules.test.ts docs/atlas-renderer-decision/renderer-decision.schema.json
git commit -m "test: define Atlas renderer decision gates"
```

### Task 2: Build the isolated single-canvas comparison harness

**Files:**
- Create: `spikes/atlas-renderer-decision/package.json`
- Create: `spikes/atlas-renderer-decision/package-lock.json`
- Create: `spikes/atlas-renderer-decision/.gitignore`
- Create: `spikes/atlas-renderer-decision/tsconfig.json`
- Create: `spikes/atlas-renderer-decision/vite.config.ts`
- Create: `spikes/atlas-renderer-decision/index.html`
- Create: `spikes/atlas-renderer-decision/src/main.ts`
- Create: `spikes/atlas-renderer-decision/src/harness/RendererAdapter.ts`
- Create: `spikes/atlas-renderer-decision/src/harness/ScenarioController.ts`
- Create: `spikes/atlas-renderer-decision/src/harness/RecordedFlight.ts`
- Create: `spikes/atlas-renderer-decision/src/harness/ColliderProxy.ts`
- Create: `spikes/atlas-renderer-decision/src/harness/SharedSceneContent.ts`
- Create: `spikes/atlas-renderer-decision/tests/harnessContract.test.ts`
- Create: `spikes/atlas-renderer-decision/public/models/atlas-spike-scout.glb`
- Create: `spikes/atlas-renderer-decision/public/models/navigation-relic-mesh.glb`
- Create: `spikes/atlas-renderer-decision/public/models/navigation-relic-collider.glb`

- [ ] **Step 1: Write the harness source-contract test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('both candidates consume one scenario and one semantic content contract', () => {
  const main = source('../src/main.ts')
  assert.match(main, /ScenarioController/)
  assert.match(main, /createSharedSceneContent/)
  assert.match(main, /candidate === 'webgl2-spark'/)
  assert.match(main, /candidate === 'webgpu-mesh'/)
})

test('the experiment creates exactly one renderer canvas', () => {
  const main = source('../src/main.ts')
  assert.equal((main.match(/appendChild\(adapter\.canvas\)/g) ?? []).length, 1)
  assert.doesNotMatch(main, /overlayCanvas|secondaryCanvas|compositeCanvas/)
})

test('the same Rapier collider proxy is used independently of visual representation', () => {
  const collider = source('../src/harness/ColliderProxy.ts')
  assert.match(collider, /navigation-relic-collider\.glb/)
  assert.doesNotMatch(collider, /SplatMesh|raycastable/)
})
```

- [ ] **Step 2: Create and lock the isolated package**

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

Expected: `package-lock.json` is created and `npm audit` reports no high or critical vulnerabilities.

Create `.gitignore` with exactly:

```gitignore
node_modules/
dist/
.spark-build/
```

- [ ] **Step 3: Define the renderer-neutral adapter**

```ts
import type { RendererCandidate } from '../contracts/experimentContract.ts'

export type AdapterFrameInput = {
  elapsed: number
  delta: number
  cameraPosition: readonly [number, number, number]
  cameraQuaternion: readonly [number, number, number, number]
}

export type RendererLoss = { api: 'WebGL2' | 'WebGPU'; reason: string }

export interface RendererAdapter {
  readonly candidate: RendererCandidate
  readonly canvas: HTMLCanvasElement
  initialize(): Promise<void>
  update(input: AdapterFrameInput): Promise<void> | void
  render(): void
  onLoss(handler: (loss: RendererLoss) => void): () => void
  forceContextLoss(): void
  getResourceCounts(): Record<string, number>
  dispose(): Promise<void> | void
}
```

- [ ] **Step 4: Implement the fixed 75-second scenario**

`RecordedFlight.ts` exports 4,500 fixed-step samples at 60 Hz. The route contains station departure, manual six-axis translation, two full rolls, rapid 140-degree turns, target lock, directed autopilot acceleration, cruise, braking, glancing proxy-collider contact, safe observation hold, and return vector. `ScenarioController` feeds the same samples and Rapier fixed step to both adapters; it never branches on candidate.

```ts
export const SCENARIO = {
  durationSeconds: 75,
  fixedDelta: 1 / 60,
  targetId: 'ai-research',
  planetPosition: [0, 80, -900] as const,
  relicPosition: [0, 0, -180] as const,
  captureSeconds: [0.5, 2, 12, 28, 46, 62, 74] as const,
} as const
```

- [ ] **Step 5: Produce equivalent high-quality assets**

Export one PBR ship GLB with the named node contract from Plan 01. Export the navigation relic twice from one authored source composition: a mesh GLB for Candidate B and a dense 3DGS capture source for Candidate A. Export a separate low-poly closed collider GLB with `Collision.Relic`, `Safety.Approach`, and `Navigation.Docking` nodes. The collider geometry is not rendered.

- [ ] **Step 6: Run the harness contract and build**

Run:

```powershell
node --test spikes/atlas-renderer-decision/tests/harnessContract.test.ts
npm --prefix spikes/atlas-renderer-decision run build
```

Expected: 3 tests pass; TypeScript and Vite build exit `0`.

- [ ] **Step 7: Commit the shared harness**

```powershell
git add spikes/atlas-renderer-decision
git commit -m "feat: add isolated Atlas renderer comparison harness"
```

### Task 3: Implement Candidate B with WebGPU mesh and shader streaming

**Files:**
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/WebGpuMeshAdapter.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/WebGpuPlanet.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/WebGpuPost.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgpu/MeshRelic.ts`
- Create: `spikes/atlas-renderer-decision/tests/webGpuCandidate.test.ts`

- [ ] **Step 1: Write the Candidate B source test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const source = readFileSync(new URL('../src/candidates/webgpu/WebGpuMeshAdapter.ts', import.meta.url), 'utf8')

test('Candidate B uses one WebGPURenderer and never imports Spark', () => {
  assert.match(source, /from 'three\/webgpu'/)
  assert.match(source, /new THREE\.WebGPURenderer/)
  assert.doesNotMatch(source, /@sparkjsdev\/spark|WebGLRenderer/)
})
```

- [ ] **Step 2: Verify the missing-candidate failure**

Run: `node --test spikes/atlas-renderer-decision/tests/webGpuCandidate.test.ts`

Expected: FAIL with `ENOENT` for `WebGpuMeshAdapter.ts`.

- [ ] **Step 3: Implement the adapter lifecycle**

```ts
import * as THREE from 'three/webgpu'
import type { RendererAdapter } from '../../harness/RendererAdapter.ts'

export class WebGpuMeshAdapter implements RendererAdapter {
  readonly candidate = 'webgpu-mesh' as const
  readonly canvas = document.createElement('canvas')
  private renderer!: THREE.WebGPURenderer
  private device!: GPUDevice
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(58, 1, 0.1, 20_000)
  private lossHandlers = new Set<(loss: { api: 'WebGPU'; reason: string }) => void>()

  async initialize() {
    const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' })
    if (!adapter) throw new Error('atlas-spike:webgpu-adapter-unavailable')
    this.device = await adapter.requestDevice()
    this.device.lost.then((info) => {
      for (const handler of this.lossHandlers) handler({ api: 'WebGPU', reason: info.reason || 'unknown' })
    })
    this.renderer = new THREE.WebGPURenderer({ canvas: this.canvas, antialias: true, device: this.device })
    await this.renderer.init()
    if (this.renderer.backend.isWebGPUBackend !== true) throw new Error('atlas-spike:webgpu-backend-not-active')
    await this.renderer.compileAsync(this.scene, this.camera)
  }

  update() {}
  render() { this.renderer.render(this.scene, this.camera) }
  onLoss(handler: (loss: { api: 'WebGPU'; reason: string }) => void) {
    this.lossHandlers.add(handler)
    return () => this.lossHandlers.delete(handler)
  }
  forceContextLoss() { this.device.destroy() }
  getResourceCounts() { return { geometries: this.renderer.info.memory.geometries, textures: this.renderer.info.memory.textures } }
  dispose() { this.renderer.setAnimationLoop(null); this.renderer.dispose(); this.lossHandlers.clear(); this.canvas.remove() }
}
```

Complete `update()` with the common camera state and dispose every scene-owned texture, geometry, node material, post-processing target, observer, and listener. `ScenarioController` registers `onLoss()` before the first frame; its recovery path must create a new adapter and GPU device after `forceContextLoss()` destroys the tested device. Explicit adapter/device creation prevents Three.js from silently exercising its WebGL fallback as Candidate B.

- [ ] **Step 4: Add the common planet and relic content**

`WebGpuPlanet` renders the procedural sphere, atmosphere, night side, and remote point using node materials. `MeshRelic` loads `navigation-relic-mesh.glb` with PBR maps. `WebGpuPost` preserves true black, applies the shared exposure and highlight threshold, and records Bloom target bytes.

- [ ] **Step 5: Run Candidate B tests and a local smoke**

Run:

```powershell
node --test spikes/atlas-renderer-decision/tests/webGpuCandidate.test.ts
npm --prefix spikes/atlas-renderer-decision run build
```

Expected: test passes; build exits `0`; `?candidate=webgpu-mesh` displays one canvas, ship, planet, relic, and black star field.

- [ ] **Step 6: Commit Candidate B**

```powershell
git add spikes/atlas-renderer-decision/src/candidates/webgpu spikes/atlas-renderer-decision/tests/webGpuCandidate.test.ts
git commit -m "feat: add Atlas WebGPU spike candidate"
```

### Task 4: Implement Candidate A with unified WebGL2 and Spark `.RAD`

**Files:**
- Create: `spikes/atlas-renderer-decision/public/splats/navigation-relic-source.spz`
- Create: `spikes/atlas-renderer-decision/public/splats/navigation-relic.rad`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/SparkWebGlAdapter.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/WebGlPlanet.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/WebGlPost.ts`
- Create: `spikes/atlas-renderer-decision/src/candidates/webgl/SparkRelic.ts`
- Create: `spikes/atlas-renderer-decision/scripts/verify-rad.mjs`
- Create: `spikes/atlas-renderer-decision/tests/webGlSparkCandidate.test.ts`

- [ ] **Step 1: Write the Candidate A source and representation tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const adapter = readFileSync(new URL('../src/candidates/webgl/SparkWebGlAdapter.ts', import.meta.url), 'utf8')
const relic = readFileSync(new URL('../src/candidates/webgl/SparkRelic.ts', import.meta.url), 'utf8')

test('Candidate A uses Spark and mesh in one WebGLRenderer canvas', () => {
  assert.match(adapter, /new THREE\.WebGLRenderer/)
  assert.match(adapter, /new SparkRenderer/)
  assert.equal((adapter.match(/document\.createElement\('canvas'\)/g) ?? []).length, 1)
  assert.doesNotMatch(adapter, /WebGPURenderer|secondaryCanvas/)
})

test('Spark is visual-only and the relic uses a separate Rapier proxy', () => {
  assert.match(relic, /navigation-relic\.rad/)
  assert.match(relic, /paged:\s*true/)
  assert.doesNotMatch(relic, /ColliderDesc|RigidBodyDesc|raycastable:\s*true/)
})
```

- [ ] **Step 2: Verify the missing-candidate failure**

Run: `node --test spikes/atlas-renderer-decision/tests/webGlSparkCandidate.test.ts`

Expected: FAIL with `ENOENT` for `SparkWebGlAdapter.ts`.

- [ ] **Step 3: Build and verify the streamable RAD asset**

Use the pinned Spark `v2.1.0` Rust builder in a cache outside production dependencies:

```powershell
git clone --depth 1 --branch v2.1.0 https://github.com/sparkjsdev/spark.git spikes/atlas-renderer-decision/.spark-build
cargo run --release --manifest-path spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml -- spikes/atlas-renderer-decision/public/splats/navigation-relic-source.spz --quality
Move-Item -LiteralPath spikes/atlas-renderer-decision/public/splats/navigation-relic-source-lod.rad -Destination spikes/atlas-renderer-decision/public/splats/navigation-relic.rad
```

`verify-rad.mjs` asserts `RAD0`, a parseable metadata length, at least two randomly seekable chunks, monotonically increasing non-overlapping offsets, 64K maximum splats per page, and a coarse root chunk.

Run: `node spikes/atlas-renderer-decision/scripts/verify-rad.mjs`

Expected: PASS with header bytes, chunk count, root bytes, and total bytes.

- [ ] **Step 4: Implement one unified WebGL2 renderer**

```ts
import * as THREE from 'three'
import { SparkRenderer } from '@sparkjsdev/spark'
import type { RendererAdapter } from '../../harness/RendererAdapter.ts'

export class SparkWebGlAdapter implements RendererAdapter {
  readonly candidate = 'webgl2-spark' as const
  readonly canvas = document.createElement('canvas')
  private renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance' })
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(58, 1, 0.1, 20_000)
  private lossHandlers = new Set<(loss: { api: 'WebGL2'; reason: string }) => void>()
  private handleContextLost = (event: Event) => {
    event.preventDefault()
    for (const handler of this.lossHandlers) handler({ api: 'WebGL2', reason: 'webglcontextlost' })
  }
  private spark = new SparkRenderer({
    renderer: this.renderer,
    lodSplatCount: 2_500_000,
    maxPagedSplats: 16_777_216,
    numLodFetchers: 3,
  })

  async initialize() { this.canvas.addEventListener('webglcontextlost', this.handleContextLost); this.scene.add(this.spark) }
  update() {}
  render() { this.renderer.render(this.scene, this.camera) }
  onLoss(handler: (loss: { api: 'WebGL2'; reason: string }) => void) {
    this.lossHandlers.add(handler)
    return () => this.lossHandlers.delete(handler)
  }
  forceContextLoss() { this.renderer.forceContextLoss() }
  getResourceCounts() { return { geometries: this.renderer.info.memory.geometries, textures: this.renderer.info.memory.textures } }
  dispose() {
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost)
    this.lossHandlers.clear()
    this.spark.dispose()
    this.renderer.setAnimationLoop(null)
    this.renderer.dispose()
    this.canvas.remove()
  }
}
```

The procedural planet, PBR ship, star field, and post-processing remain traditional Three.js content in the same scene and depth buffer.

- [ ] **Step 5: Add the paged Spark relic**

```ts
import { SplatMesh } from '@sparkjsdev/spark'

export function createSparkRelic() {
  return new SplatMesh({
    url: '/splats/navigation-relic.rad',
    paged: true,
    raycastable: false,
    lodScale: 1,
  })
}
```

All approach, collision, and docking queries use `navigation-relic-collider.glb` through `ColliderProxy`. No gameplay decision may depend on splat raycasting or opacity.

- [ ] **Step 6: Run Candidate A tests and smoke**

Run:

```powershell
node --test spikes/atlas-renderer-decision/tests/webGlSparkCandidate.test.ts
node spikes/atlas-renderer-decision/scripts/verify-rad.mjs
npm --prefix spikes/atlas-renderer-decision run build
```

Expected: tests and build pass; `?candidate=webgl2-spark` shows one canvas with correct mesh/splat bidirectional occlusion.

- [ ] **Step 7: Commit Candidate A without the builder cache**

```powershell
git add spikes/atlas-renderer-decision/public/splats spikes/atlas-renderer-decision/src/candidates/webgl spikes/atlas-renderer-decision/scripts/verify-rad.mjs spikes/atlas-renderer-decision/tests/webGlSparkCandidate.test.ts
git commit -m "feat: add unified WebGL2 Spark spike candidate"
```

Expected: `.spark-build/` is ignored by the spike-local `.gitignore` and is absent from `git status --short`.

### Task 5: Probe predictive loading and current Spark API sufficiency

**Files:**
- Create: `spikes/atlas-renderer-decision/src/prefetch/prefetchScenarios.ts`
- Create: `spikes/atlas-renderer-decision/src/prefetch/SparkCapabilityProbe.ts`
- Create: `spikes/atlas-renderer-decision/src/prefetch/MeshCapabilityProbe.ts`
- Create: `spikes/atlas-renderer-decision/src/prefetch/capabilityTypes.ts`
- Create: `spikes/atlas-renderer-decision/src/server/requestLedger.ts`
- Modify: `spikes/atlas-renderer-decision/vite.config.ts`
- Create: `spikes/atlas-renderer-decision/tests/capabilityProbe.test.ts`
- Create: `scripts/run-atlas-renderer-capability-probe.mjs`

- [ ] **Step 1: Define the capability report and failing tests**

```ts
export type LoadingCapability = 'confirmed' | 'unsupported' | 'failed'

export type LoadingCapabilityReport = {
  cameraViewPriority: LoadingCapability
  targetHeaderPrefetch: LoadingCapability
  targetRootPrefetch: LoadingCapability
  velocityCorridorPrefetch: LoadingCapability
  requestReprioritization: LoadingCapability
  requestCancellation: LoadingCapability
  httpRange: LoadingCapability
  residentPageTelemetry: LoadingCapability
  requestedPageTelemetry: LoadingCapability
  decodedPageTelemetry: LoadingCapability
  evictedPageTelemetry: LoadingCapability
  globalBudgetControl: LoadingCapability
}
```

```ts
test('Spark capability report never converts an unobserved feature into support', () => {
  const report = createEmptyCapabilityReport()
  assert.equal(report.targetHeaderPrefetch, 'unsupported')
  assert.equal(report.requestCancellation, 'unsupported')
  assert.equal(report.residentPageTelemetry, 'unsupported')
  assert.equal(report.globalBudgetControl, 'unsupported')
})

test('primary Spark selection requires all Atlas-directed loading capabilities', () => {
  const report = createEmptyCapabilityReport()
  assert.equal(isSparkPrimaryEnvironmentCapable(report), false)
})
```

- [ ] **Step 2: Implement the five navigation-driven scenarios**

`prefetchScenarios.ts` exports deterministic events for:

1. target selection at rest, expecting header, root chunk, collider, and approach corridor requests;
2. autopilot acceleration, expecting forward corridor requests based on speed, direction, and ETA;
3. jump charging, expecting target coarse representation, collider, and first orbital ring before relocation;
4. free flight, expecting frustum plus velocity-vector look-ahead;
5. target cancellation and retargeting, expecting old requests to be aborted or demoted before one megabyte of stale transfer.

- [ ] **Step 3: Instrument HTTP Range, abort, bytes, and order at the server**

The Vite server plugin records request ID, URL, `Range`, response status, requested byte interval, bytes written, start/end time, client abort, and connection close. It serves `.rad` with `206`, `Content-Range`, `Accept-Ranges: bytes`, and exact content length. `requestLedger.ts` exposes read-only `/__atlas-spike/requests` and reset-only `/__atlas-spike/reset` endpoints.

- [ ] **Step 4: Implement the Spark black-box capability probe**

The probe may use only exports present in the pinned package and observable browser/server behavior. It verifies official camera/foveation priority first. It then attempts target/velocity prefetch, reprioritization, cancellation, page-state telemetry, and a measurable fixed `maxPagedSplats` grant that can coexist under Atlas's combined mesh/texture/RAD budget through documented `SplatMesh`, `SparkRenderer`, `SplatPager`, progress, initialization, update, and disposal surfaces. A capability is `confirmed` only when both an API invocation and request-ledger/resource evidence pass; absence is `unsupported`, and an exception or contract mismatch is `failed`.

Do not patch Spark, reach into minified private fields, or infer support from type names. If a public `SplatPager` object can be injected through `paged`, the probe must still demonstrate request order, abort behavior, and counters under the scripted target changes.

- [ ] **Step 5: Implement the mesh scheduler capability probe**

Candidate B uses explicit `fetch` with `AbortController`, byte-range requests, Worker messages, and an owned request queue. Confirm all five scenarios through the same request ledger and report schema.

- [ ] **Step 6: Run the API sufficiency tests and browser probe**

Run:

```powershell
node --test spikes/atlas-renderer-decision/tests/capabilityProbe.test.ts
node scripts/run-atlas-renderer-capability-probe.mjs --port 4317
```

`run-atlas-renderer-capability-probe.mjs` starts Vite as a hidden child process, waits for `/__atlas-spike/health`, runs both browser probes, and stops the process in `finally`. Expected: unit tests pass; both capability JSON files are written under `output/atlas-renderer-decision/capabilities/`; no Spark capability is marked confirmed without request-ledger evidence; port `4317` is released after success or failure.

- [ ] **Step 7: Commit capability probes**

```powershell
git add spikes/atlas-renderer-decision/src/prefetch spikes/atlas-renderer-decision/src/server spikes/atlas-renderer-decision/vite.config.ts spikes/atlas-renderer-decision/tests/capabilityProbe.test.ts scripts/run-atlas-renderer-capability-probe.mjs
git commit -m "test: probe Atlas predictive streaming capabilities"
```

### Task 6: Add comparable streaming, rendering, recovery, and lifecycle telemetry

**Files:**
- Create: `spikes/atlas-renderer-decision/src/telemetry/metricTypes.ts`
- Create: `spikes/atlas-renderer-decision/src/telemetry/FrameTelemetry.ts`
- Create: `spikes/atlas-renderer-decision/src/telemetry/StreamingTelemetry.ts`
- Create: `spikes/atlas-renderer-decision/src/telemetry/VisualTelemetry.ts`
- Create: `spikes/atlas-renderer-decision/src/telemetry/LifecycleTelemetry.ts`
- Create: `spikes/atlas-renderer-decision/tests/telemetry.test.ts`

- [ ] **Step 1: Write the metric-shape test**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { REQUIRED_METRICS } from '../src/telemetry/metricTypes.ts'

test('evidence records every renderer-decision metric', () => {
  assert.deepEqual(REQUIRED_METRICS, [
    'frame.cpuMs', 'frame.gpuMs', 'frame.dropped',
    'stream.recognizableMs', 'stream.residentPages', 'stream.requestedPages',
    'stream.decodedPages', 'stream.evictedPages', 'stream.bandwidthBytesPerSecond',
    'stream.staleBytes', 'splat.sortLatencyMs', 'splat.transparentOverdraw',
    'visual.refinementDiscontinuity', 'visual.blackEdgeLeak', 'visual.occlusionMismatch',
    'memory.cpuBytes', 'memory.gpuBytes', 'recovery.elapsedMs',
    'lifecycle.resourceDelta', 'network.cancelLatencyMs',
  ])
})
```

- [ ] **Step 2: Implement frame and memory telemetry**

Record CPU and GPU frame distributions, dropped-frame ratio, renderer resources, JS heap when exposed, decoded CPU bytes, GPU pool bytes, and warm-up/steady-state slopes. Candidate A measures Spark update/sort completion around `SparkRenderer.update()` and transparent overdraw through timer queries plus covered-pixel samples. Candidate B records zero for splat-only metrics and still records total transparent atmosphere/Bloom overdraw separately.

- [ ] **Step 3: Implement page and network telemetry**

`StreamingTelemetry` consumes the request ledger and candidate adapters. Every second it records resident, requested, decoded, and evicted page counts, bandwidth, in-flight bytes, stale bytes, cache hits, Range response count, and cancellation latency. If Spark exposes no reliable page counter, the value remains absent and the capability gate fails; it is not fabricated from total download bytes.

- [ ] **Step 4: Implement visual continuity and occlusion probes**

At fixed camera poses, render object-ID/depth probes for mesh-before-splat and splat-before-mesh arrangements. Count any wrong ordering. During continuous refinement, compare consecutive aligned frames outside moving ship pixels and record the maximum normalized discontinuity. Sample true-black regions outside declared emissive masks to measure edge leak and halo pollution.

- [ ] **Step 5: Implement recovery and lifecycle loops**

Run five mount/unmount cycles, a forced context/device loss, a slow-network route exit during decode, reentry, and a 20-minute uninterrupted free-flight soak with repeated high-speed rolls and retargeting. Capture baseline, one-second soak samples, and final canvas, listener, worker, request, Rapier body, geometry, texture, target, page, and audio counts. Recovery must recreate a new renderer/runtime and restore a safe anchor; it must not reuse disposed state. The soak fails above `5%` steady-state CPU or GPU memory growth after warm-up.

- [ ] **Step 6: Run telemetry tests and commit**

Run: `node --test spikes/atlas-renderer-decision/tests/telemetry.test.ts`

Expected: PASS and the required metric list is exact.

```powershell
git add spikes/atlas-renderer-decision/src/telemetry spikes/atlas-renderer-decision/tests/telemetry.test.ts
git commit -m "test: instrument Atlas renderer decision evidence"
```

### Task 7: Execute the desktop, network, and real-mobile comparison matrix

**Files:**
- Create: `scripts/run-atlas-renderer-matrix.mjs`
- Create: `scripts/verify-atlas-real-mobile-evidence.mjs`
- Create: `spikes/atlas-renderer-decision/src/mobile/RealDeviceRunner.ts`
- Create: `spikes/atlas-renderer-decision/src/mobile/realDevicePanel.ts`
- Create: `docs/atlas-renderer-decision/review-matrix.md`
- Modify: `package.json`

- [ ] **Step 1: Add root commands without adding a production Spark dependency**

```json
"spike:atlas-renderers": "node scripts/run-atlas-renderer-matrix.mjs",
"verify:atlas-renderer-mobile": "node scripts/verify-atlas-real-mobile-evidence.mjs"
```

The root dependency lists remain unchanged. Both commands install/run only the isolated spike package.

- [ ] **Step 2: Implement the managed desktop and emulated-mobile runner**

For each candidate and network profile (`current`, `slow-4g`, `midflight-cancel`), start one Vite server, run the exact 75-second recording, capture the seven fixed timestamps, record JSON/trace/video, force recovery, execute five route lifecycle loops, and stop the server independently. On the reference desktop, also run the 20-minute free-flight soak from Task 6. Reject console errors, multiple canvases, missing metrics, different input hashes, different collider hashes, different capture timestamps, or soak memory growth above `5%`.

- [ ] **Step 3: Implement the real-device capture route**

`RealDeviceRunner` presents candidate, device metadata, thermal warm-up countdown, 75-second run, 20-minute free-flight soak, recovery run, and upload status. A real phone on the same network opens:

```text
http://<host-ip>:4317/?realDevice=1&candidate=webgl2-spark
http://<host-ip>:4317/?realDevice=1&candidate=webgpu-mesh
```

Each completed run posts signed evidence to `/__atlas-spike/real-device`, producing one immutable JSON and capture set per candidate under `output/atlas-renderer-decision/real-mobile/`.

- [ ] **Step 4: Verify real-device evidence**

`verify-atlas-real-mobile-evidence.mjs` requires distinct candidate IDs, the same physical device fingerprint, foreground visibility for the full recorded route and 20-minute soak, no charging-state change, route and soak durations, frame distributions, one-second memory/page/network samples, context recovery, and seven route captures. It fails if either candidate is represented only by Playwright emulation or if steady-state mobile CPU/GPU memory grows above `5%`.

- [ ] **Step 5: Complete the human review matrix**

For both candidates, reviewers score ship PBR credibility, station/relic detail, continuous coarse-to-fine refinement, fast-roll stability, black-edge cleanliness, mesh/splat or mesh/mesh occlusion, atmosphere, Bloom, dynamic lighting response, motion feedback, overall scene coherence, and Bruno-level finish. Every hard visual field is pass/fail; comments cite capture filenames and timestamps.

- [ ] **Step 6: Run the full matrix**

Run:

```powershell
npm run spike:atlas-renderers
npm run verify:atlas-renderer-mobile
```

Expected: both commands exit `0`; each candidate has desktop, network, cancellation, recovery, lifecycle, and real-device evidence; no production source file changed.

- [ ] **Step 7: Commit runner and review structure**

```powershell
git add package.json scripts/run-atlas-renderer-matrix.mjs scripts/verify-atlas-real-mobile-evidence.mjs spikes/atlas-renderer-decision/src/mobile docs/atlas-renderer-decision/review-matrix.md
git commit -m "test: add Atlas renderer comparison matrix"
```

### Task 8: Record and enforce the renderer lock

**Files:**
- Create: `scripts/decide-atlas-renderer.mjs`
- Create: `scripts/verify-atlas-renderer-decision.mjs`
- Create: `docs/atlas-renderer-decision/renderer-decision.json`
- Create: `docs/atlas-renderer-decision/renderer-decision.md`
- Modify: `docs/superpowers/plans/2026-07-15-atlas-deep-space-roadmap.md`

- [ ] **Step 1: Write the failing decision-verifier test**

The verifier rejects missing evidence, `status: blocked`, an unknown candidate, mismatched input/collider hashes, missing real-mobile evidence, failed hard gates, missing Spark API capabilities for a primary environment decision, a second production backend, or `@sparkjsdev/spark` in the root package when WebGPU is selected.

Run: `node scripts/verify-atlas-renderer-decision.mjs`

Expected: FAIL because `renderer-decision.json` does not exist.

- [ ] **Step 2: Generate the decision from evidence**

Run:

```powershell
node scripts/decide-atlas-renderer.mjs --environment-language accent --evidence output/atlas-renderer-decision
```

Use `--environment-language primary` only when the approved Atlas art direction makes navigation stations, relics, and future surface worlds the main environmental language. The script calls `evaluateRendererDecision`, validates the schema, writes both decision files, and never changes quality settings.

- [ ] **Step 3: Apply the explicit convergence rule**

- If the environment language is `accent` and Candidate B passes, select `webgpu-mesh`; Spark remains absent from production dependencies and may be reconsidered only through another evidence gate.
- If the environment language is `primary`, Candidate A passes every hard gate, and all six Spark API capabilities are confirmed, select `webgl2-spark`; production uses one unified WebGL2 renderer.
- If the intended candidate fails, write `status: blocked`; do not select the other candidate unless it independently matches the declared environment language and passes its full quality gate.

- [ ] **Step 4: Update the roadmap lock record**

Replace the roadmap's pending-gate marker with the selected candidate, decision artifact link, evidence commit, and date. Do not paste experimental adapter code into the roadmap.

- [ ] **Step 5: Run the final spike gate**

Run:

```powershell
node scripts/verify-atlas-renderer-decision.mjs
npm --prefix spikes/atlas-renderer-decision test
npm --prefix spikes/atlas-renderer-decision run build
git diff --check
```

Expected: all commands exit `0`; one selected production backend is recorded; the root package does not contain Spark when `webgpu-mesh` is selected. A `webgl2-spark` selection authorizes Plan 01 to add the pinned dependency but does not add it during the spike.

- [ ] **Step 6: Commit the evidence-backed renderer decision**

```powershell
git add docs/atlas-renderer-decision docs/superpowers/plans/2026-07-15-atlas-deep-space-roadmap.md scripts/decide-atlas-renderer.mjs scripts/verify-atlas-renderer-decision.mjs
git commit -m "docs: lock Atlas renderer from measured evidence"
```

## Official references

- [World Labs: Streaming 3DGS worlds on the web](https://www.worldlabs.ai/blog/spark-2.0)
- [Spark repository](https://github.com/sparkjsdev/spark/)
- [Spark LoD getting started](https://sparkjs.dev/docs/lod-getting-started/)
- [SparkRenderer API](https://sparkjs.dev/docs/spark-renderer/)
- [Spark performance tuning](https://sparkjs.dev/docs/performance/)
- [World Labs ICARE case study](https://www.worldlabs.ai/case-studies/icare)
