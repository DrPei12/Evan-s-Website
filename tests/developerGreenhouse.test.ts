import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  disposeDeveloperGreenhouseResources,
  filterGreenhousePlants,
  greenhouseGrowthForStatus,
  greenhouseHealthForStaleness,
  selectDeveloperGreenhousePresentation,
} from '../src/components/knowledge-worlds/developer-greenhouse/developerGreenhouseRuntime.ts'
import {
  parseDeveloperGreenhouseState,
  serializeDeveloperGreenhouseState,
} from '../src/components/knowledge-worlds/developer-greenhouse/developerGreenhouseRouting.ts'
import { getAtlasPlanet, getEntriesForPlanet } from '../src/lib/knowledgeAtlas.ts'
import {
  GREENHOUSE_PLANTS,
  GREENHOUSE_ZONES,
} from '../src/lib/knowledge-worlds/developerGreenhouseData.ts'
import { getDeveloperGreenhouseProjection } from '../src/lib/knowledge-worlds/developerGreenhouseProjection.ts'

test('greenhouse defines the six approved zones', () => {
  assert.deepEqual(
    GREENHOUSE_ZONES.map((zone) => zone.slug),
    [
      'seed-bench',
      'grafting-lab',
      'diagnostic-conservatory',
      'automation-irrigation',
      'evaluation-plot',
      'reliability-canopy',
    ]
  )
})

test('greenhouse places every public Developer Tools entry', () => {
  const canonical = new Set(
    getEntriesForPlanet('developer-tools').map((entry) => entry.slug)
  )
  const placed = new Set(GREENHOUSE_PLANTS.map((plant) => plant.entrySlug))
  assert.deepEqual([...placed].sort(), [...canonical].sort())
})

test('greenhouse plant ids are unique and resolve canonical entries', () => {
  const projection = getDeveloperGreenhouseProjection()
  assert.equal(
    new Set(projection.plants.map((plant) => plant.id)).size,
    projection.plants.length
  )
  assert.ok(
    projection.plants.every((plant) => plant.entry.slug === plant.entrySlug)
  )
})

test('every legacy Developer Tools continent maps to a zone', () => {
  const legacy =
    getAtlasPlanet('developer-tools')?.continents.map((item) => item.slug) ?? []
  const mapped = new Set(
    GREENHOUSE_ZONES.flatMap((zone) => zone.legacyContinentSlugs)
  )
  assert.ok(legacy.every((slug) => mapped.has(slug)))
})

test('greenhouse growth covers every Atlas status', () => {
  assert.deepEqual(
    [
      'observing',
      'working-hypothesis',
      'in-practice',
      'verified',
      'revised',
      'draft',
      'needs-review',
    ].map((status) =>
      greenhouseGrowthForStatus(
        status as Parameters<typeof greenhouseGrowthForStatus>[0]
      )
    ),
    ['seed', 'graft', 'growing', 'canopy', 'growing', 'seed', 'stressed']
  )
})

test('greenhouse health reflects canonical staleness', () => {
  assert.equal(greenhouseHealthForStaleness('fresh'), 'healthy')
  assert.equal(greenhouseHealthForStaleness('needs-review'), 'inspect')
  assert.equal(greenhouseHealthForStaleness('stale'), 'stressed')
  assert.equal(greenhouseHealthForStaleness('archived'), 'dormant')
})

test('field guide searches canonical tool evidence', () => {
  const matches = filterGreenhousePlants(
    getDeveloperGreenhouseProjection().plants,
    {
      query: 'Errorpare',
      growth: 'growing',
      health: 'healthy',
      hasProjectEvidence: true,
    }
  )
  assert.deepEqual(
    matches.map((plant) => plant.entrySlug),
    ['errorpare-debug-loop']
  )
})

test('greenhouse presentation and cleanup are route-local', () => {
  assert.equal(
    selectDeveloperGreenhousePresentation({
      compact: false,
      reducedMotion: false,
      webglUnavailable: false,
    }),
    'scene'
  )
  assert.equal(
    selectDeveloperGreenhousePresentation({
      compact: true,
      reducedMotion: false,
      webglUnavailable: false,
    }),
    'field-guide'
  )
  assert.equal(
    selectDeveloperGreenhousePresentation({
      compact: false,
      reducedMotion: false,
      webglUnavailable: true,
    }),
    'recovery-guide'
  )

  const calls: string[] = []
  disposeDeveloperGreenhouseResources({
    geometries: [{ dispose: () => calls.push('geometry') }],
    materials: [{ dispose: () => calls.push('material') }],
    renderer: { dispose: () => calls.push('renderer') },
  })
  assert.deepEqual(calls, ['geometry', 'material', 'renderer'])
})

