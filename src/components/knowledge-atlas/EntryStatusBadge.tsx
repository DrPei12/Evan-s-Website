import type {
  AtlasEntry,
  AtlasEntryType,
  AtlasLabelMap,
  AtlasStatus,
  AtlasStaleness,
  SignalPriority,
} from '@/lib/knowledgeAtlasTypes'

import { text } from './atlasClientUtils'

const statusClass: Record<AtlasStatus, string> = {
  observing:
    'border-sky-300/60 bg-sky-50 text-sky-800 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-200',
  'working-hypothesis':
    'border-amber-300/70 bg-amber-50 text-amber-900 dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-200',
  'in-practice':
    'border-emerald-300/70 bg-emerald-50 text-emerald-900 dark:border-emerald-300/25 dark:bg-emerald-300/10 dark:text-emerald-200',
  verified:
    'border-teal-300/70 bg-teal-50 text-teal-900 dark:border-teal-300/25 dark:bg-teal-300/10 dark:text-teal-200',
  revised:
    'border-indigo-300/70 bg-indigo-50 text-indigo-900 dark:border-indigo-300/25 dark:bg-indigo-300/10 dark:text-indigo-200',
  draft:
    'border-neutral-300 bg-neutral-100 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200',
  'needs-review':
    'border-orange-300/70 bg-orange-50 text-orange-900 dark:border-orange-300/25 dark:bg-orange-300/10 dark:text-orange-200',
}

const stalenessClass: Record<AtlasStaleness, string> = {
  fresh:
    'border-neutral-300/70 bg-white/70 text-neutral-700 dark:border-white/15 dark:bg-white/5 dark:text-neutral-300',
  'needs-review':
    'border-orange-300/70 bg-orange-50 text-orange-900 dark:border-orange-300/25 dark:bg-orange-300/10 dark:text-orange-200',
  stale:
    'border-red-300/70 bg-red-50 text-red-900 dark:border-red-300/25 dark:bg-red-300/10 dark:text-red-200',
  archived:
    'border-neutral-300 bg-neutral-100 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400',
}

const priorityClass: Record<SignalPriority, string> = {
  major:
    'border-rose-300/70 bg-rose-50 text-rose-900 dark:border-rose-300/25 dark:bg-rose-300/10 dark:text-rose-200',
  'industry-reference':
    'border-violet-300/70 bg-violet-50 text-violet-900 dark:border-violet-300/25 dark:bg-violet-300/10 dark:text-violet-200',
  'discussion-worthy':
    'border-cyan-300/70 bg-cyan-50 text-cyan-900 dark:border-cyan-300/25 dark:bg-cyan-300/10 dark:text-cyan-200',
}

function Badge({
  children,
  className,
}: {
  children: React.ReactNode
  className: string
}) {
  return (
    <span
      className={`inline-flex max-w-full items-center rounded-md border px-2 py-1 text-[0.68rem] font-semibold leading-none ${className}`}
    >
      {children}
    </span>
  )
}

export function EntryStatusBadges({
  entry,
  language,
  statusLabels,
  stalenessLabels,
  priorityLabels,
  entryTypeLabels,
}: {
  entry: AtlasEntry
  language: 'en' | 'zh'
  statusLabels: AtlasLabelMap<AtlasStatus>
  stalenessLabels: AtlasLabelMap<AtlasStaleness>
  priorityLabels: AtlasLabelMap<SignalPriority>
  entryTypeLabels: AtlasLabelMap<AtlasEntryType>
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge className="border-neutral-300/70 bg-neutral-950 text-white dark:border-white/20 dark:bg-white dark:text-neutral-950">
        {text(entryTypeLabels[entry.type], language)}
      </Badge>
      <Badge className={statusClass[entry.status]}>
        {text(statusLabels[entry.status], language)}
      </Badge>
      {entry.staleness !== 'fresh' && (
        <Badge className={stalenessClass[entry.staleness]}>
          {text(stalenessLabels[entry.staleness], language)}
        </Badge>
      )}
      {entry.priority && (
        <Badge className={priorityClass[entry.priority]}>
          {text(priorityLabels[entry.priority], language)}
        </Badge>
      )}
      {entry.placeholder && (
        <Badge className="border-dashed border-neutral-400 bg-transparent text-neutral-600 dark:border-neutral-600 dark:text-neutral-300">
          {language === 'zh' ? '占位' : 'Placeholder'}
        </Badge>
      )}
    </div>
  )
}
