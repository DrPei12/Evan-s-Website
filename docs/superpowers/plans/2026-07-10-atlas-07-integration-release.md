# Knowledge Atlas Integration and Atomic Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect the orbit hub, independent Judgment Map, six completed worlds, legacy redirects, global discovery, SEO, and browser verification into one atomic Knowledge Atlas release.

**Architecture:** The orbit route remains the discovery and migration surface. Root-only helpers translate canonical entries and old continent links into each world's private URL vocabulary; no world imports another world's runtime or the integration mapper. A self-contained Playwright runner proves the release across desktop, mobile, reduced-motion, no-WebGL, legacy, and re-entry paths.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Node test runner, Playwright, ESLint, production Next.js server.

---

### Task 1: Add root-only entry-to-world link projection

**Files:**
- Create: `src/lib/knowledgeWorldEntryRoutes.ts`
- Modify: `tests/knowledgeWorldRoutes.test.ts`

- [ ] **Step 1: Add failing links for all six URL vocabularies**

Append to `tests/knowledgeWorldRoutes.test.ts`:

```ts
import { buildKnowledgeWorldEntryHref } from '../src/lib/knowledgeWorldEntryRoutes.ts'

test('root discovery maps entries into six independent URL vocabularies', () => {
  assert.equal(
    buildKnowledgeWorldEntryHref({
      planetSlug: 'ai-research',
      legacyContinentSlug: 'frontier-models',
      entrySlug: 'thin-wrapper-to-workflow-products',
    }),
    '/knowledge/ai-research?deck=model-telescope&signal=thin-wrapper-to-workflow-products'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({
      planetSlug: 'ai-agents',
      legacyContinentSlug: 'multi-agent-work-patterns',
      entrySlug: 'multi-agent-team-patterns',
    }),
    '/knowledge/ai-agents?lab=multi-agent-simulation&trace=multi-agent-team-patterns'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({
      planetSlug: 'rag',
      legacyContinentSlug: 'local-first-wiki-workflow',
      entrySlug: 'local-first-wiki-second-brain',
    }),
    '/knowledge/rag?stop=evidence-stacks&node=local-first-wiki-second-brain'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({
      planetSlug: 'developer-tools',
      legacyContinentSlug: 'tool-evaluation',
      entrySlug: 'model-catalog-builder-evidence',
    }),
    '/knowledge/developer-tools?zone=evaluation-plot&tool=model-catalog-builder-evidence'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({
      planetSlug: 'product-judgment',
      legacyContinentSlug: 'ai-feature-design',
      entrySlug: 'model-catalog-builder-evidence',
    }),
    '/knowledge/product-judgment?gallery=feature-studio&exhibit=model-catalog-builder-evidence'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({
      planetSlug: 'personal-systems',
      legacyContinentSlug: 'self-review',
      entrySlug: 'clothingrecycler-retrospective',
    }),
    '/knowledge/personal-systems?depth=review-trench&memory=clothingrecycler-retrospective'
  )
})

test('root discovery uses each world entrance when no placement is requested', () => {
  assert.equal(
    buildKnowledgeWorldEntryHref({ planetSlug: 'rag' }),
    '/knowledge/rag?stop=entry-hall'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({
      planetSlug: 'ai-agents',
      entrySlug: 'agent-harness-before-autonomy',
    }),
    '/knowledge/ai-agents?lab=mission-control&trace=agent-harness-before-autonomy'
  )
  assert.equal(
    buildKnowledgeWorldEntryHref({
      planetSlug: 'rag',
      legacyContinentSlug: 'retrieval-indexing',
      entrySlug: 'creative-output-loop',
    }),
    '/knowledge/rag?stop=memory-dome&node=creative-output-loop'
  )
})
```

- [ ] **Step 2: Verify failure**

```powershell
node --test tests/knowledgeWorldRoutes.test.ts
```

Expected: FAIL because `knowledgeWorldEntryRoutes.ts` does not exist.

- [ ] **Step 3: Implement an explicit root-only switch**

Create `src/lib/knowledgeWorldEntryRoutes.ts`. Import the six data arrays and the six route serializers, but no `*World.tsx`, scene, fallback, CSS, or client runtime. Export only this input type and function:

