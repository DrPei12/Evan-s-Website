import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'

import sharp from 'sharp'

const repositoryRoot = path.resolve(import.meta.dirname, '..')
const baselineRoot = path.join(
  repositoryRoot,
  'docs',
  'atlas-deep-space',
  'evidence',
  'renderer-decision',
  'visual-baselines',
  'deep-space-ai-research-orbital-hero',
)

function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex')
}

async function sourceFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { withFileTypes: true })
  const files = await Promise.all(entries.map(async (entry) => {
    const resolved = path.join(root, entry.name)
    return entry.isDirectory() ? sourceFiles(resolved) : [resolved]
  }))
  return files.flat()
}

test('selected orbital hero baseline binds the chosen image and prompt exactly', async () => {
  const manifest = JSON.parse(
    await readFile(path.join(baselineRoot, 'baseline.json'), 'utf8'),
  ) as {
    version: string
    sceneId: string
    status: string
    candidate: string
    selection: { actor: string; response: string }
    selectedImage: {
      path: string
      sha256: string
      bytes: number
      width: number
      height: number
      format: string
      colorSpace: string
      hasAlpha: boolean
    }
    runtimePolicy: string
    approvalBoundary: string
  }
  const imagePath = path.join(repositoryRoot, manifest.selectedImage.path)
  const image = await readFile(imagePath)
  const metadata = await sharp(image).metadata()
  const prompt = await readFile(path.join(baselineRoot, 'prompt.md'), 'utf8')
  const targets = await readFile(
    path.join(baselineRoot, 'implementation-targets.md'),
    'utf8',
  )

  assert.equal(manifest.version, 'atlas-visual-baseline/v1')
  assert.equal(manifest.sceneId, 'deep-space/ai-research-orbital-hero')
  assert.equal(manifest.status, 'baseline-selected')
  assert.equal(manifest.candidate, 'A')
  assert.deepEqual(manifest.selection, { actor: 'user', response: 'A' })
  assert.equal(image.byteLength, manifest.selectedImage.bytes)
  assert.equal(sha256(image), manifest.selectedImage.sha256)
  assert.equal(metadata.width, manifest.selectedImage.width)
  assert.equal(metadata.height, manifest.selectedImage.height)
  assert.equal(metadata.format, manifest.selectedImage.format)
  assert.equal(metadata.space, manifest.selectedImage.colorSpace)
  assert.equal(metadata.hasAlpha, manifest.selectedImage.hasAlpha)
  assert.equal(manifest.runtimePolicy, 'reference-only-not-a-runtime-texture')
  assert.equal(
    manifest.approvalBoundary,
    'selection-locks-art-direction-but-does-not-approve-implementation',
  )
  assert.match(prompt, /Candidate A/)
  assert.match(prompt, /no text, no UI, no logo, no watermark/)
  assert.match(targets, /selected image is never used as a canvas background plate/i)
  assert.match(targets, /Cinematic Approach/)
  assert.match(targets, /Assisted Flight/)
})

test('runtime source cannot consume the selected visual baseline as a plate', async () => {
  const roots = [
    path.join(repositoryRoot, 'src'),
    path.join(repositoryRoot, 'spikes', 'atlas-renderer-decision', 'src'),
  ]
  const files = (await Promise.all(roots.map(sourceFiles)))
    .flat()
    .filter((file) => /\.(?:css|js|jsx|mjs|ts|tsx)$/.test(file))

  for (const file of files) {
    const source = await readFile(file, 'utf8')
    assert.doesNotMatch(
      source,
      /baseline-a-selected-v1|visual-baselines\/deep-space-ai-research-orbital-hero/,
      `${path.relative(repositoryRoot, file)} imports the visual baseline`,
    )
  }
})
