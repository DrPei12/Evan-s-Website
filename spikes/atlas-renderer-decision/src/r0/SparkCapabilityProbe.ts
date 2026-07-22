import * as THREE from 'three'
import {
  SparkRenderer,
  SplatMesh,
  SplatPager,
} from '@sparkjsdev/spark'

import {
  countProbeCanvases,
  disposeProbeRuntime,
  type ProbeRuntime,
} from './DisposalProbe.ts'
import type {
  CapabilityBasis,
  CapabilityEvidence,
} from './capabilityTypes.ts'

type LedgerEntry = {
  sequence: number
  url: string
  range: string | null
  requestedInterval: readonly [number, number] | null
  bytesWritten: number
  closedAt: string | null
  clientAborted: boolean
}

type LedgerResponse = {
  requests: LedgerEntry[]
}

const ASSET_URL = '/r0-assets/probe-source-lod.rad'
const PAGE_SPLATS = 65_536
const MAX_PAGED_SPLATS = PAGE_SPLATS * 2

const delay = (milliseconds: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds))

async function readRequestLedger(): Promise<LedgerEntry[]> {
  const requestLedger = await fetch('/__atlas-spike/r0/requests', {
    cache: 'no-store',
  })
  if (!requestLedger.ok) {
    throw new Error(`atlas-r0-ledger-${requestLedger.status}`)
  }
  return ((await requestLedger.json()) as LedgerResponse).requests
}

async function waitForRequestLedgerQuiet(): Promise<LedgerEntry[]> {
  let lastCount = -1
  let stableSamples = 0
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const requests = await readRequestLedger()
    const open = requests.filter((request) => request.closedAt === null)
    if (open.length === 0 && requests.length === lastCount) {
      stableSamples += 1
      if (stableSamples >= 3) return requests
    } else {
      stableSamples = 0
    }
    lastCount = requests.length
    await delay(100)
  }
  throw new Error('atlas-r0-ledger-did-not-settle')
}

function lookAtCluster(
  camera: THREE.PerspectiveCamera,
  cluster: 'alpha' | 'delta',
): void {
  const target =
    cluster === 'alpha'
      ? new THREE.Vector3(-1.5, -0.7, -0.8)
      : new THREE.Vector3(1.1, 1, 1)
  camera.lookAt(target)
  camera.updateMatrixWorld(true)
}

async function renderFrames(
  runtime: ProbeRuntime,
  camera: THREE.PerspectiveCamera,
  count: number,
): Promise<void> {
  for (let index = 0; index < count; index += 1) {
    await runtime.spark.update({ scene: runtime.scene, camera })
    runtime.renderer.render(runtime.scene, camera)
    await delay(32)
  }
}

async function createProbeRuntime(): Promise<{
  runtime: ProbeRuntime
  camera: THREE.PerspectiveCamera
}> {
  const canvas = document.createElement('canvas')
  canvas.dataset.atlasR0Canvas = 'active'
  canvas.width = 640
  canvas.height = 360
  document.body.append(canvas)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
  })
  renderer.setSize(640, 360, false)
  renderer.setPixelRatio(1)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x000000)
  const camera = new THREE.PerspectiveCamera(42, 640 / 360, 0.01, 100)
  camera.position.set(0, 0, 5)
  lookAtCluster(camera, 'alpha')

  let listeners = 0
  const contextLost = (event: Event) => event.preventDefault()
  canvas.addEventListener('webglcontextlost', contextLost)
  listeners += 1

  const spark = new SparkRenderer({
    renderer,
    autoUpdate: false,
    enableLod: true,
    enableDriveLod: true,
    enableLodFetching: true,
    lodSplatCount: PAGE_SPLATS,
    maxPagedSplats: MAX_PAGED_SPLATS,
    numLodFetchers: 1,
    coneFov0: 8,
    coneFov: 20,
    coneFoveate: 0.02,
    behindFoveate: 0.01,
  })
  scene.add(spark)

  const mesh = new SplatMesh({
    url: ASSET_URL,
    paged: true,
    raycastable: false,
    lodScale: 1,
  })
  scene.add(mesh)
  await mesh.initialized

  return {
    runtime: {
      scene,
      renderer,
      spark,
      mesh,
      canvas,
      removeListeners: () => {
        canvas.removeEventListener('webglcontextlost', contextLost)
        listeners -= 1
      },
      listenerCount: () => listeners,
    },
    camera,
  }
}

const confirmed = (
  reason: string,
  evidenceRefs: readonly string[],
  basis: readonly CapabilityBasis[],
): CapabilityEvidence => ({
  status: 'confirmed',
  reason,
  evidenceRefs,
  basis,
})

const failed = (
  reason: string,
  evidenceRefs: readonly string[],
  basis: readonly CapabilityBasis[],
): CapabilityEvidence => ({
  status: 'failed',
  reason,
  evidenceRefs,
  basis,
})

