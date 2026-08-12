import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), 'utf8')

const candidateModuleUrl = new URL(
  '../src/space/candidateShell.ts',
  import.meta.url,
)

test('the existing R0 page remains dedicated to the R0 probe', () => {
  const r0Html = read('../index.html')

  assert.match(r0Html, /<title>Atlas Gate R0 Probe<\/title>/)
  assert.match(r0Html, /src="\/src\/r0\/main\.ts"/)
  assert.doesNotMatch(r0Html, /deep-space|src\/space\/main/)
})

test('Vite exposes R0 and Deep Space as separate HTML entries', () => {
  const config = read('../vite.config.ts')
  const deepSpaceHtmlUrl = new URL('../deep-space/index.html', import.meta.url)

  assert.equal(
    existsSync(fileURLToPath(deepSpaceHtmlUrl)),
    true,
    'deep-space/index.html must exist',
  )
  const deepSpaceHtml = read('../deep-space/index.html')

  assert.match(config, /rollupOptions/)
  assert.match(config, /r0:\s*resolve\(import\.meta\.dirname,\s*'index\.html'\)/)
  assert.match(
    config,
    /deepSpace:\s*resolve\(\s*import\.meta\.dirname,\s*'deep-space\/index\.html'/,
  )
  assert.match(config, /fs:\s*{[\s\S]*allow:/)
  assert.match(deepSpaceHtml, /id="deep-space-candidate"/)
  assert.match(deepSpaceHtml, /src="\/src\/space\/main\.ts"/)
  assert.match(deepSpaceHtml, /rel="icon" href="data:,"/)
  assert.doesNotMatch(deepSpaceHtml, /src\/r0\/main/)
})

test('candidate shell snapshots cover explicit observable states immutably', async () => {
  assert.equal(
    existsSync(fileURLToPath(candidateModuleUrl)),
    true,
    'candidateShell.ts must exist',
  )
  const candidate = await import(candidateModuleUrl.href)

  const compatibility = candidate.createCandidateShellSnapshot(
    'compatibility',
    'Checking WebGPU support',
  )
  const loading = candidate.transitionCandidateShell(compatibility, {
    status: 'loading',
    message: 'Loading candidate runtime',
  })
  const error = candidate.transitionCandidateShell(loading, {
    status: 'error',
    message: 'adapter-unavailable',
  })
  const ready = candidate.transitionCandidateShell(error, {
    status: 'ready',
    message: 'Candidate runtime ready',
  })

  assert.equal(compatibility.status, 'compatibility')
  assert.equal(loading.status, 'loading')
  assert.equal(error.status, 'error')
  assert.equal(ready.status, 'ready')
  assert.equal(compatibility.status, 'compatibility')
  assert.notEqual(compatibility, loading)

  assert.deepEqual(JSON.parse(candidate.renderCandidateToText(ready)), {
    schemaVersion: 'atlas-deep-space-candidate-text/v1',
    candidate: 'Candidate S',
    isolation: 'renderer-decision-isolated',
    runtime: {
      status: 'ready',
      message: 'Candidate runtime ready',
      canvasCount: 0,
      renderer: 'not-created',
    },
    target: null,
  })
})

test('the shell reserves one empty canvas boundary and stays renderer neutral', () => {
  assert.equal(
    existsSync(fileURLToPath(candidateModuleUrl)),
    true,
    'candidateShell.ts must exist',
  )
  const shell = read('../src/space/candidateShell.ts')
  assert.match(shell, /atlasDeepSpaceCandidate/)
  assert.match(shell, /canvasMount/)
  assert.match(shell, /rendererDecisionIsolation/)
  assert.doesNotMatch(
    shell,
    /@sparkjsdev\/spark|@dimforge\/rapier|three\/webgpu|WebGPURenderer|WebGLRenderer/,
  )
  assert.doesNotMatch(shell, /createElement\(['"]canvas['"]\)/)
  assert.doesNotMatch(shell, /appendChild\([^)]*canvas/)
})

test('the Deep Space entry boots the strict runtime and exposes deterministic browser hooks', () => {
  const main = read('../src/space/main.ts')

  assert.match(main, /createCandidateSpaceRuntime/)
  assert.match(main, /connectCandidateSpacePage/)
  assert.match(main, /window\.render_game_to_text/)
  assert.match(main, /window\.advanceTime/)
  assert.match(main, /pagehide/)
  assert.match(main, /beforeunload/)
  assert.doesNotMatch(
    main,
    /@sparkjsdev\/spark|@dimforge\/rapier|WebGLRenderer|knowledge-surface/i,
  )
})

test('a stale controller cannot destroy a newer shell mounted into the same host', async () => {
  class FakeElement {
    readonly children: FakeElement[] = []
    readonly dataset: Record<string, string> = {}
    parentNode: FakeElement | null = null
    className = ''
    textContent = ''
    innerHTML = ''

    append(...children: FakeElement[]) {
      for (const child of children) {
        child.parentNode = this
        this.children.push(child)
      }
    }

    replaceChildren(...children: FakeElement[]) {
      for (const child of this.children) child.parentNode = null
      this.children.length = 0
      this.append(...children)
    }

    setAttribute() {}

    remove() {
      if (!this.parentNode) return
      const index = this.parentNode.children.indexOf(this)
      if (index >= 0) this.parentNode.children.splice(index, 1)
      this.parentNode = null
    }
  }

  const originalDocument = globalThis.document
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { createElement: () => new FakeElement() },
  })

  try {
    const candidate = await import(candidateModuleUrl.href)
    const host = new FakeElement()
    const first = candidate.mountDeepSpaceCandidateShell(
      host as unknown as HTMLElement,
    )
    candidate.mountDeepSpaceCandidateShell(host as unknown as HTMLElement)
    const newerShell = host.children[0]

    first.destroy()
    first.destroy()

    assert.equal(host.children.length, 1)
    assert.equal(host.children[0], newerShell)
  } finally {
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: originalDocument,
    })
  }
})

test('the shell exposes explicit flight controls and runtime-authored observability', async () => {
  class FakeElement {
    readonly children: FakeElement[] = []
    readonly dataset: Record<string, string> = {}
    parentNode: FakeElement | null = null
    className = ''
    textContent = ''
    innerHTML = ''
    type = ''

    append(...children: FakeElement[]) {
      for (const child of children) {
        child.parentNode = this
        this.children.push(child)
      }
    }

    replaceChildren(...children: FakeElement[]) {
      for (const child of this.children) child.parentNode = null
      this.children.length = 0
      this.append(...children)
    }

    setAttribute() {}

    remove() {
      if (!this.parentNode) return
      const index = this.parentNode.children.indexOf(this)
      if (index >= 0) this.parentNode.children.splice(index, 1)
      this.parentNode = null
    }
  }

  const originalDocument = globalThis.document
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { createElement: () => new FakeElement() },
  })

  try {
    const candidate = await import(candidateModuleUrl.href)
    const host = new FakeElement()
    const shell = candidate.mountDeepSpaceCandidateShell(
      host as unknown as HTMLElement,
    )

    assert.deepEqual(Object.keys(shell.controls).sort(), [
      'approach',
      'fullscreen',
      'manual',
      'pointerLock',
    ])
    for (const control of Object.values(shell.controls) as FakeElement[]) {
      assert.equal(control.type, 'button')
    }

    const findByClass = (element: FakeElement, className: string): FakeElement | undefined =>
      element.className === className
        ? element
        : element.children.map((child) => findByClass(child, className)).find(Boolean)
    const targetGuide = findByClass(host, 'candidate-shell__target-guide')
    const inputGuide = findByClass(host, 'candidate-shell__input-guide')
    assert.match(targetGuide?.textContent ?? '', /AI Research/)
    assert.match(
      inputGuide?.textContent ?? '',
      /Mouse steer.*W thrust.*Shift boost.*Ctrl descend.*Space ascend.*X brake/,
    )

    const identity = findByClass(host, 'candidate-shell__identity')
    assert.match(identity?.innerHTML ?? '', />Atlas</)
    assert.match(identity?.innerHTML ?? '', />Deep Space</)
    assert.doesNotMatch(identity?.innerHTML ?? '', /ATLAS|DEEP SPACE/)

    const runtimeText = JSON.stringify({
      schemaVersion: 'atlas-deep-space-candidate-runtime/v1',
      runtime: { status: 'running', lod: 'sphere' },
    })
    shell.setRuntimeText(runtimeText)

    assert.equal(shell.renderText(), runtimeText)
    const containsText = (element: FakeElement): boolean =>
      element.textContent === runtimeText || element.children.some(containsText)
    assert.equal(containsText(host), true)
    shell.destroy()
    assert.throws(() => shell.setRuntimeText('{}'), /destroyed/i)
  } finally {
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: originalDocument,
    })
  }
})