```ts
import type { AtlasPlanetSlug } from './knowledgeAtlasTypes.ts'

export type KnowledgeWorldEntryTarget = {
  planetSlug: AtlasPlanetSlug
  entrySlug?: string
  legacyContinentSlug?: string
}

export function buildKnowledgeWorldEntryHref(
  target: KnowledgeWorldEntryTarget
): string {
  switch (target.planetSlug) {
    case 'ai-research': {
      const requestedDeck = FRONTIER_DECKS.find((deck) =>
        deck.legacyContinentSlugs.includes(target.legacyContinentSlug ?? '')
      )
      const exact = FRONTIER_SIGNAL_NODES.find(
        (node) =>
          node.entrySlug === target.entrySlug &&
          (!requestedDeck || node.deckSlug === requestedDeck.slug)
      )
      const any = FRONTIER_SIGNAL_NODES.find((node) => node.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      const deckSlug = chosen?.deckSlug ?? requestedDeck?.slug ?? 'docking-ring'
      return serializeFrontierStationState({
        deckSlug,
        signalSlug: chosen?.entrySlug,
      })
    }
    case 'ai-agents': {
      const requestedLab = AGENT_LABS.find((lab) =>
        lab.legacyContinentSlugs.includes(target.legacyContinentSlug ?? '')
      )
      const exact = AGENT_TRACE_NODES.find(
        (node) => node.entrySlug === target.entrySlug && (!requestedLab || node.labSlug === requestedLab.slug)
      )
      const any = AGENT_TRACE_NODES.find((node) => node.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      const labSlug = chosen?.labSlug ?? requestedLab?.slug ?? 'mission-control'
      return serializeAgentResearchState({
        labSlug,
        traceSlug: chosen?.entrySlug,
      })
    }
    case 'rag': {
      const requestedStop = ATRIUM_STOPS.find((stop) =>
        stop.legacyContinentSlugs.includes(target.legacyContinentSlug ?? '')
      )
      const exact = ATRIUM_NODES.find(
        (node) => node.entrySlug === target.entrySlug && (!requestedStop || node.stopSlug === requestedStop.slug)
      )
      const any = ATRIUM_NODES.find((node) => node.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      const stopSlug = chosen?.stopSlug ?? requestedStop?.slug ?? 'entry-hall'
      return serializeLibraryAtriumState({
        stopSlug,
        nodeSlug: chosen?.entrySlug,
      })
    }
    case 'developer-tools': {
      const requestedZone = GREENHOUSE_ZONES.find((zone) =>
        zone.legacyContinentSlugs.includes(target.legacyContinentSlug ?? '')
      )
      const exact = GREENHOUSE_PLANTS.find(
        (plant) => plant.entrySlug === target.entrySlug && (!requestedZone || plant.zoneSlug === requestedZone.slug)
      )
      const any = GREENHOUSE_PLANTS.find((plant) => plant.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      const zoneSlug = chosen?.zoneSlug ?? requestedZone?.slug ?? 'seed-bench'
      return serializeDeveloperGreenhouseState({
        zoneSlug,
        toolSlug: chosen?.entrySlug,
      })
    }
    case 'product-judgment': {
      const requestedGallery = MUSEUM_GALLERIES.find((gallery) =>
        gallery.legacyContinentSlugs.includes(target.legacyContinentSlug ?? '')
      )
      const exact = MUSEUM_EXHIBITS.find(
        (exhibit) => exhibit.entrySlug === target.entrySlug && (!requestedGallery || exhibit.gallerySlug === requestedGallery.slug)
      )
      const any = MUSEUM_EXHIBITS.find((exhibit) => exhibit.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      const gallerySlug = chosen?.gallerySlug ?? requestedGallery?.slug ?? 'orientation-hall'
      return serializeProductMuseumState({
        gallerySlug,
        exhibitSlug: chosen?.entrySlug,
      })
    }
    case 'personal-systems': {
      const requestedDepth = PERSONAL_DEPTHS.find((depth) =>
        depth.legacyContinentSlugs.includes(target.legacyContinentSlug ?? '')
      )
      const exact = PERSONAL_MEMORY_NODES.find(
        (memory) => memory.entrySlug === target.entrySlug && (!requestedDepth || memory.depthSlug === requestedDepth.slug)
      )
      const any = PERSONAL_MEMORY_NODES.find((memory) => memory.entrySlug === target.entrySlug)
      const chosen = exact ?? any
      const depthSlug = chosen?.depthSlug ?? requestedDepth?.slug ?? 'surface-gate'
      return serializePersonalRuinsState({
        depthSlug,
        memorySlug: chosen?.entrySlug,
      })
    }
  }
}
```

