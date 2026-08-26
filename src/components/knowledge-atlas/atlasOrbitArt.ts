import * as THREE from 'three'

import type { AtlasPlanetSlug } from '@/lib/knowledgeAtlasTypes'

type PlanetStyle =
  | 'gas-giant'
  | 'crystalline'
  | 'archipelago'
  | 'mechanical'
  | 'storm'
  | 'lunar'

export type SatelliteModelType =
  | 'survey-orbiter'
  | 'deep-space-telescope'
  | 'relay-communications'
  | 'solar-sail-probe'

export type MissionCraft = {
  group: THREE.Group
  modelType: SatelliteModelType
  clearanceRadius: number
}

export type PlanetaryRingSystem = {
  group: THREE.Group
  spinGroup: THREE.Group
  outerRadius: number
}

const PLANET_STYLE_BY_SLUG: Record<AtlasPlanetSlug, PlanetStyle> = {
  'ai-research': 'gas-giant',
  'ai-agents': 'crystalline',
  rag: 'archipelago',
  'developer-tools': 'mechanical',
  'product-judgment': 'storm',
  'personal-systems': 'lunar',
}

function stableHash(value: string) {
  let hash = 0

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }

  return hash
}

function mulberry32(seed: number) {
  return () => {
    let value = (seed += 0x6d2b79f5)
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function rgba(color: THREE.Color, alpha: number) {
  return `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(
    color.b * 255
  )}, ${alpha})`
}

function createPlanetTexture(
  slug: AtlasPlanetSlug,
  color: string,
  accent: string
) {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 192
  const context = canvas.getContext('2d')

  if (!context) {
    return null
  }

  const style = PLANET_STYLE_BY_SLUG[slug]
  const base = new THREE.Color(color)
  const highlight = new THREE.Color(accent)
  const random = mulberry32(stableHash(`${slug}:surface-v2`))
  context.fillStyle = `#${base.getHexString()}`
  context.fillRect(0, 0, canvas.width, canvas.height)

  if (style === 'gas-giant' || style === 'storm') {
    for (let band = 0; band < 22; band += 1) {
      const height = 5 + random() * 9
      const y = (band / 22) * canvas.height + Math.sin(band * 1.4) * 4
      context.fillStyle = rgba(
        band % 3 === 0 ? highlight : base.clone().lerp(highlight, 0.35 + random() * 0.2),
        style === 'storm' ? 0.16 + random() * 0.12 : 0.1 + random() * 0.1
      )
      context.fillRect(0, y, canvas.width, height)
    }

    const vortexCount = style === 'storm' ? 7 : 3
    for (let vortex = 0; vortex < vortexCount; vortex += 1) {
      const x = random() * canvas.width
      const y = random() * canvas.height
      context.strokeStyle = rgba(highlight, 0.18 + random() * 0.2)
      context.lineWidth = 2 + random() * 4
      context.beginPath()
      context.ellipse(x, y, 18 + random() * 38, 5 + random() * 12, random(), 0, Math.PI * 2)
      context.stroke()
    }
  }

  if (style === 'crystalline') {
    for (let facet = 0; facet < 78; facet += 1) {
      const x = random() * canvas.width
      const y = random() * canvas.height
      const size = 12 + random() * 34
      context.fillStyle = rgba(
        random() > 0.45 ? highlight : base.clone().offsetHSL(0, 0, random() * 0.22),
        0.08 + random() * 0.2
      )
      context.beginPath()
      context.moveTo(x, y - size)
      context.lineTo(x + size * (0.45 + random() * 0.4), y + size * 0.42)
      context.lineTo(x - size * (0.35 + random() * 0.45), y + size * 0.62)
      context.closePath()
      context.fill()
    }
  }

  if (style === 'archipelago') {
    context.fillStyle = rgba(highlight.clone().multiplyScalar(0.62), 0.28)
    context.fillRect(0, 0, canvas.width, canvas.height)
    for (let island = 0; island < 48; island += 1) {
      context.fillStyle = rgba(
        base.clone().offsetHSL((random() - 0.5) * 0.05, 0.05, random() * 0.16),
        0.42 + random() * 0.34
      )
      context.beginPath()
      context.ellipse(
        random() * canvas.width,
        random() * canvas.height,
        8 + random() * 30,
        4 + random() * 16,
        random() * Math.PI,
        0,
        Math.PI * 2
      )
      context.fill()
    }
    context.fillStyle = 'rgba(238, 242, 220, 0.56)'
    context.fillRect(0, 0, canvas.width, 15)
    context.fillRect(0, canvas.height - 14, canvas.width, 14)
  }

  if (style === 'mechanical') {
    context.strokeStyle = rgba(highlight, 0.22)
    context.lineWidth = 2
    for (let x = 0; x <= canvas.width; x += 32) {
      context.beginPath()
      context.moveTo(x, 0)
      context.lineTo(x + 22, canvas.height)
      context.stroke()
    }
    for (let y = 0; y <= canvas.height; y += 24) {
      context.beginPath()
      context.moveTo(0, y)
      context.lineTo(canvas.width, y + 4 * Math.sin(y))
      context.stroke()
    }
    for (let rivet = 0; rivet < 80; rivet += 1) {
      context.fillStyle = rgba(highlight, 0.22 + random() * 0.28)
      context.beginPath()
      context.arc(random() * canvas.width, random() * canvas.height, 1 + random() * 2.2, 0, Math.PI * 2)
      context.fill()
    }
  }

  if (style === 'lunar') {
    for (let crater = 0; crater < 62; crater += 1) {
      const radius = 2 + random() * 12
      const x = random() * canvas.width
      const y = random() * canvas.height
      context.fillStyle = `rgba(20, 13, 16, ${0.08 + random() * 0.24})`
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fill()
      context.strokeStyle = rgba(highlight, 0.08 + random() * 0.12)
      context.lineWidth = 1.2
      context.stroke()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping

  return texture
}

function createPlanetGeometry(slug: AtlasPlanetSlug, radius: number) {
  const style = PLANET_STYLE_BY_SLUG[slug]

  if (style === 'crystalline') {
    return new THREE.IcosahedronGeometry(radius, 4)
  }

  if (style === 'lunar') {
    return new THREE.DodecahedronGeometry(radius, 5)
  }

  return new THREE.SphereGeometry(radius, 64, 42)
}

export function createPlanetSurface({
  slug,
  radius,
  color,
  accent,
  glowIntensity,
}: {
  slug: AtlasPlanetSlug
  radius: number
  color: string
  accent: string
  glowIntensity: number
}) {
  const style = PLANET_STYLE_BY_SLUG[slug]
  const roughnessByStyle: Record<PlanetStyle, number> = {
    'gas-giant': 0.68,
    crystalline: 0.42,
    archipelago: 0.82,
    mechanical: 0.48,
    storm: 0.71,
    lunar: 0.96,
  }
  const metalnessByStyle: Record<PlanetStyle, number> = {
    'gas-giant': 0.015,
    crystalline: 0.14,
    archipelago: 0.01,
    mechanical: 0.56,
    storm: 0.01,
    lunar: 0,
  }
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createPlanetTexture(slug, color, accent) ?? undefined,
    roughness: roughnessByStyle[style],
    metalness: metalnessByStyle[style],
    clearcoat: style === 'crystalline' ? 0.62 : style === 'mechanical' ? 0.32 : 0.18,
    clearcoatRoughness: 0.54,
    emissive: color,
    emissiveIntensity: glowIntensity * 0.13,
    transparent: true,
    opacity: 1,
    flatShading: style === 'crystalline' || style === 'lunar',
  })

  return {
    geometry: createPlanetGeometry(slug, radius),
    material,
  }
}

export function createPlanetaryRingSystem({
  slug,
  radius,
  accent,
  encodedRingCount,
  axialTilt,
}: {
  slug: AtlasPlanetSlug
  radius: number
  accent: string
  encodedRingCount: number
  axialTilt: number
}): PlanetaryRingSystem | null {
  const isDeveloperRing = slug === 'developer-tools'
  const ringCount = Math.max(encodedRingCount, isDeveloperRing ? 1 : 0)

  if (ringCount === 0) {
    return null
  }

  const group = new THREE.Group()
  const spinGroup = new THREE.Group()
  group.add(spinGroup)
  const palette = [0x6f4b35, 0xc59b67, 0xead9ae, 0x9d6a45, 0xd7b980, 0x5e4438, 0xb98958]
  const bandCount = isDeveloperRing ? 7 : Math.max(3, ringCount * 2)
  let outerRadius = radius

  for (let bandIndex = 0; bandIndex < bandCount; bandIndex += 1) {
    const innerRadius = radius * (isDeveloperRing ? 1.24 + bandIndex * 0.115 : 1.28 + bandIndex * 0.13)
    const bandWidth = radius * (isDeveloperRing ? (bandIndex === 4 ? 0.055 : 0.095) : 0.055)
    outerRadius = innerRadius + bandWidth
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(innerRadius, outerRadius, 192),
      new THREE.MeshPhysicalMaterial({
        color: isDeveloperRing ? palette[bandIndex] : accent,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isDeveloperRing ? 0.25 - Math.abs(3 - bandIndex) * 0.025 : 0.18 - bandIndex * 0.012,
        depthWrite: false,
        roughness: 0.78,
        metalness: 0.04,
        emissive: accent,
        emissiveIntensity: 0.018,
      })
    )
    ring.renderOrder = 12
    spinGroup.add(ring)
  }

  if (isDeveloperRing) {
    const random = mulberry32(stableHash(`${slug}:ring-dust`))
    const positions: number[] = []

    for (let index = 0; index < 320; index += 1) {
      const angle = random() * Math.PI * 2
      const dustRadius = radius * (1.25 + Math.pow(random(), 0.84) * 0.78)
      positions.push(
        Math.cos(angle) * dustRadius,
        Math.sin(angle) * dustRadius,
        (random() - 0.5) * radius * 0.018
      )
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    spinGroup.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0xd7b477,
          size: radius * 0.018,
          transparent: true,
          opacity: 0.52,
          depthWrite: false,
        })
      )
    )
  }

  group.rotation.x = isDeveloperRing ? Math.PI / 2.72 : Math.PI / 2.48
  group.rotation.y = THREE.MathUtils.degToRad(axialTilt)
  spinGroup.rotation.z = THREE.MathUtils.degToRad(stableHash(`${slug}:ring-phase`) % 360)

  return { group, spinGroup, outerRadius }
}

