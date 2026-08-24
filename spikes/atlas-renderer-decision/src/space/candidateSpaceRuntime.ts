import {
  AmbientLight,
  Box3,
  BufferGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  HemisphereLight,
  Mesh,
  MeshBasicNodeMaterial,
  Object3D,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsNodeMaterial,
  RenderPipeline,
  RingGeometry,
  Scene,
  Vector3,
  WebGPURenderer,
} from 'three/webgpu'
import { color, pass } from 'three/tsl'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js'

import { InputSystem } from '../../../../src/components/knowledge-space/runtime/input/InputSystem.ts'
import {
  type AutopilotControlMode,
  type AutopilotPhase,
  type AutopilotTargetSample,
  type AutopilotTuning,
} from '../../../../src/lib/knowledge-space/autopilotState.ts'
import {
  computeChaseCameraTarget,
  type ChaseCameraTuning,
} from '../../../../src/lib/knowledge-space/cameraModel.ts'
import type { SpaceEntityId } from '../../../../src/lib/knowledge-space/entityDefinitions.ts'
import type { FlightInput } from '../../../../src/lib/knowledge-space/inputMapping.ts'
import { LAUNCH_INTENT_VERSION } from '../../../../src/lib/knowledge-space/launchIntent.ts'
import { NavigationSystem } from '../../../../src/lib/knowledge-space/runtime/NavigationSystem.ts'
import type { Vec3 } from '../../../../src/lib/knowledge-space/vectorMath.ts'
import { computeCandidateAutopilotInput } from './candidateAutopilotControl.ts'
import {
  CANDIDATE_ASSISTED_FLIGHT_TUNING,
  CandidateManualSteeringLatch,
  computeCandidateAssistedFlightInput,
  type CandidateAssistedFlightResult,
} from './candidateAssistedFlightControl.ts'
import {
  CANDIDATE_FLIGHT_FIXED_STEP_SECONDS,
  CandidateFlightSimulation,
  type CandidateFlightState,
} from './candidateFlightSimulation.ts'
import {
  CANDIDATE_PLANET_RADIUS_METERS,
  CANDIDATE_PLANET_RENDER_LAYER,
  createCandidatePlanetVisual,
  type CandidatePlanetTextureSet,
} from './candidatePlanetVisual.ts'
import { composeCandidatePlanetCameraTarget } from './candidatePlanetCamera.ts'
import { loadCandidatePlanetTextures } from './candidatePlanetTextureAsset.ts'
import {
  createCandidateShipVisual,
  type CandidateShipVisualSnapshot,
} from './candidateShipVisual.ts'
import {
  computeProjectedDiameterPx,
  createPlanetLodPresentation,
  updatePlanetLodPresentation,
  type PlanetLod,
  type PlanetLodPresentation,
  type PlanetLodWeights,
} from './planetLod.ts'
import {
  createCandidateFlightView,
  type CandidateFlightViewSnapshot,
} from './candidateFlightView.ts'
import {
  CANDIDATE_COLOR_PIPELINE,
  createStrictCandidateWebGpuRenderer,
  type CandidateGpuNavigator,
  type CandidateRenderer,
  type OwnedCandidateWebGpuRenderer,
} from './candidateWebGpuRenderer.ts'

export const CANDIDATE_AI_RESEARCH_POSITION: Vec3 = Object.freeze({
  x: 0,
  y: 0,
  z: -76_452_000,
})

export const CANDIDATE_CAMERA_SHOULDER_OFFSET_METERS = -21
export const CANDIDATE_CAMERA_SUBJECT_OFFSET_METERS = -8

const CANDIDATE_STATION_POSITION: Vec3 = Object.freeze({
  x: 140,
  y: 35,
  z: -280,
})
const SHIP_ASSET_URL = '/models/atlas-candidate-hero-scout.glb'
const STATION_ASSET_URL = '/mesh-pages/navigation-relic/coarse.glb'
const FIXED_STEP_MS = CANDIDATE_FLIGHT_FIXED_STEP_SECONDS * 1000
const PUBLICATION_INTERVAL_MS = 100
const MATERIAL_SOURCE = 'procedural-candidate' as const

export const CANDIDATE_CHASE_CAMERA_TUNING: ChaseCameraTuning = Object.freeze({
  baseDistanceMeters: 17,
  speedDistanceGainMeters: 6,
  heightMeters: 5.5,
  baseLookAheadMeters: 5,
  speedLookAheadGainMeters: 9,
  minFovDegrees: 44,
  maxFovDegrees: 54,
  speedForMaximumEffectMetersPerSecond: 80_000,
})

const NEUTRAL_INPUT: FlightInput = Object.freeze({
  thrust: 0,
  strafeX: 0,
  strafeY: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  brake: 0,
  boost: 0,
})

const NAVIGATION_TUNING: AutopilotTuning = Object.freeze({
  alignmentErrorThreshold: 0.06,
  cruiseDistance: 32_000_000,
  approachBrakingDistance: 9_000_000,
  nearOrbitDistance: CANDIDATE_PLANET_RADIUS_METERS + 620_000,
  cruiseSpeed: CANDIDATE_ASSISTED_FLIGHT_TUNING.normalCruiseSpeed,
  nearOrbitMaxSpeed: 5_000,
  manualTakeoverThreshold: 0.25,
})

export type CandidateSpaceRuntimeStatus =
  | 'created'
  | 'initializing'
  | 'ready'
  | 'running'
  | 'error'
  | 'disposed'

export type CandidateSpaceRuntimeSnapshot = Readonly<{
  backend: 'webgpu' | 'uninitialized'
  status: CandidateSpaceRuntimeStatus
  position: Vec3
  speed: number
  flightControlMode: 'arcade-assisted'
  planetRadiusMeters: number
  surfaceAltitudeMeters: number
  speedLimitMetersPerSecond: number
  collisionAvoidanceActive: boolean
  controlMode: AutopilotControlMode
  phase: AutopilotPhase | null
  target: SpaceEntityId | null
  distance: number
  projectedDiameter: number
  lod: PlanetLod
  incomingLod: PlanetLod | null
  weights: PlanetLodWeights
  canvasCount: number
  materialSource: typeof MATERIAL_SOURCE
  appliedInput: FlightInput
  vehicleVisual: CandidateShipVisualSnapshot | null
  viewVisual: CandidateFlightViewSnapshot | null
  message: string
}>