Add the concrete imports above this body. This repetition is intentional: it is migration/discovery glue, not a universal world route-state type. Add a module comment: `Root and server discovery only. World routes must not import this module.`

- [ ] **Step 4: Verify links**

```powershell
node --test tests/knowledgeWorldRoutes.test.ts
```

Expected: 4 total route-helper tests pass.

- [ ] **Step 5: Commit the root-only mapper**

```powershell
git add src/lib/knowledgeWorldEntryRoutes.ts tests/knowledgeWorldRoutes.test.ts
git commit -m "Map global Atlas links into private world URLs"
```

### Task 2: Permanently redirect valid legacy URLs

**Files:**
- Create: `src/lib/legacyKnowledgeRedirects.ts`
- Create: `tests/legacyKnowledgeRedirects.test.ts`
- Modify: `src/app/knowledge/page.tsx`

- [ ] **Step 1: Write failing redirect-resolution tests**

Create `tests/legacyKnowledgeRedirects.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { resolveLegacyKnowledgeRequest } from '../src/lib/legacyKnowledgeRedirects.ts'

test('legacy entry links permanently target the private world state', () => {
  assert.deepEqual(
    resolveLegacyKnowledgeRequest({
      planet: 'rag',
      continent: 'local-first-wiki-workflow',
      entry: 'local-first-wiki-second-brain',
    }),
    {
      kind: 'redirect',
      href: '/knowledge/rag?stop=evidence-stacks&node=local-first-wiki-second-brain',
    }
  )
})

test('legacy planet links target the mapped world area', () => {
  assert.deepEqual(
    resolveLegacyKnowledgeRequest({
      planet: 'developer-tools',
      continent: 'debugging-error-repair',
    }),
    {
      kind: 'redirect',
      href: '/knowledge/developer-tools?zone=diagnostic-conservatory',
    }
  )
})

test('legacy claim links target the independent Judgment Map', () => {
  const resolved = resolveLegacyKnowledgeRequest({
    planet: 'rag',
    claim: 'claim-rag-knowledge-compilation',
  })
  assert.equal(resolved.kind, 'redirect')
  if (resolved.kind === 'redirect') {
    assert.equal(
      resolved.href,
      '/knowledge/judgments?planet=rag&claim=claim-rag-knowledge-compilation'
    )
  }
})

test('invalid legacy state stays on orbit with an explanation', () => {
  const resolved = resolveLegacyKnowledgeRequest({ planet: 'missing', entry: 'missing' })
  assert.equal(resolved.kind, 'orbit')
  if (resolved.kind === 'orbit') assert.ok(resolved.invalidReason)
})

test('cross-domain claim membership does not create a foreign Judgment Map link', () => {
  const resolved = resolveLegacyKnowledgeRequest({
    planet: 'personal-systems',
    claim: 'claim-rag-knowledge-compilation',
  })
  assert.equal(resolved.kind, 'orbit')
  if (resolved.kind === 'orbit') assert.ok(resolved.invalidReason)
})

test('an empty request remains the orbit hub', () => {
  assert.deepEqual(resolveLegacyKnowledgeRequest({}), { kind: 'orbit' })
})
```

- [ ] **Step 2: Implement the pure resolver**

`legacyKnowledgeRedirects.ts` must normalize a Next.js search-param record, validate the planet with `getAtlasPlanet`, validate claims with `getClaimBySlug`, and validate entries with `getAtlasEntry`. A claim is valid only when `claim.homePlanetSlug === planet.slug`; cross-domain membership is evidence, not Judgment Map ownership. Valid claim state uses `buildJudgmentHref`. Valid planet/continent/entry state uses `buildKnowledgeWorldEntryHref`. A continent must exist on the requested planet. An entry must be public and include the requested planet. Any invalid value returns `{ kind: 'orbit', invalidReason: string }`; an empty request returns `{ kind: 'orbit' }`.