function createSolarTexture(accent: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 96
  const context = canvas.getContext('2d')

  if (!context) {
    return null
  }

  context.fillStyle = '#101722'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.strokeStyle = accent
  context.globalAlpha = 0.42
  context.lineWidth = 2

  for (let x = 0; x <= canvas.width; x += 24) {
    context.beginPath()
    context.moveTo(x, 0)
    context.lineTo(x, canvas.height)
    context.stroke()
  }

  for (let y = 0; y <= canvas.height; y += 24) {
    context.beginPath()
    context.moveTo(0, y)
    context.lineTo(canvas.width, y)
    context.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createSolarWing(size: number, accent: string, side: number) {
  const group = new THREE.Group()
  const panelMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createSolarTexture(accent) ?? undefined,
    roughness: 0.34,
    metalness: 0.32,
    clearcoat: 0.3,
  })
  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0xbfa776,
    roughness: 0.34,
    metalness: 0.72,
  })
  const boom = new THREE.Mesh(
    new THREE.CylinderGeometry(size * 0.018, size * 0.018, size * 0.48, 8),
    frameMaterial
  )
  boom.rotation.z = Math.PI / 2
  boom.position.x = side * size * 0.24
  group.add(boom)
  const hinge = new THREE.Mesh(
    new THREE.CylinderGeometry(size * 0.055, size * 0.055, size * 0.07, 12),
    frameMaterial
  )
  hinge.rotation.x = Math.PI / 2
  hinge.position.x = side * size * 0.49
  group.add(hinge)

  for (let segment = 0; segment < 3; segment += 1) {
    const panelRoot = new THREE.Group()
    const panelWidth = size * 0.32
    const panelHeight = size * 0.34
    panelRoot.add(
      new THREE.Mesh(
        new THREE.BoxGeometry(panelWidth, panelHeight, size * 0.024),
        panelMaterial
      )
    )

    for (const edge of [-1, 1]) {
      const sideRail = new THREE.Mesh(
        new THREE.BoxGeometry(size * 0.022, panelHeight * 1.06, size * 0.038),
        frameMaterial
      )
      sideRail.position.x = edge * panelWidth * 0.5
      panelRoot.add(sideRail)
      const crossRail = new THREE.Mesh(
        new THREE.BoxGeometry(panelWidth * 1.05, size * 0.018, size * 0.038),
        frameMaterial
      )
      crossRail.position.y = edge * panelHeight * 0.5
      panelRoot.add(crossRail)
    }

    panelRoot.position.x = side * size * (0.68 + segment * 0.36)
    panelRoot.rotation.y = side * (0.025 + segment * 0.012)
    group.add(panelRoot)

    if (segment < 2) {
      const knuckle = hinge.clone()
      knuckle.scale.setScalar(0.62)
      knuckle.position.x = side * size * (0.86 + segment * 0.36)
      group.add(knuckle)
    }
  }

  group.rotation.y = side * 0.08
  group.rotation.z = side * 0.035
  return group
}

