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
  Vector3,
} from 'three/webgpu'

import type { FlightInput } from '../../../../src/lib/knowledge-space/inputMapping.ts'
import type { CandidateFlightState } from './candidateFlightSimulation.ts'

const AUTHORED_FORWARD_CORRECTION_RADIANS = Math.PI / 2
const MAX_VISUAL_BANK_RADIANS = 0.24
const MAX_VISUAL_PITCH_RADIANS = 0.12
const MAX_WING_SWEEP_RADIANS = 0.18
const MAX_ENGINE_GIMBAL_PITCH_RADIANS = 0.09
const MAX_ENGINE_GIMBAL_YAW_RADIANS = 0.065
const VISUAL_RESPONSE_PER_SECOND = 8
const SPEED_FOR_MAXIMUM_EFFECT_METERS_PER_SECOND = 500_000

const REQUIRED_RIG_NODES = Object.freeze([
  'Hull',
  'Canopy',
  'Wing.Left',
  'Wing.Right',
  'Engine.Main.Left',
  'Engine.Main.Right',
  'Hero.EngineCore.Left',
  'Hero.EngineCore.Right',
  'Hero.EngineGimbal.Left',
  'Hero.EngineGimbal.Right',
  'Hero.NozzleRing.Left',
  'Hero.NozzleRing.Right',
  'Hero.Wingtip.Left',
  'Hero.Wingtip.Right',
  'Hero.CanopyFrame.Center',
  'Hero.Sensor.Array',
  ...Array.from(
    { length: 6 },
    (_, index) => `Hero.SensorIris.${String(index).padStart(2, '0')}`,
  ),
  'Hero.ReactorCore',
  ...Array.from(
    { length: 6 },
    (_, index) => `Hero.ReactorCell.${String(index).padStart(2, '0')}`,
  ),
  'RCS.Pitch.Down',
  'RCS.Pitch.Up',
  'RCS.Roll.Left',
  'RCS.Roll.Right',
  'RCS.Yaw.Left',
  'RCS.Yaw.Right',
  ...Array.from(
    { length: 11 },
    (_, index) => `Hull.DorsalPlate.${String(index).padStart(2, '0')}`,
  ),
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
  wingSweepRadians: number
  airbrakeDeployment: number
  engineIntensity: number
  plumeLength: number
  boostPlumeLength: number
  speedRatio: number
  reactorEnergySequence: number
  sensorIrisDeployment: number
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
  positionZ: number
  scaleX: number
  scaleY: number
  scaleZ: number
}>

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
  group.rotation.z = Math.PI / 2
  group.visible = false
  group.renderOrder = 4

  const outerMaterial = new MeshBasicNodeMaterial({
    color: 0x65e9ff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  })
  outerMaterial.userData.materialSource = 'procedural-candidate-flight-effect'
  const outer = new Mesh(new ConeGeometry(0.58, 3.8, 32, 1, true), outerMaterial)
  outer.name = `${name}-outer`
  outer.position.y = 2.25

  const coreMaterial = new MeshBasicNodeMaterial({
    color: 0xe8fbff,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  })
  coreMaterial.userData.materialSource = 'procedural-candidate-flight-effect'
  const core = new Mesh(new ConeGeometry(0.23, 2.35, 24, 1, true), coreMaterial)
  core.name = `${name}-core`
  core.position.y = 1.42

  const haloMaterial = new MeshBasicNodeMaterial({
    color: 0x9cf4ff,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    blending: AdditiveBlending,
  })
  haloMaterial.userData.materialSource = 'procedural-candidate-flight-effect'
  const halo = new Mesh(new SphereGeometry(0.52, 20, 12), haloMaterial)
  halo.name = `${name}-nozzle-halo`

  group.add(outer, core, halo)
  return group
}

