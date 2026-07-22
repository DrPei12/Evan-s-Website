import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildSpaceHref,
  parseLaunchIntent,
} from '../src/lib/knowledge-space/launchIntent.ts'

const exploreIntent = {
  version: 1,
  mode: 'explore',
  autopilot: false,
  source: 'orbit-hub',
} as const

test('free exploration serializes a version without inventing a target', () => {
  assert.equal(
    buildSpaceHref({ mode: 'explore' }),
    '/knowledge/space?v=1&mode=explore'
  )
  assert.deepEqual(
    parseLaunchIntent(new URLSearchParams('v=1&mode=explore')),
    { intent: exploreIntent }
  )
})

test('directed launch preserves a valid target and enables autopilot', () => {
  assert.equal(
    buildSpaceHref({ mode: 'targeted', targetId: 'ai-research' }),
    '/knowledge/space?v=1&mode=targeted&target=ai-research'
  )
  assert.deepEqual(
    parseLaunchIntent(
      new URLSearchParams('v=1&mode=targeted&target=ai-research')
    ),
    {
      intent: {
        version: 1,
        mode: 'targeted',
        targetId: 'ai-research',
        autopilot: true,
        source: 'orbit-hub',
      },
    }
  )
})

test('direct route entry recovers cleanly to exploration', () => {
  assert.deepEqual(parseLaunchIntent(new URLSearchParams()), {
    intent: exploreIntent,
  })
})

test('invalid and missing targets recover visibly without target substitution', () => {
  const unknown = parseLaunchIntent(
    new URLSearchParams('v=1&mode=targeted&target=missing')
  )
  assert.deepEqual(unknown.intent, exploreIntent)
  assert.match(unknown.invalidReason ?? '', /Unknown Atlas space target “missing”/)
  assert.equal('targetId' in unknown.intent, false)

  const missing = parseLaunchIntent(
    new URLSearchParams('v=1&mode=targeted')
  )
  assert.deepEqual(missing.intent, exploreIntent)
  assert.match(missing.invalidReason ?? '', /missing a target/)
  assert.equal('targetId' in missing.intent, false)
})

test('missing or unsupported versions recover visibly to exploration', () => {
  const missing = parseLaunchIntent(
    new URLSearchParams('mode=targeted&target=rag')
  )
  assert.deepEqual(missing.intent, exploreIntent)
  assert.match(missing.invalidReason ?? '', /version is missing/)

  const unsupported = parseLaunchIntent(
    new URLSearchParams('v=2&mode=targeted&target=rag')
  )
  assert.deepEqual(unsupported.intent, exploreIntent)
  assert.match(unsupported.invalidReason ?? '', /Unsupported launch intent version “2”/)
})

test('illegal modes and explore targets cannot create a directed launch', () => {
  const illegal = parseLaunchIntent(new URLSearchParams('v=1&mode=warp'))
  assert.deepEqual(illegal.intent, exploreIntent)
  assert.match(illegal.invalidReason ?? '', /Unsupported launch mode/)

  const exploreWithTarget = parseLaunchIntent(
    new URLSearchParams('v=1&mode=explore&target=rag')
  )
  assert.deepEqual(exploreWithTarget.intent, exploreIntent)
  assert.match(exploreWithTarget.invalidReason ?? '', /cannot include a target/)
})
