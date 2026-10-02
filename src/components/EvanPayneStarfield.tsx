'use client'

import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import * as THREE from 'three'

import styles from './EvanPayneStarfield.module.css'

type Language = 'en' | 'zh'

type PointCloudData = {
  colors: Float32Array
  orbits: Float32Array
  phases: Float32Array
  sizes: Float32Array
  starts: Float32Array
  targets: Float32Array
}

const DESKTOP_PARTICLES = 9000
const TABLET_PARTICLES = 6000
const MOBILE_PARTICLES = 3600

const vertexShader = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uProgress;
  uniform float uScroll;
  uniform float uTime;

  attribute vec3 aDisplacement;
  attribute float aOrbit;
  attribute float aPhase;
  attribute float aSize;
  attribute vec3 aTarget;

  varying float vAlpha;
  varying vec3 vColor;
  varying float vSpark;

  float easeInOut(float value) {
    return value * value * (3.0 - 2.0 * value);
  }

  void main() {
    float progress = easeInOut(uProgress);
    float settled = smoothstep(0.72, 1.0, progress);
    float remaining = 1.0 - progress;
    vec3 scattered = position;
    float turn = remaining * (0.45 + aPhase * 0.08) + uTime * 0.025;
    float cosine = cos(turn);
    float sine = sin(turn);

    scattered.xy = mat2(cosine, -sine, sine, cosine) * scattered.xy;
    scattered.z += sin(uTime * 0.42 + aPhase) * remaining * 0.42;

    float orbitAngle = atan(aTarget.y / 2.65, aTarget.x / 4.85) + uTime * 0.12;
    float orbitScale = length(vec2(aTarget.x / 4.85, aTarget.y / 2.65));
    vec3 orbitTarget = vec3(
      cos(orbitAngle) * 4.85 * orbitScale,
      sin(orbitAngle) * 2.65 * orbitScale,
      sin(orbitAngle * 2.0) * 0.72
    );
    vec3 animatedTarget = mix(aTarget, orbitTarget, aOrbit * settled);
    float flowPhase = uTime * 0.82 + aPhase + animatedTarget.x * 0.34 - animatedTarget.y * 0.22;
    vec3 flowOffset = vec3(
      sin(flowPhase),
      cos(flowPhase * 1.13),
      sin(flowPhase * 0.79)
    ) * mix(0.075, 0.025, aOrbit);
    animatedTarget += flowOffset * settled;

    vec3 finalPosition = mix(scattered, animatedTarget, progress);
    float scroll = easeInOut(uScroll);
    float dragAmount = min(1.0, length(aDisplacement) * 1.35);
    finalPosition += aDisplacement * settled * (1.0 - scroll);

    float burst = sin(scroll * 3.14159265) * 0.46;
    vec3 burstDirection = normalize(
      finalPosition + vec3(sin(aPhase), cos(aPhase * 1.3), 0.24)
    );
    vec3 burstPosition = finalPosition +
      burstDirection * burst * (0.72 + sin(aPhase * 2.3) * 0.24);
    float scrollAngle = scroll * 0.42;
    float scrollCosine = cos(scrollAngle);
    float scrollSine = sin(scrollAngle);
    vec3 dispersedPosition = position * mix(0.72, 1.16, scroll);
    dispersedPosition.xy =
      mat2(scrollCosine, -scrollSine, scrollSine, scrollCosine) * dispersedPosition.xy;
    dispersedPosition.z += sin(aPhase + scroll * 2.2) * 0.28;
    finalPosition = mix(
      burstPosition,
      dispersedPosition,
      smoothstep(0.12, 0.96, scroll)
    );

    vec4 viewPosition = modelViewMatrix * vec4(finalPosition, 1.0);
    float twinkle = 0.78 + 0.28 * sin(uTime * 1.45 + aPhase * 2.1);
    float streamWave = 0.5 + 0.5 * sin(
      uTime * 1.65 - aTarget.x * 1.4 + aTarget.y * 0.8 + aPhase * 0.16
    );
    float streamHighlight = pow(streamWave, 8.0) * settled * (1.0 - scroll);
    // A steady luminous body keeps EP readable between the travelling highlights.
    float bodyLight = 1.0 + settled * (1.0 - aOrbit) * (1.0 - scroll) * 0.28;
    float perspective = 10.0 / max(5.0, -viewPosition.z);

    gl_PointSize = max(
      1.0,
      aSize * uPixelRatio * twinkle * perspective *
        (bodyLight + streamHighlight * 0.8 + dragAmount * 1.15)
    );
    gl_Position = projectionMatrix * viewPosition;
    vAlpha = 1.0 - smoothstep(0.82, 1.0, scroll) * 0.42;
    vColor = color * (bodyLight + streamHighlight * 0.28 + dragAmount * 0.58);
    vSpark = streamHighlight + dragAmount;
  }
