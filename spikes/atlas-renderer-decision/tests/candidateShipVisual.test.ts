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

  addGroup('Ship.Motion')
  addGroup('Ship.Visual')
  add('Hero.Hull.Detail')
  add('Hero.Canopy')
  const gimbal = addGroup('Hero.EngineGimbal.Center', -0.6, 0, 0)
  const cluster = new Group()
  cluster.name = 'Hero.Propulsion.Cluster'
  gimbal.add(cluster)
  const nozzles = [
    ['Hero.Nozzle.Top', 0, 0.35],
    ['Hero.Nozzle.Bottom', 0, -0.35],
    ['Hero.Nozzle.Port', -0.35, 0],
    ['Hero.Nozzle.Starboard', 0.35, 0],
  ] as const
  for (const [name, y, z] of nozzles) add(name, -0.4, y, z, cluster)
  add('Hero.BoostAnchor', -0.65, 0, 0, cluster)
  add('Hero.Airbrake.Top', 0, 0.55, 0)
  add('Hero.Airbrake.Bottom', 0, -0.55, 0)
  add('Hero.Sensor', 1.5, 0, 0)
  add('Hero.ReactorCore', -0.3, 0, 0)
  add('Hero.ReactorGlowRing', -0.31, 0, 0)
  for (const name of [
    'Hero.AttitudePod.Front.Port',
    'Hero.AttitudePod.Front.Starboard',
    'Hero.AttitudePod.Rear.Port',
    'Hero.AttitudePod.Rear.Starboard',
  ]) addGroup(name)
  for (const name of [
    'Hero.Derivative.cellsEnergy.003',
    'Hero.Derivative.cellsEnergy.004',
    'Hero.Derivative.cellsEnergy.005',
  ]) add(name)
  add('Hero.NavLight.Port', 0, 0, -0.6)
  add('Hero.NavLight.Starboard', 0, 0, 0.6)
  add('Hero.RCS.Left', 0, 0, -0.7)
  add('Hero.RCS.Right', 0, 0, 0.7)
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
  asset.getObjectByName('Hero.Nozzle.Starboard')!.removeFromParent()

  assert.throws(
    () => createCandidateShipVisual(asset),
    /Hero\.Nozzle\.Starboard/,
  )
})

test('fails closed when the hero detail rig is replaced by the old static asset', () => {
  const asset = assetFixture()
  asset.getObjectByName('Hero.EngineGimbal.Center')!.removeFromParent()

  assert.throws(
    () => createCandidateShipVisual(asset),
    /Hero\.EngineGimbal\.Center/,
  )
})

test('accepts the exact node-name sanitization performed by Three GLTFLoader', () => {
  const asset = assetFixture()
  sanitizeExportedNodeNames(asset)

  const visual = createCandidateShipVisual(asset)

  assert.equal(visual.rigNodes.get('Hero.Canopy')?.name, 'HeroCanopy')
  assert.equal(
    visual.rigNodes.get('Hero.Nozzle.Starboard')?.name,
    'HeroNozzleStarboard',
  )
  visual.dispose()
})

test('maps the Bruno +X nose to simulation forward and -X exhaust aft', () => {
  const visual = createCandidateShipVisual(assetFixture())
  visual.update(frame({ state: state(0) }))
  visual.root.updateMatrixWorld(true)

  const authoredNose = new Vector3(1, 0, 0)
    .transformDirection(visual.modelRoot.matrixWorld)
  const authoredExhaust = new Vector3(-1, 0, 0)
    .transformDirection(visual.modelRoot.matrixWorld)

  assert.equal(Math.abs(authoredNose.x) < 1e-9, true)
  assert.equal(Math.abs(authoredNose.y) < 1e-9, true)
  assert.equal(Math.abs(authoredNose.z + 1) < 1e-9, true)
  assert.equal(Math.abs(authoredExhaust.x) < 1e-9, true)
  assert.equal(Math.abs(authoredExhaust.y) < 1e-9, true)
  assert.equal(Math.abs(authoredExhaust.z - 1) < 1e-9, true)
  visual.dispose()
})

