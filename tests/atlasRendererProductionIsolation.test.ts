import assert from 'node:assert/strict'
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, resolve } from 'node:path'
import test from 'node:test'

import {
  evaluateRepositoryProductionIsolation,
  validateProductionIsolation,
  verifyProductionIsolationForRepository,
} from '../spikes/atlas-renderer-decision/src/contracts/productionIsolation.ts'

const selectedDecision = {
  status: 'selected' as const,
  selectedArchitecture:
    'split-webgpu-space-webgl2-spark-surface',
  spaceBackend: 'webgpu-mesh',
  surfaceBackend: 'webgl2-spark',
  maxCanvasCount: 1,
  gpuRuntimeOverlapCount: 0,
}

function repository({
  sparkVersion,
  sourceFiles = {},
}: {
  sparkVersion?: string
  sourceFiles?: Record<string, string>
}) {
  const root = mkdtempSync(resolve(tmpdir(), 'atlas-isolation-'))
  const dependencies = sparkVersion
    ? { '@sparkjsdev/spark': sparkVersion }
    : {}
  writeFileSync(
    resolve(root, 'package.json'),
    `${JSON.stringify({ dependencies }, null, 2)}\n`,
  )
  writeFileSync(
    resolve(root, 'package-lock.json'),
    `${JSON.stringify(
      {
        lockfileVersion: 3,
        packages: {
          '': { dependencies },
          ...(sparkVersion
            ? {
                'node_modules/@sparkjsdev/spark': {
                  version: sparkVersion,
                },
              }
            : {}),
        },
      },
      null,
      2,
    )}\n`,
  )
  for (const [path, source] of Object.entries(sourceFiles)) {
    const absolute = resolve(root, path)
    mkdirSync(dirname(absolute), { recursive: true })
    writeFileSync(absolute, source)
  }
  return root
}

test('predecision production has no Spark dependency or direct import', () => {
  const clean = repository({})
  const dependency = repository({ sparkVersion: '2.1.0' })
  const directImport = repository({
    sourceFiles: {
      'src/components/knowledge-surface/Surface.ts':
        "import '@sparkjsdev/spark'\n",
    },
  })
  try {
    assert.deepEqual(
      verifyProductionIsolationForRepository({
        productionRoot: clean,
      }),
      [],
    )
    assert.ok(
      verifyProductionIsolationForRepository({
        productionRoot: dependency,
      }).includes('predecision-root-spark-dependency'),
    )
    assert.ok(
      verifyProductionIsolationForRepository({
        productionRoot: directImport,
      }).includes('predecision-production-spark-import'),
    )
  } finally {
    for (const root of [clean, dependency, directImport]) {
      rmSync(root, { recursive: true, force: true })
    }
  }
})

test('selected production pins Spark 2.1.0 to knowledge-surface', () => {
  const valid = repository({
    sparkVersion: '2.1.0',
    sourceFiles: {
      'src/components/knowledge-surface/Surface.ts':
        "import '@sparkjsdev/spark'\n",
    },
  })
  const outside = repository({
    sparkVersion: '2.1.0',
    sourceFiles: {
      'src/components/knowledge-space/Space.ts':
        "import '@sparkjsdev/spark'\n",
    },
  })
  const wrongVersion = repository({
    sparkVersion: '2.0.0',
    sourceFiles: {
      'src/components/knowledge-surface/Surface.ts':
        "import '@sparkjsdev/spark'\n",
    },
  })
  try {
    assert.deepEqual(
      evaluateRepositoryProductionIsolation({
        phase: 'selected-split-production',
        productionRoot: valid,
        selectedDecision,
      }),
      [],
    )
    assert.ok(
      evaluateRepositoryProductionIsolation({
        phase: 'selected-split-production',
        productionRoot: outside,
        selectedDecision,
      }).includes('spark-import-outside-isolated-surface'),
    )
    assert.ok(
      evaluateRepositoryProductionIsolation({
        phase: 'selected-split-production',
        productionRoot: wrongVersion,
        selectedDecision,
      }).includes('selected-split-spark-version'),
    )
  } finally {
    for (const root of [valid, outside, wrongVersion]) {
      rmSync(root, { recursive: true, force: true })
    }
  }
})

test('selected Surface cannot directly import three/webgpu', () => {
  const root = repository({
    sparkVersion: '2.1.0',
    sourceFiles: {
      'src/components/knowledge-surface/Surface.ts': [
        "import '@sparkjsdev/spark'",
        "import 'three/webgpu'",
        '',
      ].join('\n'),
    },
  })
  try {
    const failures = evaluateRepositoryProductionIsolation({
      phase: 'selected-split-production',
      productionRoot: root,
      selectedDecision,
    })
    assert.ok(failures.includes('surface-webgpu-import-forbidden'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('runtime lifecycle invariants remain explicit', () => {
  const failures = validateProductionIsolation({
    phase: 'selected-split-production',
    rootSparkDependency: {
      packageJsonVersion: '2.1.0',
      packageLockRootVersion: '2.1.0',
      packageLockResolvedVersion: '2.1.0',
    },
    sparkImports: [],
    selectedDecision,
    candidateUProductionEligible: true,
    runtimeBackendSwitchEnabled: true,
    maxCanvasCount: 2,
    gpuRuntimeOverlapCount: 1,
  })
  assert.ok(failures.includes('candidate-u-production-ineligible'))
  assert.ok(failures.includes('runtime-backend-switch-forbidden'))
  assert.ok(failures.includes('max-canvas-count-must-equal-one'))
  assert.ok(failures.includes('gpu-runtime-overlap-must-equal-zero'))
})
