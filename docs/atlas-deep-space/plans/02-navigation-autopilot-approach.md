# Atlas Navigation, Autopilot, and Approach Implementation Plan

> **For implementation agents:** Execute this plan task by task in checkbox order.

**Goal:** Make one representative planet target reachable through manual flight, interruptible autopilot, star-map navigation, safe jump, non-destructive approach protection, and recoverable session state.

**Architecture:** Keep navigation and predictive-loading policy renderer-independent and deterministic. `NavigationSystem` translates pure autopilot/approach decisions into FlightSystem commands and prefetch directives into the global `StreamingScheduler`; React consumes a bounded snapshot and never mutates runtime objects. World-origin shifts, request reprioritization, and jump relocation happen at explicit safe frame boundaries.

**Tech Stack:** TypeScript pure state machines, renderer-neutral streaming scheduler, Three.js/Rapier adapters, Worker cancellation, React HUD, sessionStorage, Node tests, Playwright

**Prerequisite gate:** Start only after Plan 01 passes under the plain user
renderer decision selecting `split-webgpu-space-webgl2-spark-surface` with
`spaceBackend: "webgpu-mesh"`. The supporting R0 capability facts, approved
Space/Surface assets, Gate R1 desktop/mobile/playtest/performance/visual
results, and accepted Surface product scope must remain available for
inspection. This plan consumes the Atlas-owned WebGPU scheduler,
reprioritization, cancellation, and exact page telemetry proved in R1. It does
not reopen the renderer decision or import Spark into Space.

On a clean checkout or in CI, run `npm ci` and then
`npm --prefix spikes/atlas-renderer-decision ci` before the R1 or decision
verifier. Keep the referenced raw desktop, mobile, network, transition,
soak/recovery, frame, and visual artifacts available so a failed metric remains
diagnosable. A matching summary alone is not a substitute for the actual run
or ordinary Bruno-level human review.

---

### Task 1: Define flight-space positions and travel policy

**Files:**
- Modify: `src/lib/knowledge-space/entityDefinitions.ts`
- Modify: `tests/knowledgeSpaceEntities.test.ts`

- [ ] **Step 1: Add failing entity-definition assertions**

```ts
import { SPACE_ENTITY_DEFINITIONS } from '../src/lib/knowledge-space/entityDefinitions.ts'

test('flight-space registry has one station anchor and six distinct planet anchors', () => {
  assert.deepEqual(SPACE_ENTITY_DEFINITIONS['atlas-navigation-station'].position, { x: 0, y: 0, z: 0 })
  const positions = SPACE_PLANET_IDS.map((id) => SPACE_ENTITY_DEFINITIONS[id].position)
  assert.equal(new Set(positions.map((position) => JSON.stringify(position))).size, 6)
  assert.equal(SPACE_ENTITY_DEFINITIONS['ai-research'].manualTravelBand, 'near')
  assert.equal(SPACE_ENTITY_DEFINITIONS['personal-systems'].manualTravelBand, 'far')
})
```

- [ ] **Step 2: Verify the missing export failure**

Run: `node --test tests/knowledgeSpaceEntities.test.ts`

Expected: FAIL because `SPACE_ENTITY_DEFINITIONS` is not exported.

- [ ] **Step 3: Add exact first-pass navigation data**

