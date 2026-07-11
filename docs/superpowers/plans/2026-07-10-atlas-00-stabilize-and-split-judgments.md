# Atlas Stabilization and Judgment Mode Split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore a green baseline, eliminate the Personal Systems blank-page bug, and move the Judgment Map to an independent route before world development begins.

**Architecture:** Claim-map eligibility is based on claims owned by a planet and questions owned by that planet, not cross-domain membership. A dedicated `/knowledge/judgments` route owns Judgment Map state, while a small global route helper exposes only stable world base paths and Judgment Map links.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Node test runner, ESLint.

---

### Task 1: Correct planet claim ownership and gating

**Files:**
- Modify: `src/lib/atlasClaims.ts:61-130`
- Modify: `src/components/knowledge-atlas/atlasClientUtils.ts:139-172`
- Modify: `src/components/knowledge-atlas/PlanetClaimMap.tsx:72-83`
- Test: `tests/atlasClaims.test.ts`

- [ ] **Step 1: Write failing ownership regressions**

Add these tests to `tests/atlasClaims.test.ts`:

```ts
import {
  getHomeClaimsForPlanet,
  getPlanetRenderMode,
} from '../src/lib/atlasClaims.ts'

test('cross-domain claims do not activate a foreign planet claim map', () => {
  assert.equal(getHomeClaimsForPlanet('personal-systems').length, 0)
  assert.equal(getPlanetRenderMode('personal-systems'), 'legacy-dashboard')
  assert.equal(getPlanetRenderMode('rag'), 'claim-map')
})

test('home-planet claim selection keeps cross-domain membership as evidence only', () => {
  const claims = getHomeClaimsForPlanet('rag')

  assert.equal(claims.length, 3)
  assert.ok(claims.every((claim) => claim.homePlanetSlug === 'rag'))
  assert.ok(
    claims.some((claim) => claim.planetSlugs.includes('personal-systems')),
    'cross-domain membership remains available on the owned claim'
  )
})
```

- [ ] **Step 2: Run the targeted tests and verify the failure**

Run:

```powershell
node --test tests/atlasClaims.test.ts
```

Expected: FAIL because `getHomeClaimsForPlanet` is not exported and Personal Systems currently resolves to `claim-map`.

- [ ] **Step 3: Implement server-side home ownership**

Add this function to `src/lib/atlasClaims.ts` and use it in `planetHasClaims`:

```ts
export function getHomeClaimsForPlanet(
  planetSlug: AtlasPlanetSlug,
  claims: AtlasClaim[] = ATLAS_CLAIMS
): AtlasMergedClaim[] {
  return getClaims(claims).filter(
    (claim) => claim.homePlanetSlug === planetSlug
  )
}

export function planetHasClaims(
  planetSlug: AtlasPlanetSlug,
  claims: AtlasClaim[] = ATLAS_CLAIMS
): boolean {
  const planetClaims = getHomeClaimsForPlanet(planetSlug, claims)
  const substantive = planetClaims.filter(
    (claim) => claim.epistemicStatus !== 'open-question'
  )

  return planetClaims.length >= MIN_CLAIMS_FOR_MAP || substantive.length >= 1
}
```

Keep `getClaimsForPlanet` unchanged for cross-domain discovery.

- [ ] **Step 4: Implement matching client-side ownership**

Add to `src/components/knowledge-atlas/atlasClientUtils.ts`:

```ts
export function homeClaimsForPlanet(
  claims: AtlasMergedClaim[],
  planetSlug: AtlasPlanetSlug
): AtlasMergedClaim[] {
  return claims.filter((claim) => claim.homePlanetSlug === planetSlug)
}
```

Change `planetRenderModeFromData` to use it:

```ts
const planetClaims = homeClaimsForPlanet(claims, planetSlug)
```

Change `PlanetClaimMap` to render owned claims:

```ts
const planetClaims = useMemo(
  () => homeClaimsForPlanet(claims, planet.slug),
  [claims, planet.slug]
)
```

- [ ] **Step 5: Run targeted and full tests**

