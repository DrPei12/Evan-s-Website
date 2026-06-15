'use client'

import { ArrowUpRight, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

import type { AtlasPlanetSlug } from '@/lib/knowledgeAtlasTypes'

import { text } from './atlasClientUtils'
import type { AtlasCrossDomainConnection, AtlasLocale, AtlasVisualDatum } from './types'

type PlanetRuntime = {
  slug: AtlasPlanetSlug
  orbitGroup: THREE.Group
  orbitMaterial: THREE.LineBasicMaterial
  planetMesh: THREE.Mesh
  planetMaskMesh: THREE.Mesh
  planetMaterial: THREE.MeshStandardMaterial
  glowMesh: THREE.Mesh
  glowMaterial: THREE.MeshBasicMaterial
  satelliteGroup: THREE.Group
  satellites: SatelliteRuntime[]
  labelAnchor: THREE.Object3D
  layout: AtlasVisualDatum['layout']
  encoding: AtlasVisualDatum['encoding']
  baseRadius: number
  orbitAngle: number
}

type SatelliteRuntime = {
  craft: THREE.Group
  orbitRadius: number
  angle: number
  phase: number
  speed: number
  verticalAmplitude: number
  yawOffset: number
  pitchOffset: number
  rollOffset: number
  rollSpeed: number
}

type ConnectionRuntime = {
  sourceSlug: AtlasPlanetSlug
  targetSlug: AtlasPlanetSlug
  material: THREE.LineBasicMaterial
}

const overviewCameraPosition = new THREE.Vector3(0, 9.6, 24)
const overviewTarget = new THREE.Vector3(0, 0, 0)
const focusViewDirection = overviewCameraPosition.clone().normalize()

function maskMaterialInsidePlanets<T extends THREE.Material>(material: T) {
  material.stencilWrite = true
  material.stencilRef = 1
  material.stencilFunc = THREE.NotEqualStencilFunc
  material.stencilFail = THREE.KeepStencilOp
  material.stencilZFail = THREE.KeepStencilOp
  material.stencilZPass = THREE.KeepStencilOp

  return material
}

function createPlanetMaskMaterial() {
  const material = new THREE.MeshBasicMaterial()
  material.colorWrite = false
  material.depthWrite = false
  material.depthTest = false
  material.stencilWrite = true
  material.stencilRef = 1
  material.stencilFunc = THREE.AlwaysStencilFunc
  material.stencilFail = THREE.ReplaceStencilOp
  material.stencilZFail = THREE.ReplaceStencilOp
  material.stencilZPass = THREE.ReplaceStencilOp

  return material
}

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
      child.geometry?.dispose()
      const material = child.material

      if (Array.isArray(material)) {
        material.forEach((item) => item.dispose())
      } else {
        material?.dispose()
      }
    }
  })
}

function createOrbitPath(layout: AtlasVisualDatum['layout'], color: string) {
  const points: THREE.Vector3[] = []
  const orbitRadius = layout.orbitRadius / 54
  const semiMinorAxis = layout.orbitSemiMinorAxis / 54

  for (let index = 0; index <= 220; index += 1) {
    const angle = (index / 220) * Math.PI * 2
    points.push(
      new THREE.Vector3(Math.cos(angle) * orbitRadius, 0, Math.sin(angle) * semiMinorAxis)
    )
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  const material = maskMaterialInsidePlanets(new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.032,
    depthWrite: false,
  }))
  const line = new THREE.Line(geometry, material)
  line.rotation.x = THREE.MathUtils.degToRad(layout.orbitInclination)
  line.rotation.z = THREE.MathUtils.degToRad(layout.orbitTilt)
  line.renderOrder = -10

  return line
}

function getOrbitPosition(layout: AtlasVisualDatum['layout'], angle: number) {
  const orbitRadius = layout.orbitRadius / 54
  const semiMinorAxis = layout.orbitSemiMinorAxis / 54
  const position = new THREE.Vector3(
    Math.cos(angle) * orbitRadius,
    0,
    Math.sin(angle) * semiMinorAxis
  )
  const matrix = new THREE.Matrix4()
    .makeRotationX(THREE.MathUtils.degToRad(layout.orbitInclination))
    .multiply(new THREE.Matrix4().makeRotationZ(THREE.MathUtils.degToRad(layout.orbitTilt)))

  return position.applyMatrix4(matrix)
}

