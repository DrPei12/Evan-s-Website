# 个人网站长期增长系统：第 1-4 周执行方案

本文档把个人网站增长目标落到可执行的技术 SEO、AI Search / Agent 可发现性、内容结构和外部分发动作上。目标不是短期刷流量，而是让网站逐步成为稳定、可引用、可抓取、可复盘的个人知识节点。

## 当前基线

已具备：

- 独立域名：`https://evanpayne.space`
- 独立文章 URL：`/blog/{slug}`
- RSS：`/rss.xml`，默认中文全文，支持 `?lang=zh` 和 `?lang=en`
- Agent Markdown：`/blog/{slug}.md?lang=zh`
- llms.txt：`/llms.txt`
- sitemap：`/sitemap.xml`
- robots：`/robots.txt`
- 结构化数据：站点级 `WebSite`、作者 `Person`、文章 `BlogPosting`、面包屑 `BreadcrumbList`、专题/归档 `CollectionPage`
- 知识架构页：`/topics`、`/archive`、`/author/evan-payne`

当前优先级：

1. 保证爬虫、AI Search、阅读器可以稳定读取内容。
2. 让每篇文章具备明确标题、摘要、作者、发布时间、更新时间、canonical、Markdown、结构化数据。
3. 建立专题页和内链，把零散 blog 组织成长期知识图谱。
4. 开始搜索平台接入、索引提交、外部分发和复盘机制。

## 第 1 周：技术可抓取性与订阅基础

目标：让搜索引擎、AI Search、Agent 和 RSS 阅读器能稳定发现、抓取、解析网站内容。

### P0 任务

- 验证 `/robots.txt` 返回 200，包含 sitemap，阻止 `/admin`、管理 API 和 GitHub proxy。
- 验证 `/sitemap.xml` 返回 200，覆盖首页、博客列表、文章、标签、专题、归档、作者页、项目页。
- 验证 `/rss.xml` 返回 `application/rss+xml; charset=utf-8`，默认 `zh-CN`，每篇文章包含 `content:encoded` 中文全文。
- 验证 `/llms.txt` 返回 `text/markdown; charset=utf-8`，列出站点核心入口、专题、推荐文章和 Markdown 链接。
- 验证 `/blog/{slug}.md?lang=zh` 返回 `text/markdown; charset=utf-8`，有 canonical Link header，并设置 `X-Robots-Tag: noindex, follow`。
- 验证文章页 `<head>` 自动发现 RSS 和 Markdown alternate。

验收标准：

- `npm run lint` 通过。
- `npm test` 通过。
- `npm run build` 通过。
- 本地 HTTP smoke test 覆盖 `/robots.txt`、`/sitemap.xml`、`/llms.txt`、`/rss.xml`、文章 HTML、文章 Markdown。
- Folo 订阅 `/rss.xml` 或 `/rss.xml?lang=zh` 后，文章详情区展示中文全文，而不是英文摘要。

工具：

- Next.js metadata routes
- Node fetch smoke test
- Folo
- RSS validator
- Google Rich Results Test

### 当前 robots 策略

保守策略：允许搜索和用户触发型抓取，阻止训练型抓取。

```txt
User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin/
Disallow: /api/github

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Google-Extended
Disallow: /

Sitemap: https://evanpayne.space/sitemap.xml
Host: https://evanpayne.space
```

判断逻辑：

- 搜索型 / 用户触发型 bot 有利于 ChatGPT Search、Claude Search、Perplexity、浏览器 Agent 和研究 Agent 检索引用。
- 训练型 bot 会增加模型训练曝光，但对作者可控引用和短期搜索发现帮助较弱；当前先阻止，后续按个人授权策略复盘。

## 第 2 周：结构化数据、页面语义和 AI 可读层

目标：让搜索引擎和 LLM 能明确理解作者、文章、专题、更新时间、引用方式和内容边界。

### P0 任务

- 每篇文章保留 `BlogPosting` JSON-LD。
- 每篇文章保留 canonical URL。
- 每篇文章暴露 `text/markdown` alternate：`/blog/{slug}.md?lang=zh`。
- 作者页暴露 `Person` JSON-LD，并作为所有文章 author/publisher 的 `@id`。
- 专题页和归档页使用 `CollectionPage` JSON-LD，把文章组织成主题集合。
- `llms.txt` 保持短、清晰、稳定，优先列出核心专题和最新推荐文章。

验收标准：

- Google Rich Results Test 能识别文章页中的 `BlogPosting`。
- 文章 HTML 中存在 `BlogPosting`、`BreadcrumbList`、canonical、Markdown alternate。
- `/llms.txt` 中每篇推荐文章都有 canonical URL、Markdown URL、摘要和标签。
- `/topics/{topic}` 页面至少包含该专题下的文章列表和 Markdown 链接。

### BlogPosting JSON-LD 模板

```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "@id": "https://evanpayne.space/blog/example-slug#article",
  "headline": "文章标题",
  "description": "文章摘要",
  "datePublished": "2026-05-17",
  "dateModified": "2026-05-18T00:00:00.000Z",
  "url": "https://evanpayne.space/blog/example-slug",
  "image": "https://evanpayne.space/images/blog/example/cover.webp",
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://evanpayne.space/blog/example-slug"
  },
  "author": {
    "@type": "Person",
    "@id": "https://evanpayne.space/author/evan-payne#person",
    "name": "Evan Payne"
  },
  "publisher": {
    "@type": "Person",
    "@id": "https://evanpayne.space/author/evan-payne#person",
    "name": "Evan Payne"
  },
  "isPartOf": {
    "@id": "https://evanpayne.space#website"
  },
  "articleSection": "AI Observations",
  "keywords": "AI Agents, RAG, Developer Tools",
  "inLanguage": "zh-CN"
}
```