Run:

```powershell
node --test tests/atlasClaims.test.ts
npm test
```

Expected: PASS; `personal-systems` is `legacy-dashboard`, while RAG remains `claim-map`.

- [ ] **Step 6: Commit the gating fix**

```powershell
git add src/lib/atlasClaims.ts src/components/knowledge-atlas/atlasClientUtils.ts src/components/knowledge-atlas/PlanetClaimMap.tsx tests/atlasClaims.test.ts
git commit -m "Keep cross-domain claims from opening empty planet maps"
```

### Task 2: Restore the zero-warning lint gate

**Files:**
- Modify: `scripts/extract-claims.ts:1`
- Modify: `scripts/review-claims.ts:1`

- [ ] **Step 1: Reproduce the current lint failure**

Run:

```powershell
npm run lint
```

Expected: FAIL with two unused `eslint-disable no-console` warnings.

- [ ] **Step 2: Remove the two unused directives**

Delete this first line from both files:

```ts
/* eslint-disable no-console */
```

Do not suppress the warnings globally and do not relax `--max-warnings=0`.

- [ ] **Step 3: Verify lint**

Run:

```powershell
npm run lint
```

Expected: exit `0` with zero errors and zero warnings.

- [ ] **Step 4: Commit the lint repair**

```powershell
git add scripts/extract-claims.ts scripts/review-claims.ts
git commit -m "Restore the Atlas zero-warning lint gate"
```

### Task 3: Add stable base-route helpers

**Files:**
- Create: `src/lib/knowledgeWorldRoutes.ts`
- Create: `tests/knowledgeWorldRoutes.test.ts`

- [ ] **Step 1: Write the failing route-helper tests**

Create `tests/knowledgeWorldRoutes.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildJudgmentHref,
  getKnowledgeWorldPath,
  KNOWLEDGE_WORLD_PATHS,
} from '../src/lib/knowledgeWorldRoutes.ts'

test('every Atlas planet has a stable domain route', () => {
  assert.deepEqual(KNOWLEDGE_WORLD_PATHS, {
    'ai-research': '/knowledge/ai-research',
    'ai-agents': '/knowledge/ai-agents',
    rag: '/knowledge/rag',
    'developer-tools': '/knowledge/developer-tools',
    'product-judgment': '/knowledge/product-judgment',
    'personal-systems': '/knowledge/personal-systems',
  })
  assert.equal(getKnowledgeWorldPath('rag'), '/knowledge/rag')
})

test('judgment links use the independent mode and preserve optional claim', () => {
  assert.equal(
    buildJudgmentHref({ planetSlug: 'rag' }),
    '/knowledge/judgments?planet=rag'
  )
  assert.equal(
    buildJudgmentHref({
      planetSlug: 'rag',
      claimSlug: 'claim-rag-knowledge-compilation',
    }),
    '/knowledge/judgments?planet=rag&claim=claim-rag-knowledge-compilation'
  )
})
```

- [ ] **Step 2: Verify the new test fails**

Run:

```powershell
node --test tests/knowledgeWorldRoutes.test.ts
```

Expected: FAIL because `knowledgeWorldRoutes.ts` does not exist.

- [ ] **Step 3: Implement the stable helpers**

Create `src/lib/knowledgeWorldRoutes.ts`:

```ts
import type { AtlasPlanetSlug } from './knowledgeAtlasTypes.ts'

export const KNOWLEDGE_WORLD_PATHS: Record<AtlasPlanetSlug, string> = {
  'ai-research': '/knowledge/ai-research',
  'ai-agents': '/knowledge/ai-agents',
  rag: '/knowledge/rag',
  'developer-tools': '/knowledge/developer-tools',
  'product-judgment': '/knowledge/product-judgment',
  'personal-systems': '/knowledge/personal-systems',
}

export function getKnowledgeWorldPath(planetSlug: AtlasPlanetSlug): string {
  return KNOWLEDGE_WORLD_PATHS[planetSlug]
}

export function buildJudgmentHref({
  planetSlug,
  claimSlug,
}: {
  planetSlug: AtlasPlanetSlug
  claimSlug?: string
}): string {
  const params = new URLSearchParams({ planet: planetSlug })

  if (claimSlug) {
    params.set('claim', claimSlug)
  }

  return `/knowledge/judgments?${params.toString()}`
}
```

