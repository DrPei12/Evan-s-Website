import * as THREE from 'three'

import type { AtlasRouteStop, AtlasWorldScene } from '@/lib/knowledgeAtlasWorlds'

/**
 * Procedural Three.js atrium for the RAG library world (slice 1: stop1 entry-hall
 * + stop2 index-wall). BARE three only — no fiber, no drei.
 *
 * Art spec (REFERENCES.md): Calgary warm-wood daylight atrium — tall light-well,
 * white-oak floor, vertical corduroy wood-slat side walls, a top skylight casting
 * diffuse warm light (#f6efdd). The index-wall is a card-catalog drawer grid with
 * brass pulls; cells whose category has public entries glow restrained RAG green.
 *
 * This module owns ALL GPU resources it creates and exposes a single `dispose()`
 * that releases geometry, materials AND textures, so the React layer can clean up
 * deterministically on unmount / WebGL context loss.
 */

const PALETTE = {
  woodLight: 0xd0b88c, // white-oak floor (light warm)
  woodMid: 0xc2a87f, // hemlock side slats (mid warm)
  woodDeep: 0xb3966c, // deep structure
  brass: 0x9c6b3f, // metal pulls
  green: 0x557c55, // RAG accent
  greenGlow: 0x9dbb8b, // lit-cell glow
  skylight: 0xf6efdd, // diffuse warm skylight
  skylightCool: 0xe7d8ba, // skylight gradient base
} as const

export type AtriumNodeAnchor = {
  entrySlug: string
  object: THREE.Object3D
}

export type AtriumScene = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  /** Camera framing target per stop slug (where lookAt points + dolly lands). */
  stopFraming: Map<string, { position: THREE.Vector3; target: THREE.Vector3 }>
  /** Node anchors keyed by stop slug, for projection-driven DOM placement. */
  nodeAnchorsByStop: Map<string, AtriumNodeAnchor[]>
  dispose: () => void
}

/**
 * Build a tall, open warm-wood atrium with a skylight overhead and a card-catalog
 * index-wall facing the camera. Only stop1/stop2 geometry is built (slice 1).
 */
export function buildAtriumScene(
  worldScene: AtlasWorldScene,
  /** Per-stop set of entry slugs whose category has public entries (lit cells). */
  litEntrySlugsByStop: Map<string, Set<string>>
): AtriumScene {
  const scene = new THREE.Scene()
  scene.background = null

  // Track every disposable so cleanup is exhaustive (geometry + material + texture).
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []
  const textures: THREE.Texture[] = []

  const track = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.push(g)
    return g
  }
  const trackMat = <T extends THREE.Material>(m: T) => {
    materials.push(m)
    return m
  }
  const trackTex = <T extends THREE.Texture>(t: T) => {
    textures.push(t)
    return t
  }

  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 200)

  // ----- Lighting: diffuse warm skylight, no hard shadows -----
  const ambient = new THREE.AmbientLight(PALETTE.skylight, 1.15)
  const skylight = new THREE.DirectionalLight(PALETTE.skylight, 2.1)
  skylight.position.set(0, 14, 2)
  const fill = new THREE.HemisphereLight(PALETTE.skylight, PALETTE.woodDeep, 0.7)
  const greenBounce = new THREE.PointLight(PALETTE.greenGlow, 0.5, 28)
  greenBounce.position.set(0, 2, -4)
  scene.add(ambient, skylight, fill, greenBounce)

  // ----- White-oak floor -----
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: PALETTE.woodLight,
      roughness: 0.82,
      metalness: 0.02,
    })
  )
  const floor = new THREE.Mesh(
    track(new THREE.PlaneGeometry(24, 60)),
    floorMat
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, 0, -8)
  scene.add(floor)

  // ----- Vertical corduroy wood-slat side walls (Calgary rhythm) -----
  const slatMatLight = trackMat(
    new THREE.MeshStandardMaterial({
      color: PALETTE.woodMid,
      roughness: 0.7,
      metalness: 0.03,
    })
  )
  const slatMatDeep = trackMat(
    new THREE.MeshStandardMaterial({
      color: PALETTE.woodDeep,
      roughness: 0.68,
      metalness: 0.03,
    })
  )
  const slatGeometry = track(new THREE.BoxGeometry(0.14, 14, 0.5))
  const slatCount = 26
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < slatCount; i += 1) {
      const slat = new THREE.Mesh(
        slatGeometry,
        i % 2 === 0 ? slatMatLight : slatMatDeep
      )
      slat.position.set(side * 6.4, 7, -i * 1.6 + 2)
      scene.add(slat)
    }
  }

  // ----- Top skylight panel: emissive warm gradient plane -----
  const skylightTexture = trackTex(createSkylightTexture())
  const skylightMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: skylightTexture,
      transparent: true,
      opacity: 0.9,
    })
  )
  const skylightPanel = new THREE.Mesh(
    track(new THREE.PlaneGeometry(11, 40)),
    skylightMat
  )
  skylightPanel.rotation.x = Math.PI / 2
  skylightPanel.position.set(0, 13.8, -8)
  scene.add(skylightPanel)

  const nodeAnchorsByStop = new Map<string, AtriumNodeAnchor[]>()
  const stopFraming = new Map<
    string,
    { position: THREE.Vector3; target: THREE.Vector3 }
  >()

  // ----- Entry-hall: central overview plinth (no knowledge nodes) -----
  const entryHall = worldScene.stops.find((s) => s.slug === 'entry-hall')
  if (entryHall) {
    const plinthMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.woodDeep,
        roughness: 0.6,
        metalness: 0.05,
      })
    )
    const plinth = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.9, 1.1, 1.2, 32)),
      plinthMat
    )
    plinth.position.set(0, 0.6, -1)
    scene.add(plinth)
    nodeAnchorsByStop.set('entry-hall', [])
    stopFraming.set('entry-hall', {
      position: new THREE.Vector3(0, 2.2, 4.5),
      target: new THREE.Vector3(0, 1.4, -2),
    })
  }

  // ----- Index-wall: card-catalog drawer grid + brass pulls + lit green cells -----
  const indexWall = worldScene.stops.find((s) => s.slug === 'index-wall')
  if (indexWall) {
    const wallZ = -6.6
    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.woodMid,
        roughness: 0.72,
        metalness: 0.04,
      })
    )
    const wall = new THREE.Mesh(
      track(new THREE.BoxGeometry(8, 5, 0.4)),
      wallMat
    )
    wall.position.set(0, 2.6, wallZ - 0.3)
    scene.add(wall)

    const litSlugs = litEntrySlugsByStop.get('index-wall') ?? new Set<string>()
    const drawerNodes = buildDrawerGrid({
      wallZ,
      stop: indexWall,
      litEntrySlugs: litSlugs,
      track,
      trackMat,
    })
    drawerNodes.group.forEach((mesh) => scene.add(mesh))
    nodeAnchorsByStop.set('index-wall', drawerNodes.anchors)

    stopFraming.set('index-wall', {
      position: new THREE.Vector3(0, 2.4, 0.4),
      target: new THREE.Vector3(0, 2.4, wallZ),
    })
  }

  const dispose = () => {
    geometries.forEach((g) => g.dispose())
    materials.forEach((m) => m.dispose())
    textures.forEach((t) => t.dispose())
    scene.clear()
  }

  return { scene, camera, stopFraming, nodeAnchorsByStop, dispose }
}

