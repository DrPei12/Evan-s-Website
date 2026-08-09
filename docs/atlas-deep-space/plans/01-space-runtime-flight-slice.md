# Atlas SpaceRuntime Flight Slice Implementation Plan

> **For implementation agents:** Follow the phase labels below. Checkbox order
> applies within a phase; it does not make the renderer decision a prerequisite
> for renderer-neutral foundation work.

**Goal:** Build the renderer-neutral foundation now, then—only after the
required evidence and user renderer decision—replace the black Space Scene
shell with a route-scoped production runtime in which the approved ship can fly
around a high-quality navigation station using assisted six-degree-of-freedom
Rapier physics and a third-person camera.

## Execution phases and authority

**Phase N — renderer-neutral foundation (allowed before the renderer
decision):** state, launch intent, input, pure vector/flight math, target
selection, autopilot contracts, HUD, loading and error states, route lifecycle,
one-canvas and compatibility interfaces, injected adapters, mock-driven tests,
and Orbit-to-Space / Space-to-Orbit cleanup. Phase N may define renderer and
streaming interfaces, scheduling math, and fake adapters, but it must not wire
them to a production backend, decoder worker, or selected asset representation.

**Phase P — production renderer integration (blocked until the gate):** a
production renderer literal or factory, any selected-backend implementation,
renderer-specific streaming/decoding/page application, approved production
assets, production runtime assembly, and browser evidence that names a selected
backend. Phase P begins only after current R0, Asset Readiness, Space
evidence-chain v3 human review, PC-only R1, and the plain user renderer decision
all verify successfully.

**Separate Surface track:** the 16 required real Surface outputs remain absent
and await an approved capture/design source. Neither Phase N nor this plan may
add production Surface Spark, promote R0 probes/fixtures, or manufacture
substitute assets.

Until Phase P is unblocked, do **not** add a production renderer literal, lock
`THREE.WebGPURenderer`, implement renderer-specific production streaming, or
describe `split-webgpu-space-webgl2-spark-surface` (or any alternative) as the
final architecture. Backend-specific names and code retained in Phase P tasks
below are conditional branch instructions, not a current renderer decision.

**Architecture boundary:** Keep React at the host/HUD boundary and express
per-frame work through an ordered `FramePipeline` plus injected interfaces.
Those neutral contracts are Phase N. The former instruction to “begin only
after” Gate R0, Asset Readiness, PC-only Gate R1, and the renderer decision is
narrowed to Phase P production integration; it does not block Phase N. This
plan does not declare the final renderer architecture. After a verified user
decision, Phase P may instantiate exactly one selected renderer, one canvas,
one scene/depth pipeline, and an Atlas-owned globally budgeted production
streaming path consistent with that decision. Spark remains absent from Space
production code.

**Verifier/install boundary:** Phase N unit tests may run after the root
`npm ci`; they do not require a renderer-decision file or production spike
install. Before Phase P, a clean checkout or CI job runs `npm ci` followed by
`npm --prefix spikes/atlas-renderer-decision ci`, and the decision verifier
checks current R0, Asset, Space v3 human-review, and R1 results against the
single plain `renderer-decision.json` user choice. Plan 01 remains Spark-free
at the root. A later Surface plan may add its separately pinned Spark dependency
only after its real source and production scope are approved; Orbit, Space, and
shared Space-reachable modules remain Spark-free.

**Tech Stack:** Phase N uses React, TypeScript, Node tests, pure math, and
injected renderer/physics/streaming contracts with mocks. Three.js 0.184, the
route-local `@dimforge/rapier3d` adapter, a concrete renderer, glTF/KTX2
production loading, Worker/Wasm streaming, and Playwright production evidence
belong to Phase P and must follow the recorded decision. A reference
to `THREE.WebGPURenderer` below is valid only if that exact branch is selected.

---

### Task 1 [Phase P only]: Consume the plain renderer decision

This task is the first production-integration task, not a prerequisite for
Tasks 3 and 5 or the Phase N portions of Tasks 4, 6, 8, and 9. Do not create
`rendererBackend.ts` before the verified decision exists.

**Files:**
- Read: `docs/atlas-deep-space/evidence/renderer-decision/renderer-decision.json`
- Read: `docs/atlas-deep-space/evidence/renderer-decision/gate-r0-capabilities.json`
- Read: `docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json`
- Read: `docs/atlas-deep-space/evidence/renderer-decision/gate-r1-summary.json`
- Read: `docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json#surfaceProductScope`
- Create: `src/lib/knowledge-space/rendererBackend.ts`
- Create: `tests/knowledgeSpaceRendererDecision.test.ts`
- Read: `package.json`
- Read: `package-lock.json`

- [ ] **Step 1: Write the failing renderer-lock test**

Write a small test that asserts:

- R0 is evaluated;
- every Asset state required by the current decision contract is honestly
  satisfied, including all 16 real Surface outputs when that contract requires
  combined approval;
- the rebound Space evidence-chain v3 human review and R1 reference-PC,
  lifecycle, cleanup, and visual checks pass;
- the Surface scope and source approval match the current evidence rather than
  a probe, fixture, or pending amendment;
- the user decision records one supported architecture and one Space backend;
- `maxCanvasCount === 1` and `gpuRuntimeOverlapCount === 0`;
- `environmentLanguage === "primary"`, `decidedBy === "user"`, and
  `decidedAt` and `rationale` are present;
- any accepted Surface scope version and constraints match
  `asset-readiness.json#surfaceProductScope` exactly;
- the decision contains the current R0, Asset, Space asset, Surface asset, and
  R1 hashes;
- the root dependency set remains Spark-free in Plan 01;
- production source exposes one Space backend literal rather than a runtime
  renderer switch.

- [ ] **Step 2: Verify the gate before touching dependencies**

Run:

```powershell
npm ci
npm --prefix spikes/atlas-renderer-decision ci
node scripts/verify-atlas-renderer-r0.mjs --mode evidence
node scripts/verify-atlas-renderer-r1.mjs
node scripts/verify-atlas-renderer-decision.mjs
node --test tests/knowledgeSpaceRendererDecision.test.ts
```

Expected: the recorded R0, Asset, R1, current human review, Surface scope, and
user decision are complete and mutually hash-bound; the test initially fails
with `ENOENT` for `rendererBackend.ts`. No particular renderer or split is an
expected result until the verified decision says so.

- [ ] **Step 3: Apply the recorded first-release renderer lock**

Create `SPACE_RENDERER_BACKEND` and `ATLAS_RENDERER_ARCHITECTURE` as exact
compile-time literals copied from the verified user decision, plus the derived
`SpaceRendererBackend` type. Do not prefill either literal from this plan, an
R0 probe, a pending amendment, or a prior decision draft.

At Plan 01, the root `package.json`, root `package-lock.json`, and Space
production tree contain no Spark dependency or import. A later Surface plan may
add Spark only for the independently routed Surface after its real source,
scope, and user decision are approved. Environment language does not change
the recorded Space backend.

- [ ] **Step 4: Run the renderer-lock test and commit**

Run: `node --test tests/knowledgeSpaceRendererDecision.test.ts`

Expected: PASS, 2 tests, with dependency state matching the selected literal.

```powershell
git add src/lib/knowledge-space/rendererBackend.ts tests/knowledgeSpaceRendererDecision.test.ts
git commit -m "build: lock the Atlas production renderer"
```

### Task 2 [Phase P]: Add Rapier and prove route-local asynchronous bootstrap