`

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  varying float vSpark;

  void main() {
    float distanceToCenter = length(gl_PointCoord - vec2(0.5));
    if (distanceToCenter > 0.5) discard;

    float halo = 1.0 - smoothstep(0.08, 0.5, distanceToCenter);
    float core = 1.0 - smoothstep(0.0, 0.19, distanceToCenter);
    vec3 color = mix(
      vColor,
      vec3(0.98, 1.0, 0.99),
      min(0.9, core * 0.72 + vSpark * 0.16)
    );

    gl_FragColor = vec4(color, (halo * 0.72 + core * 0.45) * vAlpha);
  }
`

function createSeededRandom(seed: number) {
  let value = seed >>> 0

  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

function buildMonogramSamples() {
  const canvas = document.createElement('canvas')
  canvas.width = 900
  canvas.height = 460

  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return []

  context.clearRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#ffffff'
  context.font = '800 320px Arial, Helvetica, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('E', 330, 235)
  context.fillText('P', 585, 235)

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
  const samples: Array<[number, number]> = []

  for (let y = 0; y < canvas.height; y += 3) {
    for (let x = 0; x < canvas.width; x += 3) {
      if (pixels[(y * canvas.width + x) * 4 + 3] > 96) {
        samples.push([x, y])
      }
    }
  }

  return samples
}

function buildPointCloud(count: number): PointCloudData {
  const random = createSeededRandom(27031994)
  const monogramSamples = buildMonogramSamples()
  const starts = new Float32Array(count * 3)
  const targets = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const orbits = new Float32Array(count)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  // Warm, high-luminance foreground separates the particles from the blue/purple photo.
  const starWhite = new THREE.Color('#fff9e9')
  const champagne = new THREE.Color('#ffe2a0')
  const amber = new THREE.Color('#ffc184')
  const iceBlue = new THREE.Color('#c6edff')
  const rose = new THREE.Color('#ffd0df')

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3
    const arm = index % 5
    const radius = 1.15 + Math.pow(random(), 0.62) * 8.5
    const angle = (arm / 5) * Math.PI * 2 + radius * 0.56 + (random() - 0.5) * 0.8
    const startX = Math.cos(angle) * radius + (random() - 0.5) * 1.6
    const startY = Math.sin(angle) * radius * 0.55 + (random() - 0.5) * 1.2
    const startZ = (random() - 0.5) * 5.6 + Math.sin(angle * 1.7) * 0.45

    starts[offset] = startX
    starts[offset + 1] = startY
    starts[offset + 2] = startZ

    const phase = random() * Math.PI * 2
    const targetType = random()

    if (targetType < 0.74 && monogramSamples.length > 0) {
      const [sampleX, sampleY] =
        monogramSamples[Math.floor(random() * monogramSamples.length)]
      targets[offset] = (sampleX - 450) / 78 + (random() - 0.5) * 0.06
      targets[offset + 1] = (230 - sampleY) / 78 + (random() - 0.5) * 0.06
      targets[offset + 2] = (random() - 0.5) * 0.75
    } else if (targetType < 0.97) {
      const orbitRadius = 0.82 + random() * 0.36
      targets[offset] = Math.cos(phase) * 4.85 * orbitRadius
      targets[offset + 1] = Math.sin(phase) * 2.65 * orbitRadius
      targets[offset + 2] = Math.sin(phase * 2.0) * 0.72 + (random() - 0.5) * 0.24
      orbits[index] = 1
    } else {
      targets[offset] = startX * 0.92
      targets[offset + 1] = startY * 0.92
      targets[offset + 2] = startZ
    }

    const colorRoll = random()
    const monogramPoint = targetType < 0.74 && monogramSamples.length > 0
    const color =
      colorRoll < (monogramPoint ? 0.6 : 0.4)
        ? starWhite
        : colorRoll < (monogramPoint ? 0.88 : 0.68)
          ? champagne
          : colorRoll < (monogramPoint ? 0.94 : 0.82)
            ? amber
            : colorRoll < 0.97
              ? iceBlue
              : rose
    colors[offset] = color.r
    colors[offset + 1] = color.g
    colors[offset + 2] = color.b

    const orbitPoint = orbits[index] > 0
    const brightStar = random() > (orbitPoint ? 0.955 : 0.975)
    sizes[index] = brightStar
      ? 10 + random() * 9
      : orbitPoint
        ? 2.2 + Math.pow(random(), 2.2) * 7.2
        : 1.7 + Math.pow(random(), 3) * 5.2
    phases[index] = phase
  }

  return { colors, orbits, phases, sizes, starts, targets }
}