Use this exported result type:

```ts
export type LegacyKnowledgeResolution =
  | { kind: 'redirect'; href: string }
  | { kind: 'orbit'; invalidReason?: string }
```

- [ ] **Step 3: Verify the resolver**

```powershell
node --test tests/legacyKnowledgeRedirects.test.ts
```

Expected: 6 tests pass.

- [ ] **Step 4: Apply server redirects at the orbit route**

Change `src/app/knowledge/page.tsx` to an async page accepting Next.js 16 `searchParams: Promise<Record<string, string | string[] | undefined>>`. Resolve the request before loading orbit props. Call `permanentRedirect(resolution.href)` for `kind === 'redirect'`. Pass `resolution.invalidReason` to the orbit client as `initialWarning`; do not redirect invalid state and do not enter a world client-side.

The relevant page shape is:

```tsx
export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const resolution = resolveLegacyKnowledgeRequest(await searchParams)
  if (resolution.kind === 'redirect') permanentRedirect(resolution.href)

  const planets = getAtlasPlanets()
  const entries = getPublicAtlasEntries()
  const posts = getBlogPosts()
  const projects = getProjectSummaries()

  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#faf8f1] pt-24 text-neutral-950 dark:bg-[#0f0f0d] dark:text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Loading Knowledge Atlas...
            </p>
          </div>
        </main>
      }
    >
      <KnowledgeAtlasPage
        planets={planets}
        entries={entries}
        visualSystem={getAtlasVisualSystem(planets)}
        connections={computeCrossDomainConnections(entries)}
        recentUpdates={getRecentAtlasUpdates(8, entries, posts, projects)}
        indexGroups={getAtlasIndexGroups(entries)}
        labels={{
          status: ATLAS_STATUS_LABELS,
          staleness: ATLAS_STALENESS_LABELS,
          priority: ATLAS_PRIORITY_LABELS,
          entryType: ATLAS_ENTRY_TYPE_LABELS,
          ui: ATLAS_UI_LABELS,
        }}
        posts={posts}
        projects={projects}
        claims={getClaims()}
        questions={ATLAS_QUESTIONS}
        initialWarning={resolution.invalidReason}
      />
    </Suspense>
  )
}
```

Add imports for `permanentRedirect` and `resolveLegacyKnowledgeRequest`; retain the existing orbit-data imports shown by the props above.

- [ ] **Step 5: Verify and commit redirects**

```powershell
node --test tests/legacyKnowledgeRedirects.test.ts tests/knowledgeWorldRoutes.test.ts
npm run lint
npm run build
git add src/lib/legacyKnowledgeRedirects.ts tests/legacyKnowledgeRedirects.test.ts src/app/knowledge/page.tsx
git commit -m "Redirect legacy Atlas links into stable routes"
```

Expected: tests, lint, and build exit `0`; valid old URLs produce server-side 308 redirects.

### Task 3: Make the root page an orbit-only discovery hub

**Files:**
- Modify: `src/components/knowledge-atlas/types.ts`
- Modify: `src/components/knowledge-atlas/KnowledgeAtlasPage.tsx`
- Modify: `src/components/knowledge-atlas/OrbitStage.tsx`
- Modify: `src/components/knowledge-atlas/AtlasOrbitFallback.tsx`
- Modify: `src/components/knowledge-atlas/AtlasOrbit3D.tsx`
- Modify: `src/components/knowledge-atlas/MiniPlanetNav.tsx`
- Modify: `tests/knowledgeAtlas.test.ts`

- [ ] **Step 1: Add a root-hub regression test**

Add a source-level test that reads `KnowledgeAtlasPage.tsx` and asserts it imports `getKnowledgeWorldPath`, does not import `PlanetSurface`, and does not call `parseAtlasRouteState`. Add an assertion that all six `KNOWLEDGE_WORLD_PATHS` values are unique.

- [ ] **Step 2: Remove entered-world rendering from the root client**