function createDish(size: number, material: THREE.Material) {
  const points: THREE.Vector2[] = []

  for (let index = 0; index <= 10; index += 1) {
    const radius = (index / 10) * size
    points.push(new THREE.Vector2(radius, (radius * radius * 0.34) / size))
  }

  return new THREE.Mesh(new THREE.LatheGeometry(points, 28), material)
}

function createSail(size: number, material: THREE.Material, side: number) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [0, -size * 0.44, 0, side * size, 0, 0, 0, size * 0.44, 0],
      3
    )
  )
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, material)
}

function createEquipmentBus(
  size: number,
  metal: THREE.Material,
  gold: THREE.MeshPhysicalMaterial,
  dark: THREE.Material
) {
  const group = new THREE.Group()
  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(size * 0.66, size * 0.46, size * 0.42, 2, 2, 2),
    metal
  )
  const wrapMaterial = gold.clone()
  wrapMaterial.transparent = true
  wrapMaterial.opacity = 0.82
  const thermalWrap = new THREE.Mesh(
    new THREE.BoxGeometry(size * 0.69, size * 0.3, size * 0.445),
    wrapMaterial
  )
  group.add(bus, thermalWrap)

  for (const [ySign, zSign] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ]) {
    const corner = new THREE.Mesh(
      new THREE.CylinderGeometry(size * 0.026, size * 0.026, size * 0.7, 8),
      dark
    )
    corner.rotation.z = Math.PI / 2
    corner.position.set(0, ySign * size * 0.22, zSign * size * 0.2)
    group.add(corner)
  }

  return group
}