function createPlanetTexture(color: string, accent: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 96
  const context = canvas.getContext('2d')

  if (!context) {
    return null
  }

  const base = new THREE.Color(color)
  const highlight = new THREE.Color(accent)
  context.fillStyle = `#${base.getHexString()}`
  context.fillRect(0, 0, canvas.width, canvas.height)

  for (let index = 0; index < 18; index += 1) {
    const y = 10 + index * 5 + Math.sin(index * 1.7) * 6
    const alpha = 0.06 + (index % 4) * 0.025
    context.fillStyle = `rgba(${Math.round(highlight.r * 255)}, ${Math.round(
      highlight.g * 255
    )}, ${Math.round(highlight.b * 255)}, ${alpha})`
    context.beginPath()
    context.ellipse(96, y, 110 - (index % 3) * 18, 3 + (index % 5), 0.08 * index, 0, Math.PI * 2)
    context.fill()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping

  return texture
}

function satelliteRoleColor(roleIndex: number) {
  const colors = [0xd7b878, 0x8fbad8, 0x7e9f75, 0xb57662, 0x9d86b8, 0x2f7d7e]
  return colors[roleIndex % colors.length]
}

function createArtificialSatellite({
  bodySize,
  roleIndex,
  variantSeed,
}: {
  bodySize: number
  roleIndex: number
  variantSeed: number
}) {
  const group = new THREE.Group()
  const variant = variantSeed % 5
  const bodyWidth = bodySize * (0.2 + variant * 0.012)
  const bodyHeight = bodySize * (0.15 + (variant % 2) * 0.015)
  const bodyDepth = bodySize * (0.18 + (variant % 3) * 0.012)
  const panelLength = bodySize * (0.24 + variant * 0.018)
  const panelDepth = bodySize * (0.13 + (variant % 2) * 0.025)
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xe6dcc8,
    roughness: 0.48,
    metalness: 0.28,
  })
  const panelMaterial = new THREE.MeshStandardMaterial({
    color: satelliteRoleColor(roleIndex),
    roughness: 0.38,
    metalness: 0.18,
    emissive: satelliteRoleColor(roleIndex),
    emissiveIntensity: 0.04,
  })
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x35322d,
    roughness: 0.5,
    metalness: 0.34,
  })

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(bodyWidth, bodyHeight, bodyDepth),
    bodyMaterial
  )
  group.add(body)

  const leftPanel = new THREE.Mesh(
    new THREE.BoxGeometry(panelLength, bodySize * 0.018, panelDepth),
    panelMaterial
  )
  leftPanel.position.x = -(bodyWidth / 2 + panelLength / 2 + bodySize * 0.035)
  leftPanel.rotation.z = THREE.MathUtils.degToRad(-4 + variant * 2)
  leftPanel.rotation.x = THREE.MathUtils.degToRad(variant % 2 === 0 ? 0 : 8 + variant)
  leftPanel.rotation.y = THREE.MathUtils.degToRad(variant === 2 ? 12 : variant === 4 ? -9 : 0)
  group.add(leftPanel)

  const rightPanel = leftPanel.clone()
  rightPanel.position.x = bodyWidth / 2 + panelLength / 2 + bodySize * 0.035
  rightPanel.rotation.z = THREE.MathUtils.degToRad(4 - variant * 1.5)
  rightPanel.rotation.x = THREE.MathUtils.degToRad(variant % 2 === 0 ? 0 : -7 - variant)
  rightPanel.rotation.y = THREE.MathUtils.degToRad(variant === 2 ? -10 : variant === 4 ? 11 : 0)
  rightPanel.scale.z = variant === 3 ? 1.28 : 1
  group.add(rightPanel)

  if (variant === 1 || variant === 4) {
    const sensor = new THREE.Mesh(
      new THREE.BoxGeometry(bodySize * 0.075, bodySize * 0.038, bodySize * 0.075),
      darkMaterial
    )
    sensor.position.set(-bodySize * 0.025, -bodySize * 0.105, bodySize * 0.055)
    sensor.rotation.set(
      THREE.MathUtils.degToRad(12),
      THREE.MathUtils.degToRad(variant === 4 ? -24 : 18),
      THREE.MathUtils.degToRad(variant === 4 ? 32 : -18)
    )
    group.add(sensor)
  }

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(bodySize * 0.008, bodySize * 0.008, bodySize * 0.18, 6),
    darkMaterial
  )
  mast.rotation.z = Math.PI / 2 + THREE.MathUtils.degToRad(variant * 5)
  mast.position.y = bodySize * (0.1 + variant * 0.006)
  group.add(mast)

  const antenna = new THREE.Mesh(
    new THREE.ConeGeometry(bodySize * 0.028, bodySize * 0.075, 10),
    darkMaterial
  )
  antenna.rotation.z = -Math.PI / 2 + THREE.MathUtils.degToRad(variant * 7)
  antenna.position.set(bodySize * 0.14, bodySize * (0.1 + variant * 0.006), 0)
  group.add(antenna)

  return group
}