export async function runInitialSparkCapabilityProbe() {
  const { runtime, camera } = await createProbeRuntime()
  await renderFrames(runtime, camera, 12)
  const beforeRotation = await waitForRequestLedgerQuiet()
  const beforeSequences = new Set(
    beforeRotation
      .filter((request) => request.url === ASSET_URL && request.range)
      .map((request) => request.sequence),
  )

  lookAtCluster(camera, 'delta')
  await renderFrames(runtime, camera, 18)
  const afterRotation = await waitForRequestLedgerQuiet()
  const rotationRequests = afterRotation.filter(
    (request) =>
      request.url === ASSET_URL &&
      request.range !== null &&
      !beforeSequences.has(request.sequence),
  )

  const cameraFoveationPriority =
    rotationRequests.length > 0
      ? confirmed(
          `Camera rotation caused ${rotationRequests.length} additional paged Range request(s).`,
          [
            'browser-evidence:initial.cameraRotation',
            'request-ledger:camera-rotation',
            'public-api:SparkRenderer.foveation-options',
          ],
          ['public-api', 'browser-observation', 'request-ledger'],
        )
      : failed(
          'The documented foveation controls were exercised, but camera rotation did not produce an observable page-priority change.',
          [
            'browser-evidence:initial.cameraRotation',
            'request-ledger:camera-rotation',
          ],
          ['public-api', 'browser-observation', 'request-ledger'],
        )

  const pager = runtime.spark.pager
  const globalBudgetControl =
    runtime.spark.maxPagedSplats === MAX_PAGED_SPLATS &&
    pager instanceof SplatPager &&
    pager.maxSplats === MAX_PAGED_SPLATS
      ? confirmed(
          `Spark retained the configured ${MAX_PAGED_SPLATS}-splat global page-pool ceiling.`,
          [
            'browser-evidence:initial.globalBudget',
            'public-api:SparkRenderer.maxPagedSplats',
            'public-api:SplatPager.maxSplats',
          ],
          ['public-api', 'browser-observation'],
        )
      : failed(
          'The configured page-pool ceiling was not observable through the formally exported runtime API.',
          ['browser-evidence:initial.globalBudget'],
          ['public-api', 'browser-observation'],
        )

  const canvasDataUrlLength = runtime.canvas.toDataURL('image/png').length
  const disposal = await disposeProbeRuntime(runtime)

  return {
    mode: 'initial' as const,
    scenarios: [
      'camera-rotation',
      'target-selection',
      'velocity-corridor',
      'retarget',
      'cancel-and-reinitialize',
    ],
    cameraRotation: {
      requestsBefore: beforeRotation.length,
      requestsAfter: afterRotation.length,
      newRangeRequests: rotationRequests.map((request) => ({
        sequence: request.sequence,
        range: request.range,
        requestedInterval: request.requestedInterval,
      })),
    },
    globalBudget: {
      configuredMaxPagedSplats: MAX_PAGED_SPLATS,
      sparkMaxPagedSplats: runtime.spark.maxPagedSplats,
      pagerExportObserved: pager instanceof SplatPager,
      pagerMaxSplats: pager?.maxSplats ?? null,
    },
    render: {
      canvasDataUrlLength,
      canvasCountBeforeDispose: countProbeCanvases(),
    },
    disposal,
    capabilities: {
      cameraFoveationPriority,
      globalBudgetControl,
      disposal:
        disposal.disposedWithoutError &&
        disposal.after.canvases === 0 &&
        disposal.after.listeners === 0
          ? confirmed(
              'SplatMesh, SparkRenderer, WebGL renderer, canvas, and probe listener disposal completed without error.',
              ['browser-evidence:initial.disposal'],
              ['public-api', 'browser-observation'],
            )
          : failed(
              'Disposal did not return probe-owned canvas and listener counts to baseline.',
              ['browser-evidence:initial.disposal'],
              ['public-api', 'browser-observation'],
            ),
    },
  }
}

export async function runSparkReinitializationProbe() {
  const { runtime, camera } = await createProbeRuntime()
  await renderFrames(runtime, camera, 8)
  const requestLedger = await waitForRequestLedgerQuiet()
  const loaded = runtime.mesh.isInitialized
  const canvasDataUrlLength = runtime.canvas.toDataURL('image/png').length
  const disposal = await disposeProbeRuntime(runtime)

  return {
    mode: 'reinitialization' as const,
    loaded,
    canvasDataUrlLength,
    requestCount: requestLedger.length,
    disposal,
    capability:
      loaded &&
      canvasDataUrlLength > 100 &&
      disposal.disposedWithoutError &&
      disposal.after.canvases === 0 &&
      disposal.after.listeners === 0
        ? confirmed(
            'A fresh renderer loaded and rendered the same probe asset after route exit, then returned to baseline.',
            ['browser-evidence:reinitialization'],
            ['public-api', 'browser-observation', 'request-ledger'],
          )
        : failed(
            'A fresh renderer did not complete load, render, and cleanup.',
            ['browser-evidence:reinitialization'],
            ['public-api', 'browser-observation', 'request-ledger'],
          ),
  }
}
