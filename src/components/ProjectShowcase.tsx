import Image from 'next/image'

export const projectBrandAssets: Record<string, { src: string; wide?: boolean }> = {
  clothingrecycler: { src: '/images/projects/clothingrecycler-icon.webp' },
  errorpare: { src: '/images/projects/errorpare-logo.webp', wide: true },
  aitexttool: { src: '/images/projects/aitexttool-icon.webp' },
}

/** Project-specific visuals. Concept illustrations are explicitly distinguished from screenshots. */
export default function ProjectShowcase({ slug, title, isZh }: { slug: string; title: string; isZh: boolean }) {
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

  return <div className="project-visual project-text-cover"><strong>{title}</strong><span>{isZh ? '查看项目详情' : 'Explore the project'}</span></div>
}
