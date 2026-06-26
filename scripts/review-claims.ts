/* eslint-disable no-console */
// Local dev tool (NOT run in CI). Reviews the INBOX drafts produced by
// extract-claims.ts. For each draft you approve, it is stamped reviewedAt +
// draftState:'published' and written to scripts/claims-approved.json.
//
// The approved JSON is folded into src/lib/atlasClaimsData.ts by hand (review the
// diff). We deliberately do NOT auto-rewrite atlasClaimsData.ts: keeping the
// human in the loop is the author-identity red line, and a mechanical TS rewrite
// is the corruption risk AX5 flagged.
//
// Run: npm run review:claims

import { readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'

import type { AtlasClaim } from '../src/lib/knowledgeAtlasTypes.ts'

function loadInbox(): AtlasClaim[] {
  try {
    return JSON.parse(readFileSync('scripts/claims-inbox.json', 'utf8')) as AtlasClaim[]
  } catch {
    console.error('No scripts/claims-inbox.json found. Run: npm run extract:claims -- <planet>')
    process.exit(1)
  }
}

async function main() {
  const inbox = loadInbox()
  const today = new Date().toISOString().slice(0, 10)
  const rl = createInterface({ input, output })
  const approved: AtlasClaim[] = []

  console.log(`Reviewing ${inbox.length} extracted draft(s). [y]es / [n]o / [q]uit\n`)

  for (const draft of inbox) {
    console.log('--------------------------------------------------')
    console.log(`status:     ${draft.epistemicStatus}`)
    console.log(`question:   ${draft.homeQuestionSlug}`)
    console.log(`from entry: ${draft.entrySlug}`)
    console.log(`conclusion EN: ${draft.conclusion.en}`)
    console.log(`conclusion ZH: ${draft.conclusion.zh}`)
    console.log(`reasoning  EN: ${draft.reasoning.en}`)
    console.log(`reasoning  ZH: ${draft.reasoning.zh}`)

    const answer = (await rl.question('approve & publish? [y/n/q] ')).trim().toLowerCase()

    if (answer === 'q') {
      break
    }
    if (answer === 'y') {
      approved.push({ ...draft, draftState: 'published', reviewedAt: today, lastUpdated: today })
      console.log('  -> approved (published)')
    } else {
      console.log('  -> skipped (stays in inbox)')
    }
  }

  rl.close()

  writeFileSync('scripts/claims-approved.json', `${JSON.stringify(approved, null, 2)}\n`)
  console.log(`\n${approved.length} approved claim(s) -> scripts/claims-approved.json`)
  console.log('Fold these into ATLAS_CLAIMS in src/lib/atlasClaimsData.ts (review the diff), then run npm test + npm run build.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
