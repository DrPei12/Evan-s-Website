import { createHash } from 'node:crypto'
import {
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    root: { type: 'string' },
    output: { type: 'string' },
  },
})

if (!values.root || !values.output) {
  throw new Error('record-source-provenance requires --root and --output')
}

const repositoryRoot = resolve(
  fileURLToPath(new URL('../../..', import.meta.url)),
)
const root = resolve(values.root)
const output = resolve(values.output)
const sha256 = (path) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')

const sourceNames = [
  'atlas-scout.blend',
  'navigation-relic.blend',
  'atlas-scout-basecolor.png',
  'atlas-scout-normal.png',
  'atlas-scout-orm.png',
  'atlas-scout-emissive.png',
  'navigation-relic-material-coarse.png',
  'navigation-relic-coarse-pbr-normal.png',
  'navigation-relic-coarse-pbr-orm.png',
  'navigation-relic-coarse-pbr-emissive.png',
  'navigation-relic-material-medium.png',
  'navigation-relic-medium-pbr-normal.png',
  'navigation-relic-medium-pbr-orm.png',
  'navigation-relic-medium-pbr-emissive.png',
  'navigation-relic-material-fine.png',
  'navigation-relic-fine-pbr-normal.png',
  'navigation-relic-fine-pbr-orm.png',
  'navigation-relic-fine-pbr-emissive.png',
]

const sources = sourceNames.map((name) => {
  const path = resolve(root, name)
  return {
    path: relative(repositoryRoot, path).replaceAll('\\', '/'),
    bytes: statSync(path).size,
    sha256: sha256(path),
  }
})

const record = {
  version: 1,
  author: 'Atlas project',
  ownership: 'project-owned original asset',
  license: {
    id: 'Atlas-Project-Owned-1.0',
    source: 'project-owned original asset',
    repositoryAndDeploymentAllowed: true,
  },
  generation: {
    command:
      'blender -b --factory-startup -P spikes/atlas-renderer-decision/scripts/author-atlas-assets.py -- --output-root spikes/atlas-renderer-decision/assets/source',
    script:
      'spikes/atlas-renderer-decision/scripts/author-atlas-assets.py',
    deterministicInputs: true,
  },
  sources,
}

mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, `${JSON.stringify(record, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ output, sourceCount: sources.length }))