```ts
import type { Vec3 } from './vectorMath.ts'

export type SpaceEntityDefinition = {
  id: SpaceEntityId
  kind: 'planet' | 'station'
  position: Vec3
  navigationRadius: number
  observationRadius: number
  safetyRadius: number
  manualTravelBand: 'home' | 'near' | 'medium' | 'far'
  gravity?: { influenceRadius: number; maxAcceleration: number }
}

export const SPACE_ENTITY_DEFINITIONS: Record<SpaceEntityId, SpaceEntityDefinition> = {
  'atlas-navigation-station': { id: 'atlas-navigation-station', kind: 'station', position: { x: 0, y: 0, z: 0 }, navigationRadius: 50, observationRadius: 35, safetyRadius: 22, manualTravelBand: 'home' },
  'ai-research': { id: 'ai-research', kind: 'planet', position: { x: 0, y: 80, z: -900 }, navigationRadius: 180, observationRadius: 95, safetyRadius: 70, manualTravelBand: 'near', gravity: { influenceRadius: 170, maxAcceleration: 3.8 } },
  'ai-agents': { id: 'ai-agents', kind: 'planet', position: { x: 980, y: -120, z: -1280 }, navigationRadius: 180, observationRadius: 95, safetyRadius: 70, manualTravelBand: 'medium', gravity: { influenceRadius: 170, maxAcceleration: 3.6 } },
  rag: { id: 'rag', kind: 'planet', position: { x: -1180, y: 160, z: -1520 }, navigationRadius: 190, observationRadius: 100, safetyRadius: 74, manualTravelBand: 'medium', gravity: { influenceRadius: 180, maxAcceleration: 4 } },
  'developer-tools': { id: 'developer-tools', kind: 'planet', position: { x: 1420, y: 220, z: -1880 }, navigationRadius: 185, observationRadius: 98, safetyRadius: 72, manualTravelBand: 'far', gravity: { influenceRadius: 175, maxAcceleration: 3.4 } },
  'product-judgment': { id: 'product-judgment', kind: 'planet', position: { x: -1560, y: -210, z: -2140 }, navigationRadius: 195, observationRadius: 102, safetyRadius: 76, manualTravelBand: 'far', gravity: { influenceRadius: 185, maxAcceleration: 3.9 } },
  'personal-systems': { id: 'personal-systems', kind: 'planet', position: { x: 420, y: -320, z: -2520 }, navigationRadius: 200, observationRadius: 105, safetyRadius: 80, manualTravelBand: 'far', gravity: { influenceRadius: 190, maxAcceleration: 4.2 } },
}
```

These coordinates are tuning inputs, not astronomical truth. Plan 05 may tune them from measured 45–90 second travel evidence without changing system code.

Keep planets kinematic scene entities rather than dynamic Rapier bodies; the release does not run n-body simulation. The optional gravity capability is the extension point for future celestial entities, including stronger custom fields, without changing FlightSystem.

- [ ] **Step 4: Verify the safety curve**

Run: `node --test tests/knowledgeSpaceEntities.test.ts`

Expected: PASS.

```powershell
git add src/lib/knowledge-space/entityDefinitions.ts tests/knowledgeSpaceEntities.test.ts
git commit -m "feat: define Atlas flight-space navigation anchors"
```

### Task 2: Build the interruptible autopilot state machine

**Files:**
- Create: `src/lib/knowledge-space/autopilot.ts`
- Create: `tests/knowledgeSpaceAutopilot.test.ts`

- [ ] **Step 1: Write transition tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { advanceAutopilot, startAutopilot } from '../src/lib/knowledge-space/autopilot.ts'

test('autopilot moves through align, accelerate, cruise, brake, and hold', () => {
  let state = startAutopilot('ai-research')
  assert.equal(state.phase, 'align')
  state = advanceAutopilot(state, { alignment: 0.999, distance: 800, closingSpeed: 0, manualInput: false })
  assert.equal(state.phase, 'accelerate')
  state = advanceAutopilot(state, { alignment: 1, distance: 700, closingSpeed: 22, manualInput: false })
  assert.equal(state.phase, 'cruise')
  state = advanceAutopilot(state, { alignment: 1, distance: 150, closingSpeed: 22, manualInput: false })
  assert.equal(state.phase, 'brake')
  state = advanceAutopilot(state, { alignment: 1, distance: 95, closingSpeed: 0.5, manualInput: false })
  assert.equal(state.phase, 'hold')
})

