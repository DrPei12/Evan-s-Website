import {
  AdditiveBlending,
  ConeGeometry,
  DoubleSide,
  Group,
  Material,
  Mesh,
  MeshBasicNodeMaterial,
  Object3D,
  PropertyBinding,
  SphereGeometry,
} from 'three/webgpu'

import type { FlightInput } from '../../../../src/lib/knowledge-space/inputMapping.ts'
import type { CandidateFlightState } from './candidateFlightSimulation.ts'

const AUTHORED_FORWARD_CORRECTION_RADIANS = Math.PI / 2
const MAX_VISUAL_BANK_RADIANS = 0.065
const MAX_VISUAL_PITCH_RADIANS = 0.045
const MAX_ENGINE_GIMBAL_PITCH_RADIANS = 0.055
const MAX_ENGINE_GIMBAL_YAW_RADIANS = 0.04
const MAX_AIRBRAKE_RADIANS = 0.48
const VISUAL_RESPONSE_PER_SECOND = 7
const SPEED_FOR_MAXIMUM_EFFECT_METERS_PER_SECOND = 500_000

const NOZZLE_NAMES = Object.freeze([
  'Hero.Nozzle.Top',
  'Hero.Nozzle.Bottom',
  'Hero.Nozzle.Port',
  'Hero.Nozzle.Starboard',
] as const)

const ATTITUDE_POD_NAMES = Object.freeze([
  'Hero.AttitudePod.Front.Port',
  'Hero.AttitudePod.Front.Starboard',
  'Hero.AttitudePod.Rear.Port',
  'Hero.AttitudePod.Rear.Starboard',
] as const)

const ENERGY_CELL_NAMES = Object.freeze([
  'Hero.Derivative.cellsEnergy.003',
  'Hero.Derivative.cellsEnergy.004',
  'Hero.Derivative.cellsEnergy.005',
] as const)

const REQUIRED_RIG_NODES = Object.freeze([
  'Ship.Motion',
  'Ship.Visual',
  'Hero.Hull.Detail',
  'Hero.Canopy',
  'Hero.EngineGimbal.Center',
  'Hero.Propulsion.Cluster',
  'Hero.BoostAnchor',
  ...NOZZLE_NAMES,
  ...ATTITUDE_POD_NAMES,
  ...ENERGY_CELL_NAMES,
  'Hero.Airbrake.Top',
  'Hero.Airbrake.Bottom',
  'Hero.Sensor',
  'Hero.ReactorCore',
  'Hero.ReactorGlowRing',
  'Hero.NavLight.Port',
  'Hero.NavLight.Starboard',
  'Hero.RCS.Left',
  'Hero.RCS.Right',
])

export type CandidateShipVisualFrame = Readonly<{
  state: CandidateFlightState
  input: FlightInput
  deltaSeconds: number
  elapsedSeconds: number
  reducedMotion: boolean
}>

export type CandidateShipVisualSnapshot = Readonly<{
  visualBankRadians: number
  visualPitchRadians: number
  propulsionGimbalPitchRadians: number
  propulsionGimbalYawRadians: number
  airbrakeDeployment: number
  engineIntensity: number
  plumeLength: number
  boostPlumeLength: number
  speedRatio: number
  reactorEnergySequence: number
  attitudePodDeflection: number
  energyCellPulse: number
  sensorFocus: number
}>

export type CandidateShipVisual = Readonly<{
  root: Group
  modelRoot: Group
  rigNodes: ReadonlyMap<string, Object3D>
  effects: Readonly<{
    mainPlumes: readonly Group[]
    boostPlume: Group
  }>
  update: (frame: CandidateShipVisualFrame) => CandidateShipVisualSnapshot
  dispose: () => void
}>

type NodeBaseline = Readonly<{
  rotationX: number
  rotationY: number
  rotationZ: number
  scaleX: number
  scaleY: number
  scaleZ: number
}>

function canonicalNumber(value: number): number {
  return value === 0 ? 0 : value
}

function assertFiniteUnit(name: string, value: number): void {
  if (!Number.isFinite(value) || value < -1 || value > 1) {
    throw new RangeError(`${name} must be finite and between -1 and 1`)
  }
}

function assertFrame(frame: CandidateShipVisualFrame): void {
  if (!Number.isFinite(frame.deltaSeconds) || frame.deltaSeconds < 0) {
    throw new RangeError('deltaSeconds must be finite and non-negative')
  }
  if (!Number.isFinite(frame.elapsedSeconds) || frame.elapsedSeconds < 0) {
    throw new RangeError('elapsedSeconds must be finite and non-negative')
  }
  if (typeof frame.reducedMotion !== 'boolean') {
    throw new TypeError('reducedMotion must be a boolean')
  }
  for (const [name, value] of Object.entries(frame.input)) {
    assertFiniteUnit(`input.${name}`, value)
  }
}