export type CandidateSpaceRuntimeListener = (
  snapshot: CandidateSpaceRuntimeSnapshot,
) => void

export type CandidateSpaceInputPort = Readonly<{
  start(): void
  read(): FlightInput
  requestPointerLock(): Promise<void>
  setReducedMotion(reducedMotion: boolean): void
  dispose(): void
}>

export type CandidateSpaceAsset = Readonly<{
  root: unknown
  dispose(): void
}>

export type CandidateSpaceAssetSlot = 'ship' | 'station'

export type CandidateSpaceWorld = Readonly<{
  scene: Scene
  camera: PerspectiveCamera
  attachAsset(slot: CandidateSpaceAssetSlot, asset: CandidateSpaceAsset): void
  updateFloatingOrigin(shipAbsolutePosition: Vec3): void
  updateShip(
    state: CandidateFlightState,
    appliedInput: FlightInput,
    deltaSeconds: number,
    elapsedSeconds: number,
    reducedMotion: boolean,
  ): CandidateShipVisualSnapshot
  updateCamera(
    state: CandidateFlightState,
    appliedInput: FlightInput,
    deltaSeconds: number,
    elapsedSeconds: number,
    reducedMotion: boolean,
  ): CandidateFlightViewSnapshot
  resize(width: number, height: number, pixelRatio: number): void
  applyPlanetPresentation(
    presentation: PlanetLodPresentation,
    reducedMotion: boolean,
  ): void
  updatePlanetRotation(deltaSeconds: number): void
  render(renderer: CandidateRenderer): void
  dispose(): void
}>

type CanvasOwnership = Readonly<{
  count: number
  callerOwned: boolean
}>

type Viewport = Readonly<{
  width: number
  height: number
  pixelRatio: number
}>

type ResizeTarget = Pick<EventTarget, 'addEventListener' | 'removeEventListener'>

export type CandidateSpaceRuntimeDependencies = Readonly<{
  createCanvas(): HTMLCanvasElement
  removeCanvas(mount: HTMLElement, canvas: HTMLCanvasElement): void
  inspectCanvasOwnership(
    mount: HTMLElement,
    canvas: HTMLCanvasElement,
  ): CanvasOwnership
  createRenderer(input: Readonly<{
    canvas: HTMLCanvasElement
    navigator?: CandidateGpuNavigator
  }>): Promise<OwnedCandidateWebGpuRenderer>
  createInput(canvas: HTMLCanvasElement): CandidateSpaceInputPort
  createWorld(textures: CandidatePlanetTextureSet): CandidateSpaceWorld
  loadPlanetTextures(signal: AbortSignal): Promise<CandidatePlanetTextureSet>
  loadAsset(input: Readonly<{
    url: string
    signal: AbortSignal
  }>): Promise<CandidateSpaceAsset>
  requestAnimationFrame(callback: FrameRequestCallback): number
  cancelAnimationFrame(handle: number): void
  viewport(): Viewport
  resizeTarget: ResizeTarget
}>

export type CandidateSpaceRuntimeOptions = Readonly<{
  mount: HTMLElement
  navigator?: CandidateGpuNavigator
  reducedMotion?: boolean
  dependencies?: Partial<CandidateSpaceRuntimeDependencies>
}>

export type CandidateSpaceRuntime = Readonly<{
  initialize(): Promise<void>
  start(): void
  advanceTime(milliseconds: number): void
  renderText(): string
  getSnapshot(): CandidateSpaceRuntimeSnapshot
  subscribe(listener: CandidateSpaceRuntimeListener): () => void
  requestPointerLock(): Promise<void>
  selectAiResearch(): void
  resumeAutopilot(): void
  setManual(): void
  dispose(): void
}>

function assertFiniteNonNegative(label: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${label} must be finite and non-negative.`)
  }
}

function copyInput(input: FlightInput): FlightInput {
  return Object.freeze({
    thrust: input.thrust,
    strafeX: input.strafeX,
    strafeY: input.strafeY,
    pitch: input.pitch,
    yaw: input.yaw,
    roll: input.roll,
    brake: input.brake,
    boost: input.boost,
  })
}

function copyVector(vector: Vec3): Vec3 {
  return Object.freeze({ x: vector.x, y: vector.y, z: vector.z })
}

function localPresentationState(state: CandidateFlightState): CandidateFlightState {
  return Object.freeze({
    ...state,
    position: Object.freeze({ x: 0, y: 0, z: 0 }),
  })
}

function safeMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function createAbortError(): Error {
  return new DOMException('Candidate Space initialization was aborted.', 'AbortError')
}

function disposeObjectGraph(root: Object3D): void {
  root.removeFromParent()
  root.traverse((object) => {
    const renderable = object as Object3D & {
      geometry?: { dispose?: () => void }
      material?: unknown
    }
    renderable.geometry?.dispose?.()
    const materials = Array.isArray(renderable.material)
      ? renderable.material
      : renderable.material === undefined
        ? []
        : [renderable.material]
    for (const material of materials) {
      if (typeof material !== 'object' || material === null) continue
      for (const value of Object.values(material)) {
        if (
          typeof value === 'object' &&
          value !== null &&
          (value as { isTexture?: unknown }).isTexture === true
        ) {
          ;(value as { dispose(): void }).dispose()
        }
      }
      ;(material as { dispose?: () => void }).dispose?.()
    }
  })
}

async function loadCandidateGlb({
  url,
  signal,
}: Readonly<{
  url: string
  signal: AbortSignal
}>): Promise<CandidateSpaceAsset> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Candidate Space asset request failed (${response.status}) for ${url}`)
  }
  const bytes = await response.arrayBuffer()
  if (signal.aborted) throw createAbortError()

  const basePath = new URL('.', new URL(url, globalThis.location?.href ?? 'http://localhost/')).href
  const gltf = await new GLTFLoader().parseAsync(bytes, basePath)
  if (signal.aborted) {
    disposeObjectGraph(gltf.scene)
    throw createAbortError()
  }

  let disposed = false
  return Object.freeze({
    root: gltf.scene,
    dispose() {
      if (disposed) return
      disposed = true
      disposeObjectGraph(gltf.scene)
    },
  })
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 0x100000000
  }
}