test('articulates all four attitude pods and sequences the retained energy cells', () => {
  const visual = createCandidateShipVisual(assetFixture())
  const frontPort = visual.rigNodes.get('Hero.AttitudePod.Front.Port')!
  const rearStarboard = visual.rigNodes.get('Hero.AttitudePod.Rear.Starboard')!
  const firstCell = visual.rigNodes.get('Hero.Derivative.cellsEnergy.003')!
  const frontBaseline = frontPort.rotation.clone()
  const rearBaseline = rearStarboard.rotation.clone()
  const cellBaseline = firstCell.scale.clone()

  const active = visual.update(frame({
    input: { ...neutralInput, thrust: 1, yaw: 0.8, pitch: -0.55, strafeX: 0.4 },
    elapsedSeconds: 1.25,
    deltaSeconds: 0.35,
  }))

  assert.ok(Math.abs(frontPort.rotation.y - frontBaseline.y) > 0.02)
  assert.ok(Math.abs(rearStarboard.rotation.y - rearBaseline.y) > 0.02)
  assert.notEqual(frontPort.rotation.z, rearStarboard.rotation.z)
  assert.ok(firstCell.scale.x > cellBaseline.x)
  assert.ok(active.attitudePodDeflection > 0.02)
  assert.ok(active.energyCellPulse > 0)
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
  assert.equal(Math.abs(first.propulsionGimbalYawRadians) > 0.01, true)
  assert.equal(visual.effects.mainPlumes.length, 4)
  assert.equal(visual.effects.mainPlumes.every((plume) => plume.visible), true)
  assert.equal(
    visual.rigNodes.get('Hero.RCS.Left')!.visible
      !== visual.rigNodes.get('Hero.RCS.Right')!.visible,
    true,
  )
  visual.dispose()
})

test('anchors four layered exhaust plumes to the authored radial nozzles', () => {
  const visual = createCandidateShipVisual(assetFixture())
  visual.update(frame({
    input: { ...neutralInput, thrust: 1 },
    deltaSeconds: 0.25,
  }))

  for (const [index, name] of [
    'Hero.Nozzle.Top',
    'Hero.Nozzle.Bottom',
    'Hero.Nozzle.Port',
    'Hero.Nozzle.Starboard',
  ].entries()) {
    const nozzle = visual.rigNodes.get(name)!
    const plume = visual.effects.mainPlumes[index]!
    assert.equal(plume.parent, nozzle)
    nozzle.updateWorldMatrix(true, false)
    plume.updateWorldMatrix(true, false)
    const nozzlePosition = new Vector3()
    const plumePosition = new Vector3()
    nozzle.getWorldPosition(nozzlePosition)
    plume.getWorldPosition(plumePosition)
    assert.equal(nozzlePosition.distanceTo(plumePosition) < 1e-6, true)
    assert.equal(plume.children.length >= 2, true)
    const outer = plume.getObjectByName(`${plume.name}-outer`) as Mesh
    const outerGeometry = outer.geometry as unknown as {
      parameters: { radius?: number; height?: number }
    }
    const outerMaterial = outer.material as unknown as { opacity: number }
    assert.equal((outerGeometry.parameters.radius ?? Infinity) <= 0.13, true)
    assert.equal((outerGeometry.parameters.height ?? Infinity) <= 1.1, true)
    assert.equal(outerMaterial.opacity <= 0.14, true)
    const plumeDirection = new Vector3(0, 1, 0)
      .transformDirection(plume.matrixWorld)
    const authoredExhaustAxis = new Vector3(-1, 0, 0)
      .transformDirection(nozzle.matrixWorld)
    assert.equal(plumeDirection.dot(authoredExhaustAxis) > 0.999, true)
  }
  visual.dispose()
})

test('articulates the authored propulsion cluster and attached exhaust', () => {
  const visual = createCandidateShipVisual(assetFixture())
  const gimbal = visual.rigNodes.get('Hero.EngineGimbal.Center')!
  const baseline = gimbal.rotation.clone()

  visual.update(frame({
    input: { ...neutralInput, thrust: 1, pitch: 0.8, yaw: -0.6 },
    deltaSeconds: 0.25,
  }))

  assert.equal(Math.abs(gimbal.rotation.y - baseline.y) > 0.02, true)
  assert.equal(Math.abs(gimbal.rotation.z - baseline.z) > 0.01, true)
  assert.equal(
    visual.effects.mainPlumes.every((plume) => (
      plume.parent?.parent?.parent === gimbal
    )),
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
    Math.abs(visual.rigNodes.get('Hero.Airbrake.Top')!.rotation.z) > 0.2,
    true,
  )
  assert.equal(
    Math.abs(visual.rigNodes.get('Hero.Airbrake.Bottom')!.rotation.z) > 0.2,
    true,
  )
  visual.dispose()
})

