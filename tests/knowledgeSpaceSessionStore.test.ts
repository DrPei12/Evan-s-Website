import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import type { LaunchIntent } from '../src/lib/knowledge-space/launchIntent.ts'
import {
  SPACE_SESSION_STORAGE_KEY,
  createSpaceSession,
  serializeSpaceSession,
  type SpaceSession,
} from '../src/lib/knowledge-space/spaceSession.ts'
import {
  createSessionStorageSpaceSessionStore,
  type SpaceSessionStorageLike,
} from '../src/lib/knowledge-space/sessionStorageSpaceSessionStore.ts'

const MAX_PAYLOAD_LENGTH = 64 * 1024

const targetedIntent: LaunchIntent = {
  version: 1,
  mode: 'targeted',
  targetId: 'ai-research',
  autopilot: true,
  source: 'orbit-hub',
}

function createMemoryStorage(initial?: Readonly<Record<string, string>>) {
  const values = new Map(Object.entries(initial ?? {}))
  const calls: Array<
    | Readonly<{ operation: 'get'; key: string }>
    | Readonly<{ operation: 'set'; key: string; value: string }>
    | Readonly<{ operation: 'remove'; key: string }>
  > = []
  const storage: SpaceSessionStorageLike = {
    getItem(key) {
      calls.push({ operation: 'get', key })
      return values.get(key) ?? null
    },
    setItem(key, value) {
      calls.push({ operation: 'set', key, value })
      values.set(key, value)
    },
    removeItem(key) {
      calls.push({ operation: 'remove', key })
      values.delete(key)
    },
  }

  return { calls, storage, values }
}

function createNamedError(name: string): Error {
  const error = new Error('private storage failure detail')
  error.name = name
  return error
}

test('default storage resolution is SSR-safe, lazy, and repeated per operation', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const memory = createMemoryStorage()
  let windowReads = 0
  let sessionStorageReads = 0

  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      get() {
        windowReads += 1
        return {
          get sessionStorage() {
            sessionStorageReads += 1
            return memory.storage
          },
        }
      },
    })

    const store = createSessionStorageSpaceSessionStore()
    assert.equal(windowReads, 0)
    assert.equal(sessionStorageReads, 0)

    assert.deepEqual(store.load(), { status: 'empty' })
    assert.deepEqual(store.save(createSpaceSession(targetedIntent)), {
      status: 'stored',
    })
    assert.deepEqual(store.clear(), { status: 'cleared' })
    assert.equal(windowReads, 3)
    assert.equal(sessionStorageReads, 3)
  } finally {
    if (originalWindow === undefined) {
      Reflect.deleteProperty(globalThis, 'window')
    } else {
      Object.defineProperty(globalThis, 'window', originalWindow)
    }
  }
})

test('default storage resolution reports unavailable during SSR', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')

  try {
    Reflect.deleteProperty(globalThis, 'window')
    const store = createSessionStorageSpaceSessionStore()

    assert.deepEqual(store.load(), { status: 'unavailable' })
    assert.deepEqual(store.save(createSpaceSession(targetedIntent)), {
      status: 'unavailable',
    })
    assert.deepEqual(store.clear(), { status: 'unavailable' })
  } finally {
    if (originalWindow !== undefined) {
      Object.defineProperty(globalThis, 'window', originalWindow)
    }
  }
})

test('a valid session round-trips through only the versioned session key', () => {
  const memory = createMemoryStorage()
  const store = createSessionStorageSpaceSessionStore(() => memory.storage)
  const session = createSpaceSession(targetedIntent)

  assert.deepEqual(store.save(session), { status: 'stored' })
  assert.equal(
    memory.values.get(SPACE_SESSION_STORAGE_KEY),
    serializeSpaceSession(session)
  )
  assert.deepEqual(store.load(), { status: 'restored', session })
  assert.deepEqual(
    memory.calls.map((call) => [call.operation, call.key]),
    [
      ['set', SPACE_SESSION_STORAGE_KEY],
      ['get', SPACE_SESSION_STORAGE_KEY],
    ]
  )
})