test('greenhouse routing restores a tool in its zone', () => {
  assert.deepEqual(
    parseDeveloperGreenhouseState(
      '?zone=reliability-canopy&tool=ai-coding-workflow-human-review'
    ),
    {
      zoneSlug: 'reliability-canopy',
      toolSlug: 'ai-coding-workflow-human-review',
      invalidReason: undefined,
    }
  )
})

test('greenhouse routing keeps a valid zone for a misplaced tool', () => {
  const state = parseDeveloperGreenhouseState(
    '?zone=seed-bench&tool=errorpare-debug-loop'
  )
  assert.equal(state.zoneSlug, 'seed-bench')
  assert.equal(state.toolSlug, undefined)
  assert.ok(state.invalidReason)
})

test('greenhouse routing recovers an unknown zone at Seed Bench', () => {
  const state = parseDeveloperGreenhouseState('?zone=missing&tool=missing')
  assert.equal(state.zoneSlug, 'seed-bench')
  assert.equal(state.toolSlug, undefined)
  assert.ok(state.invalidReason)
})

test('greenhouse routing serializes only zone and tool', () => {
  assert.equal(
    serializeDeveloperGreenhouseState({
      zoneSlug: 'diagnostic-conservatory',
      toolSlug: 'errorpare-debug-loop',
    }),
    '/knowledge/developer-tools?zone=diagnostic-conservatory&tool=errorpare-debug-loop'
  )
})

test('greenhouse field guide and detail preserve semantic maturity evidence', () => {
  const fallbackSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseFallback.tsx',
      import.meta.url
    ),
    'utf8'
  )
  const detailSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/developer-greenhouse/GreenhouseToolDetail.tsx',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(fallbackSource, /GREENHOUSE_ZONES\.map/)
  assert.match(fallbackSource, /filterGreenhousePlants/)
  assert.match(fallbackSource, /greenhouseGrowthForStatus/)
  assert.match(fallbackSource, /greenhouseHealthForStaleness/)
  assert.match(fallbackSource, /hasProjectEvidence/)
  assert.match(fallbackSource, /data-greenhouse-plant-id/)
  assert.match(detailSource, /<article/)
  assert.match(detailSource, /entry\.sourceLinks/)
  assert.match(detailSource, /entry\.revisionNotes/)
  assert.match(detailSource, /Escape/)
  assert.match(detailSource, /focus\(\)/)
})

test('greenhouse scene encodes growth and owns its WebGL lifecycle', () => {
  const sceneSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseScene.tsx',
      import.meta.url
    ),
    'utf8'
  )

  assert.match(sceneSource, /GREENHOUSE_ZONES/)
  assert.match(sceneSource, /greenhouseGrowthForStatus/)
  assert.match(sceneSource, /greenhouseHealthForStaleness/)
  assert.match(sceneSource, /getContext\('webgl2'/)
  assert.match(sceneSource, /Math\.min\(window\.devicePixelRatio, 1\.6\)/)
  assert.match(sceneSource, /IntersectionObserver/)
  assert.match(sceneSource, /disposeDeveloperGreenhouseResources/)
  assert.match(sceneSource, /aria-hidden="true"/)
})

test('Developer Tools route owns local state and client-safe data', () => {
  const worldSource = readFileSync(
    new URL(
      '../src/components/knowledge-worlds/developer-greenhouse/DeveloperGreenhouseWorld.tsx',
      import.meta.url
    ),
    'utf8'
  )
  const pageSource = readFileSync(
    new URL('../src/app/knowledge/developer-tools/page.tsx', import.meta.url),
    'utf8'
  )
  const dataSource = readFileSync(
    new URL('../src/lib/knowledge-worlds/developerGreenhouseData.ts', import.meta.url),
    'utf8'
  )

  assert.match(worldSource, /data-atlas-world="developer-tools"/)
  assert.match(worldSource, /parseDeveloperGreenhouseState/)
  assert.match(worldSource, /selectDeveloperGreenhousePresentation/)
  assert.match(worldSource, /presentation === 'scene'/)
  assert.match(worldSource, /greenhouseGrowthForStatus/)
  assert.match(worldSource, /greenhouseHealthForStaleness/)
  assert.match(worldSource, /<DeveloperGreenhouseFallback/)
  assert.match(worldSource, /<GreenhouseToolDetail/)
  assert.match(pageSource, /developerGreenhouseProjection/)
  assert.doesNotMatch(dataSource, /knowledgeAtlas\.ts/)
  assert.doesNotMatch(dataSource, /node:fs|child_process/)
})
