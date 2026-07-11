import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  parseLibraryAtriumState,
  serializeLibraryAtriumState,
} from '../src/components/knowledge-worlds/library-atrium/libraryAtriumRouting.ts'
import {
  atriumCameraZForStop,
  disposeLibraryAtriumResources,
  filterLibraryAtriumNodes,
  interpolateAtriumCamera,
  scrollAtriumTargetImmediately,
  selectLibraryAtriumPresentation,
  shouldSyncAtriumStop,
} from '../src/components/knowledge-worlds/library-atrium/libraryAtriumRuntime.ts'
import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  ATRIUM_NODES,
  ATRIUM_STOPS,
} from '../src/lib/knowledge-worlds/libraryAtriumData.ts'
import { getLibraryAtriumProjection } from '../src/lib/knowledge-worlds/libraryAtriumProjection.ts'

test('Library Atrium defines six ordered stops', () => {
  assert.deepEqual(
    ATRIUM_STOPS.map((stop) => stop.slug),
    [
      'entry-hall',
      'index-wall',
      'source-archive',
      'compilation-desk',
      'evidence-stacks',
      'memory-dome',
    ]
  )
  assert.deepEqual(
    ATRIUM_STOPS.map((stop) => stop.order),
    [0, 1, 2, 3, 4, 5]
  )
})

