# Atlas SpaceRuntime Flight Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the black Space Scene shell with a route-scoped runtime in which the approved ship can fly around a high-quality navigation station using assisted six-degree-of-freedom Rapier physics and a third-person camera.

**Architecture:** Keep React at the host/HUD boundary, run all per-frame work through an ordered `FramePipeline`, and load Three WebGPURenderer plus Rapier only inside `/knowledge/space`. The renderer uses one WebGPU-first scene with Three's WebGL2 backend fallback; the runtime owns and disposes every resource it creates.

**Tech Stack:** Three.js 0.184 via `three/webgpu`, TSL-compatible materials, `@dimforge/rapier3d`, glTF 2.0, KTX2, React, TypeScript, Node tests, Playwright

---

### Task 1: Add Rapier and prove route-local asynchronous bootstrap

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

### Task 2: Build the ordered frame pipeline and RuntimeBridge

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

test('frame systems run by phase then priority', () => {
  const calls: string[] = []
  const pipeline = new FramePipeline()
  pipeline.add({ phase: 'render', priority: 0, update: () => calls.push('render'), dispose() {} })
  pipeline.add({ phase: 'input', priority: 10, update: () => calls.push('input-10'), dispose() {} })
  pipeline.add({ phase: 'input', priority: 0, update: () => calls.push('input-0'), dispose() {} })
  pipeline.update({ elapsed: 1, delta: 1 / 60, fixedDelta: 1 / 60 })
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
  update(context: FrameContext): void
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

  update(context: FrameContext) {
    if (this.disposed) return
    for (const system of this.systems) system.update(context)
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

### Task 3: Implement pure assisted-flight math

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

### Task 4: Add renderer, input, physics, and camera systems

**Files:**
- Create: `src/components/knowledge-space/runtime/rendering/SpaceRenderer.ts`
- Create: `src/components/knowledge-space/runtime/input/InputSystem.ts`
- Create: `src/components/knowledge-space/runtime/physics/PhysicsSystem.ts`
- Create: `src/components/knowledge-space/runtime/flight/FlightSystem.ts`
- Create: `src/components/knowledge-space/runtime/camera/CameraSystem.ts`
- Create: `tests/knowledgeSpaceSystemContracts.test.ts`

- [ ] **Step 1: Write the lifecycle/source contract test**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('space renderer uses one WebGPU-first backend and explicit disposal', () => {
  const source = read('../src/components/knowledge-space/runtime/rendering/SpaceRenderer.ts')
  assert.match(source, /three\/webgpu/)
  assert.match(source, /new THREE\.WebGPURenderer/)
  assert.match(source, /await renderer\.init\(\)/)
  assert.match(source, /renderer\.dispose\(\)/)
  assert.doesNotMatch(source, /new THREE\.WebGLRenderer/)
})

test('physics owns zero-gravity Rapier world and fixed timestep', () => {
  const source = read('../src/components/knowledge-space/runtime/physics/PhysicsSystem.ts')
  assert.match(source, /new rapier\.World\(\{ x: 0, y: 0, z: 0 \}\)/)
  assert.match(source, /timestep = 1 \/ 60/)
})
```

- [ ] **Step 2: Verify the system files are missing**

Run: `node --test tests/knowledgeSpaceSystemContracts.test.ts`

Expected: FAIL with `ENOENT`.

- [ ] **Step 3: Implement SpaceRenderer**

`SpaceRenderer.create(host)` must:

```ts
const renderer = new THREE.WebGPURenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(host.clientWidth, host.clientHeight, false)
renderer.setClearColor(0x000000, 1)
renderer.shadowMap.enabled = true
await renderer.init()
host.appendChild(renderer.domElement)
```

Use `ResizeObserver`; render a `THREE.Scene` through a `THREE.PerspectiveCamera`; dispose the observer, scene-owned resources, renderer, and canvas. If both WebGPU and its WebGL2 backend fail, throw a typed `SpaceCompatibilityError` rather than creating another renderer.

- [ ] **Step 4: Implement InputSystem and PhysicsSystem**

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

`PhysicsSystem.create()` awaits `loadRapier()`, creates `new rapier.World({ x: 0, y: 0, z: 0 })`, sets `world.timestep = 1 / 60`, creates one dynamic ship body with nonzero mass/inertia and compound colliders, exposes force/torque methods, steps only during the physics phase, and frees the world on dispose.

- [ ] **Step 5: Implement FlightSystem and CameraSystem**

`FlightSystem` reads normalized input and Rapier velocity/basis, calls `computeFlightForces()`, resets prior forces/torques, and applies the new force and torque before each physics step. `CameraSystem` reads the synchronized ship transform after physics and applies critically damped chase position, target look-ahead, speed-dependent distance, and FOV clamped to `44–68` degrees.

- [ ] **Step 6: Run tests, lint, and commit**

Run:

```powershell
node --test tests/knowledgeSpaceFlightModel.test.ts tests/knowledgeSpaceSystemContracts.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space/runtime src/lib/knowledge-space tests/knowledgeSpaceSystemContracts.test.ts
git commit -m "feat: add Atlas flight runtime systems"
```

### Task 5: Add approved ship and navigation-station assets

**Files:**
- Create: `public/models/knowledge-space/atlas-scout.glb`
- Create: `public/models/knowledge-space/navigation-station.glb`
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

test('flight slice declares real ship and station GLB assets', () => {
  assert.equal(SPACE_ASSETS.ship.url, '/models/knowledge-space/atlas-scout.glb')
  assert.equal(SPACE_ASSETS.station.url, '/models/knowledge-space/navigation-station.glb')
  for (const asset of Object.values(SPACE_ASSETS)) {
    assert.equal(existsSync(new URL(`../public${asset.url}`, import.meta.url)), true)
  }
})

test('GLB assets contain the binary glTF magic header', () => {
  for (const asset of Object.values(SPACE_ASSETS)) {
    const bytes = readFileSync(new URL(`../public${asset.url}`, import.meta.url))
    assert.equal(bytes.subarray(0, 4).toString('ascii'), 'glTF')
  }
})
```

- [ ] **Step 2: Produce the final-quality GLB assets against an exact node contract**

Export `atlas-scout.glb` with these named nodes:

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

Export `navigation-station.glb` with:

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

Use PBR metal/rough materials, authored UVs, normal/roughness/metalness/emissive maps, and no missing texture references. Embed the final KTX2 texture payloads inside each GLB so the model files are self-contained. Ship and station must pass side-by-side motion review against the Bruno reference before proceeding. This is a hard asset gate; an interim proxy asset cannot pass it.

- [ ] **Step 3: Implement manifest and loader**

```ts
export const SPACE_ASSETS = {
  ship: { url: '/models/knowledge-space/atlas-scout.glb', critical: true },
  station: { url: '/models/knowledge-space/navigation-station.glb', critical: true },
} as const
```

`SpaceAssetLoader` creates one `THREE.LoadingManager`, `GLTFLoader`, and `KTX2Loader`; configures the Basis transcoder path under `/basis/`; calls `ktx2.detectSupport(renderer)`; connects KTX2 to GLTFLoader; loads critical assets with `loadAsync`; validates all named nodes; and owns a `dispose()` method that closes `ImageBitmap`s and disposes unique geometries, materials, and textures.

Copy the official Three.js Basis transcoder runtime into `public/basis/basis_transcoder.js` and `public/basis/basis_transcoder.wasm`, and add both paths to `verify-space-assets.mjs`.

- [ ] **Step 4: Place the approved ship in the Orbit Hub**

Use `GLTFLoader` inside `AtlasOrbit3D` to load the same `/models/knowledge-space/atlas-scout.glb`; do not create a simplified Orbit-only ship. Add the clone to a `shipDock` group positioned in the lower foreground, expose `data-orbit-ship="ready"` after load, and orient the group toward the selected planet while engines remain in preheat state.

The selection animation computes the target direction from the selected planet's current world position and applies a damped quaternion rotation to `shipDock`. During launch charging, engine emissive intensity rises; `LaunchTransitionOverlay` remains responsible for the actual scene handoff. Dispose the cloned GLB resources with the Orbit scene.

- [ ] **Step 5: Implement the asset verification script**

`verify-space-assets.mjs` checks file existence, GLB magic/version/declared length, KTX2 magic, file-size ceilings recorded in the manifest, and duplicate missing paths. It exits nonzero with the exact file path on failure.

- [ ] **Step 6: Run the asset gates and commit**

Run:

```powershell
node --test tests/knowledgeSpaceAssets.test.ts
node scripts/verify-space-assets.mjs
```

Expected: PASS; every required node and texture resolves in the browser loader smoke.

```powershell
git add public/models/knowledge-space public/textures/knowledge-space public/basis src/components/knowledge-space/runtime/assets src/components/knowledge-atlas/AtlasOrbit3D.tsx src/components/knowledge-atlas/OrbitStage.tsx scripts/verify-space-assets.mjs tests/knowledgeSpaceAssets.test.ts
git commit -m "feat: add Atlas ship and navigation station assets"
```

### Task 6: Assemble SpaceRuntime and the React host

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

- [ ] **Step 1: Add a runtime disposal test with injected systems**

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

Define the initial bridge contract in `SpaceRuntimeTypes.ts`:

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

- [ ] **Step 2: Create the deterministic star field and load the approved GLBs**

`StarField` uses deterministic seeded point positions, true-black clear color, per-star color temperature, and no fog. `EntityRegistry` clones the loaded ship/station scenes, resolves all named anchors, attaches engine/RCS effects to their nodes, creates Rapier bodies/colliders, and registers their disposal ownership.

- [ ] **Step 3: Implement SpaceRuntime.create()**

Use this creation order:

```ts
const renderer = await SpaceRenderer.create(host)
const assets = await SpaceAssetLoader.create(renderer.renderer)
const physics = await PhysicsSystem.create()
const input = new InputSystem(renderer.domElement)
const entities = await EntityRegistry.create({ assets, physics, scene: renderer.scene })
const flight = new FlightSystem({ input, physics, ship: entities.ship })
const camera = new CameraSystem({ camera: renderer.camera, ship: entities.ship })
const shipEffects = new ShipEffectsSystem({ ship: entities.ship, flight, physics })
const stationEffects = new StationEffectsSystem({ station: entities.station, ship: entities.ship })
```

`ShipEffectsSystem` drives main-engine plume scale/emission from applied thrust, signed RCS anchors from actual translation/torque, braking jets from brake force, autopilot status emission from control mode, a clamped collision flash/camera impulse from contact impulse, and a stabilizer-warning pulse when angular velocity crosses the loss-of-control threshold. Smooth values over frame delta; never play disconnected canned effects.

`StationEffectsSystem` counter-rotates the authored inner/outer rings at separate deterministic rates, pulses operating lights from frame time, and changes docking-light direction/intensity from ship proximity and docking-bay alignment. It must use the named GLB nodes, not add generic geometry around the station.

Register systems in the `FramePipeline`, use `renderer.setAnimationLoop()` for rendering, clamp visual delta to `1 / 30`, accumulate physics at fixed `1 / 60`, publish HUD snapshots no more than 10 times per second, and stop the animation loop before reverse-order disposal.

Treat `status: 'ready'` as a hard readiness barrier. Publish it only after renderer initialization and `compileAsync`, the deterministic star field, critical ship/station assets, Rapier bootstrap, ship spawn, input binding, and the first safe HUD snapshot all succeed. A partial runtime must stay `loading` and must be fully disposed on failure.

- [ ] **Step 4: Continue the launch transition until the runtime is ready**

`LaunchContinuationOverlay` recreates the final black/stellar frame of the outgoing Orbit transition inside the Space route. `KnowledgeSpacePage` keeps it above the canvas for `idle | loading`; the overlay exits only after the readiness barrier publishes `ready`. `src/app/knowledge/space/loading.tsx` uses the same visual frame so an App Router suspense boundary cannot flash a generic page. Reduced motion removes camera sweep and radial streak motion but preserves timing, status, and scene content.

- [ ] **Step 5: Connect KnowledgeSpacePage**

The React host owns `idle | loading | ready | incompatible | failed` state, creates the runtime in `useEffect`, disposes it in cleanup, and subscribes through `useSyncExternalStore`. `KnowledgeSpaceHud` displays speed, control mode, launch target, and a return-to-Orbit action. The canvas is `aria-hidden`; all controls remain DOM elements.

- [ ] **Step 6: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpaceRuntimeCore.test.ts tests/knowledgeSpaceSystemContracts.test.ts tests/knowledgeSpaceAssets.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space tests/knowledgeSpaceRuntimeCore.test.ts
git commit -m "feat: assemble the Atlas free-flight runtime"
```

### Task 7: Add browser flight and lifecycle verification

**Files:**
- Create: `scripts/verify-atlas-flight-slice.mjs`
- Modify: `package.json`

- [ ] **Step 1: Add `verify:atlas-flight-slice` to package scripts**

```json
"verify:atlas-flight-slice": "node scripts/verify-atlas-flight-slice.mjs"
```

- [ ] **Step 2: Extend the runtime with test-only observability**

In non-production builds expose `window.__atlasSpaceDebug` with read-only `snapshot()`, `resourceCounts()`, and `forceFatalError()` methods. Do not expose mutable Three.js or Rapier objects.

- [ ] **Step 3: Implement the managed Playwright runner**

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

Also assert the camera trails the ship, the station remains registered, no console errors occur, and three enter/leave cycles return canvas/listener/body/resource counts to baseline.

- [ ] **Step 4: Run full Plan 01 gates**

```powershell
npm run verify:atlas-flight-slice
npm run lint
npm test
npm run build
```

Expected: every command exits `0`; screenshots show a true-black space field, approved ship, and approved navigation station.

- [ ] **Step 5: Commit the flight slice gate**

```powershell
git add package.json scripts/verify-atlas-flight-slice.mjs src/components/knowledge-space/runtime/SpaceRuntime.ts
git commit -m "test: verify Atlas free flight and disposal"
```
