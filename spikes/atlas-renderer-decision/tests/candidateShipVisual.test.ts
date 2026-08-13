import assert from 'node:assert/strict'
import test from 'node:test'

import {
  BoxGeometry,
  AmbientLight,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PointLight,
  type Object3D,
  PropertyBinding,
  Vector3,
} from 'three/webgpu'

import type { FlightInput } from '../../../src/lib/knowledge-space/inputMapping.ts'
import type { CandidateFlightState } from '../src/space/candidateFlightSimulation.ts'
import {
  createCandidateShipVisual,
  type CandidateShipVisualFrame,
} from '../src/space/candidateShipVisual.ts'
import { createCandidateSpaceWorld } from '../src/space/candidateSpaceRuntime.ts'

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

function state(speed = 0): CandidateFlightState {
  return Object.freeze({
    step: 120,
    position: Object.freeze({ x: 12, y: -4, z: -80 }),
    velocity: Object.freeze({ x: 0, y: 0, z: -speed }),
    orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    angularVelocity: Object.freeze({ x: 0, y: 0, z: 0 }),
    basis: Object.freeze({
      right: Object.freeze({ x: 1, y: 0, z: 0 }),
      up: Object.freeze({ x: 0, y: 1, z: 0 }),
      forward: Object.freeze({ x: 0, y: 0, z: -1 }),
    }),
    speed,
  })
}

function assetFixture(): Group {
  const asset = new Group()
  asset.name = 'Ship.Root'
  const material = new MeshStandardMaterial({ color: 0xffffff })
  const add = (
    name: string,
    x = 0,
    y = 0,
    z = 0,
    parent: Object3D = asset,
  ): Mesh => {
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), material.clone())
    mesh.name = name
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  const addGroup = (name: string, x = 0, y = 0, z = 0): Group => {
    const group = new Group()
    group.name = name
    group.position.set(x, y, z)
    asset.add(group)
    return group
  }

  add('Hull')
  add('Canopy')
  add('Wing.Left')
  add('Wing.Right')
  add('Engine.Main.Left', -8.05, 4.35, 0)
  add('Engine.Main.Right', -8.05, -4.35, 0)
  const leftGimbal = addGroup('Hero.EngineGimbal.Left', -8.72, 4.35, 0)
  const rightGimbal = addGroup('Hero.EngineGimbal.Right', -8.72, -4.35, 0)
  add('Hero.EngineCore.Left', -0.22, 0, 0, leftGimbal)
  add('Hero.EngineCore.Right', -0.22, 0, 0, rightGimbal)
  add('Hero.NozzleRing.Left', -0.06, 0, 0, leftGimbal)
  add('Hero.NozzleRing.Right', -0.06, 0, 0, rightGimbal)
  add('Hero.Wingtip.Left', -3.25, 8.15, 0.25)
  add('Hero.Wingtip.Right', -3.25, -8.15, 0.25)
  add('Hero.CanopyFrame.Center', 2.3, 0, 2.34)
  add('Hero.Sensor.Array', 7.72, 0, 0)
  add('Hero.ReactorCore', -8.55, 0, 0)
  for (let index = 0; index < 6; index += 1) {
    add(`Hero.SensorIris.${String(index).padStart(2, '0')}`, 7.72, 0, 0)
    add(`Hero.ReactorCell.${String(index).padStart(2, '0')}`, -8.55, 0, 0)
  }
  add('RCS.Pitch.Down')
  add('RCS.Pitch.Up')
  add('RCS.Roll.Left')
  add('RCS.Roll.Right')
  add('RCS.Yaw.Left')
  add('RCS.Yaw.Right')
  for (let index = 0; index < 11; index += 1) {
    add(`Hull.DorsalPlate.${String(index).padStart(2, '0')}`, index, 0, 1.5)
  }
  return asset
}

function sanitizeExportedNodeNames(asset: Object3D): void {
  asset.traverse((node) => {
    node.name = PropertyBinding.sanitizeNodeName(node.name)
  })
}

function frame(
  overrides: Partial<CandidateShipVisualFrame> = {},
): CandidateShipVisualFrame {
  return {
    state: state(2500),
    input: neutralInput,
    deltaSeconds: 1 / 60,
    elapsedSeconds: 2,
    reducedMotion: false,
    ...overrides,
  }
}