test('Library Atrium places every public RAG entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('rag').map((entry) => entry.slug)
  )
  const placed = new Set(ATRIUM_NODES.map((node) => node.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('Library Atrium resolves canonical content and unique shelf ids', () => {
  const projection = getLibraryAtriumProjection()
  assert.equal(
    new Set(projection.nodes.map((node) => node.id)).size,
    projection.nodes.length
  )
  assert.ok(
    projection.nodes.every((node) => node.entry.slug === node.entrySlug)
  )
})

test('every legacy RAG continent maps to an atrium stop', () => {
  const legacy =
    getAtlasPlanet('rag')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    ATRIUM_STOPS.flatMap((stop) => stop.legacyContinentSlugs)
  )
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

test('atrium routing restores a node at its requested stop', () => {
  assert.deepEqual(
    parseLibraryAtriumState('?stop=memory-dome&node=creative-output-loop'),
    {
      stopSlug: 'memory-dome',
      nodeSlug: 'creative-output-loop',
      invalidReason: undefined,
    }
  )
})

test('atrium routing keeps a valid stop when its node is missing there', () => {
  const state = parseLibraryAtriumState(
    '?stop=source-archive&node=creative-output-loop'
  )
  assert.equal(state.stopSlug, 'source-archive')
  assert.equal(state.nodeSlug, undefined)
  assert.ok(state.invalidReason)
})

test('atrium routing recovers an invalid stop inside Entry Hall', () => {
  const state = parseLibraryAtriumState('?stop=unknown&node=unknown')
  assert.equal(state.stopSlug, 'entry-hall')
  assert.equal(state.nodeSlug, undefined)
  assert.ok(state.invalidReason)
})

test('atrium routing serializes stop and node vocabulary', () => {
  assert.equal(
    serializeLibraryAtriumState({
      stopSlug: 'compilation-desk',
      nodeSlug: 'rag-as-knowledge-compilation',
    }),
    '/knowledge/rag?stop=compilation-desk&node=rag-as-knowledge-compilation'
  )
})

test('atrium camera depth follows stop order', () => {
  assert.equal(atriumCameraZForStop('entry-hall'), 8)
  assert.equal(atriumCameraZForStop('compilation-desk'), -10)
  assert.equal(atriumCameraZForStop('memory-dome'), -22)
})

test('atrium preserves a deep-linked node during its initial scroll', () => {
  assert.equal(
    shouldSyncAtriumStop({
      currentStopSlug: 'memory-dome',
      observedStopSlug: 'entry-hall',
      observerSuppressed: true,
      nodeOpen: false,
    }),
    false
  )
  assert.equal(
    shouldSyncAtriumStop({
      currentStopSlug: 'entry-hall',
      observedStopSlug: 'memory-dome',
      observerSuppressed: false,
      nodeOpen: false,
    }),
    true
  )
  assert.equal(
    shouldSyncAtriumStop({
      currentStopSlug: 'memory-dome',
      observedStopSlug: 'entry-hall',
      observerSuppressed: false,
      nodeOpen: true,
    }),
    false
  )
})

test('atrium deep-link scrolling bypasses and restores global smooth scroll', () => {
  const root = { style: { scrollBehavior: 'smooth' } }
  const calls: Array<{ block: string; behavior: string; rootBehavior: string }> = []

  scrollAtriumTargetImmediately(
    {
      scrollIntoView(options) {
        calls.push({ ...options, rootBehavior: root.style.scrollBehavior })
      },
    },
    root
  )

  assert.deepEqual(calls, [
    { block: 'center', behavior: 'auto', rootBehavior: 'auto' },
  ])
  assert.equal(root.style.scrollBehavior, 'smooth')
})

test('atrium catalog searches canonical source content', () => {
  const matches = filterLibraryAtriumNodes(
    getLibraryAtriumProjection().nodes,
    {
      query: 'second brain',
      form: 'archive-box',
      status: 'verified',
      reviewState: 'reviewed',
      asOf: '2026-07-10',
    }
  )
  assert.deepEqual(
    [...new Set(matches.map((node) => node.entrySlug))],
    ['local-first-wiki-second-brain']
  )
})

test('atrium chooses floor plan and recovery independently', () => {
  assert.equal(
    selectLibraryAtriumPresentation({
      compact: false,
      reducedMotion: false,
      webglUnavailable: false,
    }),
    'scene'
  )
  assert.equal(
    selectLibraryAtriumPresentation({
      compact: false,
      reducedMotion: true,
      webglUnavailable: false,
    }),
    'floor-plan'
  )
  assert.equal(
    selectLibraryAtriumPresentation({
      compact: false,
      reducedMotion: false,
      webglUnavailable: true,
    }),
    'catalog-recovery'
  )
})

test('atrium cleanup disposes its scene resources', () => {
  const calls: string[] = []
  disposeLibraryAtriumResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})

test('atrium camera interpolation clamps route progress', () => {
  assert.equal(interpolateAtriumCamera(8, -4, -1), 8)
  assert.equal(interpolateAtriumCamera(8, -4, 0.5), 2)
  assert.equal(interpolateAtriumCamera(8, -4, 2), -4)
})

test('atrium semantic adapters keep fallback and detail content accessible', () => {
  const fallback = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/library-atrium/LibraryAtriumFallback.tsx',
      import.meta.url
    ),
    'utf8'
  )
  const detail = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/library-atrium/LibraryNodeDetail.tsx',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(fallback, /Library Floor Plan/)
  assert.match(fallback, /filterLibraryAtriumNodes/)
  assert.match(fallback, /role="status"/)
  assert.match(detail, /<article/)
  assert.match(detail, /sourceLinks/)
  assert.match(detail, /Escape/)
})

test('atrium scene owns WebGL lifecycle and remains supplemental', () => {
  const scene = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/library-atrium/LibraryAtriumScene.tsx',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(scene, /new THREE\.WebGLRenderer/)
  assert.match(scene, /IntersectionObserver/)
  assert.match(scene, /visibilitychange/)
  assert.match(scene, /disposeLibraryAtriumResources/)
  assert.match(scene, /aria-hidden="true"/)
})

test('RAG route owns its world, scroll state, and recovery surfaces', () => {
  const world = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/library-atrium/LibraryAtriumWorld.tsx',
      import.meta.url
    ),
    'utf8'
  )
  const page = readFileSync(
    new URL('../src/app/knowledge/rag/page.tsx', import.meta.url),
    'utf8'
  )
  const error = readFileSync(
    new URL('../src/app/knowledge/rag/error.tsx', import.meta.url),
    'utf8'
  )
  const loading = readFileSync(
    new URL('../src/app/knowledge/rag/loading.tsx', import.meta.url),
    'utf8'
  )

  assert.match(world, /data-atlas-world="rag"/)
  assert.match(world, /parseLibraryAtriumState/)
  assert.match(world, /IntersectionObserver/)
  assert.match(world, /LibraryAtriumScene/)
  assert.match(world, /LibraryAtriumFallback/)
  assert.match(world, /LibraryNodeDetail/)
  assert.match(world, /mediaReady/)
  assert.match(world, /mediaReady\s*\?\s*selectLibraryAtriumPresentation/)
  assert.match(page, /getLibraryAtriumProjection/)
  assert.match(error, /reset/)
  assert.match(loading, /Loading the Library Atrium/)
})

test('client-safe Atrium data does not import server canonical loaders', () => {
  const data = readFileSync(
    new URL(
      '../src/lib/knowledge-worlds/libraryAtriumData.ts',
      import.meta.url
    ),
    'utf8'
  )

  assert.doesNotMatch(data, /from ['"]\.\.\/knowledgeAtlas\.ts['"]/)
})