function forEachMaterial(node: Object3D, visit: (material: Material) => void): void {
  node.traverse((child) => {
    const material = (child as Mesh).material
    if (material === undefined) return
    const materials = Array.isArray(material) ? material : [material]
    for (const item of materials) visit(item)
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
      positionZ: node.position.z,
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

  const mainPlumes = Object.freeze([
    createMainPlume('candidate-main-plume-left'),
    createMainPlume('candidate-main-plume-right'),
  ])
  const boostPlume = createMainPlume('candidate-boost-plume-central')
  assetRoot.updateMatrixWorld(true)
  const plumeAnchor = new Vector3()
  for (const [index, label] of ['Left', 'Right'].entries()) {
    const gimbal = rigNodes.get(`Hero.EngineGimbal.${label}`)!
    rigNodes.get(`Hero.EngineCore.${label}`)!.getWorldPosition(plumeAnchor)
    gimbal.worldToLocal(plumeAnchor)
    mainPlumes[index]!.position.copy(plumeAnchor)
    gimbal.add(mainPlumes[index]!)
  }
  rigNodes.get('Hero.ReactorCore')!.getWorldPosition(plumeAnchor)
  assetRoot.worldToLocal(plumeAnchor)
  boostPlume.position.copy(plumeAnchor)
  assetRoot.add(boostPlume)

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
  const rcsNodes = Object.freeze({
    pitchDown: rigNodes.get('RCS.Pitch.Down')!,
    pitchUp: rigNodes.get('RCS.Pitch.Up')!,
    rollLeft: rigNodes.get('RCS.Roll.Left')!,
    rollRight: rigNodes.get('RCS.Roll.Right')!,
    yawLeft: rigNodes.get('RCS.Yaw.Left')!,
    yawRight: rigNodes.get('RCS.Yaw.Right')!,
  })

  let disposed = false
  let visualBankRadians = 0
  let visualPitchRadians = 0
  let wingSweepRadians = 0
  let airbrakeDeployment = 0
  let smoothedThrust = 0
  let smoothedBoost = 0

  const update = (frame: CandidateShipVisualFrame): CandidateShipVisualSnapshot => {
    if (disposed) throw new Error('Candidate ship visual is disposed.')
    assertFrame(frame)

    root.position.set(
      frame.state.position.x,
      frame.state.position.y,
      frame.state.position.z,
    )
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
    const motionScale = frame.reducedMotion ? 0.35 : 1
    const targetBank = -frame.input.yaw * MAX_VISUAL_BANK_RADIANS * motionScale
    const targetPitch = (
      frame.input.pitch * MAX_VISUAL_PITCH_RADIANS
      - frame.input.strafeY * MAX_VISUAL_PITCH_RADIANS * 0.35
    ) * motionScale
    const targetWingSweep = (
      speedRatio * MAX_WING_SWEEP_RADIANS
      + Math.max(0, frame.input.thrust) * MAX_WING_SWEEP_RADIANS * 0.35
      + frame.input.brake * MAX_WING_SWEEP_RADIANS * 0.55
    ) * motionScale

    visualBankRadians += (targetBank - visualBankRadians) * alpha
    visualPitchRadians += (targetPitch - visualPitchRadians) * alpha
    wingSweepRadians += (targetWingSweep - wingSweepRadians) * alpha
    airbrakeDeployment += (frame.input.brake - airbrakeDeployment) * responseAlpha(
      frame.deltaSeconds,
      10,
    )
    smoothedThrust += (
      Math.max(0, frame.input.thrust) - smoothedThrust
    ) * responseAlpha(frame.deltaSeconds, 7)
    smoothedBoost += (
      frame.input.boost - smoothedBoost
    ) * responseAlpha(frame.deltaSeconds, 5)

    motionRoot.rotation.z = visualBankRadians
    motionRoot.rotation.x = visualPitchRadians

    const leftWing = rigNodes.get('Wing.Left')!
    const rightWing = rigNodes.get('Wing.Right')!
    leftWing.rotation.z = baselines.get('Wing.Left')!.rotationZ + wingSweepRadians
    rightWing.rotation.z = baselines.get('Wing.Right')!.rotationZ - wingSweepRadians

    for (const label of ['Left', 'Right']) {
      const name = `Hero.EngineGimbal.${label}`
      const gimbal = rigNodes.get(name)!
      const baseline = baselines.get(name)!
      const targetGimbalPitch = baseline.rotationY
        + frame.input.pitch * MAX_ENGINE_GIMBAL_PITCH_RADIANS * motionScale
      const targetGimbalYaw = baseline.rotationZ
        + frame.input.yaw * MAX_ENGINE_GIMBAL_YAW_RADIANS * motionScale
      gimbal.rotation.y += (targetGimbalPitch - gimbal.rotation.y) * alpha
      gimbal.rotation.z += (targetGimbalYaw - gimbal.rotation.z) * alpha
    }

    for (let index = 0; index < 11; index += 1) {
      const name = `Hull.DorsalPlate.${String(index).padStart(2, '0')}`
      const plate = rigNodes.get(name)!
      const sequence = (index + 1) / 11
      plate.position.z = baselines.get(name)!.positionZ
        + airbrakeDeployment * sequence * 0.42
      plate.rotation.y = baselines.get(name)!.rotationY
        + airbrakeDeployment * sequence * 0.08
    }

    const thrust = frame.input.brake > 0.05 ? 0 : Math.max(0, frame.input.thrust)
    const deterministicPulse = 1
    const plumeLength = thrust === 0
      ? 0
      : thrust * (0.72 + speedRatio * 0.72) * deterministicPulse
    const boost = thrust > 0 ? frame.input.boost : 0
    const boostPlumeLength = boost === 0
      ? 0
      : (1.8 + speedRatio * 1.7) * boost
    const engineIntensity = 0.55 + thrust * (1.25 + speedRatio * 0.8) + boost * 1.35
    for (const plume of mainPlumes) {
      plume.visible = plumeLength > 0.01
      plume.scale.set(
        0.68 + thrust * 0.42,
        Math.max(0.001, plumeLength),
        0.68 + thrust * 0.42,
      )
    }
    boostPlume.visible = boostPlumeLength > 0.01
    boostPlume.scale.set(
      1.45 + boost * 0.65,
      Math.max(0.001, boostPlumeLength),
      1.45 + boost * 0.65,
    )
    for (const name of [
      'Engine.Main.Left',
      'Engine.Main.Right',
      'Hero.EngineCore.Left',
      'Hero.EngineCore.Right',
    ]) {
      forEachMaterial(rigNodes.get(name)!, (material) => {
        const emissiveMaterial = material as Material & { emissiveIntensity?: number }
        if ('emissiveIntensity' in emissiveMaterial) {
          emissiveMaterial.emissiveIntensity = engineIntensity
        }
      })
    }
    forEachMaterial(rigNodes.get('Hero.ReactorCore')!, (material) => {
      const emissiveMaterial = material as Material & { emissiveIntensity?: number }
      if ('emissiveIntensity' in emissiveMaterial) {
        emissiveMaterial.emissiveIntensity = 0.85 + boost * 3.2
      }
    })

    const reactorEnergySequence = Math.max(
      smoothedThrust * 0.35,
      smoothedBoost,
    )
    for (let index = 0; index < 6; index += 1) {
      const name = `Hero.ReactorCell.${String(index).padStart(2, '0')}`
      const cell = rigNodes.get(name)!
      const baseline = baselines.get(name)!
      const phase = frame.elapsedSeconds * (1.4 + smoothedBoost * 2.4)
        - index * 0.34
      const charge = Math.max(0, Math.sin(phase)) * reactorEnergySequence
      const scale = 0.72 + charge * 0.48
      cell.scale.set(
        baseline.scaleX * (0.9 + charge * 0.2),
        baseline.scaleY * scale,
        baseline.scaleZ * scale,
      )
      forEachMaterial(cell, (material) => {
        const emissiveMaterial = material as Material & { emissiveIntensity?: number }
        if ('emissiveIntensity' in emissiveMaterial) {
          emissiveMaterial.emissiveIntensity = 0.75 + charge * 3.1
        }
      })
    }

    const sensorIrisDeployment = Math.min(
      1,
      Math.abs(frame.input.yaw) * 0.72
        + Math.abs(frame.input.pitch) * 0.46
        + smoothedBoost * 0.35,
    )
    for (let index = 0; index < 6; index += 1) {
      const name = `Hero.SensorIris.${String(index).padStart(2, '0')}`
      const iris = rigNodes.get(name)!
      const baseline = baselines.get(name)!
      const direction = index % 2 === 0 ? 1 : -1
      iris.rotation.x = baseline.rotationX
        + direction * sensorIrisDeployment * 0.22
      iris.position.z = baseline.positionZ
        + Math.sin(index * Math.PI / 3) * sensorIrisDeployment * 0.12
    }

    rcsNodes.pitchDown.visible = frame.input.pitch > 0.05
    rcsNodes.pitchUp.visible = frame.input.pitch < -0.05
    rcsNodes.rollLeft.visible = frame.input.roll > 0.05
    rcsNodes.rollRight.visible = frame.input.roll < -0.05
    rcsNodes.yawLeft.visible = frame.input.yaw > 0.05
    rcsNodes.yawRight.visible = frame.input.yaw < -0.05

    return Object.freeze({
      visualBankRadians: visualBankRadians === 0 ? 0 : visualBankRadians,
      visualPitchRadians: visualPitchRadians === 0 ? 0 : visualPitchRadians,
      wingSweepRadians: wingSweepRadians === 0 ? 0 : wingSweepRadians,
      airbrakeDeployment: airbrakeDeployment === 0 ? 0 : airbrakeDeployment,
      engineIntensity: engineIntensity === 0 ? 0 : engineIntensity,
      plumeLength: plumeLength === 0 ? 0 : plumeLength,
      boostPlumeLength: boostPlumeLength === 0 ? 0 : boostPlumeLength,
      speedRatio: speedRatio === 0 ? 0 : speedRatio,
      reactorEnergySequence:
        reactorEnergySequence === 0 ? 0 : reactorEnergySequence,
      sensorIrisDeployment:
        sensorIrisDeployment === 0 ? 0 : sensorIrisDeployment,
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
