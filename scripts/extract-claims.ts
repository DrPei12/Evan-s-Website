/* eslint-disable no-console */
// Local dev tool (NOT run in CI). Reads a planet's public entries, asks Claude to
// extract one claim per entry from the entry's existing judgment, and writes
// INBOX drafts to scripts/claims-inbox.json for human review.
//
// It NEVER writes published claims and NEVER touches ATLAS_ENTRIES. Run:
//   ANTHROPIC_API_KEY=sk-... npm run extract:claims -- rag
// then review with: npm run review:claims
//
// Uses the built-in fetch (no new dependency). The pure parse/validate contract
// is unit-tested in tests/atlasClaimExtraction.test.ts.

import { writeFileSync } from 'node:fs'

import { ATLAS_QUESTIONS } from '../src/lib/atlasClaimsData.ts'
import {
  buildExtractionPrompt,
  parseClaimFromLLM,
} from '../src/lib/atlasClaimExtraction.ts'
import { getPublicAtlasEntries } from '../src/lib/knowledgeAtlas.ts'
import type { AtlasClaim, AtlasPlanetSlug } from '../src/lib/knowledgeAtlasTypes.ts'

const API_KEY = process.env.ANTHROPIC_API_KEY
if (!API_KEY) {
  console.error('Missing ANTHROPIC_API_KEY. Run: ANTHROPIC_API_KEY=sk-... npm run extract:claims -- <planet>')
  process.exit(1)
}

const planet = (process.argv[2] ?? 'rag') as AtlasPlanetSlug
const questionSlugs = ATLAS_QUESTIONS.filter((q) => q.planetSlug === planet).map((q) => q.slug)

if (questionSlugs.length === 0) {
  console.error(`No questions defined for planet "${planet}". Add questions to atlasClaimsData.ts first.`)
  process.exit(1)
}

const entries = getPublicAtlasEntries().filter((entry) => entry.planetSlugs.includes(planet))
const today = new Date().toISOString().slice(0, 10)

async function extractOne(entry: (typeof entries)[number]): Promise<AtlasClaim | null> {
  const prompt = buildExtractionPrompt(entry, questionSlugs)
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': API_KEY as string,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-8',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!response.ok) {
    console.warn(`  API error for ${entry.slug}: ${response.status}`)
    return null
  }

  const json = (await response.json()) as { content?: Array<{ text?: string }> }
  const raw = json.content?.[0]?.text ?? ''

  try {
    return parseClaimFromLLM(raw, {
      entry,
      homePlanetSlug: planet,
      validQuestionSlugs: questionSlugs,
      now: today,
    })
  } catch (error) {
    console.warn(`  skipped ${entry.slug}: ${(error as Error).message}`)
    return null
  }
}

async function main() {
  console.log(`Extracting claims for planet "${planet}" from ${entries.length} entries...`)
  const drafts: AtlasClaim[] = []

  for (const entry of entries) {
    const claim = await extractOne(entry)
    if (claim) {
      drafts.push(claim)
      console.log(`  extracted: ${claim.slug} (${claim.epistemicStatus})`)
    }
  }

  writeFileSync('scripts/claims-inbox.json', `${JSON.stringify(drafts, null, 2)}\n`)
  console.log(`\n${drafts.length} INBOX drafts -> scripts/claims-inbox.json`)
  console.log('All are draftState:inbox / origin:extracted. Review before they go live:')
  console.log('  npm run review:claims')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
