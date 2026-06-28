// Pure logic for the AI claim-extraction pipeline (S2). The fs/network runner
// lives in scripts/extract-claims.ts; everything here is pure and unit-tested so
// the parse/validate contract is verified without calling an LLM.
//
// Author-identity red line: extracted claims are ALWAYS origin:'extracted' +
// draftState:'inbox'. They are never auto-published — a human must review them
// (scripts/review-claims.ts) before they reach the live judgment map.

import { EPISTEMIC_STATUSES } from './knowledgeAtlasTypes.ts'
import type {
  AtlasClaim,
  AtlasEntry,
  EpistemicStatus,
  LocaleText,
} from './knowledgeAtlasTypes.ts'

const EPISTEMIC_SET = new Set<string>(EPISTEMIC_STATUSES)

// Suggest an epistemic tier from the entry's existing status. This is only a
// HINT injected into the extraction prompt; the reviewer always confirms it. It
// is never written to a claim automatically (that auto-mapping is the DM2 trap).
export function suggestEpistemicStatus(status: AtlasEntry['status']): EpistemicStatus {
  switch (status) {
    case 'verified':
      return 'confident'
    case 'in-practice':
    case 'working-hypothesis':
      return 'tentative'
    case 'revised':
      return 'tentative'
    case 'observing':
    case 'draft':
    case 'needs-review':
      return 'open-question'
    default:
      return 'open-question'
  }
}

// Build the extraction prompt for one entry. The model is asked to sharpen the
// entry's existing judgment into a one-line stance + reasoning, in both locales,
// and to slot it under one of the provided question slugs.
export function buildExtractionPrompt(
  entry: AtlasEntry,
  questionSlugs: string[]
): string {
  const judgment = entry.judgment
    ? `${entry.judgment.en} / ${entry.judgment.zh}`
    : '(no explicit judgment recorded)'

  return [
    'You turn a knowledge-base entry into a single opinionated CLAIM.',
    'A claim is a stance the author would defend, not a neutral summary.',
    '',
    `Entry title: ${entry.title.en} / ${entry.title.zh}`,
    `Entry summary: ${entry.summary.en} / ${entry.summary.zh}`,
    `Existing judgment: ${judgment}`,
    `Suggested epistemic status (confirm or change): ${suggestEpistemicStatus(entry.status)}`,
    `Available question slugs (pick the best fit): ${questionSlugs.join(', ')}`,
    '',
    'Return ONLY a JSON object with this exact shape:',
    '{',
    '  "conclusion": { "en": "...", "zh": "..." },',
    '  "reasoning": { "en": "...", "zh": "..." },',
    '  "epistemicStatus": "open-question|tentative|confident|overturned",',
    '  "homeQuestionSlug": "<one of the available slugs>"',
    '}',
    'conclusion is a one-sentence stance. reasoning is 1-2 sentences of support.',
    'Both locales are required and must be non-empty.',
  ].join('\n')
}

function isLocaleText(value: unknown): value is LocaleText {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as LocaleText).en === 'string' &&
    typeof (value as LocaleText).zh === 'string' &&
    (value as LocaleText).en.trim().length > 0 &&
    (value as LocaleText).zh.trim().length > 0
  )
}

// Extract the first balanced JSON object from raw model output, tolerating
// ```json fences and surrounding prose.
export function extractJsonBlock(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
  const candidate = fenced ? fenced[1] : raw
  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')

  if (start === -1 || end === -1 || end <= start) {
    throw new Error('No JSON object found in model output')
  }

  return candidate.slice(start, end + 1)
}

export type ParseClaimOptions = {
  entry: AtlasEntry
  homePlanetSlug: AtlasClaim['homePlanetSlug']
  validQuestionSlugs: string[]
  now: string
}

// Parse + validate model output into an INBOX claim draft. Throws on malformed
// output so a bad extraction never silently produces a junk claim.
export function parseClaimFromLLM(raw: string, options: ParseClaimOptions): AtlasClaim {
  const { entry, homePlanetSlug, validQuestionSlugs, now } = options
  const parsed = JSON.parse(extractJsonBlock(raw)) as Record<string, unknown>

  if (!isLocaleText(parsed.conclusion)) {
    throw new Error(`Extracted claim for ${entry.slug} has invalid bilingual conclusion`)
  }
  if (!isLocaleText(parsed.reasoning)) {
    throw new Error(`Extracted claim for ${entry.slug} has invalid bilingual reasoning`)
  }
  if (
    typeof parsed.epistemicStatus !== 'string' ||
    !EPISTEMIC_SET.has(parsed.epistemicStatus)
  ) {
    throw new Error(`Extracted claim for ${entry.slug} has invalid epistemicStatus`)
  }
  if (
    typeof parsed.homeQuestionSlug !== 'string' ||
    !validQuestionSlugs.includes(parsed.homeQuestionSlug)
  ) {
    throw new Error(`Extracted claim for ${entry.slug} has unknown homeQuestionSlug`)
  }

  return {
    slug: `claim-${entry.slug}`,
    conclusion: parsed.conclusion,
    epistemicStatus: parsed.epistemicStatus as EpistemicStatus,
    reasoning: parsed.reasoning,
    entrySlug: entry.slug,
    planetSlugs: entry.planetSlugs,
    homePlanetSlug,
    homeQuestionSlug: parsed.homeQuestionSlug,
    links: [],
    // Red line: AI guesses the author's stance; it MUST be human-reviewed.
    origin: 'extracted',
    draftState: 'inbox',
    createdAt: now,
    lastUpdated: now,
  }
}
