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
  const add = (name: string, x = 0, y = 0, z = 0): Mesh => {
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), material.clone())
    mesh.name = name
    mesh.position.set(x, y, z)
    asset.add(mesh)
    return mesh
  }

  add('Hull')
  add('Canopy')
  add('Wing.Left')
  add('Wing.Right')
  add('Engine.Main.Left', -8.05, 4.35, 0)
  add('Engine.Main.Right', -8.05, -4.35, 0)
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
  assert.equal(first.plumeLength > 1, true)
  assert.equal(first.wingSweepRadians > 0, true)
  assert.equal(visual.effects.mainPlumes.every((plume) => plume.visible), true)
  assert.equal(
    visual.rigNodes.get('RCS.Yaw.Left')!.visible
      !== visual.rigNodes.get('RCS.Yaw.Right')!.visible,
    true,
  )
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

test('uses controlled planetary contrast plus a camera-owned ship detail light', () => {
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
  assert.equal(ambient[0]!.intensity <= 0.6, true)
  assert.equal(hemispheres.length, 1)
  assert.equal(directionals.length >= 2, true)
  assert.equal(cameraFills.length, 1)
  world.dispose()
})