/**
 * Card-catalog drawer grid. Each cell is a small recessed drawer with a brass
 * pull; cells whose entry has public content glow restrained RAG green and carry
 * a node anchor for DOM projection. Empty cells stay un-lit.
 */
function buildDrawerGrid({
  wallZ,
  stop,
  litEntrySlugs,
  track,
  trackMat,
}: {
  wallZ: number
  stop: AtlasRouteStop
  litEntrySlugs: Set<string>
  track: <T extends THREE.BufferGeometry>(g: T) => T
  trackMat: <T extends THREE.Material>(m: T) => T
}): { group: THREE.Object3D[]; anchors: AtriumNodeAnchor[] } {
  const group: THREE.Object3D[] = []
  const anchors: AtriumNodeAnchor[] = []

  const cols = 4
  const rows = 3
  const cellW = 1.5
  const cellH = 1.0
  const gap = 0.12
  const gridW = cols * cellW + (cols - 1) * gap
  const gridH = rows * cellH + (rows - 1) * gap
  const startX = -gridW / 2 + cellW / 2
  const startY = 2.6 + gridH / 2 - cellH / 2

  const drawerGeometry = track(new THREE.BoxGeometry(cellW, cellH, 0.22))
  const pullGeometry = track(new THREE.BoxGeometry(0.34, 0.07, 0.06))

  // Shared dim/lit materials so the grid stays cheap (a handful of materials).
  const dimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb3966c,
      roughness: 0.66,
      metalness: 0.05,
    })
  )
  const litMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6f8f6a,
      roughness: 0.55,
      metalness: 0.05,
      emissive: 0x9dbb8b,
      emissiveIntensity: 0.55,
    })
  )
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9c6b3f,
      roughness: 0.4,
      metalness: 0.6,
    })
  )

  // Map node entry slugs to grid cells in declared order; remaining cells are
  // decorative empty drawers (un-lit).
  const nodeBySlug = new Map(stop.nodes.map((node) => [node.entrySlug, node]))
  const litNodeSlugs = stop.nodes
    .map((node) => node.entrySlug)
    .filter((slug) => litEntrySlugs.has(slug))

  let cellIndex = 0
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = startX + col * (cellW + gap)
      const y = startY - row * (cellH + gap)

      const assignedSlug = litNodeSlugs[cellIndex]
      const isLit = Boolean(assignedSlug)

      const drawer = new THREE.Mesh(drawerGeometry, isLit ? litMat : dimMat)
      drawer.position.set(x, y, wallZ)
      group.push(drawer)

      const pull = new THREE.Mesh(pullGeometry, brassMat)
      pull.position.set(x, y - 0.04, wallZ + 0.13)
      group.push(pull)

      if (isLit && assignedSlug && nodeBySlug.has(assignedSlug)) {
        const anchor = new THREE.Object3D()
        // Anchor sits just in front of the drawer face so the DOM card hovers
        // over the lit cell (foreground card + leader line per design).
        anchor.position.set(x, y, wallZ + 0.2)
        group.push(anchor)
        anchors.push({ entrySlug: assignedSlug, object: anchor })
        cellIndex += 1
      }
    }
  }

  return { group, anchors }
}

/** Procedural skylight gradient texture (#f6efdd -> #e7d8ba), no external image. */
function createSkylightTexture(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 8
  canvas.height = 128
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, '#f6efdd')
    gradient.addColorStop(1, '#e7d8ba')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export { PALETTE as ATRIUM_PALETTE }