This dependency boundary is renderer-independent, but it creates the concrete
production physics adapter and therefore remains Phase P. Phase N uses only the
injected physics facade and fakes defined later in Task 6.

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `src/components/knowledge-space/runtime/physics/loadRapier.ts`
- Create: `tests/knowledgeSpaceDependencies.test.ts`

- [ ] **Step 1: Write the dependency/source test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('Rapier is dynamically loaded only by the SpaceRuntime physics boundary', () => {
  const loader = readFileSync(new URL('../src/components/knowledge-space/runtime/physics/loadRapier.ts', import.meta.url), 'utf8')
  const orbit = readFileSync(new URL('../src/components/knowledge-atlas/AtlasOrbit3D.tsx', import.meta.url), 'utf8')
  assert.match(loader, /import\('@dimforge\/rapier3d'\)/)
  assert.doesNotMatch(orbit, /rapier/i)
})
```

- [ ] **Step 2: Verify the missing loader failure**

Run: `node --test tests/knowledgeSpaceDependencies.test.ts`

Expected: FAIL with `ENOENT`.

- [ ] **Step 3: Install Rapier**

Run: `npm install @dimforge/rapier3d`

Expected: `package.json` and `package-lock.json` change; install exits `0`.

- [ ] **Step 4: Implement one cached asynchronous loader**

```ts
export type RapierModule = typeof import('@dimforge/rapier3d')

let rapierPromise: Promise<RapierModule> | undefined

export function loadRapier(): Promise<RapierModule> {
  rapierPromise ??= import('@dimforge/rapier3d')
  return rapierPromise
}
```

- [ ] **Step 5: Run the test and commit**

Run: `node --test tests/knowledgeSpaceDependencies.test.ts`

Expected: PASS.

```powershell
git add package.json package-lock.json src/components/knowledge-space/runtime/physics/loadRapier.ts tests/knowledgeSpaceDependencies.test.ts
git commit -m "build: add route-local Rapier bootstrap"
```

### Task 3 [Phase N]: Build the ordered frame pipeline and RuntimeBridge

Keep these modules dependent only on state, intent, ordered lifecycle, and
injected interfaces. Exercise them with mocks; do not import a concrete
renderer or production streaming worker.

**Files:**
- Create: `src/components/knowledge-space/runtime/FramePipeline.ts`
- Create: `src/components/knowledge-space/runtime/RuntimeBridge.ts`
- Create: `tests/knowledgeSpaceRuntimeCore.test.ts`

- [ ] **Step 1: Write deterministic pipeline tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { FramePipeline } from '../src/components/knowledge-space/runtime/FramePipeline.ts'
import { RuntimeBridge } from '../src/components/knowledge-space/runtime/RuntimeBridge.ts'

test('frame systems run by phase then priority', async () => {
  const calls: string[] = []
  const pipeline = new FramePipeline()
  pipeline.add({ phase: 'render', priority: 0, update: () => calls.push('render'), dispose() {} })
  pipeline.add({ phase: 'input', priority: 10, update: () => calls.push('input-10'), dispose() {} })
  pipeline.add({ phase: 'input', priority: 0, update: () => calls.push('input-0'), dispose() {} })
  await pipeline.update({ elapsed: 1, delta: 1 / 60, fixedDelta: 1 / 60 })
  assert.deepEqual(calls, ['input-0', 'input-10', 'render'])
})

test('pipeline disposal is reverse ordered and idempotent', () => {
  const calls: string[] = []
  const pipeline = new FramePipeline()
  pipeline.add({ phase: 'input', priority: 0, update() {}, dispose: () => calls.push('first') })
  pipeline.add({ phase: 'render', priority: 0, update() {}, dispose: () => calls.push('second') })
  pipeline.dispose()
  pipeline.dispose()
  assert.deepEqual(calls, ['second', 'first'])
})

test('bridge publishes snapshots without exposing per-frame mutable state', () => {
  const bridge = new RuntimeBridge<{ speed: number }>({ speed: 0 })
  const received: number[] = []
  const unsubscribe = bridge.subscribe((snapshot) => received.push(snapshot.speed))
  bridge.publish({ speed: 12 })
  unsubscribe()
  bridge.publish({ speed: 20 })
  assert.deepEqual(received, [0, 12])
})
```

- [ ] **Step 2: Verify missing-module failures**

Run: `node --test tests/knowledgeSpaceRuntimeCore.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement FramePipeline**

```ts
export const FRAME_PHASES = [
  'input',
  'flight',
  'pre-physics',
  'physics',
  'sync',
  'navigation',
  'camera',
  'effects',
  'render',
] as const

export type FramePhase = (typeof FRAME_PHASES)[number]
export type FrameContext = { elapsed: number; delta: number; fixedDelta: number }
export type FrameSystem = {
  phase: FramePhase
  priority: number
  update(context: FrameContext): void | Promise<void>
  dispose(): void
}

export class FramePipeline {
  private systems: FrameSystem[] = []
  private disposed = false

  add(system: FrameSystem) {
    if (this.disposed) throw new Error('Cannot add a system to a disposed pipeline')
    this.systems.push(system)
    this.systems.sort((a, b) => {
      const phase = FRAME_PHASES.indexOf(a.phase) - FRAME_PHASES.indexOf(b.phase)
      return phase || a.priority - b.priority
    })
  }

  async update(context: FrameContext): Promise<void> {
    if (this.disposed) return
    for (const system of this.systems) await system.update(context)
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    for (const system of [...this.systems].reverse()) system.dispose()
    this.systems = []
  }
}
```

- [ ] **Step 4: Implement RuntimeBridge**

```ts
export class RuntimeBridge<T extends object> {
  private snapshot: Readonly<T>
  private listeners = new Set<(snapshot: Readonly<T>) => void>()

  constructor(initial: T) {
    this.snapshot = Object.freeze({ ...initial })
  }

  getSnapshot = () => this.snapshot

  subscribe = (listener: (snapshot: Readonly<T>) => void) => {
    this.listeners.add(listener)
    listener(this.snapshot)
    return () => this.listeners.delete(listener)
  }

  publish(next: T) {
    this.snapshot = Object.freeze({ ...next })
    for (const listener of this.listeners) listener(this.snapshot)
  }

