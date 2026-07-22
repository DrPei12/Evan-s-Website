import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { extname, relative, resolve } from 'node:path'

export const SPLIT_RENDERER_ARCHITECTURE =
  'split-webgpu-space-webgl2-spark-surface' as const
export const UNIFIED_RENDERER_CANDIDATE =
  'unified-webgl2-spark' as const
export const SPARK_PRODUCTION_PACKAGE = '@sparkjsdev/spark' as const
export const SPARK_PRODUCTION_VERSION = '2.1.0' as const

export type ProductionIsolationPhase =
  | 'predecision'
  | 'selected-split-production'

export type RootSparkDependencyState = {
  packageJsonVersion: string | null
  packageLockRootVersion: string | null
  packageLockResolvedVersion: string | null
}

export type ProductionSparkImport = {
  importerPath: string
}

/** Renderer choice consumed by the production dependency check. */
export type SelectedSplitDecisionValue = {
  status: 'selected'
  selectedArchitecture: string
  spaceBackend: string
  surfaceBackend: string
  maxCanvasCount: number
  gpuRuntimeOverlapCount: number
}

export type ProductionIsolationInput = {
  phase: ProductionIsolationPhase
  rootSparkDependency: RootSparkDependencyState
  sparkImports: ProductionSparkImport[]
  selectedDecision: SelectedSplitDecisionValue | null
  candidateUProductionEligible: boolean
  runtimeBackendSwitchEnabled: boolean
  maxCanvasCount: number
  gpuRuntimeOverlapCount: number
}

export type ProductionIsolationFailure =
  | 'predecision-root-spark-dependency'
  | 'predecision-production-spark-import'
  | 'selected-split-decision-invalid'
  | 'selected-split-spark-version'
  | 'spark-import-outside-isolated-surface'
  | 'surface-webgpu-import-forbidden'
  | 'runtime-backend-switch-forbidden'
  | 'max-canvas-count-must-equal-one'
  | 'gpu-runtime-overlap-must-equal-zero'
  | 'candidate-u-production-ineligible'

export function requiresPredecisionIsolationForGateR0(
  mode: 'evidence' | 'candidate',
): boolean {
  return mode === 'candidate'
}

const SURFACE_PREFIX = 'src/components/knowledge-surface/'
const PERMANENTLY_FORBIDDEN_IMPORT_PATH_PATTERNS = [
  /(^|\/)knowledge-atlas(\/|$)/,
  /(^|\/)knowledge-space(\/|$)/,
  /spaceruntime/i,
  /webgpu/i,
]

function normalizeRepositoryPath(path: string): string {
  return path.replaceAll('\\', '/').replace(/^\.\/+/, '')
}

function isIsolatedSurfaceImporter(importerPath: string): boolean {
  const normalized = normalizeRepositoryPath(importerPath)
  if (!normalized.startsWith(SURFACE_PREFIX)) return false

  return !PERMANENTLY_FORBIDDEN_IMPORT_PATH_PATTERNS.some((pattern) =>
    pattern.test(normalized),
  )
}

function hasAnyRootSparkDependency(
  dependency: RootSparkDependencyState,
): boolean {
  return (
    dependency.packageJsonVersion !== null ||
    dependency.packageLockRootVersion !== null ||
    dependency.packageLockResolvedVersion !== null
  )
}

function hasPinnedRootSparkDependency(
  dependency: RootSparkDependencyState,
): boolean {
  return (
    dependency.packageJsonVersion === SPARK_PRODUCTION_VERSION &&
    dependency.packageLockRootVersion === SPARK_PRODUCTION_VERSION &&
    dependency.packageLockResolvedVersion === SPARK_PRODUCTION_VERSION
  )
}

function isValidSelectedSplitDecision(
  decision: SelectedSplitDecisionValue | null,
): boolean {
  return (
    decision !== null &&
    decision.status === 'selected' &&
    decision.selectedArchitecture === SPLIT_RENDERER_ARCHITECTURE &&
    decision.spaceBackend === 'webgpu-mesh' &&
    decision.surfaceBackend === 'webgl2-spark' &&
    decision.maxCanvasCount === 1 &&
    decision.gpuRuntimeOverlapCount === 0
  )
}

/**
 * Validates production dependency and import isolation for an explicitly
 * selected phase. It does not read renderer-decision.json and therefore cannot
 * relax predecision rules merely because an unverified file exists.
 */