test('fails closed when the authored ship rig is missing a required moving part', () => {
  const asset = assetFixture()
  asset.remove(asset.getObjectByName('Engine.Main.Right')!)

  assert.throws(
    () => createCandidateShipVisual(asset),
    /Engine\.Main\.Right/,
  )
})

test('fails closed when the hero detail rig is replaced by the old static asset', () => {
  const asset = assetFixture()
  asset.getObjectByName('Hero.EngineCore.Right')!.removeFromParent()

  assert.throws(
    () => createCandidateShipVisual(asset),
    /Hero\.EngineCore\.Right/,
  )
})

test('accepts the exact node-name sanitization performed by Three GLTFLoader', () => {
  const asset = assetFixture()
  sanitizeExportedNodeNames(asset)

  const visual = createCandidateShipVisual(asset)

  assert.equal(visual.rigNodes.get('Wing.Left')?.name, 'WingLeft')
  assert.equal(visual.rigNodes.get('Engine.Main.Right')?.name, 'EngineMainRight')
  visual.dispose()
})

test('maps the authored +X nose to the simulation -Z forward axis', () => {
  const visual = createCandidateShipVisual(assetFixture())
  visual.update(frame({ state: state(0) }))
  visual.root.updateMatrixWorld(true)

  const authoredNose = new Vector3(1, 0, 0)
    .transformDirection(visual.modelRoot.matrixWorld)

  assert.equal(Math.abs(authoredNose.x) < 1e-9, true)
  assert.equal(Math.abs(authoredNose.y) < 1e-9, true)
  assert.equal(Math.abs(authoredNose.z + 1) < 1e-9, true)
  visual.dispose()
})

test('separates authoritative flight transform from responsive visual motion', () => {
  const visual = createCandidateShipVisual(assetFixture())
  const first = visual.update(frame({
    state: state(4200),
    input: { ...neutralInput, thrust: 1, yaw: 0.8, roll: -0.4 },
    deltaSeconds: 0.25,
  }))

  assert.deepEqual(visual.root.position.toArray(), [12, -4, -80])
  assert.deepEqual(visual.root.quaternion.toArray(), [0, 0, 0, 1])
  assert.equal(Math.abs(first.visualBankRadians) > 0.04, true)
  assert.equal(first.engineIntensity > 1, true)
  assert.equal(first.engineIntensity <= 5, true)
  assert.equal(first.plumeLength > 0.7, true)
  assert.equal(first.wingSweepRadians > 0, true)
  assert.equal(visual.effects.mainPlumes.every((plume) => plume.visible), true)
  assert.equal(
    visual.rigNodes.get('RCS.Yaw.Left')!.visible
      !== visual.rigNodes.get('RCS.Yaw.Right')!.visible,
    true,
  )
  visual.dispose()
})

test('anchors layered exhaust to authored hero engine cores', () => {
  const visual = createCandidateShipVisual(assetFixture())
  visual.update(frame({
    input: { ...neutralInput, thrust: 1 },
    deltaSeconds: 0.25,
  }))

  const leftCore = visual.rigNodes.get('Hero.EngineCore.Left')!
  const rightCore = visual.rigNodes.get('Hero.EngineCore.Right')!
  const [leftPlume, rightPlume] = visual.effects.mainPlumes
  assert.equal(leftPlume!.parent, visual.rigNodes.get('Hero.EngineGimbal.Left'))
  assert.equal(rightPlume!.parent, visual.rigNodes.get('Hero.EngineGimbal.Right'))
  leftCore.updateWorldMatrix(true, false)
  rightCore.updateWorldMatrix(true, false)
  leftPlume!.updateWorldMatrix(true, false)
  rightPlume!.updateWorldMatrix(true, false)

  const leftAnchor = new Vector3()
  const rightAnchor = new Vector3()
  const leftEffect = new Vector3()
  const rightEffect = new Vector3()
  leftCore.getWorldPosition(leftAnchor)
  rightCore.getWorldPosition(rightAnchor)
  leftPlume!.getWorldPosition(leftEffect)
  rightPlume!.getWorldPosition(rightEffect)
  assert.equal(Math.abs(leftAnchor.y - leftEffect.y) < 1e-6, true)
  assert.equal(Math.abs(leftAnchor.z - leftEffect.z) < 1e-6, true)
  assert.equal(Math.abs(rightAnchor.y - rightEffect.y) < 1e-6, true)
  assert.equal(Math.abs(rightAnchor.z - rightEffect.z) < 1e-6, true)
  assert.equal(leftPlume!.children.length >= 2, true)
  assert.equal(rightPlume!.children.length >= 2, true)
  visual.dispose()
})