test('thrust visibly energizes the ship before it has built speed', () => {
  const visual = createCandidateShipVisual(assetFixture())
  const poweredFromRest = visual.update(frame({
    state: state(0),
    input: { ...neutralInput, thrust: 1 },
    deltaSeconds: 0.25,
  }))

  assert.equal(poweredFromRest.engineIntensity > 1, true)
  assert.equal(poweredFromRest.reactorEnergySequence > 0.2, true)
  visual.dispose()
})

test('Shift boost opens the large central reactor plume behind the ship', () => {
  const asset = assetFixture()
  const visual = createCandidateShipVisual(asset)

  const ordinary = visual.update(frame({
    input: { ...neutralInput, thrust: 1 },
    deltaSeconds: 0.25,
  }))
  assert.equal(visual.effects.boostPlume.visible, false)

  const boosted = visual.update(frame({
    input: { ...neutralInput, thrust: 1, boost: 1 },
    deltaSeconds: 0.25,
  }))
  assert.equal(visual.effects.boostPlume.visible, true)
  assert.equal(
    visual.effects.boostPlume.parent,
    visual.rigNodes.get('Hero.BoostAnchor'),
  )
  const anchorPosition = new Vector3()
  const plumePosition = new Vector3()
  visual.rigNodes.get('Hero.BoostAnchor')!.getWorldPosition(anchorPosition)
  visual.effects.boostPlume.getWorldPosition(plumePosition)
  assert.equal(anchorPosition.distanceTo(plumePosition) < 1e-6, true)
  const plumeDirection = new Vector3(0, 1, 0)
    .transformDirection(visual.effects.boostPlume.matrixWorld)
  const authoredExhaustAxis = new Vector3(-1, 0, 0)
    .transformDirection(visual.rigNodes.get('Hero.BoostAnchor')!.matrixWorld)
  assert.equal(plumeDirection.dot(authoredExhaustAxis) > 0.999, true)
  assert.equal(boosted.boostPlumeLength > boosted.plumeLength, true)
  assert.equal(boosted.plumeLength < ordinary.plumeLength, true)
  assert.equal(boosted.boostPlumeLength <= 3, true)
  visual.dispose()
})

test('thrust and steering drive the reactor sequence and sensor focus', () => {
  const visual = createCandidateShipVisual(assetFixture())
  const sensor = visual.rigNodes.get('Hero.Sensor')!
  const sensorBaseline = sensor.rotation.clone()
  const reactor = visual.rigNodes.get('Hero.ReactorCore')!
  const reactorBaseline = reactor.scale.clone()

  const idle = visual.update(frame({ state: state(0) }))
  const active = visual.update(frame({
    state: state(80_000),
    input: { ...neutralInput, thrust: 1, yaw: -0.8, boost: 1 },
    elapsedSeconds: 2.75,
    deltaSeconds: 0.4,
  }))

  assert.equal(idle.reactorEnergySequence, 0)
  assert.ok(active.reactorEnergySequence > 0.5)
  assert.ok(active.sensorFocus > 0.5)
  assert.ok(Math.abs(sensor.rotation.x - sensorBaseline.x) > 0.05)
  assert.ok(reactor.scale.x > reactorBaseline.x)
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
  assert.equal(assetA.getObjectByName('Hero.Hull.Detail') !== undefined, true)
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
  assert.equal(scene.getObjectByName('candidate-main-plume-top')?.visible, true)
  assert.equal(
    Math.abs(scene.getObjectByName('candidate-ship-visual-motion')!.rotation.z) > 0.02,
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
  assert.equal(ambient[0]!.intensity <= 0.12, true)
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
    cameraFills.every((light) => light.intensity >= 6 && light.intensity <= 24),
    true,
  )
  assert.equal(hemispheres[0]!.intensity <= 0.3, true)
  assert.equal(
    directionals
      .filter((light) => light !== planetSun)
      .every((light) => light.intensity >= 0.6 && light.intensity <= 2.8),
    true,
  )
  world.dispose()
})