- [ ] **Step 4: Verify the route helpers**

Run:

```powershell
node --test tests/knowledgeWorldRoutes.test.ts
```

Expected: 2 tests pass.

- [ ] **Step 5: Commit the route contract**

```powershell
git add src/lib/knowledgeWorldRoutes.ts tests/knowledgeWorldRoutes.test.ts
git commit -m "Define stable routes for the six Atlas worlds"
```

### Task 4: Define and test independent Judgment Map routing

**Files:**
- Create: `src/lib/judgmentAtlasRouting.ts`
- Create: `tests/judgmentAtlasRouting.test.ts`

- [ ] **Step 1: Write the failing routing tests**

Create `tests/judgmentAtlasRouting.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'

import { getClaims } from '../src/lib/atlasClaims.ts'
import { ATLAS_QUESTIONS } from '../src/lib/atlasClaimsData.ts'
import {
  parseJudgmentAtlasState,
  serializeJudgmentAtlasState,
} from '../src/lib/judgmentAtlasRouting.ts'

test('judgment routing accepts only home-planet claims', () => {
  const state = parseJudgmentAtlasState(
    '?planet=rag&claim=claim-rag-knowledge-compilation',
    getClaims(),
    ATLAS_QUESTIONS
  )

  assert.deepEqual(state, {
    planetSlug: 'rag',
    claimSlug: 'claim-rag-knowledge-compilation',
    invalidReason: undefined,
  })
})

test('judgment routing falls back to the first planet with owned questions', () => {
  const state = parseJudgmentAtlasState(
    '?planet=personal-systems&claim=claim-rag-knowledge-compilation',
    getClaims(),
    ATLAS_QUESTIONS
  )

  assert.equal(state.planetSlug, 'rag')
  assert.equal(state.claimSlug, undefined)
  assert.ok(state.invalidReason)
})

test('judgment state serializes to the independent route', () => {
  assert.equal(
    serializeJudgmentAtlasState({
      planetSlug: 'rag',
      claimSlug: 'claim-local-first-wiki',
    }),
    '/knowledge/judgments?planet=rag&claim=claim-local-first-wiki'
  )
})
```

- [ ] **Step 2: Run the tests and verify failure**

Run:

```powershell
node --test tests/judgmentAtlasRouting.test.ts
```

Expected: FAIL because the routing module does not exist.

- [ ] **Step 3: Implement the pure route parser**

Create `src/lib/judgmentAtlasRouting.ts`:

```ts
import type {
  AtlasMergedClaim,
  AtlasPlanetSlug,
  AtlasQuestion,
} from './knowledgeAtlasTypes.ts'
import { buildJudgmentHref } from './knowledgeWorldRoutes.ts'

export type JudgmentAtlasState = {
  planetSlug: AtlasPlanetSlug
  claimSlug?: string
  invalidReason?: string
}

export function parseJudgmentAtlasState(
  input: string | URLSearchParams,
  claims: AtlasMergedClaim[],
  questions: AtlasQuestion[]
): JudgmentAtlasState {
  const params =
    typeof input === 'string'
      ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
      : input
  const availablePlanets = new Set(questions.map((question) => question.planetSlug))
  const requestedPlanet = params.get('planet') as AtlasPlanetSlug | null
  const planetSlug =
    requestedPlanet && availablePlanets.has(requestedPlanet)
      ? requestedPlanet
      : questions[0]?.planetSlug ?? 'rag'
  const requestedClaim = params.get('claim')
  const claim = claims.find(
    (candidate) =>
      candidate.slug === requestedClaim &&
      candidate.homePlanetSlug === planetSlug
  )
  const invalidReason =
    requestedPlanet && requestedPlanet !== planetSlug
      ? `Planet ${requestedPlanet} has no owned Judgment Map.`
      : requestedClaim && !claim
        ? `Claim ${requestedClaim} is unavailable for ${planetSlug}.`
        : undefined

  return {
    planetSlug,
    claimSlug: claim?.slug,
    invalidReason,
  }
}

export function serializeJudgmentAtlasState(
  state: Pick<JudgmentAtlasState, 'planetSlug' | 'claimSlug'>
): string {
  return buildJudgmentHref(state)
}
```

