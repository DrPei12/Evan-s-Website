'use client'

import { useCallback, useEffect, useRef } from 'react'

import { useLanguage } from '@/components/LanguageProvider'
import type { Language } from '@/lib/languagePreference'
import { parseUniverseSceneHash } from '@/lib/universeRoute'
import styles from './universeFrame.module.css'

const playerPath = '/universe-player/index.html'

export default function UniverseFrame() {
  const { language } = useLanguage()
  const frame = useRef<HTMLIFrameElement>(null)
  const playerHash = useRef<string | null>(null)
  const playerDocument = useRef<Document | null>(null)
  const playerLanguage = useRef<Language | null>(null)

  const synchronizePlayer = useCallback(() => {
    const player = frame.current?.contentWindow
    if (!player) return
    try {
      // A load can predate hydration. Check the actual player, not the initial
      // about:blank iframe document or an unexpected navigation.
      const doc = player.document
      if (
        player.location.origin !== window.location.origin ||
        player.location.pathname !== playerPath ||
        (doc.documentElement.dataset.universeRoute !== 'ready' &&
          (doc.documentElement.dataset.universeRoute === 'loading' || doc.readyState !== 'complete'))
      ) return
      if (doc !== playerDocument.current) {
        playerDocument.current = doc
        playerLanguage.current = null
        playerHash.current = parseUniverseSceneHash(player.location.hash) ?? ''
      }
    } catch {
      // Access to a frame navigated off-origin is intentionally blocked.
      return
    }
    if (playerLanguage.current !== language) {
      playerLanguage.current = language
      player.postMessage({ type: 'universe:language', lang: language }, window.location.origin)
    }
    const hash = parseUniverseSceneHash(window.location.hash) ?? ''
    if (hash === playerHash.current) return
    playerHash.current = hash
    player.postMessage({ type: 'universe:navigate', hash }, window.location.origin)
  }, [language])

  useEffect(() => {
    function acceptPlayerRoute(event: MessageEvent) {
      if (
        !frame.current?.contentWindow ||
        event.source !== frame.current.contentWindow ||
        event.origin !== window.location.origin
      ) {
        return
      }
      if (event.data?.type === 'universe:ready') {
        synchronizePlayer()
        return
      }
      if (event.data?.type !== 'universe:route') return
      const hash = parseUniverseSceneHash(event.data.hash)
      if (hash === null) return
      playerHash.current = hash
      if (hash === (parseUniverseSceneHash(window.location.hash) ?? '')) return
      const path = window.location.pathname + window.location.search + hash
      // The embedded player replaces its own hash. Only this top-level document
      // adds scene entries, so Back and Forward do not traverse nested history.
      if (event.data.replace === true) {
        window.history.replaceState(window.history.state, '', path)
      } else {
        window.history.pushState(window.history.state, '', path)
      }
    }

    window.addEventListener('message', acceptPlayerRoute)
    window.addEventListener('popstate', synchronizePlayer)
    window.addEventListener('hashchange', synchronizePlayer)
    synchronizePlayer()

    return () => {
      window.removeEventListener('message', acceptPlayerRoute)
      window.removeEventListener('popstate', synchronizePlayer)
      window.removeEventListener('hashchange', synchronizePlayer)
    }
  }, [synchronizePlayer])

  return (
    <section className={styles.surface} aria-label="Universe">
      <iframe
        ref={frame}
        src={playerPath}
        data-universe-host="true"
        title={language === 'zh' ? '交互式三维宇宙' : 'Interactive 3D universe'}
        className={styles.player}
        onLoad={synchronizePlayer}
        allow="fullscreen"
      />
    </section>
  )
}
