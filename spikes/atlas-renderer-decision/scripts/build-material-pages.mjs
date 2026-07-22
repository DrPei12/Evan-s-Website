import { mkdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    toktx: { type: 'string' },
    source: { type: 'string' },
    output: { type: 'string' },
  },
})

for (const option of ['toktx', 'source', 'output']) {
  if (!values[option]) {
    throw new Error(`build-material-pages requires --${option}`)
  }
}

const toktx = resolve(values.toktx)
const source = resolve(values.source)
const output = resolve(values.output)
const stem = source.replace(/\.png$/i, '')
const inputs = [
  source,
  `${stem.replace(/-material-(coarse|medium|fine)$/i, '-$1-pbr')}-normal.png`,
  `${stem.replace(/-material-(coarse|medium|fine)$/i, '-$1-pbr')}-orm.png`,
  `${stem.replace(/-material-(coarse|medium|fine)$/i, '-$1-pbr')}-emissive.png`,
]

mkdirSync(dirname(output), { recursive: true })
const args = [
  '--t2',
  '--encode',
  'uastc',
  '--threads',
  '1',
  '--genmipmap',
  '--assign_oetf',
  'linear',
  '--layers',
  '4',
  output,
  ...inputs,
]
const result = spawnSync(toktx, args, {
  encoding: 'utf8',
  windowsHide: true,
})
if (result.status !== 0) {
  throw new Error(
    `toktx failed (${result.status}): ${result.stdout}\n${result.stderr}`,
  )
}
if (statSync(output).size === 0) {
  throw new Error(`toktx produced an empty output: ${output}`)
}
console.log(
  JSON.stringify({
    command: [toktx, ...args].join(' '),
    output,
    bytes: statSync(output).size,
    materialLayerOrder: ['baseColor', 'normal', 'orm', 'emissive'],
  }),
)