function getParticleCount() {
  if (window.innerWidth < 640) return MOBILE_PARTICLES
  if (window.innerWidth < 1024) return TABLET_PARTICLES
  return DESKTOP_PARTICLES
}

export default function EvanPayneStarfield({ language }: { language: Language }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const replayRef = useRef<() => void>(() => undefined)
  const surfaceRef = useRef<HTMLButtonElement>(null)
  const readyRef = useRef(false)
  const [ready, setReady] = useState(false)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const surface = surfaceRef.current
    if (!canvas || !surface) return

    const hero = canvas.closest<HTMLElement>('[data-evan-hero]')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer: THREE.WebGLRenderer

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        canvas,
        powerPreference: 'high-performance',
      })
    } catch {
      setFallback(true)
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80)
    camera.position.set(0, 0, 11)

    const group = new THREE.Group()
    group.rotation.set(-0.06, 0.11, -0.035)
    scene.add(group)

    const pointCloud = buildPointCloud(getParticleCount())
    const displacements = new Float32Array(pointCloud.starts.length)
    const particleVelocities = new Float32Array((pointCloud.starts.length / 3) * 2)
    const displacementAttribute = new THREE.BufferAttribute(displacements, 3)
    displacementAttribute.setUsage(THREE.DynamicDrawUsage)
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(pointCloud.starts, 3))
    geometry.setAttribute('aDisplacement', displacementAttribute)
    geometry.setAttribute('aTarget', new THREE.BufferAttribute(pointCloud.targets, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(pointCloud.colors, 3))
    geometry.setAttribute('aOrbit', new THREE.BufferAttribute(pointCloud.orbits, 1))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(pointCloud.sizes, 1))
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(pointCloud.phases, 1))

    const material = new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      fragmentShader,
      transparent: true,
      uniforms: {
        uPixelRatio: { value: 1 },
        uProgress: { value: reducedMotion ? 1 : 0 },
        uScroll: { value: 0 },
        uTime: { value: 0 },
      },
      vertexColors: true,
      vertexShader,
    })

    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    group.add(points)

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0x060a0c, 0)

    const currentRotation = { x: 0, y: 0 }
    const targetRotation = { x: 0, y: 0 }
    const pointerCurrent = new THREE.Vector2()
    const pointerTarget = new THREE.Vector2()
    const pointerVelocity = new THREE.Vector2()
    let animationFrame = 0
    let animationStart = performance.now()
    let previousTime = animationStart
    let pointerInfluence = 0
    let pointerInfluenceTarget = 0
    let pointerPress = 0
    let pointerPressTarget = 0
    let sceneScale = 1
    let scrollProgress = 0
    let viewHeight = 1
    let viewWidth = 1
    let visible = true
    let dragging = false
    let lastPointerX = 0
    let lastPointerY = 0

    const renderFrame = (time: number) => {
      const deltaSeconds = Math.min((time - previousTime) / 1000, 0.05)
      const elapsed = time - animationStart
      previousTime = time

      if (!reducedMotion) {
        const rawProgress = Math.min(1, Math.max(0, (elapsed - 650) / 3650))
        material.uniforms.uProgress.value = rawProgress
        material.uniforms.uTime.value = elapsed / 1000

        if (hero) {
          const scrollDistance = Math.max(hero.offsetHeight - window.innerHeight, 1)
          const nextScrollProgress = THREE.MathUtils.clamp(
            -hero.getBoundingClientRect().top / scrollDistance,
            0,
            1
          )
          const scrollDamping = 1 - Math.exp(-5 * deltaSeconds)
          scrollProgress += (nextScrollProgress - scrollProgress) * scrollDamping
          material.uniforms.uScroll.value = scrollProgress
          hero.style.setProperty('--hero-scroll', scrollProgress.toFixed(4))
          hero.style.setProperty(
            '--hero-interface-opacity',
            THREE.MathUtils.clamp(1 - scrollProgress * 1.25, 0, 1).toFixed(4)
          )
          hero.style.setProperty('--hero-interface-y', `${(-scrollProgress * 54).toFixed(2)}px`)
        }
      }

      const damping = 1 - Math.exp(-5.2 * deltaSeconds)
      const pointerDamping = 1 - Math.exp(-9 * deltaSeconds)
      currentRotation.x += (targetRotation.x - currentRotation.x) * damping
      currentRotation.y += (targetRotation.y - currentRotation.y) * damping
      const previousPointerX = pointerCurrent.x
      const previousPointerY = pointerCurrent.y
      pointerCurrent.lerp(pointerTarget, pointerDamping)
      pointerInfluence += (pointerInfluenceTarget - pointerInfluence) * pointerDamping
      pointerPress += (pointerPressTarget - pointerPress) * pointerDamping

      if (deltaSeconds > 0) {
        const velocityDamping = 1 - Math.exp(-12 * deltaSeconds)
        const instantVelocityX = (pointerCurrent.x - previousPointerX) / deltaSeconds
        const instantVelocityY = (pointerCurrent.y - previousPointerY) / deltaSeconds
        pointerVelocity.x += (instantVelocityX - pointerVelocity.x) * velocityDamping
        pointerVelocity.y += (instantVelocityY - pointerVelocity.y) * velocityDamping

        const pointerSpeed = pointerVelocity.length()
        if (pointerSpeed > 12) pointerVelocity.multiplyScalar(12 / pointerSpeed)
        if (pointerInfluenceTarget === 0) {
          pointerVelocity.multiplyScalar(Math.exp(-5 * deltaSeconds))
        }

        const interactionStrength = reducedMotion
          ? 0
          : pointerInfluence * Math.max(0, 1 - scrollProgress)
        const interactionRadius = 1.48 + pointerPress * 0.2
        const interactionRadiusSquared = interactionRadius * interactionRadius
        const pressMultiplier = 1 + pointerPress * 1.2
        const spring = 7
        const velocityRetention = Math.exp(-2.8 * deltaSeconds)
        const elapsedSeconds = elapsed / 1000

        for (let index = 0; index < pointCloud.orbits.length; index += 1) {
          const positionOffset = index * 3
          const velocityOffset = index * 2
          let baseX = pointCloud.targets[positionOffset]
          let baseY = pointCloud.targets[positionOffset + 1]

          if (pointCloud.orbits[index] > 0) {
            const orbitScale = Math.hypot(baseX / 4.85, baseY / 2.65)
            const orbitAngle = pointCloud.phases[index] + elapsedSeconds * 0.12
            baseX = Math.cos(orbitAngle) * 4.85 * orbitScale
            baseY = Math.sin(orbitAngle) * 2.65 * orbitScale
          }

          let displacementX = displacements[positionOffset]
          let displacementY = displacements[positionOffset + 1]
          let velocityX = particleVelocities[velocityOffset]
          let velocityY = particleVelocities[velocityOffset + 1]
          const pointerDeltaX = baseX + displacementX - pointerCurrent.x
          const pointerDeltaY = baseY + displacementY - pointerCurrent.y
          const pointerDistanceSquared =
            pointerDeltaX * pointerDeltaX + pointerDeltaY * pointerDeltaY

          if (interactionStrength > 0.002 && pointerDistanceSquared < interactionRadiusSquared) {
            const pointerDistance = Math.max(Math.sqrt(pointerDistanceSquared), 0.001)
            const proximity = 1 - pointerDistance / interactionRadius
            const influence = proximity * proximity * interactionStrength
            const radialX = pointerDeltaX / pointerDistance
            const radialY = pointerDeltaY / pointerDistance
            const dragForce = influence * pressMultiplier * deltaSeconds
            velocityX += (pointerVelocity.x * 1.15 + radialX * 0.12) * dragForce
            velocityY += (pointerVelocity.y * 1.15 + radialY * 0.12) * dragForce
            velocityX += -pointerVelocity.y * influence * 0.24 * deltaSeconds
            velocityY += pointerVelocity.x * influence * 0.24 * deltaSeconds
          }

          velocityX += -displacementX * spring * deltaSeconds
          velocityY += -displacementY * spring * deltaSeconds
          velocityX *= velocityRetention
          velocityY *= velocityRetention
          displacementX += velocityX * deltaSeconds
          displacementY += velocityY * deltaSeconds

          const displacementLength = Math.hypot(displacementX, displacementY)
          if (displacementLength > 2.4) {
            const clampScale = 2.4 / displacementLength
            displacementX *= clampScale
            displacementY *= clampScale
          }

          displacements[positionOffset] = displacementX
          displacements[positionOffset + 1] = displacementY
          displacements[positionOffset + 2] = Math.min(
            0.48,
            Math.hypot(displacementX, displacementY) * 0.24
          )
          particleVelocities[velocityOffset] = velocityX
          particleVelocities[velocityOffset + 1] = velocityY
        }

        displacementAttribute.needsUpdate = true
      }

      const idleRotation = reducedMotion ? 0 : Math.sin(time * 0.00013) * 0.035
      const pointerTiltX = (pointerCurrent.y / Math.max(viewHeight, 1)) * pointerInfluence * 0.055
      const pointerTiltY = (pointerCurrent.x / Math.max(viewWidth, 1)) * pointerInfluence * 0.08
      group.rotation.x = -0.06 + currentRotation.x - pointerTiltX
      group.rotation.y = 0.11 + currentRotation.y + idleRotation + pointerTiltY
      group.rotation.z = -0.035 + (reducedMotion ? 0 : Math.sin(time * 0.00009) * 0.02)

      renderer.render(scene, camera)
      if (!readyRef.current) {
        readyRef.current = true
        setReady(true)
      }
    }

    const resize = () => {
      const width = Math.max(canvas.clientWidth, 1)
      const height = Math.max(canvas.clientHeight, 1)
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)

      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(pixelRatio)
      renderer.setSize(width, height, false)
      material.uniforms.uPixelRatio.value = pixelRatio

      viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.position.z
      viewWidth = viewHeight * camera.aspect
      // Fit the complete glyph into narrow views so its lit edges remain distinguishable.
      sceneScale = width < 640 ? Math.min(0.68, viewWidth / 7) : width < 1024 ? 0.84 : 1
      group.scale.setScalar(sceneScale)

      if (reducedMotion) renderFrame(performance.now())
    }

    const tick = (time: number) => {
      animationFrame = 0
      if (!visible || document.hidden || reducedMotion) return
      renderFrame(time)
      animationFrame = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (animationFrame || !visible || document.hidden || reducedMotion) return
      previousTime = performance.now()
      animationFrame = window.requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (!animationFrame) return
      window.cancelAnimationFrame(animationFrame)
      animationFrame = 0
    }

    const replay = () => {
      animationStart = performance.now()
      previousTime = animationStart
      material.uniforms.uProgress.value = reducedMotion ? 1 : 0
      targetRotation.x = 0
      targetRotation.y = 0
      displacements.fill(0)
      particleVelocities.fill(0)
      pointerVelocity.set(0, 0)
      displacementAttribute.needsUpdate = true
      if (reducedMotion) renderFrame(animationStart)
      else startLoop()
    }

    replayRef.current = replay

    const updatePointerTarget = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      const normalizedX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1)) * 2 - 1
      const normalizedY = -(((event.clientY - bounds.top) / Math.max(bounds.height, 1)) * 2 - 1)
      pointerTarget.set(
        (normalizedX * viewWidth) / (2 * sceneScale),
        (normalizedY * viewHeight) / (2 * sceneScale)
      )
      pointerInfluenceTarget = 1
    }

    const onPointerDown = (event: PointerEvent) => {
      updatePointerTarget(event)
      dragging = true
      pointerPressTarget = 1
      lastPointerX = event.clientX
      lastPointerY = event.clientY
      surface.setPointerCapture(event.pointerId)
      surface.dataset.dragging = 'true'
    }

    const onPointerMove = (event: PointerEvent) => {
      updatePointerTarget(event)
      if (!dragging) return
      const deltaX = event.clientX - lastPointerX
      const deltaY = event.clientY - lastPointerY
      lastPointerX = event.clientX
      lastPointerY = event.clientY
      targetRotation.y = THREE.MathUtils.clamp(
        targetRotation.y + deltaX * 0.0018,
        -0.48,
        0.48
      )
      targetRotation.x = THREE.MathUtils.clamp(
        targetRotation.x + deltaY * 0.0015,
        -0.42,
        0.42
      )
      if (reducedMotion) renderFrame(performance.now())
    }

    const endPointerDrag = (event: PointerEvent) => {
      if (!dragging) return
      dragging = false
      pointerPressTarget = 0
      targetRotation.x = 0
      targetRotation.y = 0
      const bounds = canvas.getBoundingClientRect()
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      ) {
        pointerInfluenceTarget = 0
      }
      if (surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId)
      delete surface.dataset.dragging
    }

    const onPointerLeave = () => {
      if (dragging) return
      pointerInfluenceTarget = 0
      pointerPressTarget = 0
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const step = 0.13
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
      event.preventDefault()

      if (event.key === 'ArrowLeft') targetRotation.y -= step
      if (event.key === 'ArrowRight') targetRotation.y += step
      if (event.key === 'ArrowUp') targetRotation.x -= step
      if (event.key === 'ArrowDown') targetRotation.x += step
      targetRotation.x = THREE.MathUtils.clamp(targetRotation.x, -0.42, 0.42)
      targetRotation.y = THREE.MathUtils.clamp(targetRotation.y, -0.48, 0.48)
      if (reducedMotion) renderFrame(performance.now())
    }

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop()
      else startLoop()
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) startLoop()
        else stopLoop()
      },
      { threshold: 0.02 }
    )

    const resizeObserver = new ResizeObserver(resize)
    observer.observe(canvas)
    resizeObserver.observe(canvas)
    surface.addEventListener('pointerdown', onPointerDown)
    surface.addEventListener('pointermove', onPointerMove)
    surface.addEventListener('pointerup', endPointerDrag)
    surface.addEventListener('pointercancel', endPointerDrag)
    surface.addEventListener('pointerleave', onPointerLeave)
    surface.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', onVisibilityChange)

    resize()
    renderFrame(animationStart)
    startLoop()

    return () => {
      stopLoop()
      observer.disconnect()
      resizeObserver.disconnect()
      surface.removeEventListener('pointerdown', onPointerDown)
      surface.removeEventListener('pointermove', onPointerMove)
      surface.removeEventListener('pointerup', endPointerDrag)
      surface.removeEventListener('pointercancel', endPointerDrag)
      surface.removeEventListener('pointerleave', onPointerLeave)
      surface.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      hero?.style.removeProperty('--hero-scroll')
      hero?.style.removeProperty('--hero-interface-opacity')
      hero?.style.removeProperty('--hero-interface-y')
      replayRef.current = () => undefined
    }
  }, [])

  const interactionLabel =
    language === 'zh'
      ? '移动鼠标影响粒子，拖动或使用方向键旋转 Evan Payne 粒子字标'
      : 'Move the pointer to influence particles, or drag and use arrow keys to rotate the Evan Payne monogram'
  const replayLabel = language === 'zh' ? '重播粒子聚合动画' : 'Replay particle convergence animation'

  return (
    <div
      className={`${styles.scene} ${ready ? styles.ready : ''}`}
      data-fallback={fallback ? 'true' : 'false'}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={styles.canvas}
        data-evan-payne-starfield="true"
      />
      <div className={styles.fallback} aria-hidden="true">
        EP
      </div>
      <button ref={surfaceRef} className={styles.dragSurface} type="button" aria-label={interactionLabel} />
      <button
        className={styles.replay}
        type="button"
        aria-label={replayLabel}
        title={replayLabel}
        onClick={() => replayRef.current()}
      >
        <RotateCcw aria-hidden="true" size={18} strokeWidth={1.7} />
      </button>
    </div>
  )
}