  dispose() {
    this.listeners.clear()
  }
}
```

- [ ] **Step 5: Run tests and commit**

Run: `node --test tests/knowledgeSpaceRuntimeCore.test.ts`

Expected: PASS, 3 tests.

```powershell
git add src/components/knowledge-space/runtime/FramePipeline.ts src/components/knowledge-space/runtime/RuntimeBridge.ts tests/knowledgeSpaceRuntimeCore.test.ts
git commit -m "feat: add ordered Atlas space runtime core"
```

### Task 4 [split phase]: Define neutral residency contracts; defer production streaming

In Phase N, Steps 1–4 may implement budget/priority math,
`ResourcePagePool`, `GlobalResidencyController`, adapter interfaces, and mock
tests. They must not fetch or decode production pages, select a renderer path,
or apply data to GPU resources. Steps 5–7 are Phase P because they introduce
the production Worker/Wasm request path and production scheduler wiring.

**Files:**
- Create: `src/lib/knowledge-space/resourceBudget.ts`
- Create: `src/lib/knowledge-space/streamingPriority.ts`
- Create: `src/components/knowledge-space/runtime/streaming/ResourcePagePool.ts`
- Create: `src/components/knowledge-space/runtime/streaming/GlobalResidencyController.ts`
- Create: `src/components/knowledge-space/runtime/streaming/StreamingScheduler.ts`
- Create: `src/components/knowledge-space/runtime/streaming/StreamingWorkerClient.ts`
- Create: `src/components/knowledge-space/runtime/streaming/spaceStreaming.worker.ts`
- Create: `tests/knowledgeSpaceStreamingCore.test.ts`

- [ ] **Step 1: Write the budget, priority, and LRU tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { REFERENCE_PC_BUDGET } from '../src/lib/knowledge-space/resourceBudget.ts'
import { scoreStreamingPage } from '../src/lib/knowledge-space/streamingPriority.ts'
import { GlobalResidencyController } from '../src/components/knowledge-space/runtime/streaming/GlobalResidencyController.ts'
import { ResourcePagePool } from '../src/components/knowledge-space/runtime/streaming/ResourcePagePool.ts'

test('the reference PC budget bounds the full-quality scene', () => {
  assert.equal(REFERENCE_PC_BUDGET.sceneProfile, 'full-quality')
  assert.ok(REFERENCE_PC_BUDGET.gpuBytes > 0)
  assert.ok(REFERENCE_PC_BUDGET.maxConcurrentRequests > 0)
})

test('screen contribution, target, center, velocity, and ETA all raise priority', () => {
  const base = { projectedPixels: 80, centerWeight: 0.2, velocityAlignment: 0, targetWeight: 0, etaSeconds: 90 }
  const directed = { ...base, centerWeight: 1, velocityAlignment: 1, targetWeight: 1, etaSeconds: 8 }
  assert.ok(scoreStreamingPage(directed) > scoreStreamingPage(base))
})

test('fixed page pool evicts the least-recently-used unpinned page', () => {
  const evicted: string[] = []
  const pool = new ResourcePagePool({ capacity: 2, onEvict: (page) => evicted.push(page.id) })
  pool.resident({ id: 'station:root', bytes: 64 }, 1)
  pool.resident({ id: 'planet:far', bytes: 64 }, 2)
  pool.touch('station:root', 3)
  pool.resident({ id: 'ship:detail', bytes: 64 }, 4)
  assert.deepEqual(evicted, ['planet:far'])
})

test('mesh and texture residency stay inside one fixed GPU budget', () => {
  const controller = new GlobalResidencyController({ gpuBytes: 100 })
  controller.register({ kind: 'mesh-texture', demandScore: 3, minimumBytes: 30 })
  const grants = controller.rebalance()
  assert.ok([...grants.values()].reduce((sum, bytes) => sum + bytes, 0) <= 100)
  assert.equal(grants.get('mesh-texture'), 100)
})
```

- [ ] **Step 2: Verify the streaming modules are missing**

Run: `node --test tests/knowledgeSpaceStreamingCore.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Define global budgets and screen-contribution scoring**

```ts
export type GlobalResourceBudget = {
  sceneProfile: 'full-quality'
  gpuBytes: number
  decodedCpuBytes: number
  inFlightBytes: number
  maxConcurrentRequests: number
}