test('articulates authored engine gimbals and their exhaust with pitch and yaw input', () => {
  const visual = createCandidateShipVisual(assetFixture())
  const leftGimbal = visual.rigNodes.get('Hero.EngineGimbal.Left')!
  const rightGimbal = visual.rigNodes.get('Hero.EngineGimbal.Right')!
  const leftBaseline = leftGimbal.rotation.clone()
  const rightBaseline = rightGimbal.rotation.clone()

  visual.update(frame({
    input: { ...neutralInput, thrust: 1, pitch: 0.8, yaw: -0.6 },
    deltaSeconds: 0.25,
  }))

  assert.equal(Math.abs(leftGimbal.rotation.y - leftBaseline.y) > 0.02, true)
  assert.equal(Math.abs(rightGimbal.rotation.y - rightBaseline.y) > 0.02, true)
  assert.equal(Math.abs(leftGimbal.rotation.z - leftBaseline.z) > 0.01, true)
  assert.equal(Math.abs(rightGimbal.rotation.z - rightBaseline.z) > 0.01, true)
  assert.equal(visual.effects.mainPlumes[0]!.parent, leftGimbal)
  assert.equal(visual.effects.mainPlumes[1]!.parent, rightGimbal)
  visual.dispose()
})

test('braking closes the thrust plume and deploys the dorsal airbrake sequence', () => {
  const visual = createCandidateShipVisual(assetFixture())
  const braking = visual.update(frame({
    state: state(3200),
    input: { ...neutralInput, brake: 1 },
    deltaSeconds: 0.5,
  }))

  assert.equal(braking.plumeLength, 0)
  assert.equal(visual.effects.mainPlumes.every((plume) => !plume.visible), true)
  assert.equal(braking.airbrakeDeployment > 0.7, true)
  assert.equal(
    visual.rigNodes.get('Hull.DorsalPlate.10')!.position.z
      > visual.rigNodes.get('Hull.DorsalPlate.00')!.position.z,
    true,
  )
  visual.dispose()
})

test('thrust visibly sweeps the wings before the ship has built speed', () => {
  const visual = createCandidateShipVisual(assetFixture())
  const poweredFromRest = visual.update(frame({
    state: state(0),
    input: { ...neutralInput, thrust: 1 },
    deltaSeconds: 0.25,
  }))

  assert.equal(poweredFromRest.wingSweepRadians > 0.04, true)
  visual.dispose()
})

test('Shift boost opens the large central reactor plume behind the ship', () => {
  const asset = assetFixture()
  const visual = createCandidateShipVisual(asset)

  visual.update(frame({
    input: { ...neutralInput, thrust: 1 },
    deltaSeconds: 0.25,
  }))
  assert.equal(visual.effects.boostPlume.visible, false)

  const boosted = visual.update(frame({
    input: { ...neutralInput, thrust: 1, boost: 1 },
    deltaSeconds: 0.25,
  }))
  assert.equal(visual.effects.boostPlume.visible, true)
  assert.equal(visual.effects.boostPlume.parent, asset)
  const reactorPosition = new Vector3()
  const plumePosition = new Vector3()
  visual.rigNodes.get('Hero.ReactorCore')!.getWorldPosition(reactorPosition)
  visual.effects.boostPlume.getWorldPosition(plumePosition)
  assert.equal(reactorPosition.distanceTo(plumePosition) < 1e-6, true)
  const plumeDirection = new Vector3(0, 1, 0)
    .transformDirection(visual.effects.boostPlume.matrixWorld)
  const authoredRearDirection = new Vector3(-1, 0, 0)
    .transformDirection(asset.matrixWorld)
  assert.equal(plumeDirection.dot(authoredRearDirection) > 0.999, true)
  assert.equal(boosted.boostPlumeLength > boosted.plumeLength, true)
  visual.dispose()
})