function responseAlpha(deltaSeconds: number, response = VISUAL_RESPONSE_PER_SECOND): number {
  return 1 - Math.exp(-response * deltaSeconds)
}

function collectRigNodes(assetRoot: Object3D): Map<string, Object3D> {
  const nodes = new Map<string, Object3D>()
  for (const name of REQUIRED_RIG_NODES) {
    const node = assetRoot.getObjectByName(name)
      ?? assetRoot.getObjectByName(PropertyBinding.sanitizeNodeName(name))
    if (node === undefined) {
      throw new Error(`Candidate ship rig is missing required node ${name}.`)
    }
    nodes.set(name, node)
  }
  return nodes
}

function createMainPlume(name: string): Group {
  const group = new Group()
  group.name = name
  // Every Bruno-derived propulsion anchor exposes local -X as its exhaust axis.
  group.rotation.z = Math.PI / 2
  group.visible = false
  group.renderOrder = 4

  const outerMaterial = new MeshBasicNodeMaterial({
    color: 0x4fc8e8,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  })
  outerMaterial.userData.materialSource = 'procedural-candidate-flight-effect'
  const outer = new Mesh(new ConeGeometry(0.12, 1.05, 32, 1, true), outerMaterial)
  outer.name = `${name}-outer`
  outer.position.y = 0.58

  const coreMaterial = new MeshBasicNodeMaterial({
    color: 0xf1fdff,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  })
  coreMaterial.userData.materialSource = 'procedural-candidate-flight-effect'
  const core = new Mesh(new ConeGeometry(0.045, 0.72, 24, 1, true), coreMaterial)
  core.name = `${name}-core`
  core.position.y = 0.4

  const haloMaterial = new MeshBasicNodeMaterial({
    color: 0x9ef2ff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: AdditiveBlending,
  })
  haloMaterial.userData.materialSource = 'procedural-candidate-flight-effect'
  const halo = new Mesh(new SphereGeometry(0.16, 20, 12), haloMaterial)
  halo.name = `${name}-halo`

  group.add(outer, core, halo)
  return group
}

function forEachMaterial(node: Object3D, visit: (material: Material) => void): void {
  node.traverse((child) => {
    const material = (child as Mesh).material
    if (material === undefined) return
    for (const item of Array.isArray(material) ? material : [material]) visit(item)
  })
}