## 第 3 周：内容重构与专题增长

目标：把已有 blog 从“时间流”改造成“可搜索、可引用、可持续更新”的知识网络。

### P0 任务

- 选出 10 篇核心文章作为第一批支柱文章。
- 每篇支柱文章补齐：
  - 明确搜索意图
  - 一个定义段
  - 3-6 个可被引用的小标题
  - 1 个结论段
  - 3-5 个站内相关文章链接
  - 1 个 Markdown/Agent 友好摘要
- 为每个专题页补充 80-150 字专题说明，说明这个 topic 解决什么问题。
- 为旧文章增加“延伸阅读”内链，优先连到专题页和支柱文章。

验收标准：

- 每个核心 topic 至少有 2 篇文章。
- 每篇支柱文章至少有 3 个内部链接。
- 每篇支柱文章标题覆盖一个清晰长尾关键词。
- 搜索控制台开始出现展示量和查询词。

### 标题优化示例

原始标题：

```txt
AI Alchemy: When Companies Turn Employees into Skills
```

中文搜索版：

```txt
AI 炼丹是什么意思：当公司把员工经验沉淀成 AI Skill
```

AI Search 友好版：

```txt
AI Skill 如何改变劳动关系：从知识沉淀到员工数字分身
```

结构建议：

- H1：一句话表达主题和搜索意图。
- H2：用定义、原因、对比、案例、风险、方法、结论组织。
- 摘要：先给结论，再解释背景。
- 小标题避免文学化，优先回答可被搜索的问题。

## 第 4 周：搜索平台接入与外部分发

目标：让搜索引擎知道网站存在，让外部社区开始产生引用和回访。

### P0 任务

- Google Search Console：
  - 添加域名资源。
  - 验证 DNS 或 HTML 文件。
  - 提交 `https://evanpayne.space/sitemap.xml`。
  - 对 10 篇支柱文章使用 URL Inspection 请求索引。
- Bing Webmaster Tools：
  - 导入 Google Search Console 或单独验证。
  - 提交 sitemap。
- 百度搜索资源平台：
  - 验证站点。
  - 提交 sitemap。
  - 重点观察中文文章收录。
- 建立每周外部分发节奏：
  - 知乎：发观点型摘要，保留原文链接。
  - 掘金 / CSDN：发技术教程、排障笔记，可全文同步但 canonical 指回原文。
  - V2EX / 即刻：发讨论问题和关键观点，不全文复制。
  - GitHub README / Discussions：把项目文档和文章互链。
  - Reddit / Hacker News / Dev.to / Medium：优先发英文摘要或重写版，不机械翻译。

验收标准：

- 三个搜索平台至少完成 Google 和 Bing 接入。
- sitemap 成功提交，无解析错误。
- 10 篇支柱文章完成手动索引提交。
- 每周至少 3 个外部分发动作。
- 至少记录一次外部平台来源流量。

### 外部分发模板

```md
标题：我写了一篇关于 {主题} 的长文：{文章标题}

一句话结论：
{最重要观点}

适合谁看：
- {人群 1}
- {人群 2}
- {人群 3}

文中主要讨论：
- {要点 1}
- {要点 2}
- {要点 3}

原文：
{canonical URL}

如果你也遇到 {具体场景}，我尤其想听听你的反例或补充。
```

## 每周执行清单

每周固定节奏：

- 周一：查看 GSC/Bing/百度收录、展示、点击、查询词。
- 周二：优化 1 篇旧文章标题、摘要、H2 和内链。
- 周三：发布或完善 1 篇新文章。
- 周四：做 2-3 次外部分发。
- 周五：检查 RSS、llms.txt、sitemap 是否仍然正常。
- 周末：复盘哪些文章值得更新、翻译或扩写。

## 数据指标

基础抓取指标：

- sitemap URL 数量
- 搜索引擎收录数量
- 抓取错误数量
- robots 阻止记录
- RSS 订阅器可读性
- Markdown 入口访问情况

搜索指标：

- Google/Bing/百度展示次数
- 点击次数
- CTR
- 平均排名
- 查询词
- 被收录页面数

AI / Agent 可发现性迹象：

- 文章是否出现在 ChatGPT Search、Perplexity、Claude Search 的答案来源中
- 服务器日志里是否出现搜索型 bot 或用户触发型 bot
- llms.txt、Markdown URL 是否有访问
- 外部问答是否引用 canonical URL

品牌和分发指标：

- 外链数量
- GitHub 引流
- 社交平台点击
- 回访率
- RSS 订阅增长
- 文章被评论、收藏、转发次数

## 长期维护 SOP

每篇新文章发布前：

1. 检查 title、title_en、excerpt、excerpt_en、category、tags、cover_image。
2. 确认 H1 与搜索意图一致。
3. 添加 2-5 个站内链接。
4. 确认图片有本地文件，路径可访问。
5. 打开 HTML 页，检查 canonical、BlogPosting JSON-LD、Markdown alternate。
6. 打开 `.md?lang=zh`，确认 Agent 可读。
7. 打开 RSS，确认文章进入 feed。
8. 发布后提交 URL Inspection。
9. 做 1-3 个外部分发动作。
10. 两周后根据查询词更新标题、摘要或内链。

每月复盘：

- 找出展示高、点击低的文章，优化标题和 meta description。
- 找出点击高、停留短的文章，优化开头和结构。
- 找出搜索词接近但排名低的主题，补一篇卫星文章。
- 找出被外部引用的文章，扩写为支柱文章或英文版。
- 检查 robots、sitemap、RSS、llms.txt 是否仍然正常。