function normalizeAsset(root: Object3D, maximumDimension: number): void {
  root.updateMatrixWorld(true)
  const size = new Box3().setFromObject(root).getSize(new Vector3())
  const largest = Math.max(size.x, size.y, size.z)
  if (Number.isFinite(largest) && largest > 0) {
    root.scale.multiplyScalar(maximumDimension / largest)
  }
}

export function createCandidateSpaceWorld(
  textures?: CandidatePlanetTextureSet,
): CandidateSpaceWorld {
  const scene = new Scene()
  scene.background = new Color(0x000000)
  const camera = new PerspectiveCamera(50, 16 / 9, 0.1, 250_000_000)
  camera.layers.enable(CANDIDATE_PLANET_RENDER_LAYER)
  const flightView = createCandidateFlightView(camera)
  scene.add(camera)
  const targetGuideGeometry = new RingGeometry(0.035, 0.05, 48)
  const targetGuideMaterial = new MeshBasicNodeMaterial({
    color: 0xc9f4ff,
    transparent: true,
    opacity: 0.92,
    depthTest: false,
    depthWrite: false,
  })
  targetGuideMaterial.userData.materialSource = 'procedural-candidate-target-guide'
  const targetGuide = new Mesh(targetGuideGeometry, targetGuideMaterial)
  targetGuide.name = 'candidate-ai-research-target-guide'
  targetGuide.position.z = -2
  targetGuide.renderOrder = 30
  targetGuide.frustumCulled = false
  targetGuide.userData.targetEntityId = 'ai-research'
  camera.add(targetGuide)
  let planetPresentation: PlanetLodPresentation = {
    current: 'point',
    incoming: null,
    elapsedMs: 0,
    weights: { point: 1, sphere: 0, atmosphere: 0, near: 0 },
  }
  const targetGuideProjection = new Vector3()
  const targetGuideCameraSpace = new Vector3()
  const cameraFill = new PointLight(0xdaf4ff, 18, 100, 1.5)
  cameraFill.name = 'candidate-ship-camera-fill'
  cameraFill.position.set(-5.5, 7.5, 10)
  const cameraWarmRim = new PointLight(0xffaa78, 10, 90, 1.6)
  cameraWarmRim.name = 'candidate-ship-camera-warm-rim'
  cameraWarmRim.position.set(7, -3.5, 8)
  camera.add(cameraFill, cameraWarmRim)
  let shipVisual: ReturnType<typeof createCandidateShipVisual> | undefined
  let renderPipeline: RenderPipeline | undefined
  let pipelineRenderer: CandidateRenderer | undefined
  let stationRoot: Object3D | undefined
  const floatingOrigin = new Vector3()

  const planet = createCandidatePlanetVisual(textures)
  planet.group.position.set(
    CANDIDATE_AI_RESEARCH_POSITION.x,
    CANDIDATE_AI_RESEARCH_POSITION.y,
    CANDIDATE_AI_RESEARCH_POSITION.z,
  )
  scene.add(planet.group, planet.sun)

  const ambient = new AmbientLight(0x8299ad, 0.08)
  const hemisphere = new HemisphereLight(0xd8efff, 0x07101e, 0.24)
  const keyLight = new DirectionalLight(0xf5fbff, 2.6)
  keyLight.position.set(-45, 60, 185)
  const rimLight = new DirectionalLight(0x8fc9ff, 0.82)
  rimLight.position.set(90, -30, -160)
  scene.add(ambient, hemisphere, keyLight, rimLight)

  const random = seededRandom(0x41544c41)
  const starPositions = new Float32Array(1200 * 3)
  for (let index = 0; index < starPositions.length; index += 3) {
    const radius = 90_000_000 + random() * 80_000_000
    const azimuth = random() * Math.PI * 2
    const cosine = random() * 2 - 1
    const sine = Math.sqrt(1 - cosine * cosine)
    starPositions[index] = radius * sine * Math.cos(azimuth)
    starPositions[index + 1] = radius * cosine
    starPositions[index + 2] = radius * sine * Math.sin(azimuth)
  }
  const starGeometry = new BufferGeometry()
  starGeometry.setAttribute('position', new Float32BufferAttribute(starPositions, 3))
  const starMaterial = new PointsNodeMaterial({
    size: 1.6,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  })
  starMaterial.colorNode = color(0xc5ddff)
  starMaterial.userData.materialSource = MATERIAL_SOURCE
  const starField = new Points(starGeometry, starMaterial)
  starField.name = 'candidate-space-seeded-stars'
  scene.add(starField)

  let disposed = false
  const world: CandidateSpaceWorld = {
    scene,
    camera,
    attachAsset(slot: CandidateSpaceAssetSlot, asset: CandidateSpaceAsset) {
      if (disposed) throw new Error('Candidate Space world is disposed.')
      if (!(asset.root instanceof Object3D)) {
        throw new TypeError(`Candidate ${slot} asset must expose a Three Object3D root.`)
      }
      if (slot === 'ship') {
        if (shipVisual !== undefined) {
          throw new Error('Candidate Space ship visual is already attached.')
        }
        normalizeAsset(asset.root, 11)
        shipVisual = createCandidateShipVisual(asset.root)
        scene.add(shipVisual.root)
        return
      }
      normalizeAsset(asset.root, 48)
      stationRoot = asset.root
      stationRoot.position.set(
        CANDIDATE_STATION_POSITION.x - floatingOrigin.x,
        CANDIDATE_STATION_POSITION.y - floatingOrigin.y,
        CANDIDATE_STATION_POSITION.z - floatingOrigin.z,
      )
      scene.add(asset.root)
    },
    updateFloatingOrigin(shipAbsolutePosition) {
      floatingOrigin.set(
        shipAbsolutePosition.x,
        shipAbsolutePosition.y,
        shipAbsolutePosition.z,
      )
      planet.group.position.set(
        CANDIDATE_AI_RESEARCH_POSITION.x - floatingOrigin.x,
        CANDIDATE_AI_RESEARCH_POSITION.y - floatingOrigin.y,
        CANDIDATE_AI_RESEARCH_POSITION.z - floatingOrigin.z,
      )
      stationRoot?.position.set(
        CANDIDATE_STATION_POSITION.x - floatingOrigin.x,
        CANDIDATE_STATION_POSITION.y - floatingOrigin.y,
        CANDIDATE_STATION_POSITION.z - floatingOrigin.z,
      )
    },
    updateShip(
      state: CandidateFlightState,
      appliedInput: FlightInput,
      deltaSeconds: number,
      elapsedSeconds: number,
      reducedMotion: boolean,
    ) {
      if (shipVisual === undefined) {
        throw new Error('Candidate Space ship visual is unavailable.')
      }
      return shipVisual.update({
        state,
        input: appliedInput,
        deltaSeconds,
        elapsedSeconds,
        reducedMotion,
      })
    },
    updateCamera(
      state: CandidateFlightState,
      appliedInput: FlightInput,
      deltaSeconds: number,
      elapsedSeconds: number,
      reducedMotion: boolean,
    ) {
      const target = computeChaseCameraTarget({
        shipPositionMeters: state.position,
        shipVelocityMetersPerSecond: state.velocity,
        shipBasis: state.basis,
        tuning: CANDIDATE_CHASE_CAMERA_TUNING,
      })
      const shoulderedTarget = Object.freeze({
        ...target,
        positionMeters: Object.freeze({
          x: target.positionMeters.x
            + state.basis.right.x * CANDIDATE_CAMERA_SHOULDER_OFFSET_METERS,
          y: target.positionMeters.y
            + state.basis.right.y * CANDIDATE_CAMERA_SHOULDER_OFFSET_METERS,
          z: target.positionMeters.z
            + state.basis.right.z * CANDIDATE_CAMERA_SHOULDER_OFFSET_METERS,
        }),
        lookAtMeters: Object.freeze({
          x: target.lookAtMeters.x
            + state.basis.right.x * CANDIDATE_CAMERA_SUBJECT_OFFSET_METERS,
          y: target.lookAtMeters.y
            + state.basis.right.y * CANDIDATE_CAMERA_SUBJECT_OFFSET_METERS,
          z: target.lookAtMeters.z
            + state.basis.right.z * CANDIDATE_CAMERA_SUBJECT_OFFSET_METERS,
        }),
      })
      const planetCamera = composeCandidatePlanetCameraTarget({
        baseTarget: shoulderedTarget,
        planetCenterMeters: Object.freeze({
          x: planet.group.position.x,
          y: planet.group.position.y,
          z: planet.group.position.z,
        }),
        planetRadiusMeters: CANDIDATE_PLANET_RADIUS_METERS,
        shipBasis: state.basis,
        speedMetersPerSecond: state.speed,
      })
      camera.up.set(
        planetCamera.upDirection.x,
        planetCamera.upDirection.y,
        planetCamera.upDirection.z,
      )
      const viewSnapshot = flightView.update({
        target: planetCamera.target,
        input: appliedInput,
        speedMetersPerSecond: state.speed,
        deltaSeconds,
        elapsedSeconds,
        reducedMotion,
        suppressSpeedReferences: planetCamera.horizonBlend > 0.01
          || planetPresentation.current !== 'point'
          || planetPresentation.incoming !== null,
      })
      camera.updateMatrixWorld(true)
      targetGuide.visible = planetPresentation.current === 'point'
        || planetPresentation.incoming === 'sphere'
      targetGuideProjection.copy(planet.group.position)
      targetGuideCameraSpace.copy(targetGuideProjection).applyMatrix4(camera.matrixWorldInverse)
      const targetIsAhead = targetGuideCameraSpace.z < 0
      targetGuideProjection.project(camera)
      let guideX = targetIsAhead ? targetGuideProjection.x : -targetGuideProjection.x
      let guideY = targetIsAhead ? targetGuideProjection.y : -targetGuideProjection.y
      if (!Number.isFinite(guideX) || !Number.isFinite(guideY)) {
        guideX = 0
        guideY = 0
      }
      const edgeScale = Math.min(
        1,
        0.84 / Math.max(Math.abs(guideX), 1e-9),
        0.72 / Math.max(Math.abs(guideY), 1e-9),
      )
      guideX *= edgeScale
      guideY *= edgeScale
      const guideHalfHeight = Math.tan(camera.fov * Math.PI / 360) * 2
      targetGuide.position.set(
        guideX * guideHalfHeight * camera.aspect,
        guideY * guideHalfHeight,
        -2,
      )
      targetGuide.material.opacity = targetIsAhead && edgeScale === 1 ? 0.46 : 0.92
      targetGuide.userData.offscreen = edgeScale < 1 || !targetIsAhead
      starField.position.copy(camera.position)
      return viewSnapshot
    },
    resize(width: number, height: number, pixelRatio: number) {
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      void pixelRatio
    },
    applyPlanetPresentation(
      presentation: PlanetLodPresentation,
      reducedMotion: boolean,
    ) {
      planetPresentation = presentation
      planet.applyPresentation(presentation, reducedMotion)
    },
    updatePlanetRotation(deltaSeconds: number) {
      planet.updateRotation(deltaSeconds)
    },
    render(renderer: CandidateRenderer) {
      if (renderPipeline === undefined) {
        const webGpuRenderer = renderer as unknown as WebGPURenderer
        const scenePass = pass(scene, camera)
        const sceneColor = scenePass.getTextureNode('output')
        const bloomPass = bloom(
          sceneColor,
          CANDIDATE_COLOR_PIPELINE.bloomStrength,
          CANDIDATE_COLOR_PIPELINE.bloomRadius,
          CANDIDATE_COLOR_PIPELINE.bloomThreshold,
        )
        renderPipeline = new RenderPipeline(webGpuRenderer)
        renderPipeline.outputNode = sceneColor.add(bloomPass)
        pipelineRenderer = renderer
      }
      if (pipelineRenderer !== renderer) {
        throw new Error('Candidate Space render pipeline cannot change renderer ownership.')
      }
      renderPipeline.render()
    },
    dispose() {
      if (disposed) return
      disposed = true
      shipVisual?.dispose()
      shipVisual = undefined
      renderPipeline?.dispose()
      renderPipeline = undefined
      pipelineRenderer = undefined
      flightView.dispose()
      targetGuide.removeFromParent()
      targetGuideGeometry.dispose()
      targetGuideMaterial.dispose()
      planet.dispose()
      starGeometry.dispose()
      starMaterial.dispose()
      scene.clear()
    },
  }
  return Object.freeze(world)
}