function addThrusterCluster(
  group: THREE.Group,
  size: number,
  dark: THREE.Material,
  gold: THREE.Material
) {
  for (const ySign of [-1, 1]) {
    for (const zSign of [-1, 1]) {
      const nozzle = new THREE.Mesh(
        new THREE.ConeGeometry(size * 0.045, size * 0.16, 12, 1, true),
        dark
      )
      nozzle.rotation.z = -Math.PI / 2
      nozzle.position.set(-size * 0.42, ySign * size * 0.13, zSign * size * 0.12)
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(size * 0.052, size * 0.052, size * 0.035, 12),
        gold
      )
      collar.rotation.z = Math.PI / 2
      collar.position.set(-size * 0.35, nozzle.position.y, nozzle.position.z)
      group.add(nozzle, collar)
    }
  }
}

function addSensorMast(
  group: THREE.Group,
  size: number,
  dark: THREE.Material,
  gold: THREE.Material,
  lens: THREE.Material,
  direction = 1
) {
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(size * 0.018, size * 0.018, size * 0.5, 8),
    dark
  )
  mast.position.y = size * 0.34
  const gimbal = new THREE.Mesh(
    new THREE.CylinderGeometry(size * 0.07, size * 0.07, size * 0.06, 16),
    gold
  )
  gimbal.position.y = size * 0.6
  gimbal.rotation.x = Math.PI / 2
  const camera = new THREE.Mesh(
    new THREE.CylinderGeometry(size * 0.052, size * 0.07, size * 0.14, 16),
    lens
  )
  camera.position.set(direction * size * 0.08, size * 0.63, size * 0.03)
  camera.rotation.z = direction * Math.PI / 2
  group.add(mast, gimbal, camera)
}