test('candidate HUD preserves observability without covering the hero composition', () => {
  const css = read('../src/space/space.css')

  assert.match(
    css,
    /\.candidate-shell\s*{[^}]*display:\s*block;/s,
  )
  assert.match(
    css,
    /\.candidate-shell__header\s*{[^}]*position:\s*absolute;/s,
  )
  assert.match(
    css,
    /\.candidate-shell__controls\s*{[^}]*border-radius:\s*999px;/s,
  )
  assert.match(css, /\.candidate-shell__telemetry\s*{[^}]*clip-path:\s*inset\(50%\);/s)
  assert.match(css, /\.candidate-shell__canvas-mount\s*{[^}]*height:\s*100%;/s)
  assert.match(css, /\.candidate-shell__target-guide\s*{[^}]*position:\s*absolute;/s)
  assert.match(css, /\.candidate-shell__input-guide\s*{[^}]*position:\s*absolute;/s)
  assert.match(css, /@font-face\s*{[^}]*font-family:\s*"Oxanium"/s)
  assert.match(css, /font-family:\s*"Oxanium"/)
  assert.match(css, /background-clip:\s*text/)
  assert.match(css, /@keyframes atlas-signal-flow/)
  assert.match(css, /text-shadow:/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  assert.doesNotMatch(css, /text-transform:\s*uppercase/)
  assert.doesNotMatch(css, /\bInter\b/)
})

test('candidate typography is bundled from the pinned OFL source', () => {
  const fontUrl = new URL(
    '../public/fonts/oxanium/Oxanium-VariableFont_wght.ttf',
    import.meta.url,
  )
  const licenseUrl = new URL(
    '../public/fonts/oxanium/OFL.txt',
    import.meta.url,
  )
  const provenanceUrl = new URL(
    '../public/fonts/oxanium/README.md',
    import.meta.url,
  )

  assert.equal(existsSync(fileURLToPath(fontUrl)), true)
  assert.equal(existsSync(fileURLToPath(licenseUrl)), true)
  assert.equal(existsSync(fileURLToPath(provenanceUrl)), true)
  assert.equal(
    createHash('sha256').update(readFileSync(fontUrl)).digest('hex'),
    '2ce01d946e1e1ffc8d7eecfffbda8623bedd63eaf811a20488c4b69af45babb0',
  )
  assert.match(readFileSync(licenseUrl, 'utf8'), /SIL OPEN FONT LICENSE Version 1\.1/)
  assert.match(
    readFileSync(provenanceUrl, 'utf8'),
    /038b637da7b3fd956a4ed93ffc607c3d5e4ce172/,
  )
})
