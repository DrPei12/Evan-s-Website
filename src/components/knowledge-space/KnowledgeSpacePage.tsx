import Image from 'next/image'
import Link from 'next/link'

import type { SpacePlanetId } from '@/lib/knowledge-space/entityDefinitions'
import {
  buildSpaceHref,
  type LaunchIntent,
} from '@/lib/knowledge-space/launchIntent'

import styles from './knowledgeSpace.module.css'

type CinematicComposition = Readonly<{
  title: string
  imagePath: string
  alt: string
}>

const compositionOrder: readonly SpacePlanetId[] = [
  'ai-research',
  'ai-agents',
  'rag',
  'developer-tools',
  'product-judgment',
  'personal-systems',
]

const compositions: Record<SpacePlanetId, CinematicComposition> = {
  'ai-research': {
    title: 'AI Research',
    imagePath: '/images/atlas-cinematic-planets/ai-research.png',
    alt: 'An exploration craft skimming a teal research planet toward an orbital sensor array.',
  },
  'ai-agents': {
    title: 'AI Agents',
    imagePath: '/images/atlas-cinematic-planets/ai-agents.png',
    alt: 'An exploration craft banking through a coordinated swarm of autonomous satellites.',
  },
  rag: {
    title: 'RAG / Knowledge Systems',
    imagePath: '/images/atlas-cinematic-planets/rag.png',
    alt: 'An exploration craft emerging from an asteroid field beside a vast emerald knowledge planet.',
  },
  'developer-tools': {
    title: 'Developer Tools',
    imagePath: '/images/atlas-cinematic-planets/developer-tools.png',
    alt: 'An exploration craft crossing an open orbital construction belt above a copper planet.',
  },
  'product-judgment': {
    title: 'Product Judgment',
    imagePath: '/images/atlas-cinematic-planets/product-judgment.png',
    alt: 'An exploration craft tracking over a shattered moon toward a violet planet.',
  },
  'personal-systems': {
    title: 'Personal Systems',
    imagePath: '/images/atlas-cinematic-planets/personal-systems.png',
    alt: 'An exploration craft descending through weathered orbital ruins toward a rose-red planet.',
  },
}

export type KnowledgeSpacePageProps = Readonly<{
  initialIntent: LaunchIntent
  initialWarning?: string
}>

export default function KnowledgeSpacePage({
  initialIntent,
  initialWarning,
}: KnowledgeSpacePageProps) {
  const targetId =
    initialIntent.mode === 'targeted' ? initialIntent.targetId : undefined
  const selectedComposition = targetId ? compositions[targetId] : undefined

  if (selectedComposition && targetId) {
    return (
      <main
        data-knowledge-space
        data-space-mode="targeted"
        data-launch-version={initialIntent.version}
        data-launch-target={targetId}
        className={styles.spaceRoot}
      >
        <Image
          fill
          priority
          sizes="100vw"
          src={selectedComposition.imagePath}
          alt={selectedComposition.alt}
          className={styles.heroImage}
        />
        <div aria-hidden="true" className={styles.heroScrim} />
        {initialWarning && (
          <p role="status" className={styles.warning}>
            {initialWarning}
          </p>
        )}
        <section className={styles.heroPanel}>
          <p className={styles.eyebrow}>Atlas cinematic composition</p>
          <h1>{selectedComposition.title}</h1>
          <p>
            The retired real-time flight runtime has been archived. This frame
            is the retained direction for a director-authored arrival film.
          </p>
          <Link href="/knowledge" className={styles.returnLink}>
            Return to Orbit
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main
      data-knowledge-space
      data-space-mode="explore"
      data-launch-version={initialIntent.version}
      className={styles.galleryRoot}
    >
      {initialWarning && (
        <p role="status" className={styles.galleryWarning}>
          {initialWarning}
        </p>
      )}
      <header className={styles.galleryHeader}>
        <p className={styles.eyebrow}>Atlas cinematic compositions</p>
        <h1>Choose a planet arrival</h1>
        <p>
          Six director-authored frames remain after the real-time 3D flight
          system was archived.
        </p>
        <Link href="/knowledge" className={styles.returnLink}>
          Return to Orbit
        </Link>
      </header>
      <section className={styles.galleryGrid} aria-label="Planet compositions">
        {compositionOrder.map((planetId) => {
          const composition = compositions[planetId]
          return (
            <Link
              key={planetId}
              href={buildSpaceHref({ mode: 'targeted', targetId: planetId })}
              className={styles.compositionCard}
            >
              <Image
                fill
                sizes="(max-width: 52rem) 100vw, 50vw"
                src={composition.imagePath}
                alt={composition.alt}
                className={styles.cardImage}
              />
              <span className={styles.cardTitle}>{composition.title}</span>
            </Link>
          )
        })}
      </section>
    </main>
  )
}