test('thrust and steering drive the reactor sequence and sensor iris', () => {
  const visual = createCandidateShipVisual(assetFixture())

  const idle = visual.update(frame({ state: state(0) }))
  const active = visual.update(frame({
    state: state(80_000),
    input: { ...neutralInput, thrust: 1, yaw: -0.8, boost: 1 },
    elapsedSeconds: 2.75,
    deltaSeconds: 0.4,
  }))

  assert.equal(idle.reactorEnergySequence, 0)
  assert.ok(active.reactorEnergySequence > 0.5)
  assert.ok(active.sensorIrisDeployment > 0.5)
  const cellScales = Array.from(
    { length: 6 },
    (_, index) => visual.rigNodes.get(
      `Hero.ReactorCell.${String(index).padStart(2, '0')}`,
    )!.scale.y,
  )
  assert.ok(new Set(cellScales.map((scale) => scale.toFixed(4))).size > 1)
  visual.dispose()
})

test('visual response is deterministic and disposal releases only owned effects', () => {
  const assetA = assetFixture()
  const assetB = assetFixture()
  const visualA = createCandidateShipVisual(assetA)
  const visualB = createCandidateShipVisual(assetB)
  const sample = frame({
    input: { ...neutralInput, thrust: 0.75, pitch: -0.5, strafeY: 0.4 },
    deltaSeconds: 0.1,
    elapsedSeconds: 9.25,
  })

  assert.deepEqual(visualA.update(sample), visualB.update(sample))
  visualA.dispose()
  visualA.dispose()

  assert.equal(visualA.root.children.length, 0)
  assert.equal(assetA.getObjectByName('Hull') !== undefined, true)
  visualB.dispose()
})

test('the real candidate world installs the authored rig and forwards applied controls', () => {
  const world = createCandidateSpaceWorld()
  const asset = assetFixture()
  world.attachAsset('ship', { root: asset, dispose() {} })

  world.updateShip(
    state(3000),
    { ...neutralInput, thrust: 1, yaw: 0.5 },
    0.25,
    4,
    false,
  )

  const scene = world.scene
  assert.equal(scene.getObjectByName('candidate-ship-authoritative-root') !== undefined, true)
  assert.equal(scene.getObjectByName('candidate-main-plume-left')?.visible, true)
  assert.equal(
    Math.abs(scene.getObjectByName('candidate-ship-visual-motion')!.rotation.z) > 0.03,
    true,
  )
  world.dispose()
})

test('isolates the off-axis planetary sun from camera-owned vehicle fill lights', () => {
  const world = createCandidateSpaceWorld()
  const ambient = world.scene.children.filter(
    (child): child is AmbientLight => child instanceof AmbientLight,
  )
  const hemispheres = world.scene.children.filter(
    (child): child is HemisphereLight => child instanceof HemisphereLight,
  )
  const directionals = world.scene.children.filter(
    (child): child is DirectionalLight => child instanceof DirectionalLight,
  )
  const cameraFills = world.camera.children.filter(
    (child): child is PointLight => child instanceof PointLight,
  )

  assert.equal(ambient.length, 1)
  assert.equal(ambient[0]!.intensity <= 0.65, true)
  assert.equal(ambient[0]!.layers.mask, 1)
  assert.equal(hemispheres.length, 1)
  assert.equal(hemispheres[0]!.layers.mask, 1)
  assert.equal(directionals.length, 3)
  const planetSun = directionals.find(
    (light) => light.name === 'candidate-planet-sun',
  )
  assert.notEqual(planetSun, undefined)
  assert.equal(planetSun!.layers.mask, 2)
  assert.ok(planetSun!.position.x > 0)
  assert.ok(planetSun!.position.y > 0)
  assert.ok(planetSun!.position.z > 0)
  assert.equal(
    directionals
      .filter((light) => light !== planetSun)
      .every((light) => light.layers.mask === 1),
    true,
  )
  assert.equal(world.camera.layers.mask, 3)
  assert.equal(cameraFills.length, 2)
  assert.deepEqual(
    cameraFills.map((light) => light.name).sort(),
    ['candidate-ship-camera-fill', 'candidate-ship-camera-warm-rim'],
  )
  assert.equal(
    cameraFills.every((light) => light.intensity >= 20 && light.intensity <= 80),
    true,
  )
  world.dispose()
})
