import type { RuntimeFeatureSnapshot } from './compatibility.ts'

export type RuntimeBrowserProbeEnvironment = Readonly<{
  window?: unknown
  document?: unknown
  navigator?: unknown
}>

type PropertyRead = Readonly<{
  ok: boolean
  value: unknown
}>

function isObjectLike(value: unknown): value is object {
  return (
    (typeof value === 'object' && value !== null) ||
    typeof value === 'function'
  )
}

function readProperty(value: unknown, key: PropertyKey): PropertyRead {
  if (!isObjectLike(value)) return { ok: false, value: undefined }
  try {
    return { ok: true, value: Reflect.get(value, key) }
  } catch {
    return { ok: false, value: undefined }
  }
}

function hasProperty(value: unknown, key: PropertyKey): boolean {
  if (!isObjectLike(value)) return false
  try {
    return Reflect.has(value, key)
  } catch {
    return false
  }
}

function invoke(
  receiver: unknown,
  callable: unknown,
  argumentsList: readonly unknown[]
): PropertyRead {
  if (typeof callable !== 'function') return { ok: false, value: undefined }
  try {
    return {
      ok: true,
      value: Reflect.apply(callable, receiver, argumentsList),
    }
  } catch {
    return { ok: false, value: undefined }
  }
}

function readDefaultEnvironment(): RuntimeBrowserProbeEnvironment {
  const root: unknown =
    typeof globalThis === 'object' && globalThis !== null
      ? globalThis
      : undefined
  return {
    window: readProperty(root, 'window').value,
    document: readProperty(root, 'document').value,
    navigator: readProperty(root, 'navigator').value,
  }
}

function probePointerLock(windowTarget: unknown, documentTarget: unknown): boolean {
  const elementConstructor = readProperty(windowTarget, 'Element')
  const htmlElementConstructor = readProperty(windowTarget, 'HTMLElement')
  const constructor =
    elementConstructor.ok && elementConstructor.value !== undefined
      ? elementConstructor.value
      : htmlElementConstructor.value
  const prototype = readProperty(constructor, 'prototype')
  const requestPointerLock = readProperty(prototype.value, 'requestPointerLock')
  const pointerLockElement = readProperty(
    documentTarget,
    'pointerLockElement'
  )
  const exitPointerLock = readProperty(documentTarget, 'exitPointerLock')

  return (
    prototype.ok &&
    requestPointerLock.ok &&
    typeof requestPointerLock.value === 'function' &&
    hasProperty(documentTarget, 'pointerLockElement') &&
    pointerLockElement.ok &&
    exitPointerLock.ok &&
    typeof exitPointerLock.value === 'function'
  )
}

function removeTemporaryCanvas(canvas: unknown): boolean {
  const remove = readProperty(canvas, 'remove')
  return invoke(canvas, remove.value, []).ok
}

function loseWebGlContext(context: unknown): boolean {
  const getExtension = readProperty(context, 'getExtension')
  const extension = invoke(context, getExtension.value, ['WEBGL_lose_context'])
  if (!extension.ok || !isObjectLike(extension.value)) return false
  const loseContext = readProperty(extension.value, 'loseContext')
  return invoke(extension.value, loseContext.value, []).ok
}

function probeCanvas(documentTarget: unknown): Readonly<{
  canvas: boolean
  webgl2: boolean
}> {
  const createElement = readProperty(documentTarget, 'createElement')
  const creation = invoke(documentTarget, createElement.value, ['canvas'])
  if (!creation.ok || !isObjectLike(creation.value)) {
    return { canvas: false, webgl2: false }
  }

  const temporaryCanvas = creation.value
  const getContext = readProperty(temporaryCanvas, 'getContext')
  const canvas = getContext.ok && typeof getContext.value === 'function'
  let context: unknown
  let contextCreated = false
  if (canvas) {
    const contextProbe = invoke(temporaryCanvas, getContext.value, ['webgl2'])
    context = contextProbe.value
    contextCreated = contextProbe.ok && isObjectLike(context)
  }

  const contextReleased =
    contextCreated && context !== undefined
      ? loseWebGlContext(context)
      : false
  const canvasRemoved = removeTemporaryCanvas(temporaryCanvas)
  return Object.freeze({
    canvas,
    webgl2: contextCreated && contextReleased && canvasRemoved,
  })
}

function probeReducedMotion(windowTarget: unknown): boolean {
  if (!isObjectLike(windowTarget)) return false
  const matchMedia = readProperty(windowTarget, 'matchMedia')
  if (!matchMedia.ok) return true
  if (typeof matchMedia.value !== 'function') return false

  const mediaQuery = invoke(windowTarget, matchMedia.value, [
    '(prefers-reduced-motion: reduce)',
  ])
  if (!mediaQuery.ok || !isObjectLike(mediaQuery.value)) return true
  const matches = readProperty(mediaQuery.value, 'matches')
  if (!matches.ok || typeof matches.value !== 'boolean') return true
  return matches.value
}

export function probeRuntimeFeatures(
  environment?: RuntimeBrowserProbeEnvironment
): RuntimeFeatureSnapshot {
  const source = environment ?? readDefaultEnvironment()
  const windowTarget = readProperty(source, 'window').value
  const documentTarget = readProperty(source, 'document').value
  const navigatorTarget = readProperty(source, 'navigator').value
  const browser =
    isObjectLike(windowTarget) &&
    isObjectLike(documentTarget) &&
    isObjectLike(navigatorTarget)
  const keyboard =
    typeof readProperty(windowTarget, 'KeyboardEvent').value === 'function'
  const mouse =
    typeof readProperty(windowTarget, 'MouseEvent').value === 'function'
  const requestAnimationFrame =
    typeof readProperty(windowTarget, 'requestAnimationFrame').value ===
      'function' &&
    typeof readProperty(windowTarget, 'cancelAnimationFrame').value === 'function'
  const gpu = readProperty(navigatorTarget, 'gpu')
  const requestAdapter = readProperty(gpu.value, 'requestAdapter')
  const graphics = probeCanvas(documentTarget)

  return Object.freeze({
    browser,
    keyboard,
    mouse,
    pointerLock: probePointerLock(windowTarget, documentTarget),
    canvas: graphics.canvas,
    requestAnimationFrame,
    webgpu:
      gpu.ok &&
      isObjectLike(gpu.value) &&
      requestAdapter.ok &&
      typeof requestAdapter.value === 'function',
    webgl2: graphics.webgl2,
    reducedMotion: probeReducedMotion(windowTarget),
  })
}