export const REFERENCE_PC_BUDGET: GlobalResourceBudget = {
  sceneProfile: 'full-quality', gpuBytes: 536_870_912, decodedCpuBytes: 805_306_368,
  inFlightBytes: 67_108_864, maxConcurrentRequests: 6,
}
```

```ts
export type StreamingPriorityInput = {
  projectedPixels: number
  centerWeight: number
  velocityAlignment: number
  targetWeight: number
  etaSeconds: number
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

export function scoreStreamingPage(input: StreamingPriorityInput): number {
  const center = 0.4 + clamp01(input.centerWeight) * 0.6
  const velocity = 1 + clamp01(input.velocityAlignment) * 0.75
  const target = 1 + clamp01(input.targetWeight) * 2
  const eta = 1 + clamp01((30 - input.etaSeconds) / 30)
  return Math.max(0, input.projectedPixels) * center * velocity * target * eta
}
```

- [ ] **Step 4: Implement the fixed page pool and shared residency controller**

`ResourcePagePool` owns a fixed slot array. Page states are `requested | decoded | resident | evicted | failed`. `resident()` uses a free slot or the oldest unpinned resident page; `pin()` protects the ship, active target coarse representation, collider, and safe HUD resources; `dispose()` evicts every resident page exactly once. It publishes resident/requested/decoded/evicted counters without exposing GPU objects.

`GlobalResidencyController` is renderer-neutral and owns the one platform `gpuBytes` ceiling:

```ts
export type ResidencyPoolKind = 'mesh-texture'

export type ResidencyDemand = {
  kind: ResidencyPoolKind
  demandScore: number
  minimumBytes: number
}

export interface ResidencyAdapter {
  readonly kind: ResidencyPoolKind
  applyGrant(bytes: number): void
  evictToGrant(): void
  snapshot(): { residentBytes: number; requested: number; decoded: number; resident: number; evicted: number }
  dispose(): void
}
```

It registers one `mesh-texture` adapter backed by `ResourcePagePool`. `rebalance()` enforces the fixed platform ceiling from current screen/target/velocity demand, never below pinned coarse/collider minima, then invokes LRU eviction. The sum of granted and measured resident bytes must remain within the platform ceiling; it never permits budget overflow, a reduced scene, or material-layer deletion.

- [ ] **Step 4N [Phase N]: Verify and commit neutral residency contracts**

```powershell
node --test tests/knowledgeSpaceStreamingCore.test.ts
npm run lint
git add src/lib/knowledge-space/resourceBudget.ts src/lib/knowledge-space/streamingPriority.ts src/components/knowledge-space/runtime/streaming/ResourcePagePool.ts src/components/knowledge-space/runtime/streaming/GlobalResidencyController.ts tests/knowledgeSpaceStreamingCore.test.ts
git commit -m "feat: add renderer-neutral Atlas residency contracts"
```

Do not stage `StreamingScheduler.ts`, `StreamingWorkerClient.ts`, or
`spaceStreaming.worker.ts` in Phase N.

- [ ] **Step 5 [Phase P]: Implement Worker/Wasm request and cancellation boundaries**

```ts
export type StreamingWorkerRequest =
  | { type: 'fetch-decode'; requestId: string; url: string; range?: readonly [number, number]; decoder: 'gltf' | 'ktx2' }
  | { type: 'cancel'; requestId: string }
  | { type: 'dispose' }

export type StreamingWorkerResponse =
  | { type: 'decoded'; requestId: string; bytes: ArrayBuffer; sourceBytes: number; decodeMs: number }
  | { type: 'cancelled'; requestId: string; transferredBytes: number }
  | { type: 'failed'; requestId: string; message: string }
```

`spaceStreaming.worker.ts` owns `AbortController`s, Range fetches, and glTF/KTX2 decoder Wasm. It reports requested, decoded, cancelled, transferred-byte, and failure evidence through `StreamingScheduler`; no Spark or RAD path exists in the first-release worker.

- [ ] **Step 6 [Phase P]: Implement the global scheduler**

`StreamingScheduler` accepts pages from all six planets, station/local environments, ship, and future entities. Each frame it recalculates score, updates `GlobalResidencyController` demand, starts only the highest requests inside global budgets, reprioritizes queued work, cancels obsolete in-flight requests, transfers decoded buffers into the granted fixed pool, and evicts by adapter-local LRU. It requests the smallest recognizable page first and refines the same entity progressively; it never selects a different scene or material family.

- [ ] **Step 7 [Phase P]: Run tests and commit the production streaming core**

Run:

```powershell
node --test tests/knowledgeSpaceStreamingCore.test.ts
npm run lint
```

Expected: 4 tests pass and lint reports zero warnings.

```powershell
git add src/lib/knowledge-space/resourceBudget.ts src/lib/knowledge-space/streamingPriority.ts src/components/knowledge-space/runtime/streaming tests/knowledgeSpaceStreamingCore.test.ts
git commit -m "feat: add globally budgeted Atlas streaming core"
```

### Task 5 [Phase N]: Implement pure assisted-flight math

Target selection and autopilot may be added beside this work only as pure
state transitions, math, and interfaces covered by deterministic tests. They
must not depend on a concrete scene, renderer, or production asset.

**Files:**
- Create: `src/lib/knowledge-space/vectorMath.ts`
- Create: `src/lib/knowledge-space/flightModel.ts`
- Create: `tests/knowledgeSpaceFlightModel.test.ts`

- [ ] **Step 1: Write the force-model tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { computeFlightForces } from '../src/lib/knowledge-space/flightModel.ts'

test('forward thrust accelerates along ship forward', () => {
  const result = computeFlightForces({
    input: { thrust: 1, strafeX: 0, strafeY: 0, pitch: 0, yaw: 0, roll: 0, brake: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    angularVelocity: { x: 0, y: 0, z: 0 },
    basis: {
      forward: { x: 0, y: 0, z: -1 },
      right: { x: 1, y: 0, z: 0 },
      up: { x: 0, y: 1, z: 0 },
    },
    tuning: { mainThrust: 180, strafeThrust: 90, torque: 48, linearDamping: 4, angularDamping: 5, brakeForce: 260 },
  })
  assert.deepEqual(result.force, { x: 0, y: 0, z: -180 })
})

test('assist damping opposes drift and braking is stronger', () => {
  const base = {
    input: { thrust: 0, strafeX: 0, strafeY: 0, pitch: 0, yaw: 0, roll: 0, brake: 0 },
    velocity: { x: 10, y: -2, z: 0 },
    angularVelocity: { x: 0, y: 1, z: 0 },
    basis: {
      forward: { x: 0, y: 0, z: -1 },
      right: { x: 1, y: 0, z: 0 },
      up: { x: 0, y: 1, z: 0 },
    },
    tuning: { mainThrust: 180, strafeThrust: 90, torque: 48, linearDamping: 4, angularDamping: 5, brakeForce: 260 },
  }
  const coast = computeFlightForces(base)
  const brake = computeFlightForces({ ...base, input: { ...base.input, brake: 1 } })
  assert.ok(coast.force.x < 0)
  assert.ok(Math.abs(brake.force.x) > Math.abs(coast.force.x))
  assert.ok(coast.torque.y < 0)
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpaceFlightModel.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement renderer-independent vector operations and force calculation**

`vectorMath.ts` exports `Vec3`, `add`, `scale`, `negate`, `length`, and `normalize`. `flightModel.ts` exports the input, basis, tuning types and:

```ts
export function computeFlightForces(state: FlightForceInput) {
  const translation = add(
    scale(state.basis.forward, state.input.thrust * state.tuning.mainThrust),
    add(
      scale(state.basis.right, state.input.strafeX * state.tuning.strafeThrust),
      scale(state.basis.up, state.input.strafeY * state.tuning.strafeThrust)
    )
  )
  const damping = scale(
    state.velocity,
    -(state.tuning.linearDamping + state.input.brake * state.tuning.brakeForce)
  )
  return {
    force: add(translation, damping),
    torque: {
      x: state.input.pitch * state.tuning.torque - state.angularVelocity.x * state.tuning.angularDamping,
      y: state.input.yaw * state.tuning.torque - state.angularVelocity.y * state.tuning.angularDamping,
      z: state.input.roll * state.tuning.torque - state.angularVelocity.z * state.tuning.angularDamping,
    },
  }
}
```

- [ ] **Step 4: Run flight tests**

Run: `node --test tests/knowledgeSpaceFlightModel.test.ts`

Expected: PASS, 2 tests.

- [ ] **Step 5: Commit**

```powershell
git add src/lib/knowledge-space/vectorMath.ts src/lib/knowledge-space/flightModel.ts tests/knowledgeSpaceFlightModel.test.ts
git commit -m "feat: define assisted six-axis flight forces"
```

### Task 6 [split phase]: Add neutral systems, then the selected renderer

Before the decision, implement only `RendererContracts`, input normalization,
physics/flight interfaces, camera math, compatibility errors, disposal
contracts, and injected mock tests. Do not create `SpaceRenderer.ts`, import a
backend-specific Three entry point, or assert a production renderer literal.
The renderer source test and Step 4 are Phase P. Concrete camera/scene wiring
also waits for Phase P; pure camera math and the input/physics boundaries may
proceed in Phase N.

**Files:**
- Create [Phase N]: `src/lib/knowledge-space/inputMapping.ts`
- Create [Phase N]: `src/lib/knowledge-space/cameraModel.ts`
- Create [Phase N]: `src/components/knowledge-space/runtime/renderer/RendererContracts.ts`
- Create [Phase N]: `src/components/knowledge-space/runtime/input/InputSystem.ts`
- Create [Phase N]: `src/components/knowledge-space/runtime/physics/PhysicsFacade.ts`
- Create [Phase N]: `src/components/knowledge-space/runtime/flight/FlightSystem.ts`
- Create [Phase P]: `src/components/knowledge-space/runtime/rendering/SpaceRenderer.ts`
- Create [Phase P]: `src/components/knowledge-space/runtime/physics/PhysicsSystem.ts`
- Create [Phase P]: `src/components/knowledge-space/runtime/camera/CameraSystem.ts`
- Create: `tests/knowledgeSpaceSystemContracts.test.ts`

- [ ] **Step 1 [Phase P]: Write the selected-renderer lifecycle/source contract test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('space renderer owns one canvas and explicit disposal', () => {
  const source = read('../src/components/knowledge-space/runtime/rendering/SpaceRenderer.ts')
  assert.match(source, /renderer\.dispose\(\)/)
  assert.equal((source.match(/document\.createElement\('canvas'\)/g) ?? []).length, 1)
  assert.doesNotMatch(source, /secondaryCanvas|overlayCanvas|fallbackScene/)
  assert.doesNotMatch(source, /@sparkjsdev\/spark/)
})

test('physics owns zero-gravity Rapier world and fixed timestep', () => {
  const source = read('../src/components/knowledge-space/runtime/physics/PhysicsSystem.ts')
  assert.match(source, /new rapier\.World\(\{ x: 0, y: 0, z: 0 \}\)/)
  assert.match(source, /timestep = 1 \/ 60/)
})
```

- [ ] **Step 2 [Phase P]: Verify the selected-renderer system files are missing**

Run: `node --test tests/knowledgeSpaceSystemContracts.test.ts`

Expected: FAIL with `ENOENT`.

- [ ] **Step 3 [Phase N]: Define renderer-neutral injected contracts**

```ts
import type { ResidencyAdapter } from '@/components/knowledge-space/runtime/streaming/GlobalResidencyController'

export type RendererBackendId = string
export type FrameLoopCallback = (timeMs: number) => void | Promise<void>

export interface RendererFacade<TRoot, TScene, TCamera, TCanvas> {
  readonly backend: RendererBackendId
  readonly canvas: TCanvas
  readonly scene: TScene
  readonly camera: TCamera
  readonly residencyAdapter?: ResidencyAdapter
  initialize(): Promise<void>
  compile(root: TRoot): Promise<void>
  render(): Promise<void>
  onLoss(handler: (loss: RendererLoss) => void): () => void
  setAnimationLoop(callback: FrameLoopCallback | null): void
  getResourceCounts(): Readonly<Record<string, number>>
  dispose(): void
}

export type RendererLoss = {
  api: RendererBackendId
  reason: string
}
```

No React, Three.js type or implementation, browser GPU device, or Rapier type
crosses this file. Phase N tests this interface with plain fake adapters only; it does not
create `SpaceRenderer.ts`, a production canvas, scene objects, or a physics
world.

- [ ] **Step 4 [Phase P]: Implement the selected `SpaceRenderer` only**

The following is the conditional `webgpu-mesh` branch only. Use it only if the
verified user decision selects that exact backend; otherwise update this Phase
P step to the recorded branch before implementation. It is not authorization
to add `THREE.WebGPURenderer` during Phase N.


```ts
import * as THREE from 'three/webgpu'

const canvas = document.createElement('canvas')
const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' })
if (!adapter) throw new SpaceCompatibilityError('renderer-unsupported', 'WebGPU adapter unavailable')
const device = await adapter.requestDevice()
const renderer = new THREE.WebGPURenderer({ canvas, antialias: true, device })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(host.clientWidth, host.clientHeight, false)
renderer.setClearColor(0x000000, 1)
renderer.shadowMap.enabled = true
await renderer.init()
if (renderer.backend.isWebGPUBackend !== true) {
  renderer.dispose()
  throw new SpaceCompatibilityError('renderer-unsupported', 'WebGPU backend did not initialize')
}
host.appendChild(renderer.domElement)
```

Do not import Spark or create a second renderer. Explicit adapter/device creation ensures capability failure is surfaced instead of silently exercising Three's WebGL fallback. Register `device.lost` with the facade's loss handler before rendering; recovery creates a new device and runtime, while `dispose()` destroys only the device owned by this runtime.

Use `ResizeObserver`, a `THREE.PerspectiveCamera`, true-black clear, the common telemetry facade, and complete observer/scene/renderer/canvas disposal. Backend creation failure throws typed `SpaceCompatibilityError`; it does not create WebGL, a second production backend, or a reduced scene.

- [ ] **Step 5N [Phase N]: Implement input normalization and physics interfaces**

`InputSystem` normalizes:

```ts
export type FlightInput = {
  thrust: number
  strafeX: number
  strafeY: number
  pitch: number
  yaw: number
  roll: number
  brake: number
}
```

Use `W/S` thrust, `A/D` strafe, `Space/Control` vertical strafe, pointer delta for pitch/yaw after pointer lock, `Q/E` roll, and `Shift` brake. Ignore input while a form control or star map owns focus. Remove every listener in `dispose()`.

Define an injected physics facade for force, torque, velocity, basis,
fixed-step, and idempotent disposal. Exercise it with a fake adapter. Do not
create a Rapier world in this Phase N step.

- [ ] **Step 5P [Phase P]: Implement the route-local Rapier adapter**

`PhysicsSystem.create()` awaits `loadRapier()`, creates
`new rapier.World({ x: 0, y: 0, z: 0 })`, sets `world.timestep = 1 / 60`,
creates one dynamic ship body with nonzero mass/inertia and compound colliders,
exposes force/torque methods, steps only during the physics phase, and frees the
world on dispose. Orbit and shared Orbit-reachable modules do not import it.

- [ ] **Step 6N [Phase N]: Implement FlightSystem against fakes and pure camera math**

`FlightSystem` consumes normalized input and the injected physics facade, calls
`computeFlightForces()`, and emits world-space force/torque commands. A pure
camera model may compute chase offsets, look-ahead, and bounded FOV from
semantic transforms. Neither module reads a Three object, Rapier body, scene,
renderer, or production asset in Phase N.

- [ ] **Step 6P [Phase P]: Connect concrete physics and camera systems**

`FlightSystem` reads normalized input and Rapier velocity/basis, calls `computeFlightForces()`, resets prior forces/torques, and applies the new force and torque before each physics step. `CameraSystem` reads the synchronized ship transform after physics and applies critically damped chase position, target look-ahead, speed-dependent distance, and FOV clamped to `44–68` degrees.

- [ ] **Step 7N [Phase N]: Verify and commit neutral systems only**

```powershell
node --test tests/knowledgeSpaceFlightModel.test.ts tests/knowledgeSpaceInputMapping.test.ts tests/knowledgeSpaceSystemContracts.test.ts
npm run lint
git add src/lib/knowledge-space/vectorMath.ts src/lib/knowledge-space/flightModel.ts src/lib/knowledge-space/inputMapping.ts src/lib/knowledge-space/cameraModel.ts src/components/knowledge-space/runtime/renderer/RendererContracts.ts src/components/knowledge-space/runtime/input/InputSystem.ts src/components/knowledge-space/runtime/physics/PhysicsFacade.ts src/components/knowledge-space/runtime/flight/FlightSystem.ts tests/knowledgeSpaceFlightModel.test.ts tests/knowledgeSpaceInputMapping.test.ts tests/knowledgeSpaceSystemContracts.test.ts
git commit -m "feat: add renderer-neutral Atlas flight system contracts"
```

Do not stage `SpaceRenderer.ts`, `PhysicsSystem.ts`, `CameraSystem.ts`, scene
wiring, or the whole runtime directory.

- [ ] **Step 7P [Phase P]: Verify and commit selected runtime systems**

Run:

```powershell
node --test tests/knowledgeSpaceFlightModel.test.ts tests/knowledgeSpaceSystemContracts.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space/runtime/rendering/SpaceRenderer.ts src/components/knowledge-space/runtime/physics/PhysicsSystem.ts src/components/knowledge-space/runtime/camera/CameraSystem.ts tests/knowledgeSpaceSystemContracts.test.ts
git commit -m "feat: add Atlas flight runtime systems"
```

### Task 7 [Phase P only]: Add approved ship and navigation-station assets

The Space evidence-chain v3 human review is currently pending, so this entire
task remains blocked. Do not copy spike assets into production or treat prior
hashes as current approval. Orbit-to-Space cleanup may proceed separately in
Phase N, but production ship/station placement and page loading may not.

**Files:**
- Create: `public/models/knowledge-space/atlas-scout.glb`
- Create: `public/models/knowledge-space/navigation-station-collider.glb`
- Create: `public/streaming/knowledge-space/navigation-station/page-manifest.json`
- Create: `public/streaming/knowledge-space/navigation-station/coarse.glb`
- Create: `public/streaming/knowledge-space/navigation-station/geometry-1.glb`
- Create: `public/streaming/knowledge-space/navigation-station/geometry-2.glb`
- Create: `public/streaming/knowledge-space/navigation-station/material-coarse.ktx2`
- Create: `public/streaming/knowledge-space/navigation-station/material-medium.ktx2`
- Create: `public/streaming/knowledge-space/navigation-station/material-fine.ktx2`
- Create: `public/basis/basis_transcoder.js`
- Create: `public/basis/basis_transcoder.wasm`
- Create: `src/lib/knowledge-space/representationPolicy.ts`
- Create: `src/components/knowledge-space/runtime/assets/spaceAssetManifest.ts`
- Create: `src/components/knowledge-space/runtime/assets/SpaceAssetLoader.ts`
- Modify: `src/components/knowledge-atlas/AtlasOrbit3D.tsx`
- Modify: `src/components/knowledge-atlas/OrbitStage.tsx`
- Create: `scripts/verify-space-assets.mjs`
- Create: `tests/knowledgeSpaceAssets.test.ts`

- [ ] **Step 1: Add the asset manifest test**

```ts
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'

import { SPACE_ASSETS } from '../src/components/knowledge-space/runtime/assets/spaceAssetManifest.ts'
import { REPRESENTATION_POLICY } from '../src/lib/knowledge-space/representationPolicy.ts'

const approved = JSON.parse(readFileSync(
  new URL('../docs/atlas-deep-space/evidence/renderer-decision/asset-readiness.json', import.meta.url), 'utf8',
))

test('flight slice declares ship, local environment, and independent collider assets', () => {
  assert.equal(SPACE_ASSETS.ship.url, '/models/knowledge-space/atlas-scout.glb')
  assert.equal(SPACE_ASSETS.station.colliderUrl, '/models/knowledge-space/navigation-station-collider.glb')
  assert.equal(SPACE_ASSETS.station.kind, 'paged-mesh-local')
  assert.equal(SPACE_ASSETS.station.manifestUrl, '/streaming/knowledge-space/navigation-station/page-manifest.json')
  for (const url of SPACE_ASSETS.requiredUrls) assert.equal(existsSync(new URL(`../public${url}`, import.meta.url)), true)
})

test('representation policy keeps planets and collision outside 3DGS', () => {
  assert.equal(REPRESENTATION_POLICY.planet, 'planetary-mesh')
  assert.equal(REPRESENTATION_POLICY.gameplayCollision, 'rapier-proxy')
  assert.equal(REPRESENTATION_POLICY.blackHole, 'shader-mesh')
  assert.equal(REPRESENTATION_POLICY.atmosphereLighting, 'shader-mesh')
})

test('selected asset files carry the expected binary headers', () => {
  for (const url of SPACE_ASSETS.requiredUrls) {
    const bytes = readFileSync(new URL(`../public${url}`, import.meta.url))
    if (url.endsWith('.glb')) assert.equal(bytes.subarray(0, 4).toString('ascii'), 'glTF')
  }
  assert.equal(
    SPACE_ASSETS.approvedAssetSetSha256,
    approved.space.assetSetSha256,
  )
})
```

- [ ] **Step 2: Import the Asset-Readiness-approved runtime files without reauthoring them**

Run the selected branch of these exact copy operations, then verify destination hashes against `asset-readiness.json`:

```powershell
New-Item -ItemType Directory -Force public/models/knowledge-space | Out-Null
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/models/atlas-spike-scout.glb -Destination public/models/knowledge-space/atlas-scout.glb
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/models/navigation-relic-collider.glb -Destination public/models/knowledge-space/navigation-station-collider.glb
New-Item -ItemType Directory -Force public/streaming/knowledge-space/navigation-station | Out-Null
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/page-manifest.json -Destination public/streaming/knowledge-space/navigation-station/page-manifest.json
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/coarse.glb -Destination public/streaming/knowledge-space/navigation-station/coarse.glb
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/geometry-1.glb -Destination public/streaming/knowledge-space/navigation-station/geometry-1.glb
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/geometry-2.glb -Destination public/streaming/knowledge-space/navigation-station/geometry-2.glb
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-coarse.ktx2 -Destination public/streaming/knowledge-space/navigation-station/material-coarse.ktx2
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-medium.ktx2 -Destination public/streaming/knowledge-space/navigation-station/material-medium.ktx2
Copy-Item -LiteralPath spikes/atlas-renderer-decision/public/mesh-pages/navigation-relic/material-fine.ktx2 -Destination public/streaming/knowledge-space/navigation-station/material-fine.ktx2
```

Do not re-export, simplify, recompress, or substitute the files after Gate R1.

The approved ship must contain these named nodes:

```text
Hull
Canopy
Engine.Main.Left
Engine.Main.Right
RCS.Pitch.Up
RCS.Pitch.Down
RCS.Yaw.Left
RCS.Yaw.Right
RCS.Roll.Left
RCS.Roll.Right
Collision.Hull
Camera.ChaseAnchor
Camera.LookAnchor
```

The approved station coarse page must contain this node contract:

```text
Station.Root
Station.Hub
Station.Ring.Inner
Station.Ring.Outer
Station.DockingLights
Station.DockingBay
Collision.Station
Navigation.SpawnAnchor
```

After v3 approval, the approved `navigation-station-collider.glb` is a closed low-poly proxy with `Collision.Station`, `Safety.Approach`, and `Navigation.Docking`. It is never rendered. Gameplay collision, docking, and safety do not use splat raycasting.

Require PBR metal/rough materials, authored UVs, normal/roughness/metalness/emissive maps, no missing texture references, and exact approved hashes. The page manifest must link every runtime page to the approved final relic mesh source hash and reproduce its final material identity at full refinement. Current Asset Readiness does not yet supply the rebound v3 Bruno-level approval; until it does, this task is blocked. A missing or changed hash also blocks it.

- [ ] **Step 3: Implement manifest and loader**

`representationPolicy.ts` is renderer-independent:

```ts
export const REPRESENTATION_POLICY = {
  deepSpace: 'procedural-particles',
  planet: 'planetary-mesh',
  interactiveEntity: 'gltf-pbr',
  gameplayCollision: 'rapier-proxy',
  blackHole: 'shader-mesh',
  atmosphereLighting: 'shader-mesh',
  localEnvironment: 'paged-mesh',
} as const
```

Plan 01 does not declare a Surface representation. That belongs to the
separate Surface plan after its 16 real outputs, source approval, and renderer
decision exist.

`SPACE_ASSETS` also exports `approvedAssetSetSha256` copied verbatim from `asset-readiness.json`; `verify-space-assets.mjs` recomputes every selected destination hash and rejects a manifest whose aggregate hash or any individual file hash differs from the approved set.

`SPACE_ASSETS.station` is:

```ts
{
  kind: 'paged-mesh-local',
  manifestUrl: '/streaming/knowledge-space/navigation-station/page-manifest.json',
  colliderUrl: '/models/knowledge-space/navigation-station-collider.glb',
  critical: true,
}
```

Export `requiredUrls` as the exact flattened page, collider, transcoder, and ship URLs.

`SpaceAssetLoader` creates one `THREE.LoadingManager`, `GLTFLoader`, and `KTX2Loader`; configures Basis, validates named mesh nodes and approved hashes, and loads the collider separately. It feeds the approved renderer-neutral page manifest into `StreamingScheduler`, applies coarse/geometry/KTX2 pages to the station through the Gate R1-proven visual path, and never loads the complete final-reference GLB as a runtime visual shortcut. The implementation contains no Spark import and owns complete cancellation and disposal.

Copy the official Three.js Basis transcoder runtime into `public/basis/basis_transcoder.js` and `public/basis/basis_transcoder.wasm`, and add both paths to `verify-space-assets.mjs`.

- [ ] **Step 4: Place the approved ship in the Orbit Hub**

Use `GLTFLoader` inside `AtlasOrbit3D` to load the same `/models/knowledge-space/atlas-scout.glb`; do not create a simplified Orbit-only ship. Add the clone to a `shipDock` group positioned in the lower foreground, expose `data-orbit-ship="ready"` after load, and orient the group toward the selected planet while engines remain in preheat state.

The selection animation computes the target direction from the selected planet's current world position and applies a damped quaternion rotation to `shipDock`. During launch charging, engine emissive intensity rises; `LaunchTransitionOverlay` remains responsible for the actual scene handoff. Dispose the cloned GLB resources with the Orbit scene.

- [ ] **Step 5: Implement the asset verification script**

`verify-space-assets.mjs` checks required file existence, GLB magic/version/declared length, KTX2 magic, page-manifest schema and source linkage, collider node names, file-size ceilings, and duplicate missing paths. It exits nonzero with the exact file path on failure.

- [ ] **Step 6: Run the asset gates and commit**

Run:

```powershell
node --test tests/knowledgeSpaceAssets.test.ts
node scripts/verify-space-assets.mjs
```

Expected: PASS; every required node and texture resolves, every production hash matches Asset Readiness, and the selected visual streaming representation matches Gate R1.

```powershell
git add public/models/knowledge-space public/basis src/lib/knowledge-space/representationPolicy.ts src/components/knowledge-space/runtime/assets src/components/knowledge-atlas/AtlasOrbit3D.tsx src/components/knowledge-atlas/OrbitStage.tsx scripts/verify-space-assets.mjs tests/knowledgeSpaceAssets.test.ts
git add public/streaming/knowledge-space
git commit -m "feat: add Atlas ship and navigation station assets"
```

### Task 8 [split phase]: Build the neutral host; defer production assembly

Phase N may implement runtime state/command types, intent handling, HUD,
loading/error/incompatible states, launch-continuation UI, return-to-Orbit,
one-canvas ownership, route cleanup, and injected lifecycle tests. The mock
runtime must not be presented as the production flight runtime. Star/asset
entities, renderer/streaming wiring, effects tied to production scene objects,
and `SpaceRuntime.create()` Steps 2–3 are Phase P. Steps 4N, 5N, and 6N are the
only pre-decision host work; Steps 1P, 2, 3, 5P, and 6P remain blocked.

**Files:**
- Create: `src/components/knowledge-space/runtime/rendering/StarField.ts`
- Create: `src/components/knowledge-space/runtime/entities/EntityRegistry.ts`
- Create: `src/components/knowledge-space/runtime/effects/ShipEffectsSystem.ts`
- Create: `src/components/knowledge-space/runtime/effects/StationEffectsSystem.ts`
- Create: `src/components/knowledge-space/runtime/SpaceRuntimeTypes.ts`
- Create: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Create: `src/components/knowledge-space/KnowledgeSpaceHud.tsx`
- Create: `src/components/knowledge-space/LaunchContinuationOverlay.tsx`
- Modify: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Modify: `src/components/knowledge-space/knowledgeSpace.module.css`
- Modify: `src/app/knowledge/space/loading.tsx`
- Modify: `tests/knowledgeSpaceRuntimeCore.test.ts`

- [ ] **Step 1N [Phase N]: Add route-local runtime state and disposal tests**

Test the renderer-neutral lifecycle coordinator, bridge snapshots,
loading/error/incompatible states, semantic commands, one-canvas lease, and
idempotent cleanup with injected fake adapters. This step does not create or
inspect ship/station scene effects.

- [ ] **Step 1P [Phase P]: Add selected-runtime and authored-effects tests**

```ts
test('SpaceRuntime stops animation and disposes all systems once', () => {
  const calls: string[] = []
  const runtime = SpaceRuntime.forTest([
    { phase: 'input', priority: 0, update() {}, dispose: () => calls.push('input') },
    { phase: 'render', priority: 0, update() {}, dispose: () => calls.push('render') },
  ])
  runtime.dispose()
  runtime.dispose()
  assert.deepEqual(calls, ['render', 'input'])
})

test('SpaceRuntime remains route-scoped without a singleton service locator', () => {
  const source = readFileSync(new URL('../src/components/knowledge-space/runtime/SpaceRuntime.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /getInstance|static\s+instance|globalThis\.__atlasSpaceRuntime/)
})

test('ship feedback remains coupled to simulated forces and contacts', () => {
  const source = readFileSync(new URL('../src/components/knowledge-space/runtime/effects/ShipEffectsSystem.ts', import.meta.url), 'utf8')
  for (const signal of ['appliedThrust', 'appliedTorque', 'brakeForce', 'controlMode', 'collisionImpulse', 'angularVelocity']) {
    assert.match(source, new RegExp(signal))
  }
  assert.doesNotMatch(source, /setInterval|Math\.random/)
})

test('station feedback animates authored nodes from frame and proximity state', () => {
  const source = readFileSync(new URL('../src/components/knowledge-space/runtime/effects/StationEffectsSystem.ts', import.meta.url), 'utf8')
  for (const signal of ['Station.Ring.Inner', 'Station.Ring.Outer', 'Station.DockingLights', 'shipDistance']) {
    assert.match(source, new RegExp(signal.replaceAll('.', '\\.')))
  }
  assert.doesNotMatch(source, /setInterval|Math\.random/)
})
```

Add `import { readFileSync } from 'node:fs'` to the existing test imports. Future high-volume entity populations may adopt ECS behind `EntityRegistry`; do not introduce ECS or a global runtime locator in this first slice.

Separately under Step 1N, define the initial bridge contract in
`SpaceRuntimeTypes.ts`:

```ts
import type { SpacePlanetId } from '@/lib/knowledge-space/entityDefinitions'

export type SpaceRuntimeSnapshot = {
  status: 'loading' | 'ready' | 'failed'
  speed: number
  controlMode: 'manual' | 'autopilot'
  launchTarget?: SpacePlanetId
}

export type SpaceRuntimeCommands = {
  requestPointerLock(): void
  returnToOrbit(): void
}
```

- [ ] **Step 2 [Phase P]: Create the deterministic star field and load the approved paged local environment**

`StarField` uses deterministic seeded point positions, true-black clear color, per-star color temperature, and no fog. `EntityRegistry` instantiates the ship, the station's renderer-neutral mesh/material pages, and the independent collider proxy. It resolves named gameplay anchors, attaches engine/RCS effects, creates Rapier bodies/colliders, registers streaming pages, and owns disposal. It never asks rendered detail or 3DGS for collision or docking geometry.

- [ ] **Step 3 [Phase P]: Implement SpaceRuntime.create()**

Use this creation order:

```ts
const budget = selectResourceBudget(deviceProfile)
const residency = new GlobalResidencyController({ gpuBytes: budget.gpuBytes })
const pagePool = new ResourcePagePool({ capacity: budget.gpuBytes / PAGE_BYTES, onEvict })
residency.register(pagePool)
const renderer = await SpaceRenderer.create(host)
if (renderer.residencyAdapter) residency.register(renderer.residencyAdapter)
residency.rebalance()
const streaming = new StreamingScheduler({ budget, residency, pagePool, worker: new StreamingWorkerClient() })
const assets = await SpaceAssetLoader.create({ renderer, streaming })
const physics = await PhysicsSystem.create()
const input = new InputSystem(renderer.canvas)
const entities = await EntityRegistry.create({ assets, physics, scene: renderer.scene })
const flight = new FlightSystem({ input, physics, ship: entities.ship })
const camera = new CameraSystem({ camera: renderer.camera, ship: entities.ship })
const shipEffects = new ShipEffectsSystem({ ship: entities.ship, flight, physics })
const stationEffects = new StationEffectsSystem({ station: entities.station, ship: entities.ship })
```

`ShipEffectsSystem` drives main-engine plume scale/emission from applied thrust, directional RCS anchors from actual translation/torque, braking jets from brake force, autopilot status emission from control mode, a clamped collision flash/camera impulse from contact impulse, and a stabilizer-warning pulse when angular velocity crosses the loss-of-control threshold. Smooth values over frame delta; never play disconnected canned effects.

`StationEffectsSystem` counter-rotates the authored inner/outer rings at separate deterministic rates, pulses operating lights from frame time, and changes docking-light direction/intensity from ship proximity and docking-bay alignment. It must use the named GLB nodes, not add generic geometry around the station.

Register input, flight, physics, streaming, camera, effects, and the selected renderer in `FramePipeline`. Use `renderer.setAnimationLoop()` with one `frameInFlight` guard: await `pipeline.update(...)`, skip a callback that arrives while the preceding frame is still resolving, and clear the guard in `finally`. This prevents overlapping page application or render submission and guarantees at most one render for each accepted scenario frame. Clamp visual delta to `1 / 30`, accumulate physics at fixed `1 / 60`, publish HUD/streaming snapshots no more than 10 times per second, and stop the loop before reverse-order disposal. Dispose waits for the accepted frame, cancels requests and workers, then releases pages and the renderer in reverse order.

Treat `status: 'ready'` as a hard readiness barrier. Publish it only after renderer initialization/compile, the deterministic star field, critical ship, station/local-environment coarse representation, independent collider, Rapier bootstrap, ship spawn, input binding, and first safe HUD snapshot all succeed. Fine pages continue progressively after reveal. A partial runtime stays `loading` and is fully disposed on failure.

- [ ] **Step 4N [Phase N]: Continue the launch transition through neutral readiness**

`LaunchContinuationOverlay` preserves the outgoing semantic transition and
loading/error state without assuming a selected renderer. The host exits it
only after the injected runtime publishes `ready`; fake adapters exercise this
boundary. Reduced motion preserves timing, status, navigation, and return.

- [ ] **Step 5N [Phase N]: Connect KnowledgeSpacePage to the injected lifecycle**

The React host owns `idle | loading | ready | incompatible | failed` state,
creates an injected runtime adapter in `useEffect`, disposes it in cleanup, and
subscribes through `useSyncExternalStore`. `KnowledgeSpaceHud` displays speed,
control mode, launch target, and a return-to-Orbit action. A fake adapter must
remain visibly identified as non-production and must not add a fake 3D canvas.

- [ ] **Step 5P [Phase P]: Connect the selected production runtime**

After the decision gate, replace the injected fake at the host boundary with
the selected production factory. Its one canvas is `aria-hidden`; all controls
remain DOM elements. The Phase N error, compatibility, return, and cleanup
contracts remain unchanged.

- [ ] **Step 6N [Phase N]: Verify and commit the neutral host/lifecycle slice**

```powershell
node --test tests/knowledgeSpaceRuntimeNeutralCore.test.ts tests/knowledgeSpaceRuntimeCore.test.ts tests/knowledgeSpaceRoute.test.ts
npm run lint
git add src/components/knowledge-space/KnowledgeSpacePage.tsx src/components/knowledge-space/KnowledgeSpaceHud.tsx src/components/knowledge-space/LaunchContinuationOverlay.tsx src/components/knowledge-space/knowledgeSpace.module.css src/app/knowledge/space/loading.tsx src/components/knowledge-space/runtime/SpaceRuntimeTypes.ts tests/knowledgeSpaceRuntimeCore.test.ts
git commit -m "feat: connect the renderer-neutral Atlas Space host"
```

Do not stage renderer, asset, streaming, star-field, entity, effects, or
production-runtime files.

- [ ] **Step 6P [Phase P]: Verify and commit production assembly**

Run:

```powershell
node --test tests/knowledgeSpaceRuntimeCore.test.ts tests/knowledgeSpaceSystemContracts.test.ts tests/knowledgeSpaceAssets.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space/KnowledgeSpacePage.tsx src/components/knowledge-space/KnowledgeSpaceHud.tsx src/components/knowledge-space/LaunchContinuationOverlay.tsx src/components/knowledge-space/knowledgeSpace.module.css src/app/knowledge/space/loading.tsx src/components/knowledge-space/runtime/rendering src/components/knowledge-space/runtime/entities src/components/knowledge-space/runtime/effects src/components/knowledge-space/runtime/SpaceRuntime.ts tests/knowledgeSpaceRuntimeCore.test.ts
git commit -m "feat: assemble the Atlas free-flight runtime"
```

### Task 9 [split phase]: Verify neutral lifecycle, then production flight

Before the decision, add only Node/mock verification for intent/state,
loading/error recovery, compatibility failure, exactly-one-canvas ownership,
and repeated Orbit↔Space cleanup back to baseline. The managed browser runner,
selected-backend assertion, production streaming observation, screenshots, and
the existing Steps 1–5 below are Phase P.

**Phase N prerequisite:** keep the existing Node/mock lifecycle,
compatibility, one-canvas, input, navigation, and cleanup tests green. No
browser evidence or debug global created in this task is Phase N.

**Files [Phase P]:**
- Create: `scripts/verify-atlas-flight-slice.mjs`
- Modify: `package.json`

- [ ] **Step 1 [Phase P]: Add `verify:atlas-flight-slice` to package scripts**

```json
"verify:atlas-flight-slice": "node scripts/verify-atlas-flight-slice.mjs"
```

- [ ] **Step 2 [Phase P]: Extend the selected runtime with test-only observability**

In non-production builds expose `window.__atlasSpaceDebug` with read-only `snapshot()`, `resourceCounts()`, `streamingSnapshot()`, and `forceFatalError()` methods. `streamingSnapshot()` contains resident/requested/decoded/evicted pages, CPU/GPU bytes, bandwidth, stale bytes, and selected backend. Do not expose mutable Three.js, page-buffer, WebGPU device, or Rapier objects.

- [ ] **Step 3 [Phase P]: Implement the managed Playwright runner**

Verify:

```js
await page.goto(`${baseUrl}/knowledge/space?mode=explore`)
await page.locator('[data-space-runtime="ready"]').waitFor()
const start = await page.evaluate(() => window.__atlasSpaceDebug.snapshot().shipPosition)
await page.keyboard.down('w')
await page.waitForTimeout(1000)
await page.keyboard.up('w')
const end = await page.evaluate(() => window.__atlasSpaceDebug.snapshot().shipPosition)
if (JSON.stringify(start) === JSON.stringify(end)) throw new Error('Ship did not move')
```

Also assert the camera trails the ship, the station remains registered, the selected backend is the final-decision literal, exactly one canvas exists, coarse-to-fine requests occur through the approved representation, no console errors occur, and three enter/leave cycles return canvas/listener/worker/request/page/body/resource counts to baseline.

- [ ] **Step 4 [Phase P]: Run full Plan 01 gates**

**Verifier phase:** post-decision implementation verification.

```powershell
node scripts/verify-atlas-renderer-r0.mjs --mode evidence
node scripts/verify-atlas-renderer-r1.mjs
node scripts/verify-atlas-renderer-decision.mjs
npm run verify:atlas-flight-slice
npm run lint
npm test
npm run build
```

Expected: every command exits `0`; screenshots show a true-black space field, approved ship, and approved navigation station.

- [ ] **Step 5 [Phase P]: Commit the flight slice gate**

```powershell
git add package.json scripts/verify-atlas-flight-slice.mjs src/components/knowledge-space/runtime/SpaceRuntime.ts
git commit -m "test: verify Atlas free flight and disposal"
```