Refactor `KnowledgeAtlasPage` so it always renders the orbit/discovery layout inside one root `<main data-atlas-orbit>`. Delete its query route-state effect, `mode === 'planet'` branch, `PlanetSurface` branch, claim-map branch, and planet-to-planet URL replacement. Add `initialWarning?: string` to `KnowledgeAtlasPageProps` and render it in `role="status"` near the orbit heading.

Keep language switching, OrbitStage, search, recent updates, index, and Judgment Map discovery. Keep claims only as search input; claim results already target `/knowledge/judgments` after Plan 00.

- [ ] **Step 3: Point every orbit interaction at stable routes**

Replace the `onSelectPlanet` behavior with:

```ts
router.push(getKnowledgeWorldPath(planetSlug))
```

Update `OrbitStage`, `AtlasOrbitFallback`, `AtlasOrbit3D`, and `MiniPlanetNav` props so every mouse, touch, and keyboard planet activation reaches that callback. Add a visible `/knowledge/judgments` action beside the orbit controls. Preserve the existing reduced-motion orbit fallback.

- [ ] **Step 4: Verify root behavior**

```powershell
node --test tests/knowledgeAtlas.test.ts tests/knowledgeWorldRoutes.test.ts
npm run lint
npm run build
```

Expected: root tests pass; `/knowledge` is in the build; no client branch can render a legacy planet surface.

- [ ] **Step 5: Commit the orbit-only hub**

```powershell
git add src/components/knowledge-atlas tests/knowledgeAtlas.test.ts
git commit -m "Turn the Atlas root into an orbit-only hub"
```

### Task 4: Route global search, index, and recent updates into worlds

**Files:**
- Modify: `src/lib/knowledgeAtlas.ts`
- Modify: `src/components/knowledge-atlas/AtlasSearch.tsx`
- Modify: `src/components/knowledge-atlas/AtlasIndexMode.tsx`
- Modify: `src/components/knowledge-atlas/RecentAtlasUpdates.tsx`
- Modify: `tests/knowledgeAtlas.test.ts`

- [ ] **Step 1: Add failing discovery-link tests**

Extend `tests/knowledgeAtlas.test.ts` to assert:

- an RAG entry search result starts with `/knowledge/rag?stop=` and includes `node=`;
- a Product Judgment entry search result starts with `/knowledge/product-judgment?gallery=`;
- a claim result starts with `/knowledge/judgments?planet=`;
- every Atlas recent-update entry URL starts with one of `KNOWLEDGE_WORLD_PATHS` and not `/knowledge?planet=`.

- [ ] **Step 2: Update server discovery URLs**

In `searchAtlas` and `getRecentAtlasUpdates`, replace legacy `buildAtlasHref` entry calls with `buildKnowledgeWorldEntryHref({ planetSlug, legacyContinentSlug, entrySlug })`. Preserve claim links from Plan 00. Do not change canonical content or result scoring.

- [ ] **Step 3: Update client discovery URLs**

In `AtlasSearch` and `AtlasIndexMode`, use `buildKnowledgeWorldEntryHref` for entry and continent links and `getKnowledgeWorldPath` for planet headings. Claim links continue to use `buildJudgmentHref`. `RecentAtlasUpdates` should consume the corrected server `href` unchanged.

This mapper is allowed in the orbit bundle; none of the six world routes may import it.

- [ ] **Step 4: Verify discovery**

```powershell
node --test tests/knowledgeAtlas.test.ts tests/knowledgeWorldRoutes.test.ts
npm run lint
npm run build
```

Expected: all commands exit `0`; source search finds no discovery href using `?planet=` except legacy parser tests.

- [ ] **Step 5: Commit global discovery links**

```powershell
git add src/lib/knowledgeAtlas.ts src/components/knowledge-atlas/AtlasSearch.tsx src/components/knowledge-atlas/AtlasIndexMode.tsx src/components/knowledge-atlas/RecentAtlasUpdates.tsx tests/knowledgeAtlas.test.ts
git commit -m "Send Atlas discovery directly into six worlds"
```

### Task 5: Enforce world isolation in tests

**Files:**
- Create: `tests/knowledgeWorldIsolation.test.ts`

