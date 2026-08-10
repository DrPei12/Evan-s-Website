import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('space route parses semantic launch intent and renders an independent scene', () => {
  const route = read('../src/app/knowledge/space/page.tsx')
  const host = read('../src/components/knowledge-space/KnowledgeSpacePage.tsx')
  const styles = read('../src/components/knowledge-space/knowledgeSpace.module.css')
  assert.match(route, /parseLaunchIntent/)
  assert.match(host, /data-knowledge-space/)
  assert.match(host, /data-launch-version/)
  assert.match(host, /Space Scene/)
  assert.doesNotMatch(host, /AtlasOrbit3D|<canvas/)
  assert.match(styles, /background:\s*#000/)
})

test('space host is honest by default and keeps renderer candidates outside shipping source', () => {
  const types = read(
    '../src/components/knowledge-space/runtime/SpaceRuntimeTypes.ts'
  )
  const controller = read(
    '../src/components/knowledge-space/runtime/SpaceHostController.ts'
  )
  const host = read('../src/components/knowledge-space/KnowledgeSpacePage.tsx')
  const hud = read('../src/components/knowledge-space/KnowledgeSpaceHud.tsx')
  const overlay = read(
    '../src/components/knowledge-space/LaunchContinuationOverlay.tsx'
  )
  const sources = [types, controller, host, hud, overlay].join('\n')

  assert.match(controller, /RuntimeLifecycleCoordinator/)
  assert.match(controller, /this\.subscribers\.clear\(\)/)
  assert.match(controller, /this\.runtimeMount = null/)
  assert.match(controller, /terminalDisposed[\s\S]*return \(\) => undefined/)
  assert.match(host, /useSyncExternalStore/)
  assert.match(host, /runtimeFactory\s*=\s*null/)
  assert.match(host, /await controller\.returnToOrbit/)
  assert.match(host, /runtimeMountRef/)
  assert.match(host, /createSpaceRuntimeMount/)
  assert.match(host, /evaluateRuntimeCompatibility/)
  assert.match(host, /probeRuntimeFeatures/)
  assert.match(host, /RuntimeOwnershipGuard/)
  assert.match(host, /runtimeOwnership:/)
  assert.match(host, /runtimeFactory === null/)
  assert.match(host, /queueMicrotask/)
  assert.match(host, /data-space-recovery=\{snapshot\.recovery\}/)
  assert.match(types, /recovery:\s*SpaceHostRecovery/)
  assert.match(types, /'retry-and-return'\s*\|\s*'reload-required'/)
  assert.match(hud, /TEST ADAPTER · NO 3D OUTPUT/)
  assert.match(hud, /speedMetersPerSecond/)
  assert.match(hud, /autopilotPhase/)
  assert.match(
    hud,
    /const canRetry =\s*snapshot\.recovery === 'retry-and-return'/
  )
  assert.match(
    hud,
    /const reloadRequired =\s*snapshot\.recovery === 'reload-required'/
  )
  assert.match(hud, /href=\{reloadHref\}/)
  assert.match(hud, /Reload Space route/)
  assert.match(overlay, /incompatible|failed/)
  assert.match(overlay, /snapshot\.recovery === 'retry-and-return'/)
  assert.match(overlay, /snapshot\.recovery === 'reload-required'/)
  assert.match(overlay, /href=\{reloadHref\}/)
  assert.match(overlay, /aria-busy=\{snapshot\.status === 'loading'\}/)
  assert.doesNotMatch(
    sources,
    /from ['"][^'"]*(?:three|spark|rapier)|WebGPURenderer|WebGLRenderer|<canvas|createElement\(['"]canvas/iu
  )
})

test('Orbit Hub releases its canvas before committing route navigation', () => {
  const orbit = read('../src/components/knowledge-atlas/KnowledgeAtlasPage.tsx')
  assert.match(orbit, /buildSpaceHref/)
  assert.match(orbit, /<LaunchTransitionOverlay state=\{transitionState\}/)
  assert.match(orbit, /launchDisabled=\{transitionState\.phase !== 'idle'\}/)
  assert.match(orbit, /runtimeEnabled=\{transitionState\.phase === 'idle'\}/)
  assert.match(orbit, /transitionTimersRef/)
  assert.match(orbit, /window\.clearTimeout/)
  assert.match(orbit, /MutationObserver/)
  assert.match(orbit, /querySelector\('canvas'\)/)
  assert.match(orbit, /Orbit canvas remained mounted/)
  assert.match(orbit, /navigationCommittedRef/)
  assert.match(orbit, /router\.push/)
})

test('space loading and error states stay black and expose recovery', () => {
  const loading = read('../src/app/knowledge/space/loading.tsx')
  const error = read('../src/app/knowledge/space/error.tsx')
  assert.match(loading, /data-space-loading/)
  assert.match(loading, /bg-black/)
  assert.match(error, /data-space-error/)
  assert.match(error, /bg-black/)
  assert.match(error, /reset/)
  assert.match(error, /Return to Orbit Hub/)
})