test('store and every public result are frozen runtime values', () => {
  const session = createSpaceSession(targetedIntent)
  const memory = createMemoryStorage()
  const store = createSessionStorageSpaceSessionStore(() => memory.storage)
  const empty = store.load()
  const stored = store.save(session)
  const restored = store.load()
  const cleared = store.clear()
  const invalid = createSessionStorageSpaceSessionStore(() =>
    createMemoryStorage({ [SPACE_SESSION_STORAGE_KEY]: '{' }).storage
  ).load()
  const unavailable = createSessionStorageSpaceSessionStore(
    () => undefined
  ).load()

  for (const value of [
    store,
    empty,
    stored,
    restored,
    cleared,
    invalid,
    unavailable,
  ]) {
    assert.equal(Object.isFrozen(value), true)
  }
  assert.throws(() => {
    ;(stored as unknown as { status: string }).status = 'unavailable'
  }, TypeError)
  assert.throws(() => {
    ;(store as unknown as { load: () => unknown }).load = () => ({
      status: 'corrupted',
    })
  }, TypeError)
})

test('storage callbacks cannot reenter and race invalid-payload cleanup', () => {
  const memory = createMemoryStorage({
    [SPACE_SESSION_STORAGE_KEY]: '{',
  })
  const session = createSpaceSession(targetedIntent)
  let nestedSaveResult: unknown
  const storage: SpaceSessionStorageLike = {
    ...memory.storage,
    getItem(key) {
      const staleValue = memory.values.get(key) ?? null
      nestedSaveResult = store.save(session)
      return staleValue
    },
  }
  const store = createSessionStorageSpaceSessionStore(() => storage)

  assert.deepEqual(store.load(), { status: 'invalid' })
  assert.deepEqual(nestedSaveResult, { status: 'unavailable' })
  assert.equal(memory.values.has(SPACE_SESSION_STORAGE_KEY), false)
})

test('a missing session key loads as empty without cleanup', () => {
  const memory = createMemoryStorage()
  const store = createSessionStorageSpaceSessionStore(() => memory.storage)

  assert.deepEqual(store.load(), { status: 'empty' })
  assert.deepEqual(memory.calls, [
    { operation: 'get', key: SPACE_SESSION_STORAGE_KEY },
  ])
})

test('malformed, unsupported, unknown, and extra-field payloads fail closed and are removed', () => {
  const valid = structuredClone(createSpaceSession(targetedIntent)) as Record<
    string,
    unknown
  >
  const invalidPayloads = [
    '{',
    JSON.stringify({ ...valid, version: 2 }),
    JSON.stringify({
      ...valid,
      navigation: {
        ...(valid.navigation as Record<string, unknown>),
        selectedTargetId: 'unknown-entity',
      },
    }),
    JSON.stringify({ ...valid, renderer: { canvas: 'forbidden' } }),
  ]

  for (const payload of invalidPayloads) {
    const memory = createMemoryStorage({
      [SPACE_SESSION_STORAGE_KEY]: payload,
    })
    const store = createSessionStorageSpaceSessionStore(() => memory.storage)

    assert.deepEqual(store.load(), { status: 'invalid' })
    assert.equal(memory.values.has(SPACE_SESSION_STORAGE_KEY), false)
    assert.deepEqual(memory.calls, [
      { operation: 'get', key: SPACE_SESSION_STORAGE_KEY },
      { operation: 'remove', key: SPACE_SESSION_STORAGE_KEY },
    ])
  }
})

test('payload length accepts 64 KiB exactly and rejects the next code unit', () => {
  const encoded = serializeSpaceSession(createSpaceSession(targetedIntent))
  assert.ok(encoded.length < MAX_PAYLOAD_LENGTH)
  const boundaryPayload = encoded.padEnd(MAX_PAYLOAD_LENGTH, ' ')
  const memory = createMemoryStorage({
    [SPACE_SESSION_STORAGE_KEY]: boundaryPayload,
  })
  const store = createSessionStorageSpaceSessionStore(() => memory.storage)

  assert.equal(store.load().status, 'restored')
  assert.equal(
    memory.values.get(SPACE_SESSION_STORAGE_KEY),
    boundaryPayload
  )

  memory.values.set(SPACE_SESSION_STORAGE_KEY, `${boundaryPayload} `)
  assert.deepEqual(store.load(), { status: 'invalid' })
  assert.equal(memory.values.has(SPACE_SESSION_STORAGE_KEY), false)
})