export function createMissionCraft({
  bodySize,
  roleIndex,
  variantSeed,
  accent,
}: {
  bodySize: number
  roleIndex: number
  variantSeed: number
  accent: string
}): MissionCraft {
  const group = new THREE.Group()
  const variant = variantSeed % 4
  const metal = new THREE.MeshPhysicalMaterial({
    color: 0xd8c9ae,
    roughness: 0.38,
    metalness: 0.68,
    clearcoat: 0.18,
    flatShading: true,
  })
  const dark = new THREE.MeshStandardMaterial({
    color: 0x252a2c,
    roughness: 0.48,
    metalness: 0.62,
  })
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xcaa35d,
    roughness: 0.44,
    metalness: 0.74,
    sheen: 0.18,
  })
  const lens = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(accent).multiplyScalar(0.72),
    roughness: 0.14,
    metalness: 0.15,
    clearcoat: 1,
    emissive: accent,
    emissiveIntensity: 0.14,
  })
  let modelType: SatelliteModelType

  if (variant === 0) {
    modelType = 'survey-orbiter'
    group.add(createEquipmentBus(bodySize, metal, gold, dark))
    group.add(
      createSolarWing(bodySize * 0.9, accent, -1),
      createSolarWing(bodySize * 0.9, accent, 1)
    )
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(bodySize * 0.016, bodySize * 0.016, bodySize * 0.38, 8),
      dark
    )
    mast.position.y = bodySize * 0.34
    const dish = createDish(bodySize * 0.24, metal)
    dish.position.y = bodySize * 0.58
    dish.rotation.z = 0.18
    const feed = new THREE.Mesh(
      new THREE.CylinderGeometry(bodySize * 0.018, bodySize * 0.028, bodySize * 0.18, 10),
      lens
    )
    feed.position.set(bodySize * 0.045, bodySize * 0.63, 0)
    group.add(mast, dish, feed)
    addSensorMast(group, bodySize * 0.72, dark, gold, lens, -1)
  } else if (variant === 1) {
    modelType = 'deep-space-telescope'
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(bodySize * 0.2, bodySize * 0.25, bodySize * 0.84, 24),
      dark
    )
    barrel.rotation.x = Math.PI / 2
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(bodySize * 0.24, bodySize * 0.038, 10, 36),
      gold
    )
    collar.position.z = bodySize * 0.41
    const optic = new THREE.Mesh(
      new THREE.CylinderGeometry(bodySize * 0.14, bodySize * 0.2, bodySize * 0.2, 24),
      lens
    )
    optic.rotation.x = Math.PI / 2
    optic.position.z = bodySize * 0.51
    const sunShield = new THREE.Mesh(
      new THREE.CylinderGeometry(bodySize * 0.34, bodySize * 0.3, bodySize * 0.045, 28),
      metal
    )
    sunShield.rotation.x = Math.PI / 2
    sunShield.position.z = -bodySize * 0.34
    const leftRadiator = createSolarWing(bodySize * 0.64, accent, -1)
    const rightRadiator = createSolarWing(bodySize * 0.64, accent, 1)
    leftRadiator.rotation.x = 0.22
    rightRadiator.rotation.x = -0.22
    group.add(barrel, collar, optic, sunShield, leftRadiator, rightRadiator)
    addSensorMast(group, bodySize * 0.58, dark, gold, lens, 1)
  } else if (variant === 2) {
    modelType = 'relay-communications'
    const bus = createEquipmentBus(bodySize * 0.9, dark, gold, metal)
    bus.rotation.z = Math.PI / 4
    group.add(bus)
    const truss = new THREE.Mesh(
      new THREE.CylinderGeometry(bodySize * 0.018, bodySize * 0.018, bodySize * 0.7, 8),
      metal
    )
    truss.rotation.z = Math.PI / 2
    truss.position.x = bodySize * 0.4
    const dish = createDish(bodySize * 0.36, metal)
    dish.rotation.z = -Math.PI / 2
    dish.position.x = bodySize * 0.86
    const feedBoom = new THREE.Mesh(
      new THREE.CylinderGeometry(bodySize * 0.012, bodySize * 0.012, bodySize * 0.28, 8),
      dark
    )
    feedBoom.rotation.z = Math.PI / 2
    feedBoom.position.x = bodySize * 1.02
    const feed = new THREE.Mesh(new THREE.OctahedronGeometry(bodySize * 0.055, 0), lens)
    feed.position.x = bodySize * 1.17
    const leftWing = createSolarWing(bodySize * 0.76, accent, -1)
    const rightWing = createSolarWing(bodySize * 0.76, accent, 1)
    leftWing.rotation.z = Math.PI / 2
    rightWing.rotation.z = Math.PI / 2
    group.add(truss, dish, feedBoom, feed, leftWing, rightWing)
  } else {
    modelType = 'solar-sail-probe'
    const core = createEquipmentBus(bodySize * 0.7, gold, metal, dark)
    const sailMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xe9dcc2,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
      roughness: 0.66,
      metalness: 0.18,
      sheen: 0.5,
    })
    const leftSail = createSail(bodySize * 0.92, sailMaterial, -1)
    const rightSail = createSail(bodySize * 0.92, sailMaterial, 1)
    leftSail.position.x = -bodySize * 0.18
    rightSail.position.x = bodySize * 0.18
    leftSail.rotation.y = -0.18
    rightSail.rotation.y = 0.18
    const upperSail = createSail(bodySize * 0.76, sailMaterial.clone(), 1)
    const lowerSail = createSail(bodySize * 0.76, sailMaterial.clone(), -1)
    upperSail.rotation.z = Math.PI / 2
    lowerSail.rotation.z = Math.PI / 2
    upperSail.position.y = bodySize * 0.18
    lowerSail.position.y = -bodySize * 0.18
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(bodySize * 0.1, 0), lens)
    beacon.position.z = bodySize * 0.34
    group.add(core, leftSail, rightSail, upperSail, lowerSail, beacon)
    addSensorMast(group, bodySize * 0.54, dark, gold, lens, 1)
  }

  addThrusterCluster(group, bodySize, dark, gold)
  group.rotation.y = roleIndex * 0.13

  return {
    group,
    modelType,
    clearanceRadius:
      bodySize * (variant === 2 ? 1.72 : variant === 3 ? 1.48 : 1.62),
  }
}