test('manual input suspends autopilot but preserves target for resume', () => {
  const state = advanceAutopilot(startAutopilot('ai-research'), {
    alignment: 0.2,
    distance: 800,
    closingSpeed: 0,
    manualInput: true,
  })
  assert.deepEqual(state, { phase: 'suspended', targetId: 'ai-research' })
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpaceAutopilot.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement the pure state machine**

```ts
import type { SpacePlanetId } from './entityDefinitions.ts'

export type AutopilotPhase = 'idle' | 'align' | 'accelerate' | 'cruise' | 'brake' | 'hold' | 'suspended'
export type AutopilotState = { phase: AutopilotPhase; targetId?: SpacePlanetId }

export function startAutopilot(targetId: SpacePlanetId): AutopilotState {
  return { phase: 'align', targetId }
}

export function advanceAutopilot(
  state: AutopilotState,
  input: { alignment: number; distance: number; closingSpeed: number; manualInput: boolean }
): AutopilotState {
  if (!state.targetId || state.phase === 'idle') return { phase: 'idle' }
  if (input.manualInput) return { phase: 'suspended', targetId: state.targetId }
  if (state.phase === 'suspended') return state
  if (input.distance <= 105 && Math.abs(input.closingSpeed) <= 1) return { phase: 'hold', targetId: state.targetId }
  if (input.distance <= 180) return { phase: 'brake', targetId: state.targetId }
  if (state.phase === 'align' && input.alignment >= 0.995) return { phase: 'accelerate', targetId: state.targetId }
  if (state.phase === 'accelerate' && input.closingSpeed >= 20) return { phase: 'cruise', targetId: state.targetId }
  return state
}
```

- [ ] **Step 4: Run tests and commit**

Run: `node --test tests/knowledgeSpaceAutopilot.test.ts`

Expected: PASS, 2 tests.

```powershell
git add src/lib/knowledge-space/autopilot.ts tests/knowledgeSpaceAutopilot.test.ts
git commit -m "feat: add interruptible Atlas autopilot state machine"
```

### Task 3: Define non-destructive approach safety and bounded gravity

**Files:**
- Create: `src/lib/knowledge-space/approachSafety.ts`
- Create: `src/lib/knowledge-space/gravityField.ts`
- Create: `tests/knowledgeSpaceApproachSafety.test.ts`
- Create: `tests/knowledgeSpaceGravityField.test.ts`

- [ ] **Step 1: Write the policy tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { computeApproachSafety } from '../src/lib/knowledge-space/approachSafety.ts'

test('outside navigation radius leaves manual control untouched', () => {
  assert.deepEqual(computeApproachSafety({ distance: 300, closingSpeed: 30, navigationRadius: 180, observationRadius: 95, safetyRadius: 70 }), {
    zone: 'open', maxClosingSpeed: Infinity, brakeStrength: 0, entryReady: false,
  })
})

test('approach layers progressively reduce unsafe closing speed', () => {
  const approach = computeApproachSafety({ distance: 150, closingSpeed: 30, navigationRadius: 180, observationRadius: 95, safetyRadius: 70 })
  const safety = computeApproachSafety({ distance: 76, closingSpeed: 30, navigationRadius: 180, observationRadius: 95, safetyRadius: 70 })
  assert.equal(approach.zone, 'approach')
  assert.equal(safety.zone, 'safety')
  assert.ok(safety.maxClosingSpeed < approach.maxClosingSpeed)
  assert.ok(safety.brakeStrength > approach.brakeStrength)
})

test('observation distance enables explicit entry only at safe speed', () => {
  assert.equal(computeApproachSafety({ distance: 94, closingSpeed: 0.8, navigationRadius: 180, observationRadius: 95, safetyRadius: 70 }).entryReady, true)
  assert.equal(computeApproachSafety({ distance: 94, closingSpeed: 8, navigationRadius: 180, observationRadius: 95, safetyRadius: 70 }).entryReady, false)
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpaceApproachSafety.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement a continuous safety curve**

```ts
export type ApproachSafetyInput = {
  distance: number
  closingSpeed: number
  navigationRadius: number
  observationRadius: number
  safetyRadius: number
}

export type ApproachSafetyDecision = {
  zone: 'open' | 'approach' | 'observation' | 'safety'
  maxClosingSpeed: number
  brakeStrength: number
  entryReady: boolean
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value))
const mix = (from: number, to: number, amount: number) => from + (to - from) * clamp01(amount)

export function computeApproachSafety(input: ApproachSafetyInput): ApproachSafetyDecision {
  if (input.distance > input.navigationRadius) {
    return { zone: 'open', maxClosingSpeed: Infinity, brakeStrength: 0, entryReady: false }
  }

  let zone: ApproachSafetyDecision['zone']
  let maxClosingSpeed: number
  if (input.distance <= input.safetyRadius) {
    zone = 'safety'
    maxClosingSpeed = 1.5
  } else if (input.distance <= input.observationRadius) {
    zone = 'observation'
    const amount = (input.distance - input.safetyRadius) / (input.observationRadius - input.safetyRadius)
    maxClosingSpeed = mix(1.5, 6, amount)
  } else {
    zone = 'approach'
    const amount = (input.distance - input.observationRadius) / (input.navigationRadius - input.observationRadius)
    maxClosingSpeed = mix(6, 24, amount)
  }

  const excess = Math.max(0, Math.abs(input.closingSpeed) - maxClosingSpeed)
  return {
    zone,
    maxClosingSpeed,
    brakeStrength: clamp01(excess / Math.max(maxClosingSpeed, 1)),
    entryReady: input.distance <= input.observationRadius && Math.abs(input.closingSpeed) <= 1,
  }
}
```

Do not return a position correction or hard-wall response; PhysicsSystem converts excessive closing speed into counter-force and tangential deflection.

- [ ] **Step 4: Run tests and commit**

Run: `node --test tests/knowledgeSpaceApproachSafety.test.ts`

Expected: PASS, 3 tests.

- [ ] **Step 5: Write and implement the bounded-gravity test**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { computeBoundedGravityAcceleration } from '../src/lib/knowledge-space/gravityField.ts'

const field = {
  center: { x: 0, y: 0, z: 0 },
  surfaceRadius: 60,
  influenceRadius: 160,
  maxAcceleration: 4,
}

test('planet gravity is zero outside influence and smoothly capped near the surface', () => {
  assert.deepEqual(computeBoundedGravityAcceleration({ x: 200, y: 0, z: 0 }, field), { x: 0, y: 0, z: 0 })
  assert.deepEqual(computeBoundedGravityAcceleration({ x: 110, y: 0, z: 0 }, field), { x: -2, y: 0, z: 0 })
  assert.deepEqual(computeBoundedGravityAcceleration({ x: 60, y: 0, z: 0 }, field), { x: -4, y: 0, z: 0 })
})
```

Implement the renderer-independent field:

```ts
import { add, length, negate, normalize, scale, type Vec3 } from './vectorMath.ts'

export type BoundedGravityField = {
  center: Vec3
  surfaceRadius: number
  influenceRadius: number
  maxAcceleration: number
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

export function computeBoundedGravityAcceleration(position: Vec3, field: BoundedGravityField): Vec3 {
  const towardCenter = add(field.center, negate(position))
  const distance = length(towardCenter)
  if (!Number.isFinite(distance) || distance === 0 || distance >= field.influenceRadius) return { x: 0, y: 0, z: 0 }
  const range = Math.max(field.influenceRadius - field.surfaceRadius, Number.EPSILON)
  const t = clamp01((field.influenceRadius - distance) / range)
  const smooth = t * t * (3 - 2 * t)
  return scale(normalize(towardCenter), Math.min(field.maxAcceleration, field.maxAcceleration * smooth))
}
```

- [ ] **Step 6: Run both safety suites and commit**

Run: `node --test tests/knowledgeSpaceApproachSafety.test.ts tests/knowledgeSpaceGravityField.test.ts`

Expected: PASS, 4 tests total.

```powershell
git add src/lib/knowledge-space/approachSafety.ts src/lib/knowledge-space/gravityField.ts tests/knowledgeSpaceApproachSafety.test.ts tests/knowledgeSpaceGravityField.test.ts
git commit -m "feat: add Atlas approach protection and bounded gravity"
```

### Task 4: Integrate target navigation and autopilot forces

**Files:**
- Create: `src/components/knowledge-space/runtime/navigation/NavigationSystem.ts`
- Modify: `src/components/knowledge-space/runtime/flight/FlightSystem.ts`
- Modify: `src/components/knowledge-space/runtime/physics/PhysicsSystem.ts`
- Modify: `src/components/knowledge-space/runtime/RuntimeBridge.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntimeTypes.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Create: `tests/knowledgeSpaceNavigationContracts.test.ts`

- [ ] **Step 1: Add source and pure contract tests**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('NavigationSystem owns autopilot and approach policy without React state', () => {
  const source = readFileSync(new URL('../src/components/knowledge-space/runtime/navigation/NavigationSystem.ts', import.meta.url), 'utf8')
  assert.match(source, /advanceAutopilot/)
  assert.match(source, /computeApproachSafety/)
  assert.match(source, /computeBoundedGravityAcceleration/)
  assert.doesNotMatch(source, /useState|useEffect/)
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpaceNavigationContracts.test.ts`

Expected: FAIL with `ENOENT`.

- [ ] **Step 3: Implement NavigationSystem commands**

Expose:

```ts
setTarget(targetId: SpacePlanetId): void
startAutopilot(): void
suspendAutopilot(): void
resumeAutopilot(): void
clearTarget(): void
getSnapshot(): NavigationSnapshot
```

Each navigation update computes target vector, distance, normalized direction, ship-forward alignment, and closing speed. It advances the pure autopilot state, sends desired thrust/torque to FlightSystem, and sends bounded planet gravity, approach counter-force, plus tangential bias to PhysicsSystem. Gravity comes from the target entity capability and is clamped by `computeBoundedGravityAcceleration`; PhysicsSystem multiplies that acceleration by the current Rapier body mass before applying force, so mass remains physically meaningful. Manual input above `0.08` on any axis suspends autopilot immediately while preserving `targetId`.

- [ ] **Step 4: Wire launch intent and UI snapshots**

When `LaunchIntent.mode === 'targeted'`, `SpaceRuntime.create()` sets the target and starts autopilot before the first interactive frame. Replace the initial bridge snapshot with:

```ts
export type SpaceRuntimeSnapshot = {
  status: 'loading' | 'ready' | 'failed'
  speed: number
  controlMode: 'manual' | 'autopilot'
  launchTarget?: SpacePlanetId
  autopilotPhase: AutopilotPhase
  targetId?: SpacePlanetId
  distanceToTarget?: number
  entryReady: boolean
}
```

- [ ] **Step 5: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpaceAutopilot.test.ts tests/knowledgeSpaceApproachSafety.test.ts tests/knowledgeSpaceGravityField.test.ts tests/knowledgeSpaceNavigationContracts.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space/runtime src/lib/knowledge-space tests/knowledgeSpaceNavigationContracts.test.ts
git commit -m "feat: connect Atlas autopilot and approach safety"
```

### Task 5: Add target-aware and velocity-aware predictive loading

**Files:**
- Create: `src/lib/knowledge-space/prefetchPolicy.ts`
- Create: `tests/knowledgeSpacePrefetchPolicy.test.ts`
- Modify: `src/components/knowledge-space/runtime/navigation/NavigationSystem.ts`
- Modify: `src/components/knowledge-space/runtime/streaming/StreamingScheduler.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`

- [ ] **Step 1: Write the failing prefetch-policy tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { buildPrefetchPlan } from '../src/lib/knowledge-space/prefetchPolicy.ts'

test('target selection immediately requests identity, coarse visual, collider, and approach corridor', () => {
  const plan = buildPrefetchPlan({
    generation: 2, mode: 'targeted', targetId: 'ai-research', speed: 0, etaSeconds: 90,
    velocityAlignment: 0, jumpPhase: 'idle', cameraFrustumIds: ['atlas-navigation-station'], velocityCorridorIds: [],
  })
  assert.deepEqual(plan.directives[0], {
    entityId: 'ai-research', generation: 2, reason: 'selected-target',
    resources: ['header', 'root', 'coarse-visual', 'collider', 'approach-corridor'], priorityBoost: 3,
  })
})

test('autopilot look-ahead grows from speed and ETA while remaining bounded', () => {
  const plan = buildPrefetchPlan({
    generation: 3, mode: 'autopilot', targetId: 'ai-research', speed: 120, etaSeconds: 14,
    velocityAlignment: 0.95, jumpPhase: 'idle', cameraFrustumIds: ['ai-research'], velocityCorridorIds: ['ai-research'],
  })
  assert.equal(plan.lookAheadDistance, 1_500)
  assert.ok(plan.directives.some((directive) => directive.reason === 'velocity-corridor'))
})

test('jump blocks relocation until coarse visual, collider, and first orbital ring are resident', () => {
  const plan = buildPrefetchPlan({
    generation: 4, mode: 'autopilot', targetId: 'rag', speed: 0, etaSeconds: 2,
    velocityAlignment: 1, jumpPhase: 'charging', cameraFrustumIds: [], velocityCorridorIds: ['rag'],
  })
  assert.deepEqual(plan.jumpReadiness, ['coarse-visual', 'collider', 'first-orbit-ring'])
})

test('free flight combines frustum and velocity prediction without inventing a target', () => {
  const plan = buildPrefetchPlan({
    generation: 5, mode: 'free', speed: 80, etaSeconds: Infinity,
    velocityAlignment: 1, jumpPhase: 'idle', cameraFrustumIds: ['atlas-navigation-station'], velocityCorridorIds: ['ai-agents'],
  })
  assert.equal(plan.directives.some((directive) => directive.reason === 'selected-target'), false)
  assert.ok(plan.directives.some((directive) => directive.reason === 'camera-frustum'))
  assert.ok(plan.directives.some((directive) => directive.reason === 'velocity-corridor'))
})
```

- [ ] **Step 2: Verify the missing policy failure**

Run: `node --test tests/knowledgeSpacePrefetchPolicy.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Define the renderer-neutral plan types**

```ts
import type { SpaceEntityId, SpacePlanetId } from './entityDefinitions.ts'

export type PrefetchResource = 'header' | 'root' | 'coarse-visual' | 'collider' | 'approach-corridor' | 'first-orbit-ring' | 'fine-visual'
export type PrefetchReason = 'selected-target' | 'autopilot-eta' | 'velocity-corridor' | 'jump-readiness' | 'camera-frustum'

export type PrefetchDirective = {
  entityId: SpaceEntityId
  generation: number
  reason: PrefetchReason
  resources: readonly PrefetchResource[]
  priorityBoost: number
}

export type PrefetchContext = {
  generation: number
  mode: 'free' | 'targeted' | 'autopilot'
  targetId?: SpacePlanetId
  speed: number
  etaSeconds: number
  velocityAlignment: number
  jumpPhase: 'idle' | 'charging' | 'obscured' | 'relocating' | 'cooldown'
  cameraFrustumIds: readonly SpaceEntityId[]
  velocityCorridorIds: readonly SpaceEntityId[]
}

export type PrefetchPlan = {
  generation: number
  lookAheadDistance: number
  directives: readonly PrefetchDirective[]
  jumpReadiness: readonly PrefetchResource[]
}
```

- [ ] **Step 4: Implement the deterministic policy**

`buildPrefetchPlan()` uses the camera/frustum broad phase and velocity-swept corridor IDs supplied by the renderer-neutral spatial index:

```ts
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const JUMP_ACTIVE = new Set<PrefetchContext['jumpPhase']>(['charging', 'obscured', 'relocating'])

export function buildPrefetchPlan(context: PrefetchContext): PrefetchPlan {
  const lookAheadDistance = Number.isFinite(context.etaSeconds)
    ? clamp(context.speed * Math.min(context.etaSeconds, 15), 100, 1_500)
    : clamp(context.speed * 8, 100, 1_500)
  const candidates: PrefetchDirective[] = []
  const add = (
    entityId: SpaceEntityId,
    reason: PrefetchReason,
    resources: readonly PrefetchResource[],
    priorityBoost: number,
  ) => candidates.push({ entityId, generation: context.generation, reason, resources, priorityBoost })

  if (context.targetId) {
    add(context.targetId, 'selected-target',
      ['header', 'root', 'coarse-visual', 'collider', 'approach-corridor'], 3)
  }
  if (context.mode === 'autopilot' && context.targetId) {
    add(context.targetId, 'autopilot-eta', ['approach-corridor', 'fine-visual'], 2.5)
  }
  for (const entityId of context.velocityCorridorIds) {
    const alignmentBoost = 1.5 + clamp(context.velocityAlignment, 0, 1) * 0.5
    add(entityId, 'velocity-corridor', ['root', 'coarse-visual', 'collider'], alignmentBoost)
  }
  if (context.targetId && JUMP_ACTIVE.has(context.jumpPhase)) {
    add(context.targetId, 'jump-readiness', ['coarse-visual', 'collider', 'first-orbit-ring'], 4)
  }
  for (const entityId of context.cameraFrustumIds) {
    add(entityId, 'camera-frustum', ['header', 'root', 'coarse-visual'], 1)
  }

  const winner = new Map<string, { directive: PrefetchDirective; resource: PrefetchResource }>()
  for (const directive of candidates) {
    for (const resource of directive.resources) {
      const key = `${directive.entityId}:${resource}`
      const previous = winner.get(key)
      if (!previous || directive.priorityBoost > previous.directive.priorityBoost) {
        winner.set(key, { directive, resource })
      }
    }
  }
  const grouped = new Map<string, PrefetchDirective>()
  for (const { directive, resource } of winner.values()) {
    const key = `${directive.entityId}:${directive.reason}:${directive.priorityBoost}`
    const previous = grouped.get(key)
    grouped.set(key, previous
      ? { ...previous, resources: [...previous.resources, resource] }
      : { ...directive, resources: [resource] })
  }
  return {
    generation: context.generation,
    lookAheadDistance,
    directives: [...grouped.values()].sort((a, b) => b.priorityBoost - a.priorityBoost),
    jumpReadiness: JUMP_ACTIVE.has(context.jumpPhase)
      ? ['coarse-visual', 'collider', 'first-orbit-ring']
      : [],
  }
}
```

- [ ] **Step 5: Connect selection, autopilot, jump, and free-flight updates**

`NavigationSystem` increments a monotonic `prefetchGeneration` whenever target or navigation mode changes. It builds a plan on meaningful camera/velocity/ETA changes and calls `StreamingScheduler.applyPrefetchPlan(plan)`. The scheduler reprioritizes queued pages and sends cancel messages for older-generation requests that are neither resident nor shared by the new plan. It never imports Spark; the selected WebGPU residency adapter uses the owned scheduler/cancellation path proved by Gate R1.

- [ ] **Step 6: Enforce jump readiness**

Before `WorldOriginSystem` accepts relocation, query `StreamingScheduler.areResident(targetId, ['coarse-visual', 'collider', 'first-orbit-ring'])`. While false, remain `charging`, publish progress, and allow cancellation. On cancellation, increment generation and abort/demote the target request group before returning manual control.

- [ ] **Step 7: Run policy and navigation tests**

Run:

```powershell
node --test tests/knowledgeSpacePrefetchPolicy.test.ts tests/knowledgeSpaceNavigationContracts.test.ts
npm run lint
```

Expected: all tests pass and lint reports zero warnings.

- [ ] **Step 8: Commit predictive loading**

```powershell
git add src/lib/knowledge-space/prefetchPolicy.ts src/components/knowledge-space/runtime/navigation/NavigationSystem.ts src/components/knowledge-space/runtime/streaming/StreamingScheduler.ts src/components/knowledge-space/runtime/SpaceRuntime.ts tests/knowledgeSpacePrefetchPolicy.test.ts
git commit -m "feat: add navigation-aware Atlas prefetch"
```

### Task 6: Add the pull-out star map

**Files:**
- Create: `src/components/knowledge-space/StarMapPanel.tsx`
- Modify: `src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Modify: `src/components/knowledge-space/KnowledgeSpaceHud.tsx`
- Modify: `src/components/knowledge-space/knowledgeSpace.module.css`
- Create: `tests/knowledgeSpaceStarMap.test.ts`

- [ ] **Step 1: Write the star-map source contract**

```ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('star map exposes navigation actions and permanent station recovery', () => {
  const source = readFileSync(new URL('../src/components/knowledge-space/StarMapPanel.tsx', import.meta.url), 'utf8')
  assert.match(source, /data-star-map/)
  assert.match(source, /atlas-navigation-station/)
  assert.match(source, /Set heading/)
  assert.match(source, /Autopilot/)
  assert.match(source, /Jump/)
  assert.match(source, /Return to station/)
})
```

- [ ] **Step 2: Verify failure**

Run: `node --test tests/knowledgeSpaceStarMap.test.ts`

Expected: FAIL with `ENOENT`.

- [ ] **Step 3: Implement StarMapPanel**

Render one DOM button per `SPACE_ENTITY_DEFINITIONS` entry, scaled into a two-dimensional map projection. Keep the station visible regardless of discovery state. Selected planets expose exact buttons with `data-navigation-action="heading|autopilot|jump"`; the station exposes `data-navigation-action="return-station"`. Use a focus trap while open, Escape to close, and 44px hit targets.

- [ ] **Step 4: Hold course while the map is open**

Add `setMapOpen(boolean)` to SpaceRuntime. While open, InputSystem ignores flight keys, FlightSystem retains current orientation, and approach safety continues running. The world does not pause. Wire the panel through typed RuntimeBridge command methods; do not pass the runtime instance into arbitrary child components.

- [ ] **Step 5: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpaceStarMap.test.ts tests/knowledgeSpaceNavigationContracts.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space tests/knowledgeSpaceStarMap.test.ts
git commit -m "feat: add the Atlas star map"
```

### Task 7: Add safe jump, floating origin, and session recovery

**Files:**
- Create: `src/components/knowledge-space/runtime/world/WorldOriginSystem.ts`
- Create: `src/lib/knowledge-space/spaceSession.ts`
- Modify: `src/components/knowledge-space/runtime/navigation/NavigationSystem.ts`
- Modify: `src/components/knowledge-space/runtime/SpaceRuntime.ts`
- Create: `tests/knowledgeSpaceSession.test.ts`
- Create: `tests/knowledgeSpaceWorldOrigin.test.ts`

- [ ] **Step 1: Write safe-session tests**

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { parseSpaceSession, serializeSpaceSession } from '../src/lib/knowledge-space/spaceSession.ts'

test('session stores stable navigation state but not transient velocity', () => {
  const encoded = serializeSpaceSession({
    version: 1,
    safeAnchorId: 'atlas-navigation-station',
    targetId: 'ai-research',
    controlMode: 'autopilot',
    discoveredIds: ['atlas-navigation-station', 'ai-research'],
  })
  assert.deepEqual(parseSpaceSession(encoded), {
    version: 1,
    safeAnchorId: 'atlas-navigation-station',
    targetId: 'ai-research',
    controlMode: 'autopilot',
    discoveredIds: ['atlas-navigation-station', 'ai-research'],
  })
  assert.doesNotMatch(encoded, /velocity|impulse/)
})

test('invalid JSON and unknown IDs are rejected', () => {
  assert.equal(parseSpaceSession('{'), undefined)
  assert.equal(parseSpaceSession('{"version":1,"safeAnchorId":"missing"}'), undefined)
})
```

- [ ] **Step 2: Write floating-origin invariant tests**

Test a pure `computeOriginShift(shipPosition, threshold)` helper: no shift below `500`, and above threshold the returned offset equals the ship position rounded to the nearest `100`. Test `applyOriginShift` preserves pairwise entity distances.

- [ ] **Step 3: Implement session validation and WorldOriginSystem**

Use sessionStorage key `atlas-space-session-v1`. Validate every ID against `SPACE_ENTITY_IDS`; deduplicate discovery IDs; never store raw Three/Rapier objects, velocity, collision impulses, or timestamps. `WorldOriginSystem` queues shifts and applies them after physics synchronization but before navigation/camera.

- [ ] **Step 4: Implement jump as a guarded state machine**

Jump states are `idle → charging → obscured → relocating → cooldown`. Reject jump without a target, inside a safety radius, or while another transition runs. `charging` cannot advance until `StreamingScheduler` reports the selected target's coarse visual, collider, and first orbital ring resident. During `relocating`, place the ship at `target.position + safeApproachOffset`, reset linear/angular velocity, apply the matching origin shift, then restore control after the obscuring effect reaches full opacity. Cancellation increments the prefetch generation before clearing jump state.

- [ ] **Step 5: Run tests and commit**

Run:

```powershell
node --test tests/knowledgeSpaceSession.test.ts tests/knowledgeSpaceWorldOrigin.test.ts tests/knowledgeSpaceAutopilot.test.ts
npm run lint
```

Expected: PASS and zero warnings.

```powershell
git add src/components/knowledge-space/runtime src/lib/knowledge-space tests/knowledgeSpaceSession.test.ts tests/knowledgeSpaceWorldOrigin.test.ts
git commit -m "feat: add Atlas jump and safe session recovery"
```

### Task 8: Verify navigation and predictive loading in the browser

**Files:**
- Create: `scripts/verify-atlas-navigation.mjs`
- Modify: `package.json`

- [ ] **Step 1: Add `verify:atlas-navigation`**

```json
"verify:atlas-navigation": "node scripts/verify-atlas-navigation.mjs"
```

- [ ] **Step 2: Implement the managed Playwright scenarios**

Use debug snapshots to verify:

1. Directed launch to `ai-research` begins in `autopilot/align`.
2. Manual input changes mode to `manual` without clearing target.
3. Resume reaches `cruise`.
4. Opening the star map holds course and keeps the station action visible.
5. Jump rejects inside a safety radius and succeeds in open space.
6. High-speed approach reduces closing speed without a respawn.
7. Refresh restores the latest safe anchor with controlled velocity.
8. Target selection requests header/root/coarse/collider before fine pages.
9. Autopilot raises pages along the velocity/ETA corridor above off-route pages.
10. Jump relocation waits for its three readiness resources.
11. Free flight combines frustum and velocity-vector prediction.
12. Retargeting reprioritizes the new destination, cancels stale requests within `500ms`, and transfers no more than `1_048_576` stale bytes.

Run request-order scenarios under current network, slow network, and mid-download target cancellation. Read `streamingSnapshot()` for requested/decoded/resident/evicted pages, bandwidth, stale bytes, and cancel latency. Fail on console errors and capture `target-lock.png`, `star-map.png`, `approach-braking.png`, and `near-orbit-hold.png`.

- [ ] **Step 3: Measure nearest-target travel**

Run the `ai-research` route from station spawn under normal autopilot with jump disabled. Record elapsed time and fail outside `45_000–90_000` ms.

- [ ] **Step 4: Run Plan 02 gates**

**Verifier phase:** `post-decision`. **Execution environment:** `clean checkout / CI`.

```powershell
npm ci
npm --prefix spikes/atlas-renderer-decision ci
node scripts/verify-atlas-renderer-r1.mjs
node scripts/verify-atlas-renderer-decision.mjs
npm run verify:atlas-navigation
npm run lint
npm test
npm run build
```

Expected: every command exits `0`; the renderer decision remains consistent
with Asset Readiness, R1 results, the accepted Surface scope, and the selected
production architecture, and no scenario reports respawn or target loss.

- [ ] **Step 5: Commit the navigation gate**

```powershell
git add package.json scripts/verify-atlas-navigation.mjs
git commit -m "test: verify Atlas navigation and safe approach"
```