- [ ] **Step 1: Write the isolation test**

Create `tests/knowledgeWorldIsolation.test.ts`:

```ts
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const worlds = [
  ['ai-research', 'frontier-station'],
  ['ai-agents', 'agent-research-station'],
  ['rag', 'library-atrium'],
  ['developer-tools', 'developer-greenhouse'],
  ['product-judgment', 'product-museum'],
  ['personal-systems', 'personal-ruins'],
] as const

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name)
    return entry.isDirectory()
      ? sourceFiles(target)
      : /\.(ts|tsx)$/.test(entry.name)
        ? [target]
        : []
  })
}

test('world routes import only their own component runtime', () => {
  for (const [route, folder] of worlds) {
    const routeSource = readFileSync(
      path.join(process.cwd(), 'src', 'app', 'knowledge', route, 'page.tsx'),
      'utf8'
    )
    assert.match(routeSource, new RegExp(`knowledge-worlds/${folder}/`))

    const directory = path.join(process.cwd(), 'src', 'components', 'knowledge-worlds', folder)
    for (const file of sourceFiles(directory)) {
      const source = readFileSync(file, 'utf8')
      const foreignImports = [...source.matchAll(/knowledge-worlds\/([^/'"]+)\//g)]
        .map((match) => match[1])
        .filter((candidate) => candidate !== folder)
      assert.deepEqual(foreignImports, [], `${file} imports another world runtime`)
      assert.doesNotMatch(source, /SharedWorldEngine|SharedWorldShell|WorldShell|WorldScene/)
      assert.doesNotMatch(source, /knowledgeWorldEntryRoutes/)
    }
  }
})
```

- [ ] **Step 2: Run and repair violations**

```powershell
node --test tests/knowledgeWorldIsolation.test.ts
```

Expected: 1 test passes. If it fails, move the foreign behavior back into the owning world; do not weaken the regex or add exceptions.

- [ ] **Step 3: Confirm route bundles by production build**

```powershell
npm run build
```

Inspect the build output and `.next/server/app/knowledge/<route>` manifests. Expected: no route manifest references another world's component folder or route-local assets.

- [ ] **Step 4: Commit isolation enforcement**

```powershell
git add tests/knowledgeWorldIsolation.test.ts
git commit -m "Enforce six independent Atlas runtimes"
```

### Task 6: Remove unreachable legacy entered-world UI

**Files:**
- Delete: `src/components/knowledge-atlas/PlanetSurface.tsx`
- Delete: `src/components/knowledge-atlas/AtlasEntryCard.tsx`
- Delete: `src/components/knowledge-atlas/AtlasEntryDetail.tsx`
- Delete: `src/components/knowledge-atlas/EntryStatusBadge.tsx`
- Delete: `src/components/knowledge-atlas/RelatedEvidence.tsx`
- Delete: `src/components/knowledge-atlas/SourceLinkList.tsx`

- [ ] **Step 1: Prove the legacy chain is unreachable**

```powershell
rg -n "PlanetSurface|AtlasEntryCard|AtlasEntryDetail|EntryStatusBadge|RelatedEvidence|SourceLinkList" src tests
```

Expected: matches are limited to the six files listed for deletion. A new world importing any listed component blocks deletion and must be corrected to its route-owned detail implementation.

- [ ] **Step 2: Delete the dead files**

Use `apply_patch` to delete the six files. Retain `getPlanetRenderMode`, `planetHasClaims`, and `PlanetRenderMode`: Plan 00 and the existing claim-domain regression suite still use them to prove home-claim gating even though the orbit no longer renders entered-world UI.

- [ ] **Step 3: Verify no dead imports remain**

```powershell
rg -n "PlanetSurface|AtlasEntryCard|AtlasEntryDetail|EntryStatusBadge|RelatedEvidence|SourceLinkList" src tests
npm run lint
npm run build
```

Expected: `rg` returns no matches; lint and build exit `0`.

- [ ] **Step 4: Commit removal**

```powershell
git add -A src/components/knowledge-atlas
git commit -m "Remove the obsolete entered-planet dashboard"
```

### Task 7: Publish stable routes in sitemap and llms.txt