function browserDependencies(options: CandidateSpaceRuntimeOptions): CandidateSpaceRuntimeDependencies {
  return {
    createCanvas: () => document.createElement('canvas'),
    removeCanvas: (mount, canvas) => {
      if (canvas.parentElement === mount) canvas.remove()
    },
    inspectCanvasOwnership: (mount, canvas) => {
      const canvases = [...mount.querySelectorAll('canvas')]
      return Object.freeze({
        count: canvases.length,
        callerOwned: canvases.length === 1 && canvases[0] === canvas,
      })
    },
    createRenderer: ({ canvas, navigator }) =>
      createStrictCandidateWebGpuRenderer({ canvas, navigator }),
    createInput: (canvas) => new InputSystem(canvas, {
      reducedMotion: options.reducedMotion ?? false,
    }),
    createWorld: createCandidateSpaceWorld,
    loadPlanetTextures: (signal) => loadCandidatePlanetTextures({ signal }),
    loadAsset: loadCandidateGlb,
    requestAnimationFrame: (callback) => window.requestAnimationFrame(callback),
    cancelAnimationFrame: (handle) => window.cancelAnimationFrame(handle),
    viewport: () => ({
      width: Math.max(1, options.mount.clientWidth || window.innerWidth),
      height: Math.max(1, options.mount.clientHeight || window.innerHeight),
      pixelRatio: Math.min(2, Math.max(1, window.devicePixelRatio || 1)),
    }),
    resizeTarget: typeof window === 'undefined'
      ? {
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }
      : window,
  }
}

