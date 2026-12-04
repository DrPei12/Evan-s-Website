'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Play } from 'lucide-react'
import type { Language } from '@/lib/i18n'
import type { ProjectFilm as Film } from '@/lib/projects'
import styles from './ProjectFilm.module.css'

const copy = {
  zh: {
    watch: '观看中文宣传片',
    retry: '重试播放',
    failed: '宣传片加载失败。请重试，或下载原片。',
    download: '下载 4K 原片',
  },
  en: {
    watch: 'Watch the English product film',
    retry: 'Retry playback',
    failed: 'The film could not be loaded. Try again or download the original.',
    download: 'Download the 4K original',
  },
}

function focusPlayer(player: HTMLVideoElement | null) {
  player?.focus()
}

export default function ProjectFilm({ film, language }: { film: Film; language: Language }) {
  const [state, setState] = useState<'poster' | 'playing' | 'error'>('poster')
  const restoreFocus = useRef(false)
  const text = copy[language]
  const action = state === 'error' ? text.retry : text.watch

  return (
    <figure className={styles.film}>
      {state === 'playing' ? (
        <video
          className={styles.frame}
          ref={focusPlayer}
          aria-label={text.watch}
          controls
          autoPlay
          playsInline
          src={film.src}
          poster={film.poster}
          onError={(event) => {
            restoreFocus.current = document.activeElement === event.currentTarget
            setState('error')
          }}
        />
      ) : (
        <button
          type="button"
          className={styles.frame}
          ref={(button) => {
            if (button && restoreFocus.current) {
              button.focus()
              restoreFocus.current = false
            }
          }}
          onClick={() => setState('playing')}
        >
          <Image src={film.poster} alt="" fill unoptimized />
          <span className={styles.play}>
            <Play size={16} fill="currentColor" aria-hidden="true" />
            {action}
          </span>
        </button>
      )}
      <figcaption className={styles.caption}>
        {state === 'error' && <span role="status">{text.failed}</span>}
        <a className="text-link" href={film.originalUrl}>{text.download}</a>
      </figcaption>
    </figure>
  )
}