export function createCandidateShipVisual(assetRoot: Object3D): CandidateShipVisual {
  if (!(assetRoot instanceof Object3D)) {
    throw new TypeError('Candidate ship visual requires a Three Object3D asset root.')
  }

  const rigNodes = collectRigNodes(assetRoot)
  const baselines = new Map<string, NodeBaseline>()
  for (const [name, node] of rigNodes) {
    baselines.set(name, Object.freeze({
      rotationX: node.rotation.x,
      rotationY: node.rotation.y,
      rotationZ: node.rotation.z,
      scaleX: node.scale.x,
      scaleY: node.scale.y,
      scaleZ: node.scale.z,
    }))
  }

  const root = new Group()
  root.name = 'candidate-ship-authoritative-root'
  const motionRoot = new Group()
  motionRoot.name = 'candidate-ship-visual-motion'
  const modelRoot = new Group()
  modelRoot.name = 'candidate-ship-authored-axis-adapter'
  modelRoot.rotation.y = AUTHORED_FORWARD_CORRECTION_RADIANS
  root.add(motionRoot)
  motionRoot.add(modelRoot)
  modelRoot.add(assetRoot)

  const plumeLabels = ['top', 'bottom', 'port', 'starboard'] as const
  const mainPlumes = Object.freeze(plumeLabels.map((label, index) => {
    const plume = createMainPlume(`candidate-main-plume-${label}`)
    rigNodes.get(NOZZLE_NAMES[index]!)!.add(plume)
    return plume
  }))
  const boostPlume = createMainPlume('candidate-boost-plume-central')
  boostPlume.scale.setScalar(1.7)
  rigNodes.get('Hero.BoostAnchor')!.add(boostPlume)

  const ownedGeometries: Array<ConeGeometry | SphereGeometry> = []
  const ownedMaterials: MeshBasicNodeMaterial[] = []
  for (const plume of [...mainPlumes, boostPlume]) {
    plume.traverse((child) => {
      if (!(child instanceof Mesh)) return
      ownedGeometries.push(child.geometry as ConeGeometry | SphereGeometry)
      ownedMaterials.push(child.material as MeshBasicNodeMaterial)
    })
  }
  const effects = Object.freeze({ mainPlumes, boostPlume })

  let disposed = false
  let visualBankRadians = 0
  let visualPitchRadians = 0
  let propulsionGimbalPitchRadians = 0
  let propulsionGimbalYawRadians = 0
  let airbrakeDeployment = 0
  let smoothedThrust = 0
  let smoothedBoost = 0

  const update = (frame: CandidateShipVisualFrame): CandidateShipVisualSnapshot => {
    if (disposed) throw new Error('Candidate ship visual is disposed.')
    assertFrame(frame)

    root.position.set(frame.state.position.x, frame.state.position.y, frame.state.position.z)
    root.quaternion.set(
      frame.state.orientation.x,
      frame.state.orientation.y,
      frame.state.orientation.z,
      frame.state.orientation.w,
    )

    const speed = Math.hypot(
      frame.state.velocity.x,
      frame.state.velocity.y,
      frame.state.velocity.z,
    )
    const speedRatio = Math.min(1, speed / SPEED_FOR_MAXIMUM_EFFECT_METERS_PER_SECOND)
    const alpha = responseAlpha(frame.deltaSeconds)
    const motionScale = frame.reducedMotion ? 0.32 : 1
    const targetBank = -frame.input.yaw * MAX_VISUAL_BANK_RADIANS * motionScale
    const targetPitch = (
      frame.input.pitch * MAX_VISUAL_PITCH_RADIANS
      - frame.input.strafeY * MAX_VISUAL_PITCH_RADIANS * 0.25
    ) * motionScale
    const targetGimbalPitch = frame.input.pitch
      * MAX_ENGINE_GIMBAL_PITCH_RADIANS
      * motionScale
    const targetGimbalYaw = frame.input.yaw
      * MAX_ENGINE_GIMBAL_YAW_RADIANS
      * motionScale

    visualBankRadians += (targetBank - visualBankRadians) * alpha
    visualPitchRadians += (targetPitch - visualPitchRadians) * alpha
    propulsionGimbalPitchRadians += (
      targetGimbalPitch - propulsionGimbalPitchRadians
    ) * alpha
    propulsionGimbalYawRadians += (
      targetGimbalYaw - propulsionGimbalYawRadians
    ) * alpha
    airbrakeDeployment += (
      frame.input.brake - airbrakeDeployment
    ) * responseAlpha(frame.deltaSeconds, 10)
    smoothedThrust += (
      Math.max(0, frame.input.thrust) - smoothedThrust
    ) * responseAlpha(frame.deltaSeconds, 7)
    smoothedBoost += (
      frame.input.boost - smoothedBoost
    ) * responseAlpha(frame.deltaSeconds, 6)

    motionRoot.rotation.z = visualBankRadians
    motionRoot.rotation.x = visualPitchRadians
    const gimbal = rigNodes.get('Hero.EngineGimbal.Center')!
    const gimbalBaseline = baselines.get('Hero.EngineGimbal.Center')!
    gimbal.rotation.y = gimbalBaseline.rotationY + propulsionGimbalPitchRadians
    gimbal.rotation.z = gimbalBaseline.rotationZ + propulsionGimbalYawRadians

    const topAirbrake = rigNodes.get('Hero.Airbrake.Top')!
    const bottomAirbrake = rigNodes.get('Hero.Airbrake.Bottom')!
    topAirbrake.rotation.z = baselines.get('Hero.Airbrake.Top')!.rotationZ
      + airbrakeDeployment * MAX_AIRBRAKE_RADIANS
    bottomAirbrake.rotation.z = baselines.get('Hero.Airbrake.Bottom')!.rotationZ
      - airbrakeDeployment * MAX_AIRBRAKE_RADIANS

    const effectiveThrust = frame.input.brake > 0.05 ? 0 : smoothedThrust
    const boost = effectiveThrust > 0 ? smoothedBoost : 0
    const normalThrust = effectiveThrust * (1 - boost * 0.78)
    const plumeLength = normalThrust === 0
      ? 0
      : normalThrust * (0.88 + speedRatio * 0.48)
    const boostPlumeLength = boost === 0
      ? 0
      : boost * (1.55 + speedRatio * 1.1)
    const engineIntensity = Math.min(
      5,
      0.55 + effectiveThrust * 2.2 + boost * 1.8,
    )
    for (const plume of mainPlumes) {
      plume.visible = plumeLength > 0.01
      plume.scale.set(
        0.68 + normalThrust * 0.28,
        Math.max(0.001, plumeLength),
        0.68 + normalThrust * 0.28,
      )
    }
    boostPlume.visible = boostPlumeLength > 0.01
    boostPlume.scale.set(
      1.15 + boost * 0.45,
      Math.max(0.001, boostPlumeLength),
      1.15 + boost * 0.45,
    )

    const reactorEnergySequence = Math.max(smoothedThrust * 0.45, smoothedBoost)
    for (const name of ['Hero.ReactorCore', 'Hero.ReactorGlowRing']) {
      const node = rigNodes.get(name)!
      const baseline = baselines.get(name)!
      const amount = name === 'Hero.ReactorCore' ? 0.18 : 0.12
      const scale = 1 + reactorEnergySequence * amount
      node.scale.set(
        baseline.scaleX * scale,
        baseline.scaleY * scale,
        baseline.scaleZ * scale,
      )
      forEachMaterial(node, (material) => {
        const emissive = material as Material & { emissiveIntensity?: number }
        if ('emissiveIntensity' in emissive) {
          emissive.emissiveIntensity = 0.8 + reactorEnergySequence * 4.2
        }
      })
    }

    const attitudePodDeflection = Math.min(
      1,
      Math.hypot(frame.input.yaw, frame.input.pitch, frame.input.strafeX),
    ) * 0.16 * motionScale
    for (const [index, name] of ATTITUDE_POD_NAMES.entries()) {
      const node = rigNodes.get(name)!
      const baseline = baselines.get(name)!
      const isFront = index < 2 ? 1 : -1
      const isStarboard = index % 2 === 1 ? 1 : -1
      node.rotation.y = baseline.rotationY
        + frame.input.yaw * attitudePodDeflection * isFront
      node.rotation.z = baseline.rotationZ
        + (frame.input.pitch + frame.input.strafeX * isStarboard)
          * attitudePodDeflection
    }

    let energyCellPulse = 0
    for (const [index, name] of ENERGY_CELL_NAMES.entries()) {
      const node = rigNodes.get(name)!
      const baseline = baselines.get(name)!
      const phase = frame.elapsedSeconds * 3.4 - index * 0.72
      const pulse = reactorEnergySequence === 0
        ? 0
        : reactorEnergySequence * (0.76 + Math.sin(phase) * 0.24)
      energyCellPulse = Math.max(energyCellPulse, pulse)
      node.scale.set(
        baseline.scaleX * (1 + pulse * 0.11),
        baseline.scaleY * (1 + pulse * 0.04),
        baseline.scaleZ * (1 + pulse * 0.11),
      )
      forEachMaterial(node, (material) => {
        const emissive = material as Material & { emissiveIntensity?: number }
        if ('emissiveIntensity' in emissive) {
          emissive.emissiveIntensity = 0.65 + pulse * 3.4
        }
      })
    }

    const sensorFocus = Math.min(
      1,
      Math.abs(frame.input.yaw) * 0.8
        + Math.abs(frame.input.pitch) * 0.35
        + smoothedBoost * 0.25,
    )
    const sensor = rigNodes.get('Hero.Sensor')!
    sensor.rotation.x = baselines.get('Hero.Sensor')!.rotationX
      + sensorFocus * 0.18 * motionScale

    const attitudeJetDemand = frame.input.yaw + frame.input.roll * 0.35
    rigNodes.get('Hero.RCS.Left')!.visible = attitudeJetDemand > 0.05
    rigNodes.get('Hero.RCS.Right')!.visible = attitudeJetDemand < -0.05

    return Object.freeze({
      visualBankRadians: canonicalNumber(visualBankRadians),
      visualPitchRadians: canonicalNumber(visualPitchRadians),
      propulsionGimbalPitchRadians: canonicalNumber(propulsionGimbalPitchRadians),
      propulsionGimbalYawRadians: canonicalNumber(propulsionGimbalYawRadians),
      airbrakeDeployment: canonicalNumber(airbrakeDeployment),
      engineIntensity: canonicalNumber(engineIntensity),
      plumeLength: canonicalNumber(plumeLength),
      boostPlumeLength: canonicalNumber(boostPlumeLength),
      speedRatio: canonicalNumber(speedRatio),
      reactorEnergySequence: canonicalNumber(reactorEnergySequence),
      attitudePodDeflection: canonicalNumber(attitudePodDeflection),
      energyCellPulse: canonicalNumber(energyCellPulse),
      sensorFocus: canonicalNumber(sensorFocus),
    })
  }

  const dispose = (): void => {
    if (disposed) return
    disposed = true
    for (const plume of mainPlumes) plume.removeFromParent()
    boostPlume.removeFromParent()
    for (const geometry of ownedGeometries) geometry.dispose()
    for (const material of ownedMaterials) material.dispose()
    assetRoot.removeFromParent()
    root.clear()
  }

  return Object.freeze({
    root,
    modelRoot,
    rigNodes,
    effects,
    update,
    dispose,
  })
}
