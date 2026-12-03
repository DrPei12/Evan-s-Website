'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUp, Check, ChevronDown, Link2, List, Minus, Plus, X } from 'lucide-react'

import { useLanguage } from '@/components/LanguageProvider'

type TocItem = { id: string; text: string; level: 2 | 3 }
const scales = ['compact', 'normal', 'large'] as const
type FontScale = (typeof scales)[number]
const storageKey = 'evan-reading-scale'

function motion(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}

export default function ArticleReadingExperience({ readingTimeMinutes, children }: {
  readingTimeMinutes: number
  children: React.ReactNode
}) {
  const { language } = useLanguage()
  const isZh = language === 'zh'
  const proseRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const tocListRef = useRef<HTMLDivElement>(null)
  const tocId = useId()
  const copyTimer = useRef<number | undefined>(undefined)

  const [toc, setToc] = useState<TocItem[]>([])
  const [activeId, setActiveId] = useState('')
  const [progress, setProgress] = useState(0)
  const [fontScale, setFontScale] = useState<FontScale>('normal')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [mobileTocOpen, setMobileTocOpen] = useState(false)
  const [desktopTocOpen, setDesktopTocOpen] = useState(true)
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null)

  useEffect(() => {
    try {
      const saved = scales.find((scale) => scale === window.localStorage.getItem(storageKey))
      if (saved) setFontScale(saved)
    } catch {
      // Storage is optional; the controls still work for this page.
    }
    return () => window.clearTimeout(copyTimer.current)
  }, [])

  function stepFont(dir: -1 | 1) {
    const index = Math.max(0, Math.min(scales.length - 1, scales.indexOf(fontScale) + dir))
    const next = scales[index]
    setFontScale(next)
    try { window.localStorage.setItem(storageKey, next) } catch { /* optional storage */ }
  }

  useEffect(() => {
    const container = proseRef.current
    const body = container?.querySelector('.blog-content')
    if (!body) return
    const headings = Array.from(body.querySelectorAll<HTMLHeadingElement>('h2, h3'))
    const used = new Set(Array.from(body.querySelectorAll('[id]')).filter((el) => !headings.includes(el as HTMLHeadingElement)).map((el) => el.id))
    const items = headings.map((heading, index): TocItem => {
      const text = (heading.textContent ?? '').trim()
      const slug = heading.id || text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').trim().replace(/\s+/g, '-').slice(0, 80) || `section-${index + 1}`
      let id = slug
      for (let n = 2; used.has(id); n++) id = `${slug}-${n}`
      used.add(id)
      heading.id = id
      heading.tabIndex = -1
      return { id, text, level: heading.tagName === 'H3' ? 3 : 2 }
    })
    setToc(items)

    const cleanup: (() => void)[] = []
    for (const pre of body.querySelectorAll('pre')) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'article-code-copy'
      const label = isZh ? '复制' : 'Copy'
      button.textContent = label
      button.setAttribute('aria-label', isZh ? '复制代码' : 'Copy code')
      const code = pre.querySelector('code')?.textContent ?? pre.textContent ?? ''
      let timer: number | undefined
      const copy = async () => {
        try {
          await navigator.clipboard.writeText(code)
          button.textContent = isZh ? '已复制' : 'Copied'
          button.classList.add('is-copied')
        } catch {
          button.textContent = isZh ? '复制失败' : 'Copy failed'
        }
        window.clearTimeout(timer)
        if (button.isConnected) timer = window.setTimeout(() => {
          button.textContent = label
          button.classList.remove('is-copied')
        }, 1800)
      }
      pre.classList.add('article-code-block')
      pre.append(button)
      button.addEventListener('click', copy)
      cleanup.push(() => { window.clearTimeout(timer); button.remove(); pre.classList.remove('article-code-block') })
    }

    for (const img of body.querySelectorAll('img')) {
      if (img.closest('a, button')) continue
      const oldRole = img.getAttribute('role')
      const oldTabIndex = img.getAttribute('tabindex')
      const oldLabel = img.getAttribute('aria-label')
      img.classList.add('article-zoomable-img')
      img.setAttribute('role', 'button')
      img.setAttribute('aria-haspopup', 'dialog')
      img.setAttribute('aria-label', (isZh ? '查看大图' : 'View larger image') + (img.alt ? `: ${img.alt}` : ''))
      img.tabIndex = 0
      const open = () => setLightbox({ src: img.currentSrc || img.src, alt: img.alt })
      const onKey = (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          open()
        }
      }
      img.addEventListener('click', open)
      img.addEventListener('keydown', onKey)
      cleanup.push(() => {
        img.removeEventListener('click', open)
        img.removeEventListener('keydown', onKey)
        img.classList.remove('article-zoomable-img')
        img.removeAttribute('aria-haspopup')
        for (const [key, value] of [['role', oldRole], ['tabindex', oldTabIndex], ['aria-label', oldLabel]] as const) {
          if (value === null) img.removeAttribute(key)
          else img.setAttribute(key, value)
        }
      })
    }

    let frame = 0
    const update = () => {
      frame = 0
      const { top, height } = body.getBoundingClientRect()
      const travel = Math.max(1, height - window.innerHeight + 145)
      setProgress(Math.min(100, Math.max(0, Math.round((145 - top) / travel * 100))))
      let current = headings[0]?.id ?? ''
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > 155) break
        current = heading.id
      }
      setActiveId(current)
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    const resize = new ResizeObserver(schedule)
    resize.observe(body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    try {
      const hash = decodeURIComponent(window.location.hash.slice(1))
      const initial = headings.find((heading) => heading.id === hash)
      initial?.scrollIntoView({ block: 'start', behavior: 'instant' })
    } catch { /* invalid URL fragment */ }
    update()
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resize.disconnect()
      cleanup.forEach((fn) => fn())
    }
  }, [isZh, children])

  useEffect(() => {
    const list = tocListRef.current
    const active = list?.querySelector<HTMLElement>('[aria-current="location"]')
    if (!list || !active || !desktopTocOpen) return
    const viewport = list.getBoundingClientRect()
    const item = active.getBoundingClientRect()
    if (item.top < viewport.top) list.scrollTop -= viewport.top - item.top + 8
    else if (item.bottom > viewport.bottom) list.scrollTop += item.bottom - viewport.bottom + 8
  }, [activeId, desktopTocOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (lightbox && dialog && !dialog.open) dialog.showModal()
  }, [lightbox])

  function jump(event: React.MouseEvent<HTMLAnchorElement>, item: TocItem) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const heading = document.getElementById(item.id)
    if (!heading || !proseRef.current?.contains(heading)) return
    event.preventDefault()
    const hash = `#${encodeURIComponent(item.id)}`
    if (location.hash !== hash) window.history.pushState(null, '', hash)
    setMobileTocOpen(false)
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({ behavior: motion(), block: 'start' })
  }

  async function copyLink() {
    window.clearTimeout(copyTimer.current)
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
    copyTimer.current = window.setTimeout(() => setCopyStatus('idle'), 1800)
  }

  const activeTitle = toc.find((item) => item.id === activeId)?.text
  const tocLabel = isZh ? '文章目录' : 'Table of contents'
  const remaining = Math.max(1, Math.ceil(readingTimeMinutes * (100 - progress) / 100))
  const links = (open: boolean) => toc.map((item) => (
    <a key={item.id} href={`#${encodeURIComponent(item.id)}`} tabIndex={open ? 0 : -1}
      onClick={(event) => jump(event, item)} aria-current={activeId === item.id ? 'location' : undefined}
      className={`article-toc-link${item.level === 3 ? ' is-sub' : ''}${activeId === item.id ? ' is-active' : ''}`}>
      {item.text}
    </a>
  ))
  const fontLabel = isZh ? { compact: '紧凑', normal: '标准', large: '大字' } : { compact: 'Compact', normal: 'Default', large: 'Large' }
  const tools = (
    <div className="article-tools-card">
      <div className="article-font-controls" role="group" aria-label={isZh ? '字号调节' : 'Font size'}>
        <button type="button" className="article-tool-btn" aria-label={isZh ? '缩小字号' : 'Smaller text'}
          disabled={fontScale === 'compact'} onClick={() => stepFont(-1)}><Minus size={13} /><span>A</span></button>
        <span className="article-font-label" aria-live="polite">{fontLabel[fontScale]}</span>
        <button type="button" className="article-tool-btn" aria-label={isZh ? '放大字号' : 'Larger text'}
          disabled={fontScale === 'large'} onClick={() => stepFont(1)}><Plus size={13} /><span>A</span></button>
      </div>
      <div className="article-quick-actions">
        <button type="button" className="article-action-pill" onClick={copyLink}>
          {copyStatus === 'copied' ? <Check size={13} /> : <Link2 size={13} />}
          <span aria-live="polite">{copyStatus === 'copied' ? (isZh ? '已复制' : 'Copied') : copyStatus === 'failed' ? (isZh ? '复制失败' : 'Copy failed') : (isZh ? '复制链接' : 'Copy link')}</span>
        </button>
        <button type="button" className="article-action-pill" onClick={() => window.scrollTo({ top: 0, behavior: motion() })}>
          <ArrowUp size={13} /><span>{isZh ? '顶部' : 'Top'}</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="article-reading-layout">
      <div className="article-main-col">
        <div className="article-mobile-toc">
          <button type="button" className="article-mobile-toc-trigger" aria-controls={`${tocId}-mobile`}
            aria-expanded={mobileTocOpen} onClick={() => setMobileTocOpen((open) => !open)}>
            <span className="article-mobile-toc-label"><List size={15} /><span className="article-mobile-toc-current">
              {activeTitle || (isZh ? '阅读工具' : 'Reading tools')}
            </span><span className="article-toc-count">{progress}%</span></span>
            <ChevronDown size={15} className={`article-toc-chevron${mobileTocOpen ? ' is-rotated' : ''}`} />
          </button>
          <div id={`${tocId}-mobile`} inert={!mobileTocOpen} className={`article-toc-collapse${mobileTocOpen ? ' is-open' : ''}`}>
            <div className="article-mobile-toc-list">
              {toc.length > 0 && <nav aria-label={tocLabel}>{links(mobileTocOpen)}</nav>}
              {tools}
            </div>
          </div>
        </div>
        <div ref={proseRef} className={`case-panel article-prose-body article-scale--${fontScale}`}>{children}</div>
      </div>
      <aside className="article-reading-rail" aria-label={isZh ? '阅读导航与工具' : 'Reading tools'}>
        <div className="article-rail-sticky">
          <div className="article-progress-card">
            <div className="article-progress-head"><span>{isZh ? '阅读进度' : 'Progress'}</span><strong>{progress}%</strong></div>
            <div className="article-progress-track" aria-hidden="true"><div className="article-progress-fill" style={{ width: `${progress}%` }} /></div>
            <p className="article-progress-meta">{progress === 100 ? (isZh ? '已读完本篇' : 'Finished reading') : (isZh ? `预计剩余约 ${remaining} 分钟` : `~${remaining} min left`)}</p>
          </div>
          {toc.length > 0 && <nav className="article-toc-card" aria-label={tocLabel}>
            <button type="button" className="article-toc-header-btn" aria-controls={`${tocId}-desktop`}
              aria-expanded={desktopTocOpen} onClick={() => setDesktopTocOpen((open) => !open)}>
              <span className="article-toc-title">{isZh ? '目录' : 'Contents'}</span>
              <ChevronDown size={14} className={`article-toc-chevron${desktopTocOpen ? ' is-rotated' : ''}`} />
            </button>
            <div id={`${tocId}-desktop`} inert={!desktopTocOpen} className={`article-toc-collapse${desktopTocOpen ? ' is-open' : ''}`}>
              <div className="article-toc-list" ref={tocListRef}>{links(desktopTocOpen)}</div>
            </div>
          </nav>}
          {tools}
        </div>
      </aside>
      {lightbox && <dialog ref={dialogRef} className="article-lightbox" aria-label={isZh ? '文章图片预览' : 'Article image preview'}
        onClose={() => setLightbox(null)} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        <button type="button" className="article-lightbox-close" onClick={() => dialogRef.current?.close()} aria-label={isZh ? '关闭大图' : 'Close preview'}><X size={18} /></button>
        <img src={lightbox.src} alt={lightbox.alt} />
        {lightbox.alt && <p className="article-lightbox-caption">{lightbox.alt}</p>}
      </dialog>}
    </div>
  )
}
