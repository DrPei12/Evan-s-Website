'use client'

import { useEffect, useRef, useState } from 'react'

import { useLanguage } from '@/components/LanguageProvider'
import { parseUniverseSceneHash } from '@/lib/universeRoute'
import styles from './universeFrame.module.css'

const playerPath = '/universe-player/index.html'

export default function UniverseFrame() {
  const { language } = useLanguage()
  const frame = useRef<HTMLIFrameElement>(null)
  const [initialSrc, setInitialSrc] = useState<string | null>(null)
  const frameLoaded = useRef(false)
  const playerHash = useRef('')

  function synchronizePlayer() {
    if (!frameLoaded.current || !frame.current?.contentWindow) return
    const hash = parseUniverseSceneHash(window.location.hash) ?? ''
    if (hash === playerHash.current) return
    playerHash.current = hash
    frame.current.contentWindow.postMessage(
      { type: 'universe:navigate', hash },
      window.location.origin
    )
  }

  function handleLoad() {
    frameLoaded.current = true
    synchronizePlayer()
  }

  useEffect(() => {
    function acceptPlayerRoute(event: MessageEvent) {
      if (
        !frame.current?.contentWindow ||
        event.source !== frame.current.contentWindow ||
        event.origin !== window.location.origin ||
        event.data?.type !== 'universe:route'
      ) {
        return
      }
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
    const initialHash = parseUniverseSceneHash(window.location.hash) ?? ''
    playerHash.current = initialHash
    setInitialSrc(playerPath + initialHash)

    return () => {
      window.removeEventListener('message', acceptPlayerRoute)
      window.removeEventListener('popstate', synchronizePlayer)
      window.removeEventListener('hashchange', synchronizePlayer)
    }
  }, [])

  return (
    <section className={styles.surface} aria-label="Universe">
      {initialSrc !== null && (
        <iframe
          ref={frame}
          src={initialSrc}
          title={language === 'zh' ? '交互式三维宇宙' : 'Interactive 3D universe'}
          className={styles.player}
          onLoad={handleLoad}
          allow="fullscreen"
        />
      )}
    </section>
  )
}
