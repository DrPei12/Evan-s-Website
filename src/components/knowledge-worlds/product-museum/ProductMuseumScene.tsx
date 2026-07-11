'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { MUSEUM_GALLERIES, type MuseumGallerySlug, type ResolvedMuseumExhibit } from '@/lib/knowledge-worlds/productMuseumData'
import { disposeProductMuseumResources } from './productMuseumRuntime'
import styles from './productMuseum.module.css'

export function ProductMuseumScene({ activeGallerySlug, exhibits, onSelectGallery, onSelectExhibit, onUnavailable }: {
  activeGallerySlug: MuseumGallerySlug
  exhibits: ResolvedMuseumExhibit[]
  onSelectGallery: (slug: MuseumGallerySlug) => void
  onSelectExhibit: (exhibit: ResolvedMuseumExhibit) => void
  onUnavailable: () => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true }) ?? canvas.getContext('webgl', { alpha: true, antialias: true })
    if (!context) { onUnavailable(); return }
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true }) } catch { onUnavailable(); return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6)); renderer.setClearColor(0xf2eee7, 0); renderer.domElement.setAttribute('aria-hidden', 'true'); renderer.domElement.tabIndex = -1; host.appendChild(renderer.domElement)
    const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xe8e2d7, .028)
    const camera = new THREE.PerspectiveCamera(44, 1, .1, 100)
    const activeGallery = MUSEUM_GALLERIES.find((item) => item.slug === activeGallerySlug) ?? MUSEUM_GALLERIES[0]
    const activeZ = -activeGallery.routeOrder * 5
    camera.position.set(0, 4.8, activeZ + 10); camera.lookAt(0, 1.2, activeZ)
    const museum = new THREE.Group(), selectableGalleries = new Map<THREE.Object3D, MuseumGallerySlug>(), selectableExhibits = new Map<THREE.Object3D, ResolvedMuseumExhibit>()
    const stone = new THREE.MeshStandardMaterial({ color: 0xd8d0c3, roughness: .72 }), darkStone = new THREE.MeshStandardMaterial({ color: 0x5b554e, roughness: .6 })
    for (const gallery of MUSEUM_GALLERIES) {
      const z = -gallery.routeOrder * 5, active = gallery.slug === activeGallerySlug
      const floor = new THREE.Mesh(new THREE.BoxGeometry(9, .18, 4.4), new THREE.MeshStandardMaterial({ color: active ? 0xc8877e : 0xd8d0c3, emissive: active ? 0x3b1714 : 0x000000, emissiveIntensity: active ? .18 : 0, roughness: .72 })); floor.position.set(0, 0, z); museum.add(floor); selectableGalleries.set(floor, gallery.slug)
      for (const x of [-4.35, 4.35]) { const wall = new THREE.Mesh(new THREE.BoxGeometry(.18, 4.2, 4.4), stone); wall.position.set(x, 2.05, z); museum.add(wall) }
      const threshold = new THREE.Mesh(new THREE.BoxGeometry(4.2, .28, .4), darkStone); threshold.position.set(0, .18, z - 2.05); museum.add(threshold); selectableGalleries.set(threshold, gallery.slug)
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.4, .25, .25), darkStone); lintel.position.set(0, 3.5, z - 1.95); museum.add(lintel)
    }
    for (const exhibit of exhibits) {
      const gallery = MUSEUM_GALLERIES.find((item) => item.slug === exhibit.gallerySlug)!
      const z = -gallery.routeOrder * 5, formTall = exhibit.form === 'prototype' || exhibit.form === 'retrospective-record'
      const object = new THREE.Mesh(formTall ? new THREE.BoxGeometry(1.6, 2.1, .6) : new THREE.BoxGeometry(2.4, 1.25, .3), new THREE.MeshStandardMaterial({ color: exhibit.gallerySlug === activeGallerySlug ? 0xa34339 : 0x665f57, emissive: exhibit.gallerySlug === activeGallerySlug ? 0x35110e : 0x000000, emissiveIntensity: .25, roughness: .48, metalness: .15 }))
      object.position.set(exhibit.position[0] * .72, formTall ? 1.35 : 1.45, z); museum.add(object); selectableExhibits.set(object, exhibit)
      if (formTall) { const plinth = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.1, .55, 8), stone); plinth.position.set(object.position.x, .35, z); museum.add(plinth) }
    }
    scene.add(museum, new THREE.AmbientLight(0xffffff, 1.5)); const key = new THREE.DirectionalLight(0xfff6e8, 2.7); key.position.set(5, 10, 8); scene.add(key)
    const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2(); let frame = 0, hidden = document.hidden, inViewport = true
    const observer = new IntersectionObserver(([entry]) => { inViewport = entry?.isIntersecting ?? false }, { threshold: .01 })
    const resize = () => { const width = Math.max(host.clientWidth,1), height = Math.max(host.clientHeight,1); camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width,height,false) }
    const resizeObserver = new ResizeObserver(resize)
    const pointerUp = (event: PointerEvent) => { const rect = renderer.domElement.getBoundingClientRect(); if (!rect.width || !rect.height) return; pointer.set(((event.clientX-rect.left)/rect.width)*2-1,-((event.clientY-rect.top)/rect.height)*2+1); raycaster.setFromCamera(pointer,camera); const exhibitHit = raycaster.intersectObjects([...selectableExhibits.keys()])[0], exhibit = exhibitHit ? selectableExhibits.get(exhibitHit.object) : undefined; if (exhibit) { onSelectExhibit(exhibit); return } const galleryHit = raycaster.intersectObjects([...selectableGalleries.keys()])[0], gallery = galleryHit ? selectableGalleries.get(galleryHit.object) : undefined; if (gallery) onSelectGallery(gallery) }
    const visibility = () => { hidden = document.hidden }
    const animate = () => { if (!hidden && inViewport) renderer.render(scene,camera); frame = requestAnimationFrame(animate) }
    resize(); renderer.domElement.addEventListener('pointerup',pointerUp); document.addEventListener('visibilitychange',visibility); resizeObserver.observe(host); observer.observe(host); frame=requestAnimationFrame(animate)
    return () => { cancelAnimationFrame(frame); renderer.domElement.removeEventListener('pointerup',pointerUp); document.removeEventListener('visibilitychange',visibility); resizeObserver.disconnect(); observer.disconnect(); const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(); scene.traverse((object)=>{if(object instanceof THREE.Mesh){geometries.add(object.geometry);(Array.isArray(object.material)?object.material:[object.material]).forEach((material)=>materials.add(material))}}); disposeProductMuseumResources({geometries:[...geometries],materials:[...materials],renderer}); renderer.domElement.remove(); host.replaceChildren() }
  }, [activeGallerySlug, exhibits, onSelectExhibit, onSelectGallery, onUnavailable])
  return <div ref={hostRef} className={styles.sceneCanvas} aria-hidden="true" />
}