- [ ] **Step 4: Verify the route parser**

Run:

```powershell
node --test tests/judgmentAtlasRouting.test.ts
```

Expected: 3 tests pass.

- [ ] **Step 5: Commit pure Judgment Map routing**

```powershell
git add src/lib/judgmentAtlasRouting.ts tests/judgmentAtlasRouting.test.ts
git commit -m "Give the Judgment Map an independent URL contract"
```

### Task 5: Create the independent Judgment Map route

**Files:**
- Create: `src/app/knowledge/judgments/page.tsx`
- Create: `src/components/knowledge-atlas/JudgmentAtlasPage.tsx`
- Modify: `src/components/knowledge-atlas/PlanetClaimMap.tsx:89-112`
- Modify: `src/components/knowledge-atlas/AtlasSearch.tsx:169-180`
- Modify: `src/lib/knowledgeAtlas.ts:1263-1284`
- Test: `tests/atlasClaims.test.ts`

- [ ] **Step 1: Add failing claim-link assertions**

Extend `tests/atlasClaims.test.ts`:

```ts
test('claim search results point to the independent Judgment Map', () => {
  const results = searchAtlas(
    'index',
    12,
    undefined,
    undefined,
    undefined,
    ATLAS_CLAIMS
  )
  const claim = results.find(
    (result) => result.claimSlug === 'claim-rag-knowledge-compilation'
  )

  assert.equal(
    claim?.href,
    '/knowledge/judgments?planet=rag&claim=claim-rag-knowledge-compilation'
  )
})
```

- [ ] **Step 2: Verify the assertion fails**

Run:

```powershell
node --test tests/atlasClaims.test.ts
```

Expected: FAIL because server search still builds the legacy planet URL.

- [ ] **Step 3: Create the server route**

Create `src/app/knowledge/judgments/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { Suspense } from 'react'

import JudgmentAtlasPage from '@/components/knowledge-atlas/JudgmentAtlasPage'
import { getClaims, ATLAS_QUESTIONS } from '@/lib/atlasClaims'
import { getBlogPosts } from '@/lib/blog'
import {
  ATLAS_ENTRY_TYPE_LABELS,
  ATLAS_PRIORITY_LABELS,
  ATLAS_STALENESS_LABELS,
  ATLAS_STATUS_LABELS,
  ATLAS_UI_LABELS,
  getAtlasPlanets,
} from '@/lib/knowledgeAtlas'
import { getProjectSummaries } from '@/lib/projects'

export const metadata: Metadata = {
  title: 'Judgment Map | Knowledge Atlas | Evan Payne',
  description: 'Questions, judgments, evidence, and revisions in Evan Payne’s Knowledge Atlas.',
  alternates: { canonical: '/knowledge/judgments' },
}

export default function JudgmentPage() {
  return (
    <Suspense fallback={<main className="min-h-screen pt-24" />}>
      <JudgmentAtlasPage
        planets={getAtlasPlanets()}
        claims={getClaims()}
        questions={ATLAS_QUESTIONS}
        posts={getBlogPosts()}
        projects={getProjectSummaries()}
        labels={{
          status: ATLAS_STATUS_LABELS,
          staleness: ATLAS_STALENESS_LABELS,
          priority: ATLAS_PRIORITY_LABELS,
          entryType: ATLAS_ENTRY_TYPE_LABELS,
          ui: ATLAS_UI_LABELS,
        }}
      />
    </Suspense>
  )
}
```

- [ ] **Step 4: Create the client route owner**

Create `src/components/knowledge-atlas/JudgmentAtlasPage.tsx`:

```tsx
'use client'

import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'

import { useLanguage } from '@/components/LanguageProvider'
import { parseJudgmentAtlasState } from '@/lib/judgmentAtlasRouting'

import { PlanetClaimMap } from './PlanetClaimMap'
import type { KnowledgeAtlasPageProps } from './types'

type Props = Pick<
  KnowledgeAtlasPageProps,
  'planets' | 'claims' | 'questions' | 'posts' | 'projects' | 'labels'
>

export default function JudgmentAtlasPage(props: Props) {
  const { language } = useLanguage()
  const searchParams = useSearchParams()
  const state = useMemo(
    () =>
      parseJudgmentAtlasState(
        new URLSearchParams(searchParams.toString()),
        props.claims,
        props.questions
      ),
    [props.claims, props.questions, searchParams]
  )
  const planet = props.planets.find(
    (candidate) => candidate.slug === state.planetSlug
  )

  if (!planet) {
    return null
  }

  return (
    <main data-atlas-judgments className="knowledge-atlas-root min-h-screen bg-[#faf8f1] text-neutral-950">
      {state.invalidReason && (
        <p role="status" className="mx-auto max-w-6xl px-4 pt-20 text-sm text-amber-900">
          {state.invalidReason}
        </p>
      )}
      <PlanetClaimMap
        planet={planet}
        claims={props.claims}
        questions={props.questions}
        language={language}
        labels={props.labels}
        posts={props.posts}
        projects={props.projects}
        activeClaimSlug={state.claimSlug}
      />
    </main>
  )
}
```

- [ ] **Step 5: Point claim navigation to the new route**

In `PlanetClaimMap.tsx`, replace the claim `router.push` target with:

```ts
router.push(
  buildJudgmentHref({
    planetSlug: planet.slug,
    claimSlug: claimSlug ?? undefined,
  }),
  { scroll: false }
)
```

Import `buildJudgmentHref` from `@/lib/knowledgeWorldRoutes`.

In `AtlasSearch.tsx`, use the same helper for claim results:

```tsx
href={buildJudgmentHref({
  planetSlug: result.claim.homePlanetSlug,
  claimSlug: result.claim.slug,
})}
```

In `knowledgeAtlas.ts`, set claim search result `href` with `buildJudgmentHref` and include the claim slug.

- [ ] **Step 6: Verify Judgment Map behavior**

Run:

```powershell
node --test tests/atlasClaims.test.ts tests/judgmentAtlasRouting.test.ts
npm run lint
npm run build
```

Expected: tests pass, lint passes, build output contains `/knowledge/judgments`.

- [ ] **Step 7: Commit the independent route**

```powershell
git add src/app/knowledge/judgments/page.tsx src/components/knowledge-atlas/JudgmentAtlasPage.tsx src/components/knowledge-atlas/PlanetClaimMap.tsx src/components/knowledge-atlas/AtlasSearch.tsx src/lib/knowledgeAtlas.ts tests/atlasClaims.test.ts
git commit -m "Separate Judgment Map navigation from planet worlds"
```

### Task 6: Verify and record the green foundation

**Files:**
- No source changes expected

- [ ] **Step 1: Run all repository gates**

```powershell
npm test
npm run lint
npm run build
```

Expected: all commands exit `0`; build includes `/knowledge` and `/knowledge/judgments`.

- [ ] **Step 2: Run a browser smoke check**

Start production mode:

```powershell
npm start
```

Use Playwright CLI to verify:

```powershell
npx --yes --package @playwright/cli playwright-cli -s=atlas-foundation open "http://127.0.0.1:3001/knowledge/judgments?planet=rag&claim=claim-rag-knowledge-compilation"
npx --yes --package @playwright/cli playwright-cli -s=atlas-foundation snapshot
npx --yes --package @playwright/cli playwright-cli -s=atlas-foundation console
```

Expected: the RAG claim and detail render, and console reports zero errors.

- [ ] **Step 3: Confirm tracked cleanliness**

```powershell
git status --short --branch
```

Expected: no tracked changes remain before world implementation starts.
