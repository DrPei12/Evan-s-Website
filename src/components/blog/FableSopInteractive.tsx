import {
  CheckCircle2,
  Compass,
  Goal,
  ShieldCheck,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

type Stage = {
  id: 'steps' | 'contract' | 'review'
  label: string
  eyebrow: string
  title: string
  description: string
  icon: LucideIcon
  nodeClass: string
  tabClass: string
  prompts: string[]
}

const stages: Stage[] = [
  {
    id: 'steps',
    label: '步骤',
    eyebrow: '旧式控制点',
    title: '把流程拆到每一步',
    description: '适合模型还不稳定的时候，用明确动作减少跑偏，但也容易把探索空间锁死。',
    icon: Workflow,
    nodeClass: 'border-slate-300 bg-slate-50 text-slate-700',
    tabClass: 'fable-sop-tab-steps',
    prompts: ['先读文件', '再搜索', '按步骤输出'],
  },
  {
    id: 'contract',
    label: '契约',
    eyebrow: '高杠杆位置',
    title: '定义目标、边界和验收',
    description: '模型负责规划路径，人负责把“什么叫做对”写成清楚的任务契约。',
    icon: Goal,
    nodeClass: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    tabClass: 'fable-sop-tab-contract',
    prompts: ['目标是什么', '哪些边界不能跨', '哪些结果算成功'],
  },
  {
    id: 'review',
    label: '审查',
    eyebrow: '人的判断回路',
    title: '让风险和不确定性显性化',
    description: '强模型越能自己推进，越需要把验证、取舍和必须上报的问题写进协作协议。',
    icon: ShieldCheck,
    nodeClass: 'border-amber-300 bg-amber-50 text-amber-800',
    tabClass: 'fable-sop-tab-review',
    prompts: ['如何验证', '何时停下来问人', '哪些风险必须报告'],
  },
]

export default function FableSopInteractive() {
  return (
    <section
      aria-labelledby="fable-sop-visual-title"
      className="fable-sop-interactive my-10 overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      <input className="fable-sop-radio" id="fable-sop-steps" name="fable-sop-stage" type="radio" />
      <input className="fable-sop-radio" defaultChecked id="fable-sop-contract" name="fable-sop-stage" type="radio" />
      <input className="fable-sop-radio" id="fable-sop-review" name="fable-sop-stage" type="radio" />

      <div className="fable-sop-header border-b border-emerald-100 bg-[linear-gradient(135deg,#fbfefc_0%,#effaf3_52%,#fff7ed_100%)] px-5 py-5 dark:border-gray-800 dark:bg-none sm:px-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-normal text-emerald-700 dark:text-emerald-300">
              SOP shift
            </p>
            <h2
              id="fable-sop-visual-title"
              className="text-2xl font-bold tracking-normal text-gray-950 dark:text-white"
            >
              从盯步骤，到定义完成
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
              当模型能自己规划和执行时，人的价值不再是微观遥控，而是把目标、边界、验收和风险写清楚。
            </p>
          </div>

          <div aria-label="SOP 协作阶段" className="flex w-full gap-2 overflow-x-auto rounded-full border border-white/80 bg-white/80 p-1 shadow-sm dark:border-gray-700 dark:bg-gray-950/70 lg:w-auto">
            {stages.map((stage) => (
              <label
                className={`fable-sop-tab ${stage.tabClass} inline-flex h-10 min-w-20 cursor-pointer items-center justify-center rounded-full border border-transparent px-4 text-sm font-semibold text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white`}
                htmlFor={`fable-sop-${stage.id}`}
                key={stage.id}
              >
                {stage.label}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="fable-sop-body grid gap-8 px-5 py-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-7">
        <div className="relative overflow-hidden rounded-xl border border-gray-100 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] dark:border-gray-800 dark:bg-none sm:min-h-72">
          <div className="grid gap-3 p-4 sm:hidden">
            {stages.map((stage) => {
              const Icon = stage.icon

              return (
                <label
                  className={`fable-sop-mobile-option fable-sop-mobile-${stage.id} flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors ${stage.nodeClass}`}
                  htmlFor={`fable-sop-${stage.id}`}
                  key={stage.id}
                >
                  <Icon className="mt-0.5 shrink-0" size={21} aria-hidden="true" />
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-normal opacity-75">
                      {stage.eyebrow}
                    </span>
                    <span className="mt-1 block text-base font-bold leading-snug">{stage.title}</span>
                  </span>
                </label>
              )
            })}
          </div>

          <div className="hidden sm:block">
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 760 300"
              role="img"
              aria-label="SOP 协作重心从步骤控制移动到任务契约，再移动到审查协议"
            >
              <path
                d="M120 120 C250 36 370 250 520 132 C580 84 620 80 670 102"
                fill="none"
                stroke="#d1fae5"
                strokeLinecap="round"
                strokeWidth="18"
              />
              <path
                className="fable-sop-progress fable-sop-progress-steps"
                d="M120 120 C250 36 370 250 520 132 C580 84 620 80 670 102"
                fill="none"
                stroke="#64748b"
                strokeDasharray="120 520"
                strokeLinecap="round"
                strokeWidth="5"
              />
              <path
                className="fable-sop-progress fable-sop-progress-contract"
                d="M120 120 C250 36 370 250 520 132 C580 84 620 80 670 102"
                fill="none"
                stroke="#16a34a"
                strokeDasharray="370 270"
                strokeLinecap="round"
                strokeWidth="5"
              />
              <path
                className="fable-sop-progress fable-sop-progress-review"
                d="M120 120 C250 36 370 250 520 132 C580 84 620 80 670 102"
                fill="none"
                stroke="#d97706"
                strokeDasharray="640 0"
                strokeLinecap="round"
                strokeWidth="5"
              />
            </svg>

            <span className="fable-sop-marker fable-sop-marker-steps absolute left-[18%] top-[7.5rem] h-3 w-3 rounded-full bg-slate-500 shadow-sm" />
            <span className="fable-sop-marker fable-sop-marker-contract absolute left-1/2 top-[11.2rem] h-3 w-3 -translate-x-1/2 rounded-full bg-emerald-500 shadow-sm" />
            <span className="fable-sop-marker fable-sop-marker-review absolute right-[18%] top-[7.5rem] h-3 w-3 rounded-full bg-amber-500 shadow-sm" />

            {stages.map((stage) => {
              const Icon = stage.icon

              return (
                <label
                  className={`fable-sop-node fable-sop-node-${stage.id} absolute flex w-[9.5rem] cursor-pointer flex-col items-start gap-2 rounded-xl border p-3 text-left shadow-sm transition-opacity sm:w-44 ${stage.nodeClass} ${
                    stage.id === 'steps'
                      ? 'left-3 top-8'
                      : stage.id === 'contract'
                        ? 'left-1/2 top-[7.25rem] -translate-x-1/2'
                        : 'right-3 top-8'
                  }`}
                  htmlFor={`fable-sop-${stage.id}`}
                  key={stage.id}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-normal opacity-75">
                    {stage.eyebrow}
                  </span>
                  <span className="text-sm font-bold leading-snug">{stage.title}</span>
                </label>
              )
            })}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6 dark:border-gray-800 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          {stages.map((stage) => {
            const Icon = stage.icon

            return (
              <div className={`fable-sop-detail fable-sop-detail-${stage.id}`} key={stage.id}>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold uppercase tracking-normal text-emerald-700 dark:text-emerald-300">
                  {stage.eyebrow}
                </p>
                <h3 className="mt-2 text-xl font-bold tracking-normal text-gray-950 dark:text-white">
                  {stage.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  {stage.description}
                </p>
                <ul className="mt-5 grid gap-3">
                  {stage.prompts.map((prompt) => (
                    <li key={prompt} className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-200">
                      <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300" size={17} />
                      <span>{prompt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm leading-6 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-100">
            <Compass className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
            <p>模型越会自己走路，SOP 越要写成路线边界和到达标准。</p>
          </div>
        </div>
      </div>
    </section>
  )
}