**Files:**
- Modify: `src/app/sitemap.ts`
- Modify: `src/app/llms.txt/route.ts`
- Create: `tests/knowledgeAtlasSeo.test.ts`

- [ ] **Step 1: Write a failing SEO surface test**

Create `tests/knowledgeAtlasSeo.test.ts` that reads both source files as UTF-8 and asserts all eight public paths occur: `/knowledge`, `/knowledge/judgments`, and the six values of `KNOWLEDGE_WORLD_PATHS`. Also assert the llms source contains the phrases `Knowledge Atlas`, `Judgment Map`, and `stable world routes`.

- [ ] **Step 2: Add the routes to sitemap**

Add eight entries to `staticRoutes`. Each route names its page file and, for worlds, its projection module. Use existing `getNewestFileModified` behavior so last-modified dates reflect route or projection changes.

- [ ] **Step 3: Add an agent-readable Atlas section**

In `llms.txt`, add `## Knowledge Atlas` after Site. List Orbit, Judgment Map, and each world with its stable absolute URL and one-sentence purpose. State that canonical facts come from Atlas entries and stable world routes expose independent navigation vocabularies. Do not enumerate temporary query state as separate canonical pages.

- [ ] **Step 4: Verify SEO output**

```powershell
node --test tests/knowledgeAtlasSeo.test.ts
npm run lint
npm run build
```

Expected: test passes; production sitemap and `/llms.txt` contain all eight URLs.

- [ ] **Step 5: Commit SEO integration**

```powershell
git add src/app/sitemap.ts src/app/llms.txt/route.ts tests/knowledgeAtlasSeo.test.ts
git commit -m "Publish stable Atlas routes for search and agents"
```

### Task 8: Build a self-contained browser release runner

**Files:**
- Create: `scripts/verify-atlas-worlds.mjs`
- Modify: `package.json`

- [ ] **Step 1: Add the package command**

Add:

```json
"verify:atlas-worlds": "node scripts/verify-atlas-worlds.mjs"
```

- [ ] **Step 2: Implement server lifecycle and scenarios**

`verify-atlas-worlds.mjs` must:

- use `process.env.ATLAS_VERIFY_BASE_URL` when supplied;
- otherwise spawn `process.execPath` with `node_modules/next/dist/bin/next`, `start`, `-p`, and `3001` after the production build;
- poll `/knowledge` for at most 30 seconds;
- launch Playwright Chromium;
- create `output/playwright/atlas-six-worlds` recursively;
- collect `pageerror` and console `error` messages and fail the scenario when any occurs;
- close browser and terminate only the spawned Next process in `finally`.

Define these exact cases:

```js
const worlds = [
  { slug: 'ai-research', path: '/knowledge/ai-research?deck=model-telescope&signal=thin-wrapper-to-workflow-products' },
  { slug: 'ai-agents', path: '/knowledge/ai-agents?lab=field-operations&trace=errorpare-debug-loop' },
  { slug: 'rag', path: '/knowledge/rag?stop=memory-dome&node=creative-output-loop' },
  { slug: 'developer-tools', path: '/knowledge/developer-tools?zone=diagnostic-conservatory&tool=errorpare-debug-loop' },
  { slug: 'product-judgment', path: '/knowledge/product-judgment?gallery=case-gallery&exhibit=thin-wrapper-to-workflow-products' },
  { slug: 'personal-systems', path: '/knowledge/personal-systems?depth=memory-vault&memory=creative-output-loop' },
]
```

For every case run:

1. desktop 1440 by 1000;
2. mobile 390 by 844 with touch/mobile context;
3. desktop with `page.emulateMedia({ reducedMotion: 'reduce' })`;
4. mobile 390 by 844 with reduced motion;
5. desktop with an init script that returns `null` from `HTMLCanvasElement.getContext` for `webgl`, `webgl2`, and `experimental-webgl`;
6. mobile 390 by 844 with the same no-WebGL init script;
7. invalid area/node parameters using that world's private keys;
8. exit to `/knowledge` and revisit the valid path.