function projectPoint({
  object,
  camera,
  width,
  height,
  radius,
}: {
  object: THREE.Object3D
  camera: THREE.Camera
  width: number
  height: number
  radius: number
}) {
  const worldPosition = new THREE.Vector3()
  object.getWorldPosition(worldPosition)
  const projected = worldPosition.clone().project(camera)
  const distance = camera.position.distanceTo(worldPosition)

  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height + Math.max(18, radius * 20),
    visible: projected.z > -1 && projected.z < 1,
    depth: projected.z,
    scale: THREE.MathUtils.clamp(1.18 - distance / 18, 0.78, 1.08),
  }
}

export default function AtlasOrbit3D({
  visualSystem,
  connections,
  language,
  onEnterPlanet,
  onWebGLUnavailable,
}: {
  visualSystem: AtlasVisualDatum[]
  connections: AtlasCrossDomainConnection[]
  language: AtlasLocale
  onEnterPlanet: (planetSlug: AtlasPlanetSlug) => void
  onWebGLUnavailable: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const selectedSlugRef = useRef<AtlasPlanetSlug | undefined>(undefined)
  const hoveredSlugRef = useRef<AtlasPlanetSlug | undefined>(undefined)
  const enteringSlugRef = useRef<AtlasPlanetSlug | undefined>(undefined)
  const enterTimerRef = useRef<number | undefined>(undefined)
  const labelRefs = useRef(new Map<AtlasPlanetSlug, HTMLButtonElement>())
  const [selectedPlanetSlug, setSelectedPlanetSlug] = useState<AtlasPlanetSlug | undefined>()
  const [hoveredPlanetSlug, setHoveredPlanetSlug] = useState<AtlasPlanetSlug | undefined>()
  const [enteringPlanetSlug, setEnteringPlanetSlug] = useState<AtlasPlanetSlug | undefined>()

  const datumBySlug = useMemo(
    () => new Map(visualSystem.map((datum) => [datum.planet.slug, datum])),
    [visualSystem]
  )
  const selectedDatum = selectedPlanetSlug ? datumBySlug.get(selectedPlanetSlug) : undefined

  const selectPlanet = useCallback((planetSlug: AtlasPlanetSlug) => {
    setSelectedPlanetSlug(planetSlug)
  }, [])

  const closeFocus = useCallback(() => {
    if (enterTimerRef.current !== undefined) {
      window.clearTimeout(enterTimerRef.current)
      enterTimerRef.current = undefined
    }

    setEnteringPlanetSlug(undefined)
    setSelectedPlanetSlug(undefined)
  }, [])

  const beginEnterPlanet = useCallback(
    (planetSlug: AtlasPlanetSlug) => {
      setSelectedPlanetSlug(planetSlug)
      setEnteringPlanetSlug(planetSlug)

      if (enterTimerRef.current !== undefined) {
        window.clearTimeout(enterTimerRef.current)
      }

      enterTimerRef.current = window.setTimeout(() => {
        onEnterPlanet(planetSlug)
      }, 760)
    },
    [onEnterPlanet]
  )

  const setPlanetLabelRef = useCallback(
    (planetSlug: AtlasPlanetSlug, element: HTMLButtonElement | null) => {
      if (element) {
        labelRefs.current.set(planetSlug, element)
        return
      }

      labelRefs.current.delete(planetSlug)
    },
    []
  )

  useEffect(() => {
    selectedSlugRef.current = selectedPlanetSlug
  }, [selectedPlanetSlug])

  useEffect(() => {
    hoveredSlugRef.current = hoveredPlanetSlug
  }, [hoveredPlanetSlug])

  useEffect(() => {
    enteringSlugRef.current = enteringPlanetSlug
  }, [enteringPlanetSlug])

  useEffect(
    () => () => {
      if (enterTimerRef.current !== undefined) {
        window.clearTimeout(enterTimerRef.current)
      }
    },
    []
  )

  useEffect(() => {
    if (!selectedPlanetSlug) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeFocus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closeFocus, selectedPlanetSlug])

  useEffect(() => {
    const host = hostRef.current

    if (!host) {
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 100)
    camera.position.copy(overviewCameraPosition)
    camera.lookAt(overviewTarget)

    let renderer: THREE.WebGLRenderer

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        stencil: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      })
    } catch {
      onWebGLUnavailable()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.className = 'h-full w-full'
    host.appendChild(renderer.domElement)

    const ambient = new THREE.AmbientLight(0xffffff, 1.35)
    const key = new THREE.DirectionalLight(0xfff1d3, 2.35)
    key.position.set(4.8, 8, 6)
    const rim = new THREE.PointLight(0x8fbad8, 1.25, 32)
    rim.position.set(-5, -1.6, 5.2)
    scene.add(ambient, key, rim)

    const coreGeometry = new THREE.SphereGeometry(0.5, 40, 32)
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0xe5b55f,
      transparent: true,
      opacity: 0.86,
    })
    const core = new THREE.Mesh(coreGeometry, coreMaterial)
    const coreHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 40, 24),
      new THREE.MeshBasicMaterial({
        color: 0xd7b878,
        transparent: true,
        opacity: 0.11,
        side: THREE.BackSide,
      })
    )
    scene.add(core, coreHalo)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const planetMeshes = new Map<string, AtlasPlanetSlug>()
    const runtimes: PlanetRuntime[] = []
    const connectionRuntimes: ConnectionRuntime[] = []
    const cameraTarget = overviewTarget.clone()
    const desiredCameraPosition = overviewCameraPosition.clone()
    const desiredTarget = overviewTarget.clone()

    for (const datum of visualSystem) {
      const orbitPath = createOrbitPath(datum.layout, datum.planet.visualSeed.accent)
      const orbitMaterial = orbitPath.material as THREE.LineBasicMaterial
      scene.add(orbitPath)

      const orbitGroup = new THREE.Group()
      const radius = datum.encoding.planetRadius / 44
      const texture = createPlanetTexture(datum.planet.visualSeed.color, datum.planet.visualSeed.accent)
      const planetGeometry = new THREE.SphereGeometry(radius, 56, 40)
      const planetMaterial = new THREE.MeshStandardMaterial({
        color: datum.planet.visualSeed.color,
        map: texture ?? undefined,
        roughness: 0.76,
        metalness: 0.02,
        emissive: datum.planet.visualSeed.color,
        emissiveIntensity: datum.encoding.glowIntensity * 0.13,
        transparent: true,
        opacity: 1,
      })
      const planetMesh = new THREE.Mesh(planetGeometry, planetMaterial)
      planetMesh.rotation.z = THREE.MathUtils.degToRad(datum.layout.axialTilt)
      planetMesh.renderOrder = 10
      orbitGroup.add(planetMesh)
      planetMeshes.set(planetMesh.uuid, datum.planet.slug)

      const planetMaskMesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.035, 36, 24),
        createPlanetMaskMaterial()
      )
      planetMaskMesh.renderOrder = -30
      orbitGroup.add(planetMaskMesh)

      const glowGeometry = new THREE.SphereGeometry(radius * 1.18, 36, 24)
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: datum.planet.visualSeed.accent,
        transparent: true,
        opacity: datum.encoding.glowIntensity * 0.13,
        side: THREE.BackSide,
      })
      const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial)
      orbitGroup.add(glowMesh)

      for (let ringIndex = 0; ringIndex < datum.encoding.ringCount; ringIndex += 1) {
        const ringGeometry = new THREE.TorusGeometry(
          radius * (1.35 + ringIndex * 0.16),
          0.01,
          8,
          104
        )
        const ringMaterial = new THREE.MeshBasicMaterial({
          color: datum.planet.visualSeed.accent,
          transparent: true,
          opacity: 0.36 - ringIndex * 0.06,
          depthWrite: false,
        })
        const ring = new THREE.Mesh(ringGeometry, ringMaterial)
        ring.rotation.x = Math.PI / 2.35
        ring.rotation.y = THREE.MathUtils.degToRad(datum.layout.axialTilt)
        ring.renderOrder = 12
        orbitGroup.add(ring)
      }

      for (let patchIndex = 0; patchIndex < datum.encoding.darkPatchCount; patchIndex += 1) {
        const patchGeometry = new THREE.SphereGeometry(radius * 0.11, 12, 8)
        const patchMaterial = new THREE.MeshBasicMaterial({
          color: 0x050505,
          transparent: true,
          opacity: 0.5,
        })
        const patch = new THREE.Mesh(patchGeometry, patchMaterial)
        const theta = (patchIndex / Math.max(1, datum.encoding.darkPatchCount)) * Math.PI * 2
        patch.position.set(
          Math.cos(theta) * radius * 0.68,
          Math.sin(theta * 1.7) * radius * 0.34,
          Math.sin(theta) * radius * 0.68
        )
        orbitGroup.add(patch)
      }

      const satelliteGroup = new THREE.Group()
      const satellites: SatelliteRuntime[] = []
      const satelliteCount = Math.min(datum.encoding.satelliteCount, 4)

      for (let satelliteIndex = 0; satelliteIndex < satelliteCount; satelliteIndex += 1) {
        const rig = new THREE.Group()
        const satelliteRadius =
          (datum.layout.satelliteOrbitRadius / 42) * (0.9 + satelliteIndex * 0.055)
        const track = new THREE.Mesh(
          new THREE.TorusGeometry(satelliteRadius, 0.0025, 5, 112),
          maskMaterialInsidePlanets(new THREE.MeshBasicMaterial({
            color: datum.planet.visualSeed.accent,
            transparent: true,
            opacity: 0.035,
            depthWrite: false,
          }))
        )
        track.renderOrder = -8
        track.rotation.x = Math.PI / 2
        rig.rotation.set(
          THREE.MathUtils.degToRad(56 + satelliteIndex * 17 + (satelliteIndex % 2) * 11),
          THREE.MathUtils.degToRad(-28 + satelliteIndex * 19),
          THREE.MathUtils.degToRad(12 + satelliteIndex * 31)
        )
        rig.add(track)

        const satellite = createArtificialSatellite({
          bodySize: THREE.MathUtils.clamp(radius * 0.52, 0.28, 0.48),
          roleIndex: satelliteIndex,
          variantSeed: satelliteIndex + datum.planet.visualSeed.orbitRank * 3,
        })
        const angle = (satelliteIndex / Math.max(1, satelliteCount)) * Math.PI * 2
        satellite.position.set(Math.cos(angle) * satelliteRadius, 0, Math.sin(angle) * satelliteRadius)
        satellite.rotation.set(
          THREE.MathUtils.degToRad(-18 + satelliteIndex * 13),
          -angle + THREE.MathUtils.degToRad(30 + satelliteIndex * 21),
          THREE.MathUtils.degToRad(18 + satelliteIndex * 37)
        )
        rig.add(satellite)
        satelliteGroup.add(rig)
        satellites.push({
          craft: satellite,
          orbitRadius: satelliteRadius,
          angle: angle + datum.layout.orbitalPhase * 0.35,
          phase: angle + datum.layout.orbitalPhase * 0.35,
          speed: 0.36 + satelliteIndex * 0.085,
          verticalAmplitude: satelliteRadius * (0.045 + satelliteIndex * 0.012),
          yawOffset: THREE.MathUtils.degToRad(24 + satelliteIndex * 31),
          pitchOffset: THREE.MathUtils.degToRad(-18 + satelliteIndex * 11),
          rollOffset: THREE.MathUtils.degToRad(22 + satelliteIndex * 43),
          rollSpeed: 0.48 + satelliteIndex * 0.18,
        })
      }
      satelliteGroup.rotation.x = Math.PI / 4.6
      orbitGroup.add(satelliteGroup)

      const labelAnchor = new THREE.Object3D()
      labelAnchor.position.y = radius * 1.08
      orbitGroup.add(labelAnchor)

      scene.add(orbitGroup)
      runtimes.push({
        slug: datum.planet.slug,
        orbitGroup,
        orbitMaterial,
        planetMesh,
        planetMaskMesh,
        planetMaterial,
        glowMesh,
        glowMaterial,
        satelliteGroup,
        satellites,
        labelAnchor,
        layout: datum.layout,
        encoding: datum.encoding,
        baseRadius: radius,
        orbitAngle: datum.layout.orbitalPhase,
      })
    }

    for (const connection of connections) {
      const source = visualSystem.find((datum) => datum.planet.slug === connection.sourcePlanetSlug)
      const target = visualSystem.find((datum) => datum.planet.slug === connection.targetPlanetSlug)

      if (!source || !target) {
        continue
      }

      const start = getOrbitPosition(source.layout, source.layout.connectionAnchorPhase)
      const end = getOrbitPosition(target.layout, target.layout.connectionAnchorPhase)
      const middle = start.clone().lerp(end, 0.5)
      middle.y += 0.72 + connection.weight * 0.1
      const curve = new THREE.QuadraticBezierCurve3(start, middle, end)
      const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(64))
      const material = maskMaterialInsidePlanets(new THREE.LineBasicMaterial({
        color: 0xb89356,
        transparent: true,
        opacity: Math.min(0.08, 0.025 + connection.weight * 0.016),
        depthWrite: false,
      }))
      const line = new THREE.Line(geometry, material)
      line.renderOrder = -9
      scene.add(line)
      connectionRuntimes.push({
        sourceSlug: connection.sourcePlanetSlug,
        targetSlug: connection.targetPlanetSlug,
        material,
      })
    }

    let frameId = 0
    let lastTime = performance.now()
    let hidden = document.hidden
    let lastProjectionUpdate = 0
    const scaleTarget = new THREE.Vector3()

    const resize = () => {
      const width = host.clientWidth || 640
      const height = host.clientHeight || 520
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }

    const handleVisibility = () => {
      hidden = document.hidden
    }

    const pickPlanet = (event: MouseEvent | PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)

      const intersections = raycaster.intersectObjects(
        runtimes.map((runtime) => runtime.planetMesh),
        false
      )

      return intersections[0] ? planetMeshes.get(intersections[0].object.uuid) : undefined
    }

    const handleClick = (event: MouseEvent) => {
      const slug = pickPlanet(event)

      if (slug) {
        setSelectedPlanetSlug(slug)
        return
      }

      if (selectedSlugRef.current) {
        setSelectedPlanetSlug(undefined)
      }
    }

    const handleDoubleClick = (event: MouseEvent) => {
      const slug = pickPlanet(event)

      if (slug) {
        beginEnterPlanet(slug)
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      const slug = pickPlanet(event)

      if (slug !== hoveredSlugRef.current) {
        setHoveredPlanetSlug(slug)
      }
    }

    const handlePointerLeave = () => {
      setHoveredPlanetSlug(undefined)
    }

    const animate = (time: number) => {
      const delta = Math.min(0.05, (time - lastTime) / 1000)
      lastTime = time

      if (!hidden) {
        const selectedSlug = selectedSlugRef.current
        const hoveredSlug = hoveredSlugRef.current
        const enteringSlug = enteringSlugRef.current
        const selectedRuntime = selectedSlug
          ? runtimes.find((runtime) => runtime.slug === selectedSlug)
          : undefined
        const motionScale = selectedRuntime ? (enteringSlug ? 0.42 : 0.72) : 1
        core.rotation.y += delta * 0.16 * motionScale
        coreHalo.rotation.y -= delta * 0.08 * motionScale

        for (const runtime of runtimes) {
          runtime.orbitAngle += delta * runtime.layout.orbitSpeed * motionScale
          const isSelected = runtime.slug === selectedSlug
          const isHovered = runtime.slug === hoveredSlug
          const isBackground = Boolean(selectedSlug) && !isSelected

          runtime.orbitGroup.position.copy(getOrbitPosition(runtime.layout, runtime.orbitAngle))
          runtime.planetMesh.rotation.y += runtime.layout.rotationSpeed * delta * motionScale
          runtime.satelliteGroup.rotation.y += delta * (isSelected ? 0.08 : 0.035) * motionScale

          for (const satellite of runtime.satellites) {
            satellite.angle += delta * satellite.speed * motionScale
            const satelliteAngle = satellite.angle
            satellite.craft.position.set(
              Math.cos(satelliteAngle) * satellite.orbitRadius,
              Math.sin(satelliteAngle * 1.7 + satellite.phase) * satellite.verticalAmplitude,
              Math.sin(satelliteAngle) * satellite.orbitRadius
            )
            satellite.craft.rotation.set(
              satellite.pitchOffset + Math.sin(time * 0.001 * satellite.rollSpeed) * 0.16,
              -satelliteAngle + satellite.yawOffset,
              satellite.rollOffset + Math.cos(time * 0.001 * satellite.rollSpeed) * 0.2
            )
          }

          const targetScale = isSelected ? 1.12 : isHovered ? 1.05 : isBackground ? 0.94 : 1
          runtime.planetMesh.scale.lerp(
            scaleTarget.setScalar(targetScale),
            1 - Math.exp(-delta * 8)
          )
          runtime.planetMaskMesh.scale.copy(runtime.planetMesh.scale)
          runtime.glowMesh.scale.lerp(
            scaleTarget.setScalar(isSelected || isHovered ? 1.25 : 1),
            1 - Math.exp(-delta * 7)
          )
          runtime.planetMaterial.emissiveIntensity =
            runtime.encoding.glowIntensity * (isSelected ? 0.32 : isHovered ? 0.24 : 0.13)
          runtime.planetMaterial.opacity = isBackground ? 0.62 : 1
          runtime.glowMaterial.opacity =
            runtime.encoding.glowIntensity * (isSelected ? 0.28 : isHovered ? 0.22 : 0.13)
          runtime.orbitMaterial.opacity = THREE.MathUtils.lerp(
            runtime.orbitMaterial.opacity,
            isSelected ? 0.12 : isHovered ? 0.085 : selectedSlug ? 0.014 : 0.03,
            1 - Math.exp(-delta * 5)
          )
        }

        for (const connection of connectionRuntimes) {
          const touchesSelected =
            selectedSlug &&
            (connection.sourceSlug === selectedSlug || connection.targetSlug === selectedSlug)
          const touchesHovered =
            hoveredSlug &&
            (connection.sourceSlug === hoveredSlug || connection.targetSlug === hoveredSlug)
          const targetOpacity = selectedSlug
            ? touchesSelected
              ? 0.1
              : 0.006
            : touchesHovered
              ? 0.075
              : 0.022
          connection.material.opacity = THREE.MathUtils.lerp(
            connection.material.opacity,
            targetOpacity,
            1 - Math.exp(-delta * 5)
          )
        }

        if (selectedRuntime) {
          const selectedPosition = new THREE.Vector3()
          selectedRuntime.planetMesh.getWorldPosition(selectedPosition)
          desiredTarget.copy(selectedPosition)
          desiredCameraPosition
            .copy(selectedPosition)
            .add(
              focusViewDirection
                .clone()
                .multiplyScalar(
                  enteringSlug ? 3.7 + selectedRuntime.baseRadius * 0.75 : 5.2 + selectedRuntime.baseRadius * 1.2
                )
            )
            .add(new THREE.Vector3(0, 0.72 + selectedRuntime.baseRadius * 0.32, 0))
        } else {
          desiredTarget.copy(overviewTarget)
          desiredCameraPosition.copy(overviewCameraPosition)
        }

        const cameraEase = 1 - Math.exp(-delta * (enteringSlug ? 5.8 : 3.15))
        camera.position.lerp(desiredCameraPosition, cameraEase)
        cameraTarget.lerp(desiredTarget, cameraEase)
        camera.lookAt(cameraTarget)

        renderer.render(scene, camera)

        if (time - lastProjectionUpdate > 0) {
          lastProjectionUpdate = time
          const width = host.clientWidth || 640
          const height = host.clientHeight || 520

          for (const runtime of runtimes) {
            const projection = projectPoint({
              object: runtime.labelAnchor,
              camera,
              width,
              height,
              radius: runtime.baseRadius,
            })
            const element = labelRefs.current.get(runtime.slug)

            if (!element) {
              continue
            }

            const isBackground = Boolean(selectedSlug) && runtime.slug !== selectedSlug
            element.dataset.projectedX = projection.x.toFixed(2)
            element.dataset.projectedY = projection.y.toFixed(2)
            element.style.transform = `translate3d(${projection.x.toFixed(2)}px, ${projection.y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${projection.scale.toFixed(3)})`
            element.style.zIndex = `${Math.round(80 - projection.depth * 40)}`
            element.style.opacity = projection.visible ? (isBackground ? '0.38' : '1') : '0'
            element.style.pointerEvents = projection.visible ? 'auto' : 'none'
          }
        }
      }

      frameId = window.requestAnimationFrame(animate)
    }

    resize()
    renderer.domElement.addEventListener('click', handleClick)
    renderer.domElement.addEventListener('dblclick', handleDoubleClick)
    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave)
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('resize', resize)
    frameId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(frameId)
      renderer.domElement.removeEventListener('click', handleClick)
      renderer.domElement.removeEventListener('dblclick', handleDoubleClick)
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('resize', resize)
      disposeObject(scene)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [beginEnterPlanet, connections, onWebGLUnavailable, visualSystem])

  return (
    <div className="absolute inset-0">
      <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />

      <div className="pointer-events-none absolute inset-0">
        {visualSystem.map((datum) => {
          const isHovered = datum.planet.slug === hoveredPlanetSlug
          const isSelected = datum.planet.slug === selectedPlanetSlug

          return (
            <button
              key={datum.planet.slug}
              ref={(element) => setPlanetLabelRef(datum.planet.slug, element)}
              type="button"
              data-planet-hotspot={datum.planet.slug}
              data-projected-x="0"
              data-projected-y="0"
              aria-pressed={isSelected}
              aria-label={`${text(datum.planet.title, language)}. ${
                language === 'zh' ? '聚焦星球' : 'Focus planet'
              }`}
              onClick={() => selectPlanet(datum.planet.slug)}
              onDoubleClick={() => beginEnterPlanet(datum.planet.slug)}
              onMouseEnter={() => setHoveredPlanetSlug(datum.planet.slug)}
              onMouseLeave={() => setHoveredPlanetSlug(undefined)}
              onFocus={() => setHoveredPlanetSlug(datum.planet.slug)}
              onBlur={() => setHoveredPlanetSlug(undefined)}
              className="pointer-events-auto absolute left-0 top-0 min-h-12 min-w-24 rounded-full px-2 py-2 text-center opacity-0 transition-[filter] duration-200 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f8f5ed] dark:focus-visible:ring-offset-neutral-950"
              style={{
                transform: 'translate3d(-9999px, -9999px, 0)',
              }}
            >
              <span
                className={`inline-flex max-w-[9rem] items-center rounded-[0.65rem] border px-2.5 py-1 font-serif text-[0.74rem] font-black leading-none tracking-[0.04em] shadow-[0_8px_18px_rgba(28,18,8,0.22)] backdrop-blur-md transition [text-shadow:0_1px_2px_rgba(0,0,0,0.65)] ${
                  isSelected || isHovered
                    ? 'border-[#f6d28f]/80 bg-[#2b1b0c]/88 text-[#fff4d5] shadow-[0_10px_24px_rgba(55,34,10,0.32)] dark:border-[#d7b878]/65 dark:bg-neutral-950/92 dark:text-[#fff4d5]'
                    : 'border-[#f1d9a6]/70 bg-[#25170b]/76 text-[#fff1c2] dark:border-[#f1d9a6]/38 dark:bg-neutral-950/78 dark:text-[#fff4d5]'
                }`}
              >
                {text(datum.planet.shortTitle, language)}
              </span>
            </button>
          )
        })}
      </div>

      {selectedDatum && (
        <aside
          aria-live="polite"
          className="absolute inset-x-4 bottom-4 z-40 max-h-[72%] overflow-y-auto rounded-lg border border-neutral-200/80 bg-white/90 p-5 text-neutral-950 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-neutral-950/88 dark:text-white sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[22rem]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[#9c6b3f]">
                {language === 'zh' ? '星球聚焦' : 'Planet Focus'}
              </p>
              <h2 className="mt-1 text-2xl font-semibold">
                {text(selectedDatum.planet.title, language)}
              </h2>
            </div>
            <button
              type="button"
              onClick={closeFocus}
              className="rounded-md border border-neutral-200 p-2 text-neutral-500 transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] dark:border-white/10 dark:text-neutral-300 dark:hover:border-white/30 dark:hover:text-white"
              aria-label={language === 'zh' ? '关闭星球信息' : 'Close planet focus'}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <p className="mt-3 text-base leading-7 text-neutral-600 dark:text-neutral-300">
            {text(selectedDatum.planet.description, language)}
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm text-neutral-500 dark:text-neutral-400">
            <div className="rounded-md border border-neutral-200 bg-white/60 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <dt className="font-semibold uppercase">{language === 'zh' ? '内容密度' : 'Density'}</dt>
              <dd className="mt-1 text-lg font-semibold text-neutral-950 dark:text-white">
                {selectedDatum.metrics.contentScore.toFixed(1)}
              </dd>
            </div>
            <div className="rounded-md border border-neutral-200 bg-white/60 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <dt className="font-semibold uppercase">{language === 'zh' ? '项目数' : 'Projects'}</dt>
              <dd className="mt-1 text-lg font-semibold text-neutral-950 dark:text-white">
                {selectedDatum.metrics.projectCount}
              </dd>
            </div>
            <div className="rounded-md border border-neutral-200 bg-white/60 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <dt className="font-semibold uppercase">{language === 'zh' ? '开放问题' : 'Open Questions'}</dt>
              <dd className="mt-1 text-lg font-semibold text-neutral-950 dark:text-white">
                {selectedDatum.metrics.openQuestionCount}
              </dd>
            </div>
            <div className="rounded-md border border-neutral-200 bg-white/60 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <dt className="font-semibold uppercase">{language === 'zh' ? '最近活跃度' : 'Activity'}</dt>
              <dd className="mt-1 text-lg font-semibold text-neutral-950 dark:text-white">
                {selectedDatum.metrics.recentActivityScore}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => beginEnterPlanet(selectedDatum.planet.slug)}
            disabled={enteringPlanetSlug === selectedDatum.planet.slug}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-neutral-950 px-4 py-3 text-base font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-progress disabled:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c6b3f] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 dark:disabled:bg-neutral-400 dark:focus-visible:ring-offset-neutral-950"
          >
            {enteringPlanetSlug === selectedDatum.planet.slug
              ? language === 'zh'
                ? '进入中'
                : 'Entering'
              : language === 'zh'
                ? '进入星球'
                : 'Enter Planet'}
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </aside>
      )}

    </div>
  )
}
