'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

import {
  type PersonalDepthSlug,
  type ResolvedPersonalMemoryNode,
} from '@/lib/knowledge-worlds/personalRuinsData'

import { cameraYForPersonalDepth, disposePersonalRuinsResources } from './personalRuinsRuntime'
import styles from './personalRuins.module.css'

export function PersonalRuinsScene({
  activeDepthSlug,
  memories,
  onReady,
  onUnavailable,
}: {
  activeDepthSlug: PersonalDepthSlug
  memories: ResolvedPersonalMemoryNode[]
  onReady: () => void
  onUnavailable: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const activeDepthRef = useRef(activeDepthSlug)
  const onReadyRef = useRef(onReady)
  const onUnavailableRef = useRef(onUnavailable)

  useEffect(() => { activeDepthRef.current = activeDepthSlug }, [activeDepthSlug])
  useEffect(() => { onReadyRef.current = onReady }, [onReady])
  useEffect(() => { onUnavailableRef.current = onUnavailable }, [onUnavailable])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const canvas = document.createElement('canvas')
    const context =
      canvas.getContext('webgl2', { alpha: true, antialias: true }) ??
      canvas.getContext('webgl', { alpha: true, antialias: true })
    if (!context) {
      onUnavailableRef.current()
      return
    }

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
    } catch {
      onUnavailableRef.current()
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    renderer.setClearColor(0x041019, 1)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.tabIndex = -1
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x08232e, 0.045)
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 70)
    camera.position.set(0, cameraYForPersonalDepth(activeDepthRef.current), 11)

    const stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x6f817e, roughness: .9, metalness: .05 })
    const wornMaterial = new THREE.MeshStandardMaterial({ color: 0x8c6c55, roughness: .95 })
    const glowMaterial = new THREE.MeshStandardMaterial({ color: 0x70d6d5, emissive: 0x2c959c, emissiveIntensity: .65, roughness: .4 })
    const coralMaterial = new THREE.MeshStandardMaterial({ color: 0xef7b69, emissive: 0x6e2924, emissiveIntensity: .4, roughness: .6 })

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(17, 24), wornMaterial)
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, -7.6, 0)
    scene.add(floor)

    const gate = new THREE.Mesh(new THREE.TorusGeometry(3.2, .28, 16, 48), stoneMaterial)
    gate.position.y = cameraYForPersonalDepth('surface-gate')
    scene.add(gate)
    const gateBeacon = new THREE.Mesh(new THREE.SphereGeometry(.42, 20, 14), glowMaterial)
    gateBeacon.position.set(0, cameraYForPersonalDepth('surface-gate'), 0)
    scene.add(gateBeacon)

    const tideY = cameraYForPersonalDepth('idea-tidepool')
    const tidepool = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, .35, 48), wornMaterial)
    tidepool.position.y = tideY - .6
    scene.add(tidepool)
    for (let index = 0; index < 20; index += 1) {
      const sediment = new THREE.Mesh(new THREE.SphereGeometry(.08 + (index % 3) * .035, 8, 6), coralMaterial)
      sediment.position.set(Math.sin(index * 1.7) * (1 + (index % 5) * .45), tideY + Math.cos(index) * .5, Math.cos(index * .8) * 1.8)
      scene.add(sediment)
    }

    const conceptY = cameraYForPersonalDepth('concept-ruins')
    for (let index = 0; index < 7; index += 1) {
      const column = new THREE.Mesh(new THREE.CylinderGeometry(.34, .5, 2 + (index % 3) * .6, 10), stoneMaterial)
      column.position.set(-4.2 + index * 1.4, conceptY - .9 + (index % 2) * .25, (index % 3) - 1)
      column.rotation.z = (index - 3) * .035
      scene.add(column)
    }

    const currentY = cameraYForPersonalDepth('learning-current')
    for (let index = 0; index < 28; index += 1) {
      const particle = new THREE.Mesh(new THREE.SphereGeometry(.055 + (index % 4) * .015, 8, 6), glowMaterial)
      const phase = index / 4
      particle.position.set(Math.sin(phase) * 3.8, currentY + (index % 7) * .15 - .45, Math.cos(phase) * 1.4)
      particle.userData.currentPhase = phase
      scene.add(particle)
    }

    const vaultY = cameraYForPersonalDepth('memory-vault')
    const monument = new THREE.Mesh(new THREE.OctahedronGeometry(1.65, 0), glowMaterial)
    monument.position.set(0, vaultY, 0)
    monument.rotation.z = Math.PI / 4
    scene.add(monument)
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.9, .65, 8), stoneMaterial)
    plinth.position.y = vaultY - 1.75
    scene.add(plinth)

    const trenchY = cameraYForPersonalDepth('review-trench')
    for (let index = 0; index < 10; index += 1) {
      const fragment = new THREE.Mesh(new THREE.ConeGeometry(.3 + (index % 3) * .12, 1.6 + (index % 4) * .5, 7), index % 3 === 0 ? coralMaterial : stoneMaterial)
      fragment.position.set(-5.4 + index * 1.2, trenchY - 1.1 + (index % 2) * .3, (index % 3) - 1.2)
      fragment.rotation.z = (index % 2 ? 1 : -1) * .18
      scene.add(fragment)
    }

    const nodeMeshes = new Map<THREE.Mesh, PersonalDepthSlug>()
    for (const memory of memories) {
      const material = memory.form === 'revised-fragment' ? coralMaterial : glowMaterial
      const geometry = memory.form === 'memory-monument'
        ? new THREE.DodecahedronGeometry(.55, 0)
        : memory.form === 'idea-sediment'
          ? new THREE.SphereGeometry(.4, 14, 10)
          : new THREE.BoxGeometry(.58, .58, .58)
      const echo = new THREE.Mesh(geometry, material)
      echo.position.set(memory.position[0] * .85, 6 + memory.position[1] * .08, memory.position[2])
      echo.userData.baseScale = memory.form === 'beacon' ? 1.25 : 1
      scene.add(echo)
      nodeMeshes.set(echo, memory.depthSlug)
    }

    const ambient = new THREE.AmbientLight(0x8fd2d5, 1.15)
    const shaft = new THREE.DirectionalLight(0xb8ffff, 2.2)
    shaft.position.set(4, 12, 8)
    const follower = new THREE.PointLight(0x79e5e0, 9, 15, 1.4)
    follower.position.set(0, camera.position.y + 2, 6)
    scene.add(ambient, shaft, follower)

    let frame = 0
    let hidden = document.hidden
    let inViewport = true
    let elapsed = 0
    const viewportObserver = new IntersectionObserver(([entry]) => {
      inViewport = entry?.isIntersecting ?? false
    }, { threshold: .01 })
    const resize = () => {
      const width = Math.max(host.clientWidth, 1)
      const height = Math.max(host.clientHeight, 1)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    const resizeObserver = new ResizeObserver(resize)
    const handleVisibility = () => { hidden = document.hidden }
    const animate = () => {
      if (!hidden && inViewport) {
        elapsed += .012
        const targetY = cameraYForPersonalDepth(activeDepthRef.current)
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, .055)
        camera.lookAt(0, camera.position.y, 0)
        follower.position.y = camera.position.y + 1.5
        const depthProgress = THREE.MathUtils.clamp((6 - camera.position.y) / 12, 0, 1)
        scene.fog?.color.setRGB(.03 - depthProgress * .018, .14 - depthProgress * .08, .18 - depthProgress * .09)
        nodeMeshes.forEach((depthSlug, mesh) => {
          const active = depthSlug === activeDepthRef.current
          const pulse = active ? 1.12 + Math.sin(elapsed * 4) * .08 : .78
          mesh.scale.setScalar((mesh.userData.baseScale as number) * pulse)
          mesh.rotation.y += active ? .012 : .003
        })
        monument.rotation.y += .004
        renderer.render(scene, camera)
      }
      frame = window.requestAnimationFrame(animate)
    }

    resize()
    document.addEventListener('visibilitychange', handleVisibility)
    resizeObserver.observe(host)
    viewportObserver.observe(host)
    frame = window.requestAnimationFrame(animate)
    onReadyRef.current()

    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', handleVisibility)
      resizeObserver.disconnect()
      viewportObserver.disconnect()
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry)
          const owned = Array.isArray(object.material) ? object.material : [object.material]
          owned.forEach((material) => materials.add(material))
        }
      })
      disposePersonalRuinsResources({ geometries: [...geometries], materials: [...materials], renderer })
      renderer.domElement.remove()
      host.replaceChildren()
    }
  }, [memories])

  return <div ref={hostRef} className={styles.sceneHost} aria-hidden="true" />
}
