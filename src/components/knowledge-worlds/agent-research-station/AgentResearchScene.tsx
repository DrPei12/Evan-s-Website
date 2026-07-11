'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

import {
  AGENT_LABS,
  type AgentLabSlug,
} from '@/lib/knowledge-worlds/agentResearchData'

import { disposeAgentResearchResources } from './agentResearchRuntime'
import styles from './agentResearch.module.css'

export function AgentResearchScene({
  activeLabSlug,
  onSelectLab,
  onUnavailable,
}: {
  activeLabSlug: AgentLabSlug
  onSelectLab: (slug: AgentLabSlug) => void
  onUnavailable: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) {
      return
    }

    const canvas = document.createElement('canvas')
    const context =
      canvas.getContext('webgl2', { alpha: true, antialias: true }) ??
      canvas.getContext('webgl', { alpha: true, antialias: true })
    if (!context) {
      onUnavailable()
      return
    }

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        antialias: true,
        alpha: true,
      })
    } catch {
      onUnavailable()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    renderer.setClearColor(0x090d1c, 0)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.tabIndex = -1
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x090d1c, 0.032)
    const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 100)
    camera.position.set(0, 8.5, 14.5)
    camera.lookAt(0, 0, 0)

    const station = new THREE.Group()
    const selectableRooms = new Map<THREE.Object3D, AgentLabSlug>()

    for (const lab of AGENT_LABS) {
      const x = (lab.grid[0] - 1) * 4.35
      const z = (lab.grid[1] - 0.5) * 4.1
      const active = lab.slug === activeLabSlug
      const room = new THREE.Group()
      room.position.set(x, 0, z)

      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(3.55, 0.18, 2.75),
        new THREE.MeshStandardMaterial({
          color: active ? 0x586ec6 : 0x1a2850,
          emissive: active ? 0x1b2d72 : 0x080e25,
          emissiveIntensity: active ? 0.72 : 0.25,
          metalness: 0.45,
          roughness: 0.48,
        })
      )
      room.add(floor)
      selectableRooms.set(floor, lab.slug)

      const frameMaterial = new THREE.MeshStandardMaterial({
        color: active ? 0x9ce6e9 : 0x6178bc,
        emissive: active ? 0x286e78 : 0x101b43,
        emissiveIntensity: active ? 0.66 : 0.28,
        metalness: 0.68,
        roughness: 0.28,
      })
      const back = new THREE.Mesh(
        new THREE.BoxGeometry(3.55, 0.12, 0.12),
        frameMaterial
      )
      back.position.set(0, 2.15, -1.3)
      room.add(back)
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 2.2, 0.12),
          frameMaterial
        )
        post.position.set(side * 1.7, 1.08, -1.3)
        room.add(post)
      }

      const consoleMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.58, 0.72),
        new THREE.MeshStandardMaterial({
          color: active ? 0xb9ef9e : 0x33426f,
          emissive: active ? 0x31572a : 0x0b1128,
          emissiveIntensity: active ? 0.45 : 0.18,
          metalness: 0.35,
          roughness: 0.5,
        })
      )
      consoleMesh.position.set(0, 0.42, -0.4)
      room.add(consoleMesh)

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.2, 0.72),
        new THREE.MeshBasicMaterial({
          color: active ? 0x96e5ea : 0x3e5e96,
          transparent: true,
          opacity: active ? 0.92 : 0.55,
        })
      )
      screen.position.set(0, 1.35, -1.22)
      room.add(screen)
      station.add(room)
    }

    const missionTable = new THREE.Group()
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.55, 0.55, 8),
      new THREE.MeshStandardMaterial({
        color: 0x283966,
        emissive: 0x0c1534,
        metalness: 0.62,
        roughness: 0.34,
      })
    )
    missionTable.add(table)
    const hologram = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 1),
      new THREE.MeshStandardMaterial({
        color: 0x96e5ea,
        emissive: 0x2f8a93,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.78,
        wireframe: true,
      })
    )
    hologram.position.y = 1.25
    missionTable.add(hologram)
    missionTable.position.set(0, 0.45, 0)
    station.add(missionTable)

    const railMaterial = new THREE.MeshStandardMaterial({
      color: 0x314674,
      metalness: 0.65,
      roughness: 0.38,
    })
    for (const z of [-2.05, 2.05]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(12.5, 0.07, 0.07),
        railMaterial
      )
      rail.position.set(0, 0.12, z)
      station.add(rail)
    }
    scene.add(station)

    const ambient = new THREE.AmbientLight(0xdfe7ff, 1.2)
    const key = new THREE.DirectionalLight(0xb8c7ff, 2.5)
    key.position.set(5, 10, 7)
    const cyan = new THREE.PointLight(0x83e1e7, 12, 20)
    cyan.position.set(-5, 4, 2)
    scene.add(ambient, key, cyan)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let frame = 0
    let hidden = document.hidden
    let inViewport = true
    const viewportObserver = new IntersectionObserver(
      ([entry]) => {
        inViewport = entry?.isIntersecting ?? false
      },
      { threshold: 0.01 }
    )

    const resize = () => {
      const width = Math.max(host.clientWidth, 1)
      const height = Math.max(host.clientHeight, 1)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    const resizeObserver = new ResizeObserver(resize)
    const handlePointer = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      if (!rect.width || !rect.height) {
        return
      }
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects([...selectableRooms.keys()])[0]
      const slug = hit ? selectableRooms.get(hit.object) : undefined
      if (slug) {
        onSelectLab(slug)
      }
    }
    const handleVisibility = () => {
      hidden = document.hidden
    }
    const animate = () => {
      if (!hidden && inViewport) {
        hologram.rotation.x += 0.005
        hologram.rotation.y += 0.008
        camera.lookAt(0, 0.2, 0)
        renderer.render(scene, camera)
      }
      frame = window.requestAnimationFrame(animate)
    }

    resize()
    renderer.domElement.addEventListener('pointerup', handlePointer)
    document.addEventListener('visibilitychange', handleVisibility)
    resizeObserver.observe(host)
    viewportObserver.observe(host)
    frame = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(frame)
      renderer.domElement.removeEventListener('pointerup', handlePointer)
      document.removeEventListener('visibilitychange', handleVisibility)
      resizeObserver.disconnect()
      viewportObserver.disconnect()
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry)
          const owned = Array.isArray(object.material)
            ? object.material
            : [object.material]
          owned.forEach((material) => materials.add(material))
        }
      })
      disposeAgentResearchResources({
        geometries: [...geometries],
        materials: [...materials],
        renderer,
      })
      renderer.domElement.remove()
      host.replaceChildren()
    }
  }, [activeLabSlug, onSelectLab, onUnavailable])

  return <div ref={hostRef} className={styles.sceneCanvas} aria-hidden="true" />
}
