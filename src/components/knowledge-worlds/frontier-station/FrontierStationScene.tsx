'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

import {
  FRONTIER_DECKS,
  type FrontierDeckSlug,
} from '@/lib/knowledge-worlds/frontierStationData'

import { disposeFrontierStationResources } from './frontierStationRuntime'
import styles from './frontierStation.module.css'

export function FrontierStationScene({
  activeDeckSlug,
  onSelectDeck,
  onUnavailable,
}: {
  activeDeckSlug: FrontierDeckSlug
  onSelectDeck: (slug: FrontierDeckSlug) => void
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
    renderer.setClearColor(0x06171b, 0)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.tabIndex = -1
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x06171b, 0.034)
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100)
    camera.position.set(0, 1.2, 15.5)

    const station = new THREE.Group()
    station.rotation.x = -0.13
    const deckMeshes = new Map<THREE.Object3D, FrontierDeckSlug>()

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0x2d7778,
      metalness: 0.75,
      roughness: 0.32,
    })
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.22, 18, 128),
      ringMaterial
    )
    station.add(ring)

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.07, 12, 96),
      new THREE.MeshStandardMaterial({
        color: 0x76c5c0,
        emissive: 0x0c4246,
        metalness: 0.4,
        roughness: 0.45,
      })
    )
    station.add(innerRing)

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.35, 1.2, 24),
      new THREE.MeshStandardMaterial({
        color: 0x183e43,
        emissive: 0x07181b,
        metalness: 0.62,
        roughness: 0.35,
      })
    )
    hub.rotation.x = Math.PI / 2
    station.add(hub)

    const hubLens = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 24, 16),
      new THREE.MeshStandardMaterial({
        color: 0xb8f0e9,
        emissive: 0x2e8584,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.82,
      })
    )
    hubLens.position.z = 0.62
    station.add(hubLens)

    for (const deck of FRONTIER_DECKS) {
      const angle = THREE.MathUtils.degToRad(deck.orbitAngle)
      const active = deck.slug === activeDeckSlug
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(active ? 1.45 : 1.18, 0.72, 0.82),
        new THREE.MeshStandardMaterial({
          color: active ? 0xe0ab61 : 0x467b7e,
          emissive: active ? 0x6b3e15 : 0x09282d,
          emissiveIntensity: active ? 0.52 : 0.22,
          metalness: 0.65,
          roughness: 0.35,
        })
      )
      mesh.position.set(Math.cos(angle) * 4.4, Math.sin(angle) * 4.4, 0)
      mesh.rotation.z = angle
      station.add(mesh)
      deckMeshes.set(mesh, deck.slug)

      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(3.25, 0.055, 0.055),
        new THREE.MeshStandardMaterial({
          color: active ? 0xc99958 : 0x24575c,
          emissive: active ? 0x4a2d11 : 0x071a1d,
          metalness: 0.5,
          roughness: 0.45,
        })
      )
      spoke.position.set(Math.cos(angle) * 2.2, Math.sin(angle) * 2.2, 0)
      spoke.rotation.z = angle
      station.add(spoke)
    }

    const panelMaterial = new THREE.MeshStandardMaterial({
      color: 0x214e63,
      emissive: 0x06141d,
      metalness: 0.4,
      roughness: 0.28,
    })
    for (const x of [-1, 1]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.08, 1.1),
        panelMaterial
      )
      panel.position.set(x * 6.1, 0, -0.35)
      station.add(panel)
    }

    const starPositions = new Float32Array(360 * 3)
    for (let index = 0; index < 360; index += 1) {
      starPositions[index * 3] = (Math.random() - 0.5) * 34
      starPositions[index * 3 + 1] = (Math.random() - 0.5) * 24
      starPositions[index * 3 + 2] = -6 - Math.random() * 22
    }
    const starGeometry = new THREE.BufferGeometry()
    starGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(starPositions, 3)
    )
    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        color: 0xbfece7,
        size: 0.035,
        transparent: true,
        opacity: 0.68,
      })
    )
    scene.add(stars)
    scene.add(station)

    const ambient = new THREE.AmbientLight(0xc8fffb, 1.15)
    const key = new THREE.DirectionalLight(0xbceee9, 2.4)
    key.position.set(5, 8, 9)
    const rim = new THREE.PointLight(0xe0a65f, 10, 18)
    rim.position.set(-5, -3, 4)
    scene.add(ambient, key, rim)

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
    const handleClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      if (!rect.width || !rect.height) {
        return
      }
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects([...deckMeshes.keys()])[0]
      const slug = hit ? deckMeshes.get(hit.object) : undefined
      if (slug) {
        onSelectDeck(slug)
      }
    }
    const handleVisibility = () => {
      hidden = document.hidden
    }
    const animate = () => {
      if (!hidden && inViewport) {
        station.rotation.z += 0.00075
        stars.rotation.z -= 0.00005
        camera.lookAt(0, 0, 0)
        renderer.render(scene, camera)
      }
      frame = window.requestAnimationFrame(animate)
    }

    resize()
    renderer.domElement.addEventListener('click', handleClick)
    document.addEventListener('visibilitychange', handleVisibility)
    resizeObserver.observe(host)
    viewportObserver.observe(host)
    frame = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(frame)
      renderer.domElement.removeEventListener('click', handleClick)
      document.removeEventListener('visibilitychange', handleVisibility)
      resizeObserver.disconnect()
      viewportObserver.disconnect()
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          geometries.add(object.geometry)
          const owned = Array.isArray(object.material)
            ? object.material
            : [object.material]
          owned.forEach((material) => materials.add(material))
        }
      })
      disposeFrontierStationResources({
        geometries: [...geometries],
        materials: [...materials],
        renderer,
      })
      renderer.domElement.remove()
      host.replaceChildren()
    }
  }, [activeDeckSlug, onSelectDeck, onUnavailable])

  return <div ref={hostRef} className={styles.sceneCanvas} aria-hidden="true" />
}
