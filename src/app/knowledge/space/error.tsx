'use client'

import Link from 'next/link'

export default function SpaceError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main
      data-space-error
      className="fixed inset-0 grid place-items-center bg-black p-6 text-white"
    >
      <section className="max-w-md text-center">
        <h1 className="text-2xl font-semibold">
          The cinematic arrival could not be prepared
        </h1>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset}>
            Retry
          </button>
          <Link href="/knowledge">Return to Orbit Hub</Link>
        </div>
      </section>
    </main>
  )
}