test('a throwing sessionStorage getter makes each operation unavailable', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  let getterReads = 0

  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: Object.defineProperty({}, 'sessionStorage', {
        get() {
          getterReads += 1
          throw createNamedError('SecurityError')
        },
      }),
    })
    const store = createSessionStorageSpaceSessionStore()

    assert.deepEqual(store.load(), { status: 'unavailable' })
    assert.deepEqual(store.save(createSpaceSession(targetedIntent)), {
      status: 'unavailable',
    })
    assert.deepEqual(store.clear(), { status: 'unavailable' })
    assert.equal(getterReads, 3)
  } finally {
    if (originalWindow === undefined) {
      Reflect.deleteProperty(globalThis, 'window')
    } else {
      Object.defineProperty(globalThis, 'window', originalWindow)
    }
  }
})

test('resolver, get, set, and remove failures return unavailable', () => {
  const validSession = createSpaceSession(targetedIntent)
  const resolverFailure = createSessionStorageSpaceSessionStore(() => {
    throw createNamedError('SecurityError')
  })
  const getFailure = createSessionStorageSpaceSessionStore(() => ({
    getItem() {
      throw createNamedError('SecurityError')
    },
    setItem() {},
    removeItem() {},
  }))
  const setFailure = createSessionStorageSpaceSessionStore(() => ({
    getItem() {
      return null
    },
    setItem() {
      throw createNamedError('QuotaExceededError')
    },
    removeItem() {},
  }))
  const removeFailure = createSessionStorageSpaceSessionStore(() => ({
    getItem() {
      return null
    },
    setItem() {},
    removeItem() {
      throw createNamedError('SecurityError')
    },
  }))

  assert.deepEqual(resolverFailure.load(), { status: 'unavailable' })
  assert.deepEqual(resolverFailure.save(validSession), {
    status: 'unavailable',
  })
  assert.deepEqual(resolverFailure.clear(), { status: 'unavailable' })
  assert.deepEqual(getFailure.load(), { status: 'unavailable' })
  assert.deepEqual(setFailure.save(validSession), { status: 'unavailable' })
  assert.deepEqual(removeFailure.clear(), { status: 'unavailable' })
})

test('failed best-effort cleanup does not hide an invalid payload', () => {
  const storage: SpaceSessionStorageLike = {
    getItem() {
      return '{'
    },
    setItem() {},
    removeItem() {
      throw createNamedError('SecurityError')
    },
  }
  const store = createSessionStorageSpaceSessionStore(() => storage)

  assert.deepEqual(store.load(), { status: 'invalid' })
})

test('save rejects runtime baggage without writing or resolving storage', () => {
  const memory = createMemoryStorage()
  let resolverCalls = 0
  const store = createSessionStorageSpaceSessionStore(() => {
    resolverCalls += 1
    return memory.storage
  })
  const invalid = {
    ...createSpaceSession(targetedIntent),
    runtime: { renderer: {}, velocity: { x: 1, y: 2, z: 3 } },
  }

  assert.deepEqual(store.save(invalid as unknown as SpaceSession), {
    status: 'invalid',
  })
  assert.equal(resolverCalls, 0)
  assert.deepEqual(memory.calls, [])
  assert.equal(memory.values.size, 0)
})

test('store source is isolated from runtime, persistence, telemetry, and DOM types', async () => {
  const source = await readFile(
    new URL(
      '../src/lib/knowledge-space/sessionStorageSpaceSessionStore.ts',
      import.meta.url
    ),
    'utf8'
  )
  const imports = [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(
    (match) => match[1]
  )

  assert.deepEqual(imports, ['./spaceSession.ts'])
  assert.doesNotMatch(
    source,
    /\b(?:localStorage|timestamp|analytics|console|renderer|canvas|velocity|impulse|react|three|rapier)\b/i
  )
  assert.doesNotMatch(source, /\b(?:Storage|Window|Document)\b/)
})
