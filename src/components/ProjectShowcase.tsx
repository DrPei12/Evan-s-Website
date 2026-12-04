import Image from 'next/image'

export const projectBrandAssets: Record<string, { src: string; wide?: boolean }> = {
  clothingrecycler: { src: '/images/projects/clothingrecycler-icon.webp' },
  errorpare: { src: '/images/projects/errorpare-logo.webp', wide: true },
  aitexttool: { src: '/images/projects/aitexttool-icon.webp' },
  teamswarm: { src: '/images/projects/teamswarm-icon.webp' },
}

export const SHOWCASE_SLUGS = new Set([
  'clothingrecycler',
  'errorpare',
  'aitexttool',
  'model-catlog-builder',
  'secondbrain',
  'teamswarm',
])

/** Project-specific visuals. Concept illustrations are explicitly distinguished from screenshots. */
export default function ProjectShowcase({ slug, title, isZh }: { slug: string; title: string; isZh: boolean }) {
  if (slug === 'teamswarm') {
    return (
      <div className="teamswarm-brand-visual" aria-hidden="true">
        <Image src={projectBrandAssets.teamswarm.src} alt="" width={256} height={256} sizes="(max-width: 900px) 30vw, 210px" />
      </div>
    )
  }

  if (slug === 'clothingrecycler') {
    return (
      <div className="project-visual clothing-visual">
        <div className="showcase-caption"><span>WINDOWS / LOCAL-FIRST</span><span>{isZh ? '实机截图' : 'App screenshot'}</span></div>
        <div className="clothing-intro"><span>{isZh ? '让每一笔流转，都有记录。' : 'Every item. Every transaction.'}</span><small>{isZh ? '衣物回收 · 本地业务管理' : 'Clothing recycling operations'}</small></div>
        <div className="clothing-window">
          <Image src="/images/projects/clothingrecycler-desktop.webp" alt={isZh ? 'ClothingRecycler Windows 应用仪表盘实机截图' : 'Actual ClothingRecycler Windows dashboard screenshot'} width={1481} height={920} sizes="(max-width: 767px) 90vw, (min-width: 1800px) 780px, 55vw" />
        </div>
        <div className="clothing-workflow" aria-hidden="true"><span>{isZh ? '入库' : 'Intake'}</span><i>→</i><span>{isZh ? '库存' : 'Inventory'}</span><i>→</i><span>{isZh ? '订单' : 'Orders'}</span></div>
      </div>
    )
  }

  if (slug === 'errorpare') {
    return (
      <div className="project-visual errorpare-visual" role="img" aria-label={isZh ? 'ErrorPare 工作流示意：重复报错合并为带计数的 JSON 错误条目' : 'ErrorPare workflow illustration: repeated errors become a compact JSON entry with an occurrence count'}>
        <div className="showcase-caption"><span>STDERR → STRUCTURED JSON</span><span>{isZh ? '工作流示意' : 'Workflow illustration'}</span></div>
        <div className="terminal-demo" aria-hidden="true">
          <div className="terminal-command"><span>$</span> errorpare compress errors.log --json</div>
          <div className="terminal-comparison">
            <div className="terminal-noise"><small>INPUT</small><code>Error: payload contract violated</code><code>Error: payload contract violated</code><code>Error: payload contract violated</code></div>
            <span className="terminal-arrow">→</span>
            <div className="terminal-signal"><small>OUTPUT</small><code>{'{ "type": "Error",'}</code><code>{'  "count": 3,'}</code><code>{'  "message": "payload contract violated" }'}</code></div>
          </div>
        </div>
      </div>
    )
  }

  if (slug === 'aitexttool') {
    return (
      <div className="project-visual aitext-visual">
        <Image src="/images/projects/aitexttool-interaction.webp" alt={isZh ? 'AI 生成的 AITextTool 交互示意：选中文字后在 Android 浮窗中翻译、解释或搜索，并非实机截图' : 'AI-generated AITextTool interaction concept showing text selection, translation, explanation and search; not an app screenshot'} fill sizes="(max-width: 767px) 90vw, 650px" />
        <div className="showcase-caption"><span>ANDROID / IN-CONTEXT AI</span><span>{isZh ? 'AI 交互示意' : 'AI interaction concept'}</span></div>
        <div className="aitext-intro"><strong>{isZh ? <>选中文字，<br />即刻获得帮助。</> : <>Select text.<br />Stay in your flow.</>}</strong><span>{isZh ? '翻译 · 解释 · 搜索' : 'Translate · Explain · Search'}</span></div>
      </div>
    )
  }

  if (slug === 'model-catlog-builder') {
    return (
      <div
        className="project-visual mcb-visual"
        role="img"
        aria-label={isZh ? 'Model Catalog Builder 路由示意：统一模型元数据目录与多供应商 Fallback 路由链' : 'Model Catalog Builder routing illustration: unified model metadata catalog and multi-provider fallback chain'}
      >
        <div className="showcase-caption">
          <span>MODEL REGISTRY / FALLBACK ROUTER</span>
          <span>{isZh ? '架构示意' : 'Architecture diagram'}</span>
        </div>

        <div className="mcb-stage" aria-hidden="true">
          <div className="mcb-panel">
            <div className="mcb-header">
              <span className="mcb-title">catalog.routes.reasoning</span>
              <span className="mcb-badge">{isZh ? '3 节点在线' : '3 providers healthy'}</span>
            </div>

            <div className="mcb-chain">
              <div className="mcb-node is-primary">
                <span className="mcb-dot" />
                <div className="mcb-node-main">
                  <strong>claude-sonnet-4</strong>
                  <small>Anthropic · Primary</small>
                </div>
                <span className="mcb-metric">200k ctx · 180ms</span>
              </div>

              <div className="mcb-node">
                <span className="mcb-dot" />
                <div className="mcb-node-main">
                  <strong>gemini-2.5-pro</strong>
                  <small>Google · Fallback #1</small>
                </div>
                <span className="mcb-metric">1M ctx · 210ms</span>
              </div>

              <div className="mcb-node">
                <span className="mcb-dot" />
                <div className="mcb-node-main">
                  <strong>gpt-4.1-mini</strong>
                  <small>OpenAI · Cost Guard</small>
                </div>
                <span className="mcb-metric">128k ctx · 95ms</span>
              </div>
            </div>
          </div>

          <div className="mcb-pipeline">
            <span>{isZh ? '统一目录' : 'Catalog'}</span>
            <i>→</i>
            <span>{isZh ? '策略路由' : 'Policy Router'}</span>
            <i>→</i>
            <span>{isZh ? '自动降级' : 'Fallback'}</span>
          </div>
        </div>
      </div>
    )
  }

  if (slug === 'secondbrain') {
    return (
      <div
        className="project-visual sb-visual"
        role="img"
        aria-label={isZh ? 'SecondBrain 知识检索示意：笔记向量索引、语义召回与带引用问答' : 'SecondBrain RAG retrieval illustration: note vector index, semantic recall, and grounded QA'}
      >
        <div className="showcase-caption">
          <span>NOTES / HYBRID RAG RETRIEVAL</span>
          <span>{isZh ? '工作流示意' : 'Workflow diagram'}</span>
        </div>

        <div className="sb-stage" aria-hidden="true">
          <div className="sb-query-bar">
            <span className="sb-query-tag">QUERY</span>
            <span className="sb-query-text">
              {isZh ? '长周期 Agent 记忆如何避免上下文漂移？' : 'How to prevent context drift in long-horizon agent memory?'}
            </span>
          </div>

          <div className="sb-hits">
            <div className="sb-hit">
              <div className="sb-hit-top">
                <strong>agent-harness-notes.md</strong>
                <span className="sb-score">0.94</span>
              </div>
              <p>{isZh ? '将任务状态外置为结构化检查点，每次交接前执行确定性契约校验…' : 'Externalize task state into structured checkpoints with deterministic contract verification...'}</p>
            </div>

            <div className="sb-hit">
              <div className="sb-hit-top">
                <strong>rag-chunking-eval.md</strong>
                <span className="sb-score">0.89</span>
              </div>
              <p>{isZh ? '按标题层级切分并保留来源引用，优先召回高密度摘要块与原始片段…' : 'Split by heading hierarchy with source citations, prioritizing dense summary chunks...'}</p>
            </div>
          </div>

          <div className="sb-pipeline">
            <span>{isZh ? '结构化笔记' : 'Notes'}</span>
            <i>→</i>
            <span>{isZh ? '向量索引' : 'Embeddings'}</span>
            <i>→</i>
            <span>{isZh ? '溯源问答' : 'Grounded QA'}</span>
          </div>
        </div>
      </div>
    )
  }

  return <div className="project-visual project-text-cover"><strong>{title}</strong><span>{isZh ? '查看项目详情' : 'Explore the project'}</span></div>
}
