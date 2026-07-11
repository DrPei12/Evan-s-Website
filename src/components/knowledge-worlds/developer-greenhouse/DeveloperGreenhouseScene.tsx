'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

import {
  GREENHOUSE_ZONES,
  type GreenhouseZoneSlug,
  type ResolvedGreenhousePlant,
} from '@/lib/knowledge-worlds/developerGreenhouseData'

import {
  disposeDeveloperGreenhouseResources,
  greenhouseGrowthForStatus,
  greenhouseHealthForStaleness,
} from './developerGreenhouseRuntime'
import styles from './developerGreenhouse.module.css'

export function DeveloperGreenhouseScene({
  activeZoneSlug,
  plants,
  onSelectZone,
  onSelectPlant,
  onUnavailable,
}: {
  activeZoneSlug: GreenhouseZoneSlug
  plants: ResolvedGreenhousePlant[]
  onSelectZone: (slug: GreenhouseZoneSlug) => void
  onSelectPlant: (plant: ResolvedGreenhousePlant) => void
  onUnavailable: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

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
      renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
    } catch {
      onUnavailable()
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    renderer.setClearColor(0xdcebdd, 0)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.tabIndex = -1
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0xdcebdd, 0.025)
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100)
    camera.position.set(0, 8.8, 15)
    camera.lookAt(0, 0.5, 0)
    const greenhouse = new THREE.Group()
    const selectableBeds = new Map<THREE.Object3D, GreenhouseZoneSlug>()
    const selectablePlants = new Map<THREE.Object3D, ResolvedGreenhousePlant>()

    const frameMaterial = new THREE.MeshStandardMaterial({
      color: 0x6f9290,
      metalness: 0.55,
      roughness: 0.32,
    })
    for (const x of [-6.5, 0, 6.5]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.2, 0.1), frameMaterial)
      frame.position.set(x, 2.5, -4.7)
      greenhouse.add(frame)
    }
    for (const z of [-4.7, 4.7]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(13.1, 0.1, 0.1), frameMaterial)
      rail.position.set(0, 5.05, z)
      greenhouse.add(rail)
    }
    const roof = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 9.4),
      new THREE.MeshPhysicalMaterial({
        color: 0xc8e6df,
        transparent: true,
        opacity: 0.12,
        roughness: 0.1,
        transmission: 0.55,
        side: THREE.DoubleSide,
      })
    )
    roof.rotation.x = Math.PI / 2
    roof.position.y = 5
    greenhouse.add(roof)

    for (const zone of GREENHOUSE_ZONES) {
      const x = (zone.bed[0] - 1) * 4.25
      const z = (zone.bed[1] - 0.5) * 4.3
      const active = zone.slug === activeZoneSlug
      const bed = new THREE.Mesh(
        new THREE.BoxGeometry(3.55, 0.45, 3.2),
        new THREE.MeshStandardMaterial({
          color: active ? 0x96704d : 0x74543b,
          emissive: active ? 0x3b2512 : 0x140d08,
          emissiveIntensity: active ? 0.36 : 0.12,
          roughness: 0.82,
        })
      )
      bed.position.set(x, 0.15, z)
      greenhouse.add(bed)
      selectableBeds.set(bed, zone.slug)
      const rim = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.18, 3.45),
        new THREE.MeshStandardMaterial({ color: active ? 0x5b9270 : 0x52705a, roughness: 0.55 })
      )
      rim.position.set(x, 0.02, z)
      greenhouse.add(rim)
    }

    for (const plant of plants) {
      const group = new THREE.Group()
      group.position.set(...plant.position)
      group.position.y = 0.45
      const growth = greenhouseGrowthForStatus(plant.entry.status)
      const health = greenhouseHealthForStaleness(plant.entry.staleness)
      const healthy = health === 'healthy'
      const leafColor = health === 'dormant' ? 0x7d7462 : health === 'stressed' ? 0xa26f3d : healthy ? 0x4e8b58 : 0x7f9b58
      const stemMaterial = new THREE.MeshStandardMaterial({ color: health === 'stressed' ? 0x8c623d : 0x49734d, roughness: 0.7 })
      const leafMaterial = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.64 })
      const ownedMeshes: THREE.Mesh[] = []
      const addMesh = (mesh: THREE.Mesh) => { group.add(mesh); ownedMeshes.push(mesh) }

      if (growth === 'seed') {
        const seed = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 12), leafMaterial)
        seed.scale.y = 0.65
        seed.position.y = 0.22
        addMesh(seed)
      } else {
        const height = growth === 'canopy' ? 3.1 : growth === 'stressed' ? 1.35 : 2.05
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, height, 12), stemMaterial)
        stem.position.y = height / 2
        addMesh(stem)
        const leafCount = growth === 'stressed' ? 1 : growth === 'graft' ? 2 : growth === 'canopy' ? 7 : 4
        for (let index = 0; index < leafCount; index += 1) {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(growth === 'canopy' ? 0.38 : 0.3, 14, 10), leafMaterial)
          const side = index % 2 === 0 ? -1 : 1
          leaf.scale.set(1.5, 0.5, 0.8)
          leaf.position.set(side * (0.28 + (index % 3) * 0.08), 0.65 + (index * height) / Math.max(leafCount, 2), 0)
          leaf.rotation.z = side * 0.5
          addMesh(leaf)
        }
        if (growth === 'graft') {
          const graft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.9, 10), leafMaterial)
          graft.position.set(0.28, 1.15, 0)
          graft.rotation.z = -0.55
          addMesh(graft)
        }
      }
      ownedMeshes.forEach((mesh) => selectablePlants.set(mesh, plant))
      greenhouse.add(group)
    }

    const irrigation = new THREE.Mesh(
      new THREE.BoxGeometry(12.5, 0.06, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x4f9daa, emissive: 0x16414a, emissiveIntensity: 0.3 })
    )
    irrigation.position.set(0, 0.65, 0)
    greenhouse.add(irrigation)
    scene.add(greenhouse)
    const ambient = new THREE.AmbientLight(0xffffff, 1.65)
    const sun = new THREE.DirectionalLight(0xfff5d1, 2.8)
    sun.position.set(5, 12, 8)
    scene.add(ambient, sun)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let frame = 0
    let hidden = document.hidden
    let inViewport = true
    const viewportObserver = new IntersectionObserver(([entry]) => { inViewport = entry?.isIntersecting ?? false }, { threshold: 0.01 })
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
      if (!rect.width || !rect.height) return
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(pointer, camera)
      const plantHit = raycaster.intersectObjects([...selectablePlants.keys()])[0]
      const selectedPlant = plantHit ? selectablePlants.get(plantHit.object) : undefined
      if (selectedPlant) { onSelectPlant(selectedPlant); return }
      const bedHit = raycaster.intersectObjects([...selectableBeds.keys()])[0]
      const selectedZone = bedHit ? selectableBeds.get(bedHit.object) : undefined
      if (selectedZone) onSelectZone(selectedZone)
    }
    const handleVisibility = () => { hidden = document.hidden }
    const animate = () => {
      if (!hidden && inViewport) {
        camera.lookAt(0, 0.7, 0)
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
          const owned = Array.isArray(object.material) ? object.material : [object.material]
          owned.forEach((material) => materials.add(material))
        }
      })
      disposeDeveloperGreenhouseResources({ geometries: [...geometries], materials: [...materials], renderer })
      renderer.domElement.remove()
      host.replaceChildren()
    }
  }, [activeZoneSlug, onSelectPlant, onSelectZone, onUnavailable, plants])

  return <div ref={hostRef} className={styles.sceneCanvas} aria-hidden="true" />
}