function freezeSnapshot(snapshot: CandidateSpaceRuntimeSnapshot): CandidateSpaceRuntimeSnapshot {
  const canonicalNumber = (value: number): number => Object.is(value, -0) ? 0 : value
  return Object.freeze({
    ...snapshot,
    position: copyVector(snapshot.position),
    appliedInput: copyInput(snapshot.appliedInput),
    weights: Object.freeze({ ...snapshot.weights }),
    vehicleVisual: snapshot.vehicleVisual === null
      ? null
      : Object.freeze({
          ...snapshot.vehicleVisual,
          visualBankRadians: canonicalNumber(snapshot.vehicleVisual.visualBankRadians),
          visualPitchRadians: canonicalNumber(snapshot.vehicleVisual.visualPitchRadians),
          propulsionGimbalPitchRadians: canonicalNumber(
            snapshot.vehicleVisual.propulsionGimbalPitchRadians,
          ),
          propulsionGimbalYawRadians: canonicalNumber(
            snapshot.vehicleVisual.propulsionGimbalYawRadians,
          ),
          airbrakeDeployment: canonicalNumber(snapshot.vehicleVisual.airbrakeDeployment),
          engineIntensity: canonicalNumber(snapshot.vehicleVisual.engineIntensity),
          plumeLength: canonicalNumber(snapshot.vehicleVisual.plumeLength),
          boostPlumeLength: canonicalNumber(snapshot.vehicleVisual.boostPlumeLength),
          speedRatio: canonicalNumber(snapshot.vehicleVisual.speedRatio),
          reactorEnergySequence: canonicalNumber(
            snapshot.vehicleVisual.reactorEnergySequence,
          ),
          sensorFocus: canonicalNumber(snapshot.vehicleVisual.sensorFocus),
        }),
    viewVisual: snapshot.viewVisual === null
      ? null
      : Object.freeze({
          ...snapshot.viewVisual,
          cameraLagMeters: canonicalNumber(snapshot.viewVisual.cameraLagMeters),
          cameraRollRadians: canonicalNumber(snapshot.viewVisual.cameraRollRadians),
          speedReferenceStrength: canonicalNumber(snapshot.viewVisual.speedReferenceStrength),
        }),
  })
}

