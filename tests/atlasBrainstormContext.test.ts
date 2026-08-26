import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'

const repositoryRoot = path.resolve(import.meta.dirname, '..')
const docsRoot = path.join(repositoryRoot, 'docs', 'atlas-deep-space')

async function doc(relativePath: string): Promise<string> {
  return readFile(path.join(docsRoot, relativePath), 'utf8')
}

test('blank Atlas tasks enter through the direction-reset context', async () => {
  const [readme, context, progress] = await Promise.all([
    doc('README.md'),
    doc('BRAINSTORM-CONTEXT.md'),
    doc('PROGRESS.md'),
  ])

  assert.match(
    readme,
    /1\. \[Direction-reset brainstorm context\]\(\.\/BRAINSTORM-CONTEXT\.md\)/,
  )
  assert.match(context, /Status:\*\* `direction-reset \/ brainstorm-only`/)
  assert.match(context, /Confirmed current facts/)
  assert.match(context, /Historical planning, in brief/)
  assert.match(context, /Current implementation map/)
  assert.match(context, /Not currently decided/)
  assert.match(context, /Brainstorm brief for a new blank task/)
  assert.match(context, /do not perform implementation/i)
  assert.match(progress, /implementation is now\s+\*\*paused for product-direction brainstorming\*\*/)
})

test('previous Atlas plans are visibly paused instead of silently rewritten', async () => {
  const [roadmap, specification, executionGuide, visualWorkflow] = await Promise.all([
    doc('roadmap.md'),
    doc(path.join('specification', 'deep-space-flight-system.md')),
    doc('execution-guide.md'),
    doc('VISUAL-BASELINE-WORKFLOW.md'),
  ])

  assert.match(roadmap, /previous implementation roadmap; paused/i)
  assert.match(specification, /Previously approved design; paused/i)
  assert.match(executionGuide, /Implementation is paused/i)
  assert.match(visualWorkflow, /previous candidate order and is paused/i)

  for (const source of [roadmap, specification, executionGuide, visualWorkflow]) {
    assert.match(source, /BRAINSTORM-CONTEXT\.md/)
  }
})

test('brainstorm handoff preserves dirty prototypes and keeps decisions open', async () => {
  const context = await doc('BRAINSTORM-CONTEXT.md')

  for (const requiredFact of [
    'candidateCinematicEnvironment.ts',
    'runtimeFactory = null',
    'R1',
    'renderer-decision',
    'user-owned',
    'not a current passing checkpoint',
  ]) {
    assert.match(context, new RegExp(requiredFact.replaceAll('.', '\\.')))
  }

  assert.match(context, /has \*\*not\*\* been selected for production/)
  assert.match(context, /Do not choose a winner for the user/)
})
