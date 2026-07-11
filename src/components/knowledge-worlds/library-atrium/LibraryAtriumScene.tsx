'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

import {
  ATRIUM_STOPS,
  type AtriumStopSlug,
} from '@/lib/knowledge-worlds/libraryAtriumData'

import {
  atriumCameraZForStop,
  disposeLibraryAtriumResources,
  interpolateAtriumCamera,
} from './libraryAtriumRuntime'
import styles from './libraryAtrium.module.css'

const PALETTE = {
  paper: 0xf3ead6,
  oak: 0xb99a6a,
  oakDark: 0x62472f,
  brass: 0xb07c3e,
  green: 0x557c55,
  blue: 0x547b88,
  archive: 0x8b6848,
} as const

export function LibraryAtriumScene({
  activeStopSlug,
  onUnavailable,
}: {
  activeStopSlug: AtriumStopSlug
  onUnavailable: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const activeStopRef = useRef(activeStopSlug)

  useEffect(() => {
    activeStopRef.current = activeStopSlug
  }, [activeStopSlug])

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
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0x000000, 0)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0xefe5d1, 10, 44)
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 120)
    camera.position.set(0, 3.2, atriumCameraZForStop(activeStopRef.current))
    const geometries: THREE.BufferGeometry[] = []
    const materials: THREE.Material[] = []
    const trackGeometry = <T extends THREE.BufferGeometry>(geometry: T) => {
      geometries.push(geometry)
      return geometry
    }
    const trackMaterial = <T extends THREE.Material>(material: T) => {
      materials.push(material)
      return material
    }
    const standard = (color: number, options: { metalness?: number; roughness?: number } = {}) =>
      trackMaterial(
        new THREE.MeshStandardMaterial({
          color,
          metalness: options.metalness ?? 0.04,
          roughness: options.roughness ?? 0.72,
        })
      )

    scene.add(new THREE.HemisphereLight(0xfff8e8, 0x544737, 1.8))
    const key = new THREE.DirectionalLight(0xffefd0, 2.4)
    key.position.set(4, 12, 8)
    scene.add(key)
    const evidenceLight = new THREE.PointLight(PALETTE.green, 1.2, 46)
    evidenceLight.position.set(0, 3, -18)
    scene.add(evidenceLight)

    const floor = new THREE.Mesh(
      trackGeometry(new THREE.PlaneGeometry(16, 48)),
      standard(PALETTE.oak, { roughness: 0.86 })
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(0, 0, -15)
    scene.add(floor)

    const beamGeometry = trackGeometry(new THREE.BoxGeometry(0.22, 8, 0.22))
    const beamMaterial = standard(PALETTE.oakDark)
    for (const side of [-1, 1]) {
      for (let index = 0; index < 18; index += 1) {
        const beam = new THREE.Mesh(beamGeometry, beamMaterial)
        beam.position.set(side * 6.6, 4, 4 - index * 2.3)
        scene.add(beam)
      }
    }

    const addShelf = (x: number, z: number, rows = 4) => {
      const group = new THREE.Group()
      const caseMaterial = standard(PALETTE.archive)
      const bookMaterial = standard(PALETTE.blue, { roughness: 0.6 })
      const caseGeometry = trackGeometry(new THREE.BoxGeometry(2.4, 0.16, 0.65))
      const bookGeometry = trackGeometry(new THREE.BoxGeometry(0.16, 0.75, 0.42))
      for (let row = 0; row < rows; row += 1) {
        const shelf = new THREE.Mesh(caseGeometry, caseMaterial)
        shelf.position.set(0, 0.55 + row * 1.05, 0)
        group.add(shelf)
        for (let column = 0; column < 9; column += 1) {
          const book = new THREE.Mesh(bookGeometry, bookMaterial)
          book.position.set(-0.95 + column * 0.23, 0.98 + row * 1.05, 0)
          book.scale.y = 0.7 + ((column + row) % 3) * 0.12
          group.add(book)
        }
      }
      group.position.set(x, 0, z)
      scene.add(group)
    }

    ATRIUM_STOPS.forEach((stop) => {
      const z = -stop.order * 6
      const archMaterial = standard(
        stop.slug === activeStopRef.current ? PALETTE.brass : PALETTE.oakDark,
        { metalness: 0.16, roughness: 0.58 }
      )
      const lintel = new THREE.Mesh(
        trackGeometry(new THREE.BoxGeometry(11.5, 0.35, 0.55)),
        archMaterial
      )
      lintel.position.set(0, 6.2, z)
      scene.add(lintel)
      for (const x of [-5.6, 5.6]) {
        const column = new THREE.Mesh(
          trackGeometry(new THREE.BoxGeometry(0.42, 6.2, 0.55)),
          archMaterial
        )
        column.position.set(x, 3.1, z)
        scene.add(column)
      }

      if (stop.slug === 'entry-hall') {
        const plinth = new THREE.Mesh(
          trackGeometry(new THREE.CylinderGeometry(1.15, 1.4, 1.1, 32)),
          standard(PALETTE.brass, { metalness: 0.45, roughness: 0.42 })
        )
        plinth.position.set(0, 0.55, z)
        scene.add(plinth)
      }

      if (stop.slug === 'index-wall') {
        const drawerGeometry = trackGeometry(new THREE.BoxGeometry(1.1, 0.7, 0.5))
        const drawerMaterial = standard(PALETTE.oakDark)
        for (let row = 0; row < 3; row += 1) {
          for (let column = 0; column < 5; column += 1) {
            const drawer = new THREE.Mesh(drawerGeometry, drawerMaterial)
            drawer.position.set(-2.5 + column * 1.25, 1 + row * 0.9, z - 1.2)
            scene.add(drawer)
          }
        }
      }

      if (stop.slug === 'source-archive') {
        addShelf(-3.8, z - 0.8, 3)
        addShelf(3.8, z - 0.8, 3)
      }

      if (stop.slug === 'compilation-desk') {
        const desk = new THREE.Mesh(
          trackGeometry(new THREE.BoxGeometry(4.8, 0.3, 2.2)),
          standard(PALETTE.oakDark)
        )
        desk.position.set(0, 1.35, z)
        scene.add(desk)
        const draft = new THREE.Mesh(
          trackGeometry(new THREE.PlaneGeometry(2.2, 1.3)),
          standard(PALETTE.paper, { roughness: 0.95 })
        )
        draft.rotation.x = -Math.PI / 2
        draft.position.set(0, 1.52, z)
        scene.add(draft)
      }

      if (stop.slug === 'evidence-stacks') {
        addShelf(-3.5, z, 5)
        addShelf(3.5, z, 5)
      }

      if (stop.slug === 'memory-dome') {
        const dome = new THREE.Mesh(
          trackGeometry(
            new THREE.SphereGeometry(4.5, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2)
          ),
          trackMaterial(
            new THREE.MeshStandardMaterial({
              color: PALETTE.blue,
              transparent: true,
              opacity: 0.24,
              roughness: 0.35,
              metalness: 0.15,
              side: THREE.DoubleSide,
            })
          )
        )
        dome.position.set(0, 0, z)
        scene.add(dome)
      }
    })

    let frame = 0
    let documentVisible = !document.hidden
    let inViewport = true

    const resize = () => {
      const width = host.clientWidth || 960
      const height = host.clientHeight || 720
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    const render = () => {
      frame = 0
      if (!documentVisible || !inViewport) {
        return
      }
      const targetZ = atriumCameraZForStop(activeStopRef.current)
      camera.position.z = interpolateAtriumCamera(
        camera.position.z,
        targetZ,
        0.085
      )
      camera.lookAt(0, 2.2, camera.position.z - 6)
      renderer.render(scene, camera)
      frame = window.requestAnimationFrame(render)
    }
    const ensureRunning = () => {
      if (!frame && documentVisible && inViewport) {
        frame = window.requestAnimationFrame(render)
      }
    }
    const pauseIfInactive = () => {
      if ((!documentVisible || !inViewport) && frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      } else {
        ensureRunning()
      }
    }
    const handleVisibility = () => {
      documentVisible = !document.hidden
      pauseIfInactive()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewport = entry?.isIntersecting ?? false
        pauseIfInactive()
      },
      { threshold: 0.01 }
    )

    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', handleVisibility)
    observer.observe(host)
    ensureRunning()

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
      }
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
      observer.disconnect()
      disposeLibraryAtriumResources({ geometries, materials, renderer })
      scene.clear()
      renderer.domElement.remove()
      host.replaceChildren()
    }
  }, [onUnavailable])

  return <div ref={hostRef} className={styles.scene} aria-hidden="true" />
}