export function createCandidateSpaceRuntime(
  options: CandidateSpaceRuntimeOptions,
): CandidateSpaceRuntime {
  if (
    typeof options.mount !== 'object' ||
    options.mount === null ||
    typeof options.mount.replaceChildren !== 'function'
  ) {
    throw new TypeError('Candidate Space requires a canvas mount.')
  }

  const dependencies: CandidateSpaceRuntimeDependencies = Object.freeze({
    ...browserDependencies(options),
    ...options.dependencies,
  })
  const reducedMotion = options.reducedMotion ?? false
  const listeners = new Set<CandidateSpaceRuntimeListener>()
  const assets: CandidateSpaceAsset[] = []
  let status: CandidateSpaceRuntimeStatus = 'created'
  let message = 'Candidate Space has not initialized.'
  let canvas: HTMLCanvasElement | undefined
  let ownedRenderer: OwnedCandidateWebGpuRenderer | undefined
  let input: CandidateSpaceInputPort | undefined
  let world: CandidateSpaceWorld | undefined
  let simulation: CandidateFlightSimulation | undefined
  let navigation: NavigationSystem | undefined
  let initialization: Promise<void> | undefined
  let abortController: AbortController | undefined
  let lodPresentation = createPlanetLodPresentation('point')
  let projectedDiameter = 0
  let distance = Math.hypot(
    CANDIDATE_AI_RESEARCH_POSITION.x,
    CANDIDATE_AI_RESEARCH_POSITION.y,
    CANDIDATE_AI_RESEARCH_POSITION.z,
  )
  let rawManualInput = NEUTRAL_INPUT
  const manualSteeringLatch = new CandidateManualSteeringLatch()
  let lastAppliedInput = NEUTRAL_INPUT
  let lastAssistedFlight: CandidateAssistedFlightResult | undefined
  let vehicleVisual: CandidateShipVisualSnapshot | null = null
  let viewVisual: CandidateFlightViewSnapshot | null = null
  let accumulatorMs = 0
  let elapsedMs = 0
  let lastPublishedAtMs = Number.NEGATIVE_INFINITY
  let rafHandle: number | undefined
  let lastRafTimestamp: number | undefined
  let canvasCount = 0
  let cleaned = false
  let resizeBound = false
  let clickBound = false

  const assertOperational = (operation: string): void => {
    if (status === 'disposed') {
      throw new Error(`Cannot ${operation}; Candidate Space runtime is disposed.`)
    }
    if (status !== 'ready' && status !== 'running') {
      throw new Error(`Cannot ${operation}; Candidate Space runtime is ${status}.`)
    }
  }

  const currentFlightState = (): CandidateFlightState | undefined => {
    if (!simulation || status === 'disposed') return undefined
    try {
      return simulation.getState()
    } catch {
      return undefined
    }
  }

  const getSnapshot = (): CandidateSpaceRuntimeSnapshot => {
    const flight = currentFlightState()
    const nav = navigation?.getSnapshot().state
    return freezeSnapshot({
      backend: ownedRenderer?.backend ?? 'uninitialized',
      status,
      position: flight?.position ?? { x: 0, y: 0, z: 0 },
      speed: flight?.speed ?? 0,
      flightControlMode: 'arcade-assisted',
      planetRadiusMeters: CANDIDATE_PLANET_RADIUS_METERS,
      surfaceAltitudeMeters: Math.max(0, distance - CANDIDATE_PLANET_RADIUS_METERS),
      speedLimitMetersPerSecond:
        lastAssistedFlight?.speedLimitMetersPerSecond
        ?? CANDIDATE_ASSISTED_FLIGHT_TUNING.normalCruiseSpeed,
      collisionAvoidanceActive:
        lastAssistedFlight?.collisionAvoidanceActive ?? false,
      controlMode: nav?.controlMode ?? 'manual',
      phase: nav?.autopilotPhase ?? null,
      target: nav?.selectedTargetId ?? null,
      distance,
      projectedDiameter,
      lod: lodPresentation.current,
      incomingLod: lodPresentation.incoming,
      weights: lodPresentation.weights,
      canvasCount,
      materialSource: MATERIAL_SOURCE,
      appliedInput: lastAppliedInput,
      vehicleVisual,
      viewVisual,
      message,
    })
  }

  const publish = (force: boolean): void => {
    if (!force && elapsedMs - lastPublishedAtMs < PUBLICATION_INTERVAL_MS) return
    lastPublishedAtMs = elapsedMs
    const snapshot = getSnapshot()
    for (const listener of [...listeners]) {
      try {
        listener(snapshot)
      } catch {
        // Publications are observational. A HUD consumer cannot break the
        // renderer, navigation, or cleanup state machines.
      }
    }
  }

  const updateCanvasOwnership = (): void => {
    if (!canvas) {
      canvasCount = 0
      return
    }
    const ownership = dependencies.inspectCanvasOwnership(options.mount, canvas)
    if (!Number.isSafeInteger(ownership.count) || ownership.count < 0) {
      throw new TypeError('Canvas ownership count must be a non-negative integer.')
    }
    canvasCount = ownership.count
    if (ownership.count !== 1 || !ownership.callerOwned) {
      throw new Error(
        `Candidate Space requires exactly one runtime-owned canvas; observed ${ownership.count}.`,
      )
    }
  }

  const resize = (): void => {
    if (!canvas || !world || !ownedRenderer) return
    const viewport = dependencies.viewport()
    assertFiniteNonNegative('viewport.width', viewport.width)
    assertFiniteNonNegative('viewport.height', viewport.height)
    assertFiniteNonNegative('viewport.pixelRatio', viewport.pixelRatio)
    if (viewport.width === 0 || viewport.height === 0 || viewport.pixelRatio === 0) {
      throw new RangeError('Candidate Space viewport dimensions must be positive.')
    }
    canvas.width = Math.round(viewport.width * viewport.pixelRatio)
    canvas.height = Math.round(viewport.height * viewport.pixelRatio)
    const renderer = ownedRenderer.renderer as CandidateRenderer & {
      setPixelRatio?: (ratio: number) => void
      setSize?: (width: number, height: number, updateStyle?: boolean) => void
    }
    renderer.setPixelRatio?.(viewport.pixelRatio)
    renderer.setSize?.(viewport.width, viewport.height, false)
    world.resize(viewport.width, viewport.height, viewport.pixelRatio)
  }

  const handleResize: EventListener = () => {
    try {
      resize()
    } catch (error) {
      message = `Resize failed: ${safeMessage(error)}`
      publish(true)
    }
  }

  const handleCanvasClick: EventListener = () => {
    void input?.requestPointerLock().catch((error: unknown) => {
      message = `Pointer lock unavailable: ${safeMessage(error)}`
      publish(true)
    })
  }

  const targetSample = (targetId: SpaceEntityId): AutopilotTargetSample => {
    if (!simulation) throw new Error('Candidate flight simulation is unavailable.')
    const target = targetId === 'ai-research'
      ? CANDIDATE_AI_RESEARCH_POSITION
      : CANDIDATE_STATION_POSITION
    const sample = simulation.sampleTarget(target)
    return Object.freeze({
      targetId,
      targetResolved: true,
      distanceToTarget: sample.distanceToTarget,
      alignmentError: sample.alignmentError,
      speed: sample.speed,
    })
  }

  const effectiveInput = (): FlightInput => {
    if (!simulation || !navigation) return rawManualInput
    const state = navigation.getSnapshot().state
    let requestedInput: FlightInput
    if (
      state.controlMode !== 'autopilot' ||
      state.selectedTargetId === null ||
      state.autopilotPhase === null
    ) {
      requestedInput = rawManualInput
    } else {
      const target = state.selectedTargetId === 'ai-research'
        ? CANDIDATE_AI_RESEARCH_POSITION
        : CANDIDATE_STATION_POSITION
      requestedInput = computeCandidateAutopilotInput({
        state: simulation.getState(),
        targetPosition: target,
        phase: state.autopilotPhase,
        tuning: {
          steeringGain: 1.9,
          alignmentGateRadians: NAVIGATION_TUNING.alignmentErrorThreshold,
          cruiseThrust: 0.62,
          cruiseSpeed: NAVIGATION_TUNING.cruiseSpeed,
          approachSpeedPerMeter: 0.32,
          nearOrbitDistance: NAVIGATION_TUNING.nearOrbitDistance,
          nearOrbitMaxSpeed: NAVIGATION_TUNING.nearOrbitMaxSpeed,
        },
      })
    }
    lastAssistedFlight = computeCandidateAssistedFlightInput({
      rawInput: requestedInput,
      state: simulation.getState(),
      targetCenter: CANDIDATE_AI_RESEARCH_POSITION,
      planetRadius: CANDIDATE_PLANET_RADIUS_METERS,
    })
    return lastAssistedFlight.input
  }

  const stepFixed = (): void => {
    if (!input || !simulation || !navigation || !world) {
      throw new Error('Candidate Space fixed step ran before initialization.')
    }
    navigation.update()
    const state = simulation.stepFixed()
    lastAppliedInput = simulation.getLastAppliedInput()
    void state
  }

  const renderFrame = (deltaMs: number): void => {
    if (!simulation || !world || !ownedRenderer) {
      throw new Error('Candidate Space render ran before initialization.')
    }
    const state = simulation.getPresentationState(accumulatorMs / 1000)
    world.updateFloatingOrigin(state.position)
    const localState = localPresentationState(state)
    distance = Math.hypot(
      CANDIDATE_AI_RESEARCH_POSITION.x - state.position.x,
      CANDIDATE_AI_RESEARCH_POSITION.y - state.position.y,
      CANDIDATE_AI_RESEARCH_POSITION.z - state.position.z,
    )
    const viewport = dependencies.viewport()
    const cameraTarget = computeChaseCameraTarget({
      shipPositionMeters: state.position,
      shipVelocityMetersPerSecond: state.velocity,
      shipBasis: state.basis,
      tuning: CANDIDATE_CHASE_CAMERA_TUNING,
    })
    projectedDiameter = computeProjectedDiameterPx({
      radius: CANDIDATE_PLANET_RADIUS_METERS,
      distance: Math.max(Number.EPSILON, distance),
      verticalFovRadians: cameraTarget.fovDegrees * Math.PI / 180,
      viewportHeightPx: viewport.height,
    })
    lodPresentation = updatePlanetLodPresentation(lodPresentation, {
      projectedDiameterPx: projectedDiameter,
      incomingCoarseResident: true,
      deltaMs,
    })
    vehicleVisual = world.updateShip(
      localState,
      lastAppliedInput,
      deltaMs / 1000,
      elapsedMs / 1000,
      reducedMotion,
    )
    viewVisual = world.updateCamera(
      localState,
      lastAppliedInput,
      deltaMs / 1000,
      state.step * CANDIDATE_FLIGHT_FIXED_STEP_SECONDS,
      reducedMotion,
    )
    world.applyPlanetPresentation(lodPresentation, reducedMotion)
    world.updatePlanetRotation(deltaMs / 1000)
    world.render(ownedRenderer.renderer)
  }

  const advance = (milliseconds: number, publishFrame = true): void => {
    assertFiniteNonNegative('milliseconds', milliseconds)
    accumulatorMs += milliseconds
    elapsedMs += milliseconds
    if (accumulatorMs + 1e-9 >= FIXED_STEP_MS) {
      if (!input) throw new Error('Candidate Space input is unavailable.')
      rawManualInput = manualSteeringLatch.sample(
        copyInput(input.read()),
        Math.min(milliseconds / 1000, 0.25),
      )
    }
    while (accumulatorMs + 1e-9 >= FIXED_STEP_MS) {
      stepFixed()
      accumulatorMs -= FIXED_STEP_MS
    }
    if (Math.abs(accumulatorMs) < 1e-9) accumulatorMs = 0
    renderFrame(milliseconds)
    if (publishFrame) publish(false)
  }

  const stopRaf = (): void => {
    if (rafHandle === undefined) return
    const handle = rafHandle
    rafHandle = undefined
    dependencies.cancelAnimationFrame(handle)
  }

  const frame: FrameRequestCallback = (timestamp) => {
    if (status !== 'running') return
    try {
      const delta = lastRafTimestamp === undefined
        ? 0
        : Math.min(250, Math.max(0, timestamp - lastRafTimestamp))
      lastRafTimestamp = timestamp
      advance(delta)
      rafHandle = dependencies.requestAnimationFrame(frame)
    } catch (error) {
      status = 'error'
      message = `Candidate Space frame failed: ${safeMessage(error)}`
      rafHandle = undefined
      publish(true)
    }
  }

  const cleanup = (): unknown[] => {
    if (cleaned) return []
    cleaned = true
    const errors: unknown[] = []
    const attempt = (action: () => void): void => {
      try {
        action()
      } catch (error) {
        errors.push(error)
      }
    }
    abortController?.abort()
    attempt(stopRaf)
    if (clickBound && canvas) {
      attempt(() => canvas?.removeEventListener('click', handleCanvasClick))
      clickBound = false
    }
    if (resizeBound) {
      attempt(() => dependencies.resizeTarget.removeEventListener('resize', handleResize))
      resizeBound = false
    }
    attempt(() => input?.dispose())
    manualSteeringLatch.reset()
    attempt(() => navigation?.dispose())
    attempt(() => simulation?.dispose())
    for (const asset of assets.splice(0).reverse()) attempt(() => asset.dispose())
    attempt(() => world?.dispose())
    attempt(() => ownedRenderer?.dispose())
    if (canvas) attempt(() => dependencies.removeCanvas(options.mount, canvas!))
    canvasCount = 0
    return errors
  }

  const initialize = (): Promise<void> => {
    if (status === 'ready' || status === 'running') return Promise.resolve()
    if (status === 'initializing' && initialization) return initialization
    if (status === 'disposed') {
      return Promise.reject(new Error('Cannot initialize a disposed Candidate Space runtime.'))
    }
    if (status === 'error') {
      return Promise.reject(new Error(`Cannot retry failed Candidate Space runtime: ${message}`))
    }

    status = 'initializing'
    message = 'Checking strict WebGPU compatibility and loading candidate assets.'
    publish(true)
    initialization = (async () => {
      try {
        abortController = new AbortController()
        canvas = dependencies.createCanvas()
        canvas.className = 'candidate-space-runtime__canvas'
        canvas.tabIndex = 0
        canvas.setAttribute?.('aria-label', 'Atlas Deep Space Candidate S runtime')
        options.mount.replaceChildren(canvas)
        updateCanvasOwnership()

        ownedRenderer = await dependencies.createRenderer({
          canvas,
          navigator: options.navigator,
        })
        if (abortController.signal.aborted) throw createAbortError()

        const planetTextures = await dependencies.loadPlanetTextures(abortController.signal)
        if (abortController.signal.aborted) {
          planetTextures.dispose()
          throw createAbortError()
        }
        try {
          world = dependencies.createWorld(planetTextures)
        } catch (error) {
          planetTextures.dispose()
          throw error
        }
        input = dependencies.createInput(canvas)
        input.setReducedMotion(reducedMotion)
        input.start()
        simulation = new CandidateFlightSimulation({
          input: { read: effectiveInput },
          tuning: {
            mainThrust: 18_000,
            strafeThrust: 60_000,
            torque: 48,
            linearDamping: 0.03,
            angularDamping: 8,
            brakeForce: 4,
            mass: 1,
            angularInertia: 1,
            boostMultiplier: 3,
          },
          exclusionSphere: {
            center: CANDIDATE_AI_RESEARCH_POSITION,
            radius: CANDIDATE_PLANET_RADIUS_METERS,
            clearance: 25,
          },
        })
        navigation = new NavigationSystem({
          initialIntent: {
            version: LAUNCH_INTENT_VERSION,
            mode: 'targeted',
            targetId: 'ai-research',
            autopilot: true,
            source: 'orbit-hub',
          },
          tuning: NAVIGATION_TUNING,
          targetSamples: { sample: targetSample },
          manualInput: { getLastAppliedInput: () => rawManualInput },
        })

        const pendingAssets = [
          { slot: 'ship' as const, url: SHIP_ASSET_URL },
          { slot: 'station' as const, url: STATION_ASSET_URL },
        ].map(async ({ slot, url }) => {
          let asset: CandidateSpaceAsset
          try {
            asset = await dependencies.loadAsset({
              url,
              signal: abortController!.signal,
            })
          } catch (error) {
            abortController!.abort()
            throw error
          }
          if (abortController!.signal.aborted) {
            asset.dispose()
            throw createAbortError()
          }
          assets.push(asset)
          return { slot, asset }
        })
        const settled = await Promise.allSettled(pendingAssets)
        const failed = settled.find(
          (result): result is PromiseRejectedResult => result.status === 'rejected',
        )
        if (failed) {
          abortController.abort()
          throw failed.reason
        }
        for (const result of settled) {
          if (result.status === 'fulfilled') {
            world.attachAsset(result.value.slot, result.value.asset)
          }
        }

        resize()
        renderFrame(0)
        dependencies.resizeTarget.addEventListener('resize', handleResize)
        resizeBound = true
        if (typeof canvas.addEventListener === 'function') {
          canvas.addEventListener('click', handleCanvasClick)
          clickBound = true
        }
        status = 'ready'
        message = 'Strict WebGPU candidate ready; AI Research autopilot selected.'
        publish(true)
      } catch (error) {
        const cleanupErrors = cleanup()
        const disposedDuringInitialization = (): boolean => status === 'disposed'
        if (!disposedDuringInitialization()) {
          status = 'error'
          message = `Candidate Space initialization failed: ${safeMessage(error)}`
          publish(true)
        }
        if (cleanupErrors.length > 0) {
          throw new AggregateError(
            [error, ...cleanupErrors],
            'Candidate Space initialization and cleanup failed.',
          )
        }
        throw error
      }
    })()
    return initialization
  }

  const mutateNavigation = (action: () => void): void => {
    assertOperational('change navigation')
    action()
    message = 'Candidate Space navigation updated.'
    publish(true)
  }

  return Object.freeze({
    initialize,
    start() {
      assertOperational('start')
      if (status === 'running') return
      status = 'running'
      message = 'Candidate Space flight loop is running.'
      lastRafTimestamp = undefined
      publish(true)
      rafHandle = dependencies.requestAnimationFrame(frame)
    },
    advanceTime(milliseconds) {
      assertOperational('advance time')
      advance(milliseconds)
    },
    renderText() {
      return JSON.stringify({
        schemaVersion: 'atlas-deep-space-candidate-runtime/v1',
        runtime: getSnapshot(),
      })
    },
    getSnapshot,
    subscribe(listener) {
      if (typeof listener !== 'function') {
        throw new TypeError('Candidate Space listener must be a function.')
      }
      if (status === 'disposed') {
        throw new Error('Cannot subscribe to a disposed Candidate Space runtime.')
      }
      try {
        listener(getSnapshot())
      } catch {
        // Initial publication follows the same observational contract as
        // subsequent frame and navigation publications.
      }
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    requestPointerLock() {
      assertOperational('request pointer lock')
      if (!input) return Promise.reject(new Error('Candidate Space input is unavailable.'))
      return input.requestPointerLock()
    },
    selectAiResearch() {
      mutateNavigation(() => navigation!.selectTarget('ai-research'))
    },
    resumeAutopilot() {
      mutateNavigation(() => {
        manualSteeringLatch.reset()
        rawManualInput = NEUTRAL_INPUT
        navigation!.resumeAutopilot()
      })
    },
    setManual() {
      mutateNavigation(() => {
        const selected = navigation!.getSnapshot().state.selectedTargetId
        if (selected !== null) navigation!.selectTarget(selected)
      })
    },
    dispose() {
      if (status === 'disposed') return
      status = 'disposed'
      message = 'Candidate Space runtime disposed.'
      const errors = cleanup()
      listeners.clear()
      if (errors.length === 1) throw errors[0]
      if (errors.length > 1) {
        throw new AggregateError(errors, 'Candidate Space cleanup failed.')
      }
    },
  })
}