export function validateProductionIsolation(
  input: ProductionIsolationInput,
): ProductionIsolationFailure[] {
  const failures: ProductionIsolationFailure[] = []
  const fail = (failure: ProductionIsolationFailure) => {
    if (!failures.includes(failure)) failures.push(failure)
  }

  if (input.candidateUProductionEligible) {
    fail('candidate-u-production-ineligible')
  }
  if (input.runtimeBackendSwitchEnabled) {
    fail('runtime-backend-switch-forbidden')
  }
  if (input.maxCanvasCount !== 1) {
    fail('max-canvas-count-must-equal-one')
  }
  if (input.gpuRuntimeOverlapCount !== 0) {
    fail('gpu-runtime-overlap-must-equal-zero')
  }

  if (input.phase === 'predecision') {
    if (hasAnyRootSparkDependency(input.rootSparkDependency)) {
      fail('predecision-root-spark-dependency')
    }
    if (input.sparkImports.length > 0) {
      fail('predecision-production-spark-import')
    }
    return failures
  }

  if (!isValidSelectedSplitDecision(input.selectedDecision)) {
    fail('selected-split-decision-invalid')
  }
  if (
    (hasAnyRootSparkDependency(input.rootSparkDependency) ||
      input.sparkImports.length > 0) &&
    !hasPinnedRootSparkDependency(input.rootSparkDependency)
  ) {
    fail('selected-split-spark-version')
  }

  for (const sparkImport of input.sparkImports) {
    if (!isIsolatedSurfaceImporter(sparkImport.importerPath)) {
      fail('spark-import-outside-isolated-surface')
    }
  }

  return failures
}

const SOURCE_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.mts',
  '.cts',
])

function productionSources(root: string): string[] {
  const sourceRoot = resolve(root, 'src')
  if (!existsSync(sourceRoot)) return []
  const files: string[] = []
  const visit = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name)
      if (entry.isDirectory()) visit(path)
      else if (
        entry.isFile() &&
        SOURCE_EXTENSIONS.has(extname(entry.name).toLowerCase())
      ) {
        files.push(path)
      }
    }
  }
  visit(sourceRoot)
  return files
}

function rootSparkDependency(root: string): RootSparkDependencyState {
  const packageJson = JSON.parse(
    readFileSync(resolve(root, 'package.json'), 'utf8'),
  )
  const lockPath = resolve(root, 'package-lock.json')
  const lock = existsSync(lockPath)
    ? JSON.parse(readFileSync(lockPath, 'utf8'))
    : {}
  return {
    packageJsonVersion:
      packageJson.dependencies?.[SPARK_PRODUCTION_PACKAGE] ?? null,
    packageLockRootVersion:
      lock.packages?.['']?.dependencies?.[
        SPARK_PRODUCTION_PACKAGE
      ] ?? null,
    packageLockResolvedVersion:
      lock.packages?.[
        `node_modules/${SPARK_PRODUCTION_PACKAGE}`
      ]?.version ?? null,
  }
}

export function evaluateRepositoryProductionIsolation({
  phase,
  productionRoot,
  selectedDecision,
}: {
  phase: ProductionIsolationPhase
  productionRoot: string
  selectedDecision: SelectedSplitDecisionValue | null
}): ProductionIsolationFailure[] {
  const sparkImports: ProductionSparkImport[] = []
  let surfaceImportsWebgpu = false
  for (const path of productionSources(productionRoot)) {
    const source = readFileSync(path, 'utf8')
    const importerPath = relative(productionRoot, path).replaceAll(
      '\\',
      '/',
    )
    if (source.includes(SPARK_PRODUCTION_PACKAGE)) {
      sparkImports.push({ importerPath })
    }
    if (
      importerPath.startsWith('src/components/knowledge-surface/') &&
      source.includes('three/webgpu')
    ) {
      surfaceImportsWebgpu = true
    }
  }
  const failures = validateProductionIsolation({
    phase,
    rootSparkDependency: rootSparkDependency(productionRoot),
    sparkImports,
    selectedDecision,
    candidateUProductionEligible: false,
    runtimeBackendSwitchEnabled: false,
    maxCanvasCount: 1,
    gpuRuntimeOverlapCount: 0,
  })
  if (surfaceImportsWebgpu) {
    failures.push('surface-webgpu-import-forbidden')
  }
  return [...new Set(failures)]
}

export function verifyProductionIsolationForRepository({
  productionRoot,
}: {
  productionRoot: string
}): ProductionIsolationFailure[] {
  return evaluateRepositoryProductionIsolation({
    phase: 'predecision',
    productionRoot,
    selectedDecision: null,
  })
}