Wait for `[data-atlas-world="<slug>"]`, assert visible `main h1`, assert Orbit and Judgment Map links, and save `<slug>-desktop.png`, `<slug>-mobile.png`, `<slug>-desktop-reduced-motion.png`, `<slug>-mobile-reduced-motion.png`, `<slug>-desktop-no-webgl.png`, and `<slug>-mobile-no-webgl.png`.

Before each mobile navigation, install `PerformanceObserver` instances for `largest-contentful-paint` and non-input `layout-shift` entries and accumulate them on `window.__atlasVitals`. After the route is stable, assert `lcp <= 2500` and `cls < 0.1`; print the measured values beside the scenario PASS line. A missing metric, non-finite value, or exceeded threshold fails the runner.

- [ ] **Step 3: Verify orbit, Judgment Map, and legacy redirects**

The runner must also assert:

- `/knowledge` shows `[data-atlas-orbit]` and six stable world links;
- `/knowledge/judgments?planet=rag` shows `[data-atlas-judgments]` and has no blank Personal Systems regression;
- `/knowledge?planet=rag&continent=local-first-wiki-workflow&entry=local-first-wiki-second-brain` ends on the RAG private URL;
- `/knowledge?planet=rag&claim=claim-rag-knowledge-compilation` ends on the Judgment Map URL;
- an invalid legacy planet remains at Orbit with a visible warning.

- [ ] **Step 4: Run the release runner**

```powershell
npm run build
npm run verify:atlas-worlds
```

Expected: the script prints one PASS line per scenario with mobile LCP/CLS, exits `0`, leaves no server process it spawned, and writes 36 world screenshots plus orbit/Judgment screenshots.

- [ ] **Step 5: Commit browser verification**

```powershell
git add scripts/verify-atlas-worlds.mjs package.json
git commit -m "Automate the six-world Atlas release story"
```

### Task 9: Run the atomic release gate

**Files:**
- Verify: entire repository
- Review artifacts: `output/playwright/atlas-six-worlds/*.png`

- [ ] **Step 1: Confirm all six world markers exist**

```powershell
rg -n "data-atlas-world" src/components/knowledge-worlds
```

Expected: each of the six world owners has exactly one root marker matching its stable route slug. No marker appears in another world's folder.

- [ ] **Step 2: Run targeted world and integration tests**

```powershell
node --test tests/frontierStation.test.ts tests/agentResearchStation.test.ts tests/libraryAtrium.test.ts tests/developerGreenhouse.test.ts tests/productMuseum.test.ts tests/personalRuins.test.ts tests/knowledgeWorldRoutes.test.ts tests/legacyKnowledgeRedirects.test.ts tests/knowledgeWorldIsolation.test.ts tests/knowledgeAtlasSeo.test.ts
```

Expected: every targeted test passes.

- [ ] **Step 3: Run repository gates from a fresh build**

```powershell
Remove-Item -LiteralPath '.next' -Recurse -Force
npm test
npm run lint
npm run build
npm run verify:atlas-worlds
```

Before `Remove-Item`, resolve `.next` and verify it is exactly the repository-local build directory. Expected: all four commands exit `0`; test count exceeds the original 44-test baseline.

- [ ] **Step 4: Review every screenshot**

Open all PNG files under `output/playwright/atlas-six-worlds`. Reject the release for a blank canvas, clipped navigation, unreadable focus, missing semantic fallback, overlapping detail, visually duplicated world, placeholder content, or a route whose metaphor is not recognizable.

- [ ] **Step 5: Audit independence and staged files**

```powershell
rg -n "SharedWorldEngine|SharedWorldShell|WorldShell|WorldScene" src
rg -n "knowledge-worlds/(frontier-station|agent-research-station|library-atrium|developer-greenhouse|product-museum|personal-ruins)" src/app/knowledge src/components/knowledge-worlds
git status --short
git diff --cached --name-only
```

Expected: no forbidden abstraction; cross-world imports are absent; `.superpowers`, `.next`, `output`, local environment files, and secrets are not staged.

- [ ] **Step 6: Commit the atomic release state**

```powershell
git add src scripts tests package.json
git commit -m "Complete the six-world Knowledge Atlas release"
```

Expected: the commit contains implementation and tests only; generated screenshots and build output remain untracked or ignored.
