import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import type { FlightInput } from '../../../src/lib/knowledge-space/inputMapping.ts'
import { Texture } from 'three/webgpu'
import {
  CANDIDATE_AI_RESEARCH_POSITION,
  CANDIDATE_CAMERA_SUBJECT_OFFSET_METERS,
  CANDIDATE_CAMERA_SHOULDER_OFFSET_METERS,
  CANDIDATE_CHASE_CAMERA_TUNING,
  createCandidateSpaceRuntime,
  type CandidateSpaceAsset,
  type CandidateSpaceInputPort,
  type CandidateSpaceRuntimeDependencies,
  type CandidateSpaceWorld,
} from '../src/space/candidateSpaceRuntime.ts'
import {
  CANDIDATE_PLANET_RADIUS_METERS,
  CANDIDATE_PLANET_TEXTURE_SOURCE,
} from '../src/space/candidatePlanetVisual.ts'

test('keeps the animated ship readable at maximum visual speed', () => {
  assert.equal(CANDIDATE_CAMERA_SHOULDER_OFFSET_METERS, -21)
  assert.equal(CANDIDATE_CAMERA_SUBJECT_OFFSET_METERS, -8)
  assert.deepEqual(CANDIDATE_CHASE_CAMERA_TUNING, {
    baseDistanceMeters: 17,
    speedDistanceGainMeters: 6,
    heightMeters: 5.5,
    baseLookAheadMeters: 5,
    speedLookAheadGainMeters: 9,
    minFovDegrees: 44,
    maxFovDegrees: 54,
    speedForMaximumEffectMetersPerSecond: 80_000,
  })
  assert.equal(
    CANDIDATE_CHASE_CAMERA_TUNING.baseDistanceMeters
      + CANDIDATE_CHASE_CAMERA_TUNING.speedDistanceGainMeters
      <= 23,
    true,
  )
})

