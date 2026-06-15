import { Info } from 'lucide-react'

import { text } from './atlasClientUtils'
import type { AtlasUiLabels } from './types'

export function AtlasLegend({
  labels,
  language,
  compact = false,
}: {
  labels: AtlasUiLabels
  language: 'en' | 'zh'
  compact?: boolean
}) {
  return (
    <section
      aria-labelledby="atlas-legend-title"
      className={`min-w-0 rounded-lg border border-neutral-200/80 bg-white/75 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04] ${
        compact ? '' : 'lg:p-5'
      }`}
    >
      <div className="mb-3 flex items-center gap-2">
        <Info size={16} aria-hidden="true" />
        <h2
          id="atlas-legend-title"
          className="text-sm font-semibold text-neutral-950 dark:text-white"
        >
          {language === 'zh' ? '视觉图例' : 'Visual Legend'}
        </h2>
      </div>
      <ul className="grid gap-2 text-xs leading-5 text-neutral-600 dark:text-neutral-300">
        {labels.legend.map((item) => (
          <li key={item.key} className="flex min-w-0 items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9c6b3f]" />
            <span className="min-w-0 break-words">{text(item.label, language)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
