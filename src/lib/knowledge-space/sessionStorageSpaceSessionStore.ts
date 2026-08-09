import {
  SPACE_SESSION_STORAGE_KEY,
  parseSpaceSession,
  serializeSpaceSession,
  type SpaceSession,
} from './spaceSession.ts'

export interface SpaceSessionStorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export type SpaceSessionLoadResult =
  | Readonly<{ status: 'restored'; session: SpaceSession }>
  | Readonly<{ status: 'empty' | 'invalid' | 'unavailable' }>

export type SpaceSessionSaveResult = Readonly<{
  status: 'stored' | 'invalid' | 'unavailable'
}>

export type SpaceSessionClearResult = Readonly<{
  status: 'cleared' | 'unavailable'
}>

export interface SpaceSessionStore {
  load(): SpaceSessionLoadResult
  save(session: SpaceSession): SpaceSessionSaveResult
  clear(): SpaceSessionClearResult
}

export type SpaceSessionStorageResolver = () =>
  | SpaceSessionStorageLike
  | null
  | undefined

const MAX_PAYLOAD_LENGTH = 64 * 1024
const EMPTY_RESULT = Object.freeze({ status: 'empty' as const })
const INVALID_RESULT = Object.freeze({ status: 'invalid' as const })
const UNAVAILABLE_RESULT = Object.freeze({ status: 'unavailable' as const })
const STORED_RESULT = Object.freeze({ status: 'stored' as const })
const CLEARED_RESULT = Object.freeze({ status: 'cleared' as const })

type BrowserGlobal = Readonly<{
  window?: Readonly<{
    sessionStorage?: SpaceSessionStorageLike
  }>
}>

function resolveBrowserSessionStorage(): SpaceSessionStorageLike | undefined {
  const browserGlobal = globalThis as unknown as BrowserGlobal
  return browserGlobal.window?.sessionStorage
}

function removeInvalidPayload(storage: SpaceSessionStorageLike): void {
  try {
    storage.removeItem(SPACE_SESSION_STORAGE_KEY)
  } catch {}
}

export function createSessionStorageSpaceSessionStore(
  resolveStorage: SpaceSessionStorageResolver = resolveBrowserSessionStorage
): SpaceSessionStore {
  let operationInProgress = false
  const store: SpaceSessionStore = {
    load() {
      if (operationInProgress) return UNAVAILABLE_RESULT
      operationInProgress = true
      try {
        let storage: SpaceSessionStorageLike | null | undefined
        let encoded: string | null
        try {
          storage = resolveStorage()
          if (storage == null) return UNAVAILABLE_RESULT
          encoded = storage.getItem(SPACE_SESSION_STORAGE_KEY)
        } catch {
          return UNAVAILABLE_RESULT
        }

        if (encoded === null) return EMPTY_RESULT
        if (
          typeof encoded !== 'string' ||
          encoded.length > MAX_PAYLOAD_LENGTH
        ) {
          removeInvalidPayload(storage)
          return INVALID_RESULT
        }

        const session = parseSpaceSession(encoded)
        if (session === undefined) {
          removeInvalidPayload(storage)
          return INVALID_RESULT
        }
        return Object.freeze({ status: 'restored' as const, session })
      } finally {
        operationInProgress = false
      }
    },

    save(session) {
      if (operationInProgress) return UNAVAILABLE_RESULT
      operationInProgress = true
      try {
        let encoded: string
        try {
          encoded = serializeSpaceSession(session)
        } catch {
          return INVALID_RESULT
        }
        if (encoded.length > MAX_PAYLOAD_LENGTH) return INVALID_RESULT

        try {
          const storage = resolveStorage()
          if (storage == null) return UNAVAILABLE_RESULT
          storage.setItem(SPACE_SESSION_STORAGE_KEY, encoded)
          return STORED_RESULT
        } catch {
          return UNAVAILABLE_RESULT
        }
      } finally {
        operationInProgress = false
      }
    },

    clear() {
      if (operationInProgress) return UNAVAILABLE_RESULT
      operationInProgress = true
      try {
        try {
          const storage = resolveStorage()
          if (storage == null) return UNAVAILABLE_RESULT
          storage.removeItem(SPACE_SESSION_STORAGE_KEY)
          return CLEARED_RESULT
        } catch {
          return UNAVAILABLE_RESULT
        }
      } finally {
        operationInProgress = false
      }
    },
  }
  return Object.freeze(store)
}