test('real world owns a WebGPU render pipeline rather than a direct renderer pass', async () => {
  const source = await readFile(new URL('../src/space/candidateSpaceRuntime.ts', import.meta.url), 'utf8')
  assert.match(source, /new RenderPipeline\(/)
  assert.match(source, /bloom\(\s*sceneColor/)
  assert.doesNotMatch(source, /render\.call\(renderer, scene, camera\)/)
})

const neutralInput: FlightInput = Object.freeze({
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
})

function harness({
  input = neutralInput,
  loadFailure,
  loadAssetOverride,
  disposeFailure,
}: {
  input?: FlightInput | (() => FlightInput)
  loadFailure?: Error
  loadAssetOverride?: CandidateSpaceRuntimeDependencies['loadAsset']
  disposeFailure?: 'input' | 'world' | 'renderer'
} = {}) {
  const events: string[] = []
  const canvas = { width: 0, height: 0, clientWidth: 1280, clientHeight: 720 }
  const mount = {
    children: [] as object[],
    replaceChildren(...children: object[]) {
      this.children = children
    },
  }
  const counts = {
    canvasCreate: 0,
    rendererDispose: 0,
    inputStart: 0,
    inputDispose: 0,
    worldDispose: 0,
    assetDispose: 0,
    resizeAdd: 0,
    resizeRemove: 0,
    raf: 0,
    cancelRaf: 0,
  }
  const shipInputs: FlightInput[] = []
  const shipStates: Array<Readonly<{ position: Readonly<{ x: number; y: number; z: number }> }>> = []
  const floatingOrigins: Array<Readonly<{ x: number; y: number; z: number }>> = []
  const cameraInputs: FlightInput[] = []
  const renderer = {
    backend: { isWebGPUBackend: true },
    domElement: canvas,
    init: async () => undefined,
    dispose: () => undefined,
  }
  const ownedRenderer = {
    backend: 'webgpu' as const,
    renderer,
    dispose() {
      counts.rendererDispose += 1
      if (disposeFailure === 'renderer') throw new Error('renderer dispose failed')
    },
  }
  const inputPort: CandidateSpaceInputPort = {
    start() {
      events.push('input:start')
      counts.inputStart += 1
    },
    read() {
      events.push('input:read')
      return typeof input === 'function' ? input() : input
    },
    requestPointerLock: async () => {
      events.push('input:pointer-lock')
    },
    setReducedMotion: () => undefined,
    dispose() {
      counts.inputDispose += 1
      if (disposeFailure === 'input') throw new Error('input dispose failed')
    },
  }
  const world: CandidateSpaceWorld = {
    scene: {},
    camera: {},
    attachAsset(slot) {
      events.push(`asset:attach:${slot}`)
    },
    updateFloatingOrigin(origin) {
      events.push('world:floating-origin')
      floatingOrigins.push(origin)
    },
    updateShip(state, appliedInput) {
      events.push('world:ship')
      shipStates.push(state)
      shipInputs.push(appliedInput)
      return Object.freeze({
        visualBankRadians: -appliedInput.yaw * 0.2,
        visualPitchRadians: appliedInput.pitch * 0.1,
        propulsionGimbalPitchRadians: appliedInput.pitch * 0.055,
        propulsionGimbalYawRadians: appliedInput.yaw * 0.04,
        airbrakeDeployment: appliedInput.brake,
        engineIntensity: 0.8 + Math.max(0, appliedInput.thrust) * 6,
        plumeLength: Math.max(0, appliedInput.thrust) * 2,
        boostPlumeLength: appliedInput.boost * 5,
        speedRatio: 0.5,
        reactorEnergySequence: appliedInput.boost,
        sensorFocus: Math.abs(appliedInput.yaw),
      })
    },
    updateCamera(_state, appliedInput) {
      events.push('world:camera')
      cameraInputs.push(appliedInput)
      return Object.freeze({
        cameraLagMeters: 4,
        cameraRollRadians: -appliedInput.yaw * 0.05,
        speedReferenceStrength: 0.5,
      })
    },
    resize(width, height, pixelRatio) {
      events.push(`world:resize:${width}x${height}@${pixelRatio}`)
    },
    applyPlanetPresentation(presentation) {
      events.push(`world:lod:${presentation.current}:${presentation.incoming ?? 'none'}`)
    },
    updatePlanetRotation() {
      events.push('world:planet-rotation')
    },
    render() {
      events.push('world:render')
    },
    dispose() {
      counts.worldDispose += 1
      if (disposeFailure === 'world') throw new Error('world dispose failed')
    },
  }
  const loadedUrls: string[] = []
  const defaultLoadAsset = async ({ url, signal }: { url: string; signal: AbortSignal }) => {
    loadedUrls.push(url)
    if (loadFailure) throw loadFailure
    assert.equal(signal.aborted, false)
    return {
      root: { url },
      dispose() {
        counts.assetDispose += 1
      },
    } satisfies CandidateSpaceAsset
  }
  const loadAsset = loadAssetOverride ?? defaultLoadAsset
  let frame: FrameRequestCallback | undefined
  const resizeListeners = new Set<EventListenerOrEventListenerObject>()
  const dependencies: Partial<CandidateSpaceRuntimeDependencies> = {
    createCanvas: () => {
      counts.canvasCreate += 1
      return canvas as unknown as HTMLCanvasElement
    },
    removeCanvas: (receivedMount, receivedCanvas) => {
      if (
        (receivedMount as unknown as object) === mount &&
        receivedCanvas === canvas &&
        mount.children.includes(canvas)
      ) {
        mount.children = mount.children.filter((child) => child !== canvas)
      }
    },
    inspectCanvasOwnership: (receivedMount, receivedCanvas) => ({
      count:
        (receivedMount as unknown as object) === mount &&
        receivedCanvas === canvas
          ? 1
          : 0,
      callerOwned: receivedCanvas === canvas,
    }),
    createRenderer: async ({ canvas: received }) => {
      assert.equal(received, canvas)
      return ownedRenderer
    },
    createInput: (received) => {
      assert.equal(received, canvas)
      return inputPort
    },
    createWorld: () => world,
    loadPlanetTextures: async () => {
      const surfaceAlbedo = new Texture()
      const cloudCoverage = new Texture()
      const nightEmission = new Texture()
      return Object.freeze({
        surfaceAlbedo,
        cloudCoverage,
        nightEmission,
        source: CANDIDATE_PLANET_TEXTURE_SOURCE,
        dispose() {
          surfaceAlbedo.dispose()
          cloudCoverage.dispose()
          nightEmission.dispose()
        },
      })
    },
    loadAsset,
    requestAnimationFrame: (callback) => {
      counts.raf += 1
      frame = callback
      return counts.raf
    },
    cancelAnimationFrame: () => {
      counts.cancelRaf += 1
    },
    viewport: () => ({ width: 1280, height: 720, pixelRatio: 1.25 }),
    resizeTarget: {
      addEventListener(_type, listener) {
        counts.resizeAdd += 1
        if (listener !== null) resizeListeners.add(listener)
      },
      removeEventListener(_type, listener) {
        counts.resizeRemove += 1
        if (listener !== null) resizeListeners.delete(listener)
      },
    },
  }

  return {
    runtime: createCandidateSpaceRuntime({
      mount: mount as unknown as HTMLElement,
      dependencies,
    }),
    mount,
    canvas,
    counts,
    events,
    loadedUrls,
    shipInputs,
    shipStates,
    floatingOrigins,
    cameraInputs,
    getFrame: () => frame,
    resizeListeners,
  }
}

test('initialize creates exactly one caller canvas and loads the two traceable GLBs', async () => {
  const subject = harness()
  const publications: string[] = []
  const unsubscribe = subject.runtime.subscribe((snapshot) => {
    publications.push(snapshot.status)
  })

  await subject.runtime.initialize()

  assert.equal(subject.counts.canvasCreate, 1)
  assert.deepEqual(subject.mount.children, [subject.canvas])
  assert.deepEqual(subject.loadedUrls.sort(), [
    '/mesh-pages/navigation-relic/coarse.glb',
    '/models/atlas-candidate-hero-scout.glb',
  ])
  assert.equal(subject.counts.inputStart, 1)
  assert.equal(subject.counts.resizeAdd, 1)
  assert.equal(subject.runtime.getSnapshot().status, 'ready')
  assert.equal(subject.runtime.getSnapshot().lod, 'point')
  assert.equal(CANDIDATE_PLANET_RADIUS_METERS, 6_371_000)
  assert.equal(subject.runtime.getSnapshot().projectedDiameter > 90, true)
  assert.equal(subject.runtime.getSnapshot().planetRadiusMeters, 6_371_000)
  assert.equal(subject.runtime.getSnapshot().flightControlMode, 'arcade-assisted')
  assert.deepEqual(publications, ['created', 'initializing', 'ready'])

  unsubscribe()
  subject.runtime.dispose()
})

test('deterministic advance runs input/navigation/flight before visual and authoritative text', async () => {
  const subject = harness()
  await subject.runtime.initialize()
  subject.events.length = 0

  subject.runtime.advanceTime(1000)

  const snapshot = subject.runtime.getSnapshot()
  assert.equal(snapshot.backend, 'webgpu')
  assert.equal(snapshot.status, 'ready')
  assert.equal(snapshot.controlMode, 'autopilot')
  assert.equal(snapshot.target, 'ai-research')
  assert.equal(snapshot.canvasCount, 1)
  assert.equal(snapshot.materialSource, 'procedural-candidate')
  assert.equal(snapshot.position.z < 0, true)
  assert.equal(snapshot.speed > 0, true)
  assert.equal(snapshot.distance < Math.abs(CANDIDATE_AI_RESEARCH_POSITION.z), true)
  assert.equal(snapshot.surfaceAltitudeMeters, snapshot.distance - CANDIDATE_PLANET_RADIUS_METERS)
  assert.ok(snapshot.speedLimitMetersPerSecond <= 500_000)
  assert.equal(snapshot.projectedDiameter > 0, true)
  assert.equal(Object.values(snapshot.weights).reduce((sum, value) => sum + value, 0), 1)

  assert.equal(subject.events[0], 'input:read')
  assert.equal(subject.events.indexOf('world:ship') > subject.events.indexOf('input:read'), true)
  assert.equal(subject.events.indexOf('world:camera') > subject.events.indexOf('world:ship'), true)
  assert.equal(subject.events.indexOf('world:floating-origin') < subject.events.indexOf('world:ship'), true)
  assert.equal(subject.events.some((event) => event.startsWith('world:lod:')), true)
  assert.equal(subject.events.at(-1), 'world:render')
  assert.equal((subject.shipInputs.at(-1)?.thrust ?? 0) > 0, true)
  assert.equal((subject.cameraInputs.at(-1)?.thrust ?? 0) > 0, true)
  assert.equal((snapshot.vehicleVisual?.plumeLength ?? 0) > 0, true)
  assert.equal(
    typeof snapshot.vehicleVisual?.propulsionGimbalYawRadians,
    'number',
  )
  assert.equal('wingSweepRadians' in snapshot.vehicleVisual!, false)
  assert.equal('sensorIrisDeployment' in snapshot.vehicleVisual!, false)
  assert.equal((snapshot.viewVisual?.cameraLagMeters ?? 0) > 0, true)

  const rendered = JSON.parse(subject.runtime.renderText()) as Record<string, unknown>
  assert.equal(rendered.schemaVersion, 'atlas-deep-space-candidate-runtime/v1')
  assert.deepEqual(rendered.runtime, snapshot)
  subject.runtime.dispose()
})

test('one rendered frame samples input and updates presentation once across multiple fixed steps', async () => {
  const subject = harness()
  await subject.runtime.initialize()
  subject.events.length = 0
  subject.shipStates.length = 0

  subject.runtime.advanceTime(40)

  assert.equal(subject.events.filter((event) => event === 'input:read').length, 1)
  assert.equal(subject.events.filter((event) => event === 'world:ship').length, 1)
  assert.equal(subject.events.filter((event) => event === 'world:camera').length, 1)
  assert.equal(subject.shipStates.length, 1)
  assert.deepEqual(subject.shipStates[0]!.position, { x: 0, y: 0, z: 0 })
  assert.equal(
    subject.floatingOrigins.at(-1)!.z < subject.runtime.getSnapshot().position.z,
    true,
    'floating origin should use the interpolated presentation position',
  )

  subject.runtime.dispose()
})

test('the deterministic approach route crosses point, sphere, atmosphere, and near in order', async () => {
  const subject = harness()
  await subject.runtime.initialize()
  const observed: string[] = ['point']
  let settledNear = false

  for (let tick = 0; tick < 1_600 && !settledNear; tick += 1) {
    subject.runtime.advanceTime(1_000)
    const snapshot = subject.runtime.getSnapshot()
    for (const band of [snapshot.lod, snapshot.incomingLod]) {
      if (band !== null && !observed.includes(band)) observed.push(band)
    }
    settledNear = snapshot.lod === 'near' && snapshot.incomingLod === null
  }

  assert.deepEqual(observed, ['point', 'sphere', 'atmosphere', 'near'])
  assert.equal(
    settledNear,
    true,
    JSON.stringify({ observed, snapshot: subject.runtime.getSnapshot() }),
  )
  assert.equal(
    subject.runtime.getSnapshot().projectedDiameter >= 300,
    true,
    JSON.stringify(subject.runtime.getSnapshot()),
  )
  assert.ok(subject.runtime.getSnapshot().surfaceAltitudeMeters >= 0)
  subject.runtime.dispose()
})

test('manual assisted heading is not replaced by synthesized autopilot input during takeover', async () => {
  const subject = harness({ input: { ...neutralInput, yaw: -1 } })
  await subject.runtime.initialize()
  subject.runtime.advanceTime(1000 / 60)

  assert.equal(subject.runtime.getSnapshot().controlMode, 'manual')
  assert.equal(subject.runtime.getSnapshot().target, 'ai-research')
  subject.runtime.resumeAutopilot()
  assert.equal(subject.runtime.getSnapshot().controlMode, 'autopilot')
  subject.runtime.setManual()
  assert.equal(subject.runtime.getSnapshot().controlMode, 'manual')
  subject.runtime.selectAiResearch()
  assert.equal(subject.runtime.getSnapshot().target, 'ai-research')

  await subject.runtime.requestPointerLock()
  assert.equal(subject.events.includes('input:pointer-lock'), true)
  subject.runtime.dispose()
})

test('resuming autopilot clears latched pointer steering before the next flight step', async () => {
  let pointerFrame = true
  const subject = harness({
    input: () => pointerFrame
      ? { ...neutralInput, yaw: -1 }
      : neutralInput,
  })
  await subject.runtime.initialize()
  subject.runtime.advanceTime(1000 / 60)
  pointerFrame = false
  assert.equal(subject.runtime.getSnapshot().controlMode, 'manual')

  subject.runtime.resumeAutopilot()
  subject.runtime.advanceTime(1000 / 60)

  assert.equal(subject.runtime.getSnapshot().controlMode, 'autopilot')
  assert.ok(
    subject.runtime.getSnapshot().appliedInput.yaw > 0,
    'autopilot should counter-steer toward the selected target instead of replaying the latched right turn',
  )
  subject.runtime.dispose()
})

test('runtime text exposes the exact smoothed keyboard and mouse input applied to the ship', async () => {
  const applied = Object.freeze({
    ...neutralInput,
    thrust: 1,
    strafeY: -1,
    yaw: 0.4,
    boost: 1,
  })
  const subject = harness({ input: applied })
  await subject.runtime.initialize()
  subject.runtime.advanceTime(1000 / 60)

  const snapshotInput = subject.runtime.getSnapshot().appliedInput
  assert.equal(snapshotInput.thrust, applied.thrust)
  assert.equal(snapshotInput.strafeY, applied.strafeY)
  assert.equal(snapshotInput.boost, applied.boost)
  assert.ok(snapshotInput.yaw > 0 && snapshotInput.yaw < applied.yaw)
  const text = JSON.parse(subject.runtime.renderText()) as {
    runtime: { appliedInput: FlightInput }
  }
  assert.deepEqual(text.runtime.appliedInput, snapshotInput)
  subject.runtime.dispose()
})

test('start owns one RAF loop while advanceTime remains deterministic', async () => {
  const subject = harness()
  await subject.runtime.initialize()

  subject.runtime.start()
  subject.runtime.start()
  assert.equal(subject.counts.raf, 1)
  subject.getFrame()?.(100)
  subject.getFrame()?.(116.6666666667)
  assert.equal(subject.counts.raf, 3)
  assert.equal(subject.runtime.getSnapshot().status, 'running')

  subject.runtime.advanceTime(1000 / 60)
  assert.equal(subject.runtime.getSnapshot().position.z < 0, true)
  subject.runtime.dispose()
  assert.equal(subject.counts.cancelRaf, 1)
})

test('listener failures are observational and cannot interrupt initialization or RAF', async () => {
  const subject = harness()
  let publications = 0
  subject.runtime.subscribe(() => {
    publications += 1
    throw new Error('synthetic HUD failure')
  })

  await subject.runtime.initialize()
  subject.runtime.start()
  subject.getFrame()?.(100)
  subject.getFrame()?.(216)

  assert.equal(subject.runtime.getSnapshot().status, 'running')
  assert.equal(subject.counts.raf, 3)
  assert.equal(publications >= 4, true)
  subject.runtime.dispose()
})

test('continuous RAF publications are bounded to at most ten updates per second', async () => {
  const subject = harness()
  let publications = 0
  subject.runtime.subscribe(() => {
    publications += 1
  })
  await subject.runtime.initialize()
  subject.runtime.start()
  const beforeFrames = publications

  for (let frame = 0; frame <= 60; frame += 1) {
    subject.getFrame()?.(frame * (1000 / 60))
  }

  assert.equal(publications - beforeFrames <= 10, true)
  subject.runtime.dispose()
})

test('initialize failure aborts and cleans every acquired resource without leaking canvas', async () => {
  const subject = harness({ loadFailure: new Error('asset fetch failed') })

  await assert.rejects(() => subject.runtime.initialize(), /asset fetch failed/)
  assert.equal(subject.runtime.getSnapshot().status, 'error')
  assert.deepEqual(subject.mount.children, [])
  assert.equal(subject.counts.inputDispose, 1)
  assert.equal(subject.counts.worldDispose, 1)
  assert.equal(subject.counts.rendererDispose, 1)
  assert.equal(subject.counts.resizeRemove, 0)
  subject.runtime.dispose()
})

test('dispose during initialization aborts pending assets and rejects without late ownership', async () => {
  const pending: Array<(asset: CandidateSpaceAsset) => void> = []
  const subject = harness({
    loadAssetOverride: ({ signal }) => new Promise((resolve) => {
      assert.equal(signal.aborted, false)
      pending.push(resolve)
    }),
  })
  const initialization = subject.runtime.initialize()
  await Promise.resolve()
  await Promise.resolve()
  assert.equal(pending.length, 2)

  subject.runtime.dispose()
  for (const resolve of pending) {
    resolve({
      root: {},
      dispose() {
        subject.counts.assetDispose += 1
      },
    })
  }

  await assert.rejects(initialization, /aborted/i)
  assert.equal(subject.runtime.getSnapshot().status, 'disposed')
  assert.equal(subject.mount.children.length, 0)
  assert.equal(subject.counts.assetDispose, 2)
  assert.equal(subject.counts.inputDispose, 1)
  assert.equal(subject.counts.worldDispose, 1)
  assert.equal(subject.counts.rendererDispose, 1)
})

test('a stale runtime removes only its own canvas and preserves a replacement', async () => {
  const subject = harness()
  await subject.runtime.initialize()
  const replacement = { replacement: true }
  subject.mount.replaceChildren(replacement)

  subject.runtime.dispose()

  assert.deepEqual(subject.mount.children, [replacement])
  assert.equal(subject.counts.inputDispose, 1)
  assert.equal(subject.counts.worldDispose, 1)
  assert.equal(subject.counts.rendererDispose, 1)
})

test('five create/dispose cycles leave balanced ownership and disposal continues after errors', async () => {
  for (let cycle = 0; cycle < 5; cycle += 1) {
    const subject = harness({ disposeFailure: cycle === 4 ? 'input' : undefined })
    await subject.runtime.initialize()
    subject.runtime.start()
    if (cycle === 4) {
      assert.throws(() => subject.runtime.dispose(), /input dispose failed/)
    } else {
      subject.runtime.dispose()
    }
    subject.runtime.dispose()

    assert.equal(subject.mount.children.length, 0)
    assert.equal(subject.counts.canvasCreate, 1)
    assert.equal(subject.counts.inputDispose, 1)
    assert.equal(subject.counts.worldDispose, 1)
    assert.equal(subject.counts.rendererDispose, 1)
    assert.equal(subject.counts.assetDispose, 2)
    assert.equal(subject.counts.resizeRemove, 1)
    assert.equal(subject.counts.cancelRaf, 1)
  }
})

test('candidate runtime stays isolated from Spark, Surface, and WebGL fallback imports', async () => {
  const source = await readFile(
    new URL('../src/space/candidateSpaceRuntime.ts', import.meta.url),
    'utf8',
  )

  assert.doesNotMatch(source, /@sparkjsdev|WebGLRenderer|knowledge-surface/i)
  assert.match(source, /createStrictCandidateWebGpuRenderer/)
  assert.match(source, /InputSystem/)
})

test('the seeded star backdrop remains camera-centered throughout the long approach', async () => {
  const source = await readFile(
    new URL('../src/space/candidateSpaceRuntime.ts', import.meta.url),
    'utf8',
  )

  assert.match(source, /starField\.position\.copy\(camera\.position\)/)
})
