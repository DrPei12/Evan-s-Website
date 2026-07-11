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
    const routeSource = readFileSync(path.join(process.cwd(), 'src', 'app', 'knowledge', route, 'page.tsx'), 'utf8')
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
