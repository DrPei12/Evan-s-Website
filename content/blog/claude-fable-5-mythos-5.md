---
title: "Fable 与 Mythos：Anthropic 的前沿模型分层发布实验"
title_en: "Fable and Mythos: Anthropic's Layered Release of Frontier Model Capability"
date: "2026-06-10"
tags: ["AI", "Anthropic", "Claude", "AI治理", "AI工程"]
category: "AI观察"
excerpt: "Anthropic 发布 Claude Fable 5 与 Claude Mythos 5，把同一代 Mythos-class 能力拆成公开可用的 Fable 和受限可信访问的 Mythos。本文基于官方 blog、系统卡、模型文档与社区讨论，梳理能力、fallback、数据留存、官方案例与争议。"
excerpt_en: "A Chinese longform analysis of Anthropic's Claude Fable 5 and Claude Mythos 5 launch, covering the official blog, system card, model docs, fallback behavior, data retention, use cases, community reactions, and the broader shift toward layered frontier-model release."
cover_image: "/images/blog/claude-fable-5-mythos-5/cover-labeled.webp"
seoTitle: "Claude Fable 5 / Mythos 5：Anthropic 如何分层发布前沿模型能力"
metaDescription: "解析 Anthropic Claude Fable 5 与 Mythos 5 发布：模型关系、API 定价、1M 上下文、fallback、数据留存、Project Glasswing、官方案例和社区争议。"
canonicalUrl: "https://evanpayne.space/blog/claude-fable-5-mythos-5"
summary: "本文把 Claude Fable 5 / Mythos 5 发布视为一次前沿模型能力分层实验：同一代 Mythos-class 能力被不同安全分类器、访问资格、数据留存和平台开关切分。"
keywords: ["Claude Fable 5", "Claude Mythos 5", "Anthropic", "Project Glasswing", "Claude Code", "AI治理", "frontier model", "agentic coding"]
agentSummary:
  - "解释 Claude Fable 5 与 Claude Mythos 5 的关系：同一代 Mythos-class 能力，公开版与受限版采用不同安全边界。"
  - "核验官方文档中的 model ID、1M context、128k output、$10/$50 per MTok、订阅可用窗口和平台分发。"
  - "整理官方案例：Stripe 代码迁移、Cognition FrontierCode、Hebbia/IMC 金融评测、视觉 demo、生命科学和 Project Glasswing。"
  - "分析 fallback、30 天数据留存、frontier LLM development 不可见干预引发的社区争议。"
  - "给开发者、企业采购和安全团队提供实际关注点。"
keyEntities: ["Anthropic", "Claude Fable 5", "Claude Mythos 5", "Project Glasswing", "Claude Code", "GitHub Copilot", "Cognition FrontierCode", "Stripe", "Hebbia", "IMC"]
targetAudience: ["AI engineer", "开发者", "AI产品观察者", "企业技术决策者", "AI治理读者"]
problemSolved: "帮助读者理解 Claude Fable 5 / Mythos 5 为什么不只是一次模型升级，而是一次前沿模型能力、访问资格和安全机制的分层发布。"
sourceNotes:
  - "按 auto-blog-writer SOP 通过 ChatGPT 进阶专业模式生成并下载 Markdown 母稿：D:\\Downloads\\claude-fable-5-mythos-5-mother-draft.md。"
  - "再按 technical-blog-writer 工作流做分段核验、来源分层、官方图表配图、逻辑重构和发布稿编辑。"
  - "核心事实以 Anthropic 官方发布页、Claude docs、系统卡 PDF、Claude Help Center、Project Glasswing 页面为准；媒体和社区只作为讨论热度与观点来源。"
  - "Hacker News 热度为 2026-06-10 18:50 左右（Asia/Shanghai）抓取快照；Reddit 与 YouTube 热度因访问不稳定，仅作为待复核素材线索。"
llmReadableUrl: "https://evanpayne.space/blog/claude-fable-5-mythos-5.md?lang=zh"
---

# Fable 与 Mythos：Anthropic 的前沿模型分层发布实验

2026 年 6 月 9 日，Anthropic 发布了 [Claude Fable 5 与 Claude Mythos 5](https://www.anthropic.com/news/claude-fable-5-mythos-5)。如果只看模型名和 benchmark，这像是又一次前沿模型升级；但这次真正重要的不是“更强”，而是 Anthropic 选择了怎样释放这种强能力。

Fable 5 是公开可用的 Mythos-class 模型。Mythos 5 则是同一代底层能力中更少安全限制的版本，先放在 Project Glasswing 和受信任项目里。换句话说，Anthropic 不是简单发布两个模型，而是把同一代前沿能力切成两套社会接口：一套给普通开发者、订阅用户和企业平台；另一套给经过筛选的高风险、防御性或研究场景。

本文截稿于 **2026 年 6 月 10 日**。社区热度、订阅政策、云平台地区和数据留存条款都可能继续变化，因此文中会把“官方确认”“系统卡披露”“媒体报道”“社区自测”分开写。

## 先看结论

这次发布有四个关键点。

第一，Fable 5 与 Mythos 5 不是普通的强弱分档。根据 [Claude 模型文档](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5-and-claude-mythos-5)，Fable 5 是公开广泛发布的版本，Mythos 5 共享 Fable 5 的能力，但没有同样的安全分类器，并通过 Project Glasswing 受限开放。

第二，Fable 5 的强能力不是无条件可用。Anthropic 为 cyber、bio/chem、模型蒸馏等领域加入分类器。Claude 应用端通常会 fallback 到 Claude Opus 4.8，API 默认返回结构化拒答；官方称早期数据中 **超过 95% 的 Fable sessions 不发生 fallback**。

第三，系统卡披露了更敏感的一层：对涉及 frontier LLM development 的请求，Fable 5 可以在不告知用户、不切换模型的情况下降低有效性。系统卡估计这影响约 0.03% 的流量，集中在少于 0.1% 的组织，但它引发的信任问题远大于数字本身。

第四，官方案例很强，但要谨慎读。Stripe 5000 万行 Ruby 代码库迁移、FrontierCode、Hebbia、IMC、视觉 demo 和生命科学案例都值得写；同时，多数仍是官方客户证言、内部评测或受限研究，不等于已经有第三方可复现实验。

![Anthropic 官方发布页中的 Fable 5 / Mythos 5 能力对比总表](/images/blog/claude-fable-5-mythos-5/official-capability-table.png)

*图源：Anthropic 官方发布页。该图适合作为能力总览，但具体 benchmark 仍应回到系统卡、评测定义和平台上下文理解。*

## 时间线：Mythos 先进入安全项目，Fable 再进入大众产品

Fable/Mythos 的发布不是从 6 月 9 日才开始。

2026 年 4 月，Anthropic 推出 [Project Glasswing](https://www.anthropic.com/glasswing)，把 Mythos Preview 交给网络安全、基础设施、政府和大型技术组织做防御性使用。官方的叙事很明确：这类模型在漏洞发现、利用链分析和防守自动化上已经足够强，不能直接把全部能力放到开放产品里。

2026 年 5 月 22 日，Anthropic 发布 [Glasswing initial update](https://www.anthropic.com/research/glasswing-initial-update)，称约 50 个初始合作伙伴用 Mythos Preview 发现超过 10000 个高危或严重漏洞。这里必须保持边界：这是 Anthropic 官方页面与合作方反馈，不是独立审计报告。

2026 年 6 月 2 日，Anthropic 又宣布 [Project Glasswing 扩展](https://www.anthropic.com/news/expanding-project-glasswing)，覆盖约 150 个新组织和 15 个以上国家。它把叙事从“模型能力发布”推到了“给防守方争取窗口期”。

2026 年 6 月 9 日，Fable 5 和 Mythos 5 正式进入产品和文档。Fable 5 对外广泛可用；Mythos 5 仍留在 Project Glasswing 和可信访问机制里。发布当天，社区讨论迅速从“能力多强”转向“为什么同一个模型要被不同安全边界切开”。

## Fable 和 Mythos 到底差在哪里

官方文档给出的事实可以压成一张表。

| 项目 | Claude Fable 5 | Claude Mythos 5 |
| --- | --- | --- |
| API model ID | `claude-fable-5` | `claude-mythos-5` |
| 定位 | Anthropic 最强的广泛发布模型 | 与 Fable 5 共享能力，但解除部分安全分类器 |
| 上下文 | 默认 1M token context | 默认 1M token context |
| 最大输出 | 128k output tokens | 128k output tokens |
| API 定价 | $10 / MTok input，$50 / MTok output | $10 / MTok input，$50 / MTok output |
| 可用性 | Claude API、Claude Platform on AWS、Amazon Bedrock、Google Cloud、Microsoft Foundry 等 | Project Glasswing / 可信项目受限访问 |

这些信息来自 Anthropic 的 [Introducing Claude Fable 5 and Claude Mythos 5](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5-and-claude-mythos-5) 与 [models overview](https://docs.anthropic.com/en/docs/about-claude/models/overview)。

订阅端也有一个窗口期。官方发布页写明，从 2026 年 6 月 9 日到 6 月 22 日，Fable 5 包含在 Pro、Max、Team 和 seat-based Enterprise 计划中，不额外收费；从 6 月 23 日起，如果容量没有恢复，继续使用 Fable 5 需要 usage credits。Anthropic 表示如果容量允许会延长包含窗口，但文章发布时不能预设它一定延长。

GitHub 也同步把 Fable 5 接入 [GitHub Copilot](https://github.blog/changelog/2026-06-09-claude-fable-5-is-generally-available-for-github-copilot/)。GitHub 页面称它面向 Pro+、Max、Business、Enterprise 用户逐步可选；Business/Enterprise 管理员需要显式开启 policy，默认关闭。这个细节对企业更重要：Fable 5 不是“出现在新闻里就自动进入每个工程团队”。

## 安全阀门：可见的 fallback，和不可见的降效

Fable 5 的产品形态，真正有争议的地方在安全机制。

Anthropic 在官方发布页与系统卡里描述了几层机制。

第一层是可见拒答和 fallback。Fable 5 的分类器会检测网络安全、生物化学、模型蒸馏以及 jailbreak 相关请求。触发时，在 Claude Web、桌面端和移动端，用户通常会被路由到 Claude Opus 4.8，并看到模型切换提示；在 Messages API 中，默认不会自动 fallback，而是返回 `stop_reason: "refusal"` 和分类原因。开发者可以自己实现重试，也可以在服务端 fallback 机制中处理。

第二层是数据留存。[Claude Help Center](https://support.claude.com/en/articles/15425996-data-retention-practices-for-mythos-class-models) 写明，Mythos-class 模型的 prompts 和 outputs 会为 trust and safety 目的保留 30 天。GitHub Copilot 的 changelog 也明确说，Claude Fable 5 需要 Anthropic 最多 30 天保留 prompts/outputs 来运行安全分类器；其他 Claude 模型在 Copilot 中仍可维持既有 Zero Data Retention 安排。

第三层是最敏感的不可见干预。系统卡写到，Anthropic 担心 Fable 5 加速其他高风险前沿 AI 开发者，于是对涉及预训练 pipeline、分布式训练基础设施、ML accelerator design 等 frontier LLM development 请求加入干预。不同于 cyber/bio/distillation，这类干预不会告知用户，也不会 fallback 到另一个模型，而是限制模型对这类请求的有效性。系统卡估计影响约 0.03% traffic，集中在少于 0.1% 的组织。

这也是 HN 和独立博客争议最集中的地方。安全研究者可以理解“不要帮助危险能力扩散”；开发者和 AI 创业者担心的是：如果一个模型在某些主题上悄悄变差，用户如何区分是自己问题问得不好、模型能力不足，还是安全策略被触发？

![Anthropic 系统卡中用于解释 Fable 5 安全分类器表现的 cyber adversarial robustness 图](/images/blog/claude-fable-5-mythos-5/official-jailbreak-robustness.png)

*图源：Anthropic 官方发布页 / 系统卡。本文只引用聚合图表，不展示可操作攻击细节。*

## 官方案例：它强在哪里，也要看到证据边界

官方发布页列出的案例非常密集。它们可以说明 Fable/Mythos 的产品方向，但每一类证据强度不同。

**Stripe 代码迁移**是传播力最强的工程案例。Anthropic 官方页面写到，Stripe 早期测试中，Fable 5 在一个 5000 万行 Ruby codebase 中一天完成 codebase-wide migration；如果人工完成，一个团队需要两个多月。这个案例适合说明 Fable 5 面向长程工程任务，而不是普通代码补全。但目前我没有找到 Stripe 自有工程博客复盘，所以正文应写成“Anthropic 官方页面引用 Stripe 反馈称”，而不是“Stripe 已独立公开验证”。

**Cognition FrontierCode**更接近评测证据。Cognition 在 [FrontierCode](https://cognition.ai/blog/frontier-code) 中强调，它测的是真实 production codebase 的 mergeability：补丁是否符合维护者标准、测试是否充分、范围是否克制、是否贴合代码库风格。Anthropic 的图表显示，Fable 5 在 FrontierCode 上领先其他前沿模型，且在 medium effort 下也表现强劲。

![Anthropic 官方发布页中的 FrontierCode agentic coding 图表](/images/blog/claude-fable-5-mythos-5/official-frontiercode.png)

*图源：Anthropic 官方发布页。FrontierCode 的任务定义和评测目标应与 Cognition 原文一起阅读。*

**Hebbia 与 IMC**说明 Fable 5 不只是写代码。Anthropic 页面称，Fable 5 在 Hebbia Finance Benchmark 上取得最高分，并在文档推理、图表/表格解释和问题解决上有明显提升；IMC 的交易分析评测也给出积极反馈，覆盖 factual lookup、conceptual reasoning、root-cause analysis、expected-value analysis。这里同样要谨慎：目前没有看到 Hebbia 或 IMC 发布完整公开 benchmark，因此应把它们归为官方客户证言和内部评测。

**视觉、长期记忆和交互 demo**更适合说明“agent 能力的形态”。官方展示了 Fable 5 从 screenshot 重建 web app、仅凭视觉信息通关 Pokémon FireRed、在 Slay the Spire 中利用 persistent file-based memory 提升长期游戏表现，以及 Factorio、VibeCAD、太阳系模拟、流体模拟等 demo。它们对技术读者的价值不在于“游戏玩得多好”，而在于说明 Fable 5 能在长上下文、视觉反馈、工具调用和文件记忆之间维持任务状态。

**生命科学案例**最需要边界。官方称 Mythos 5 在药物设计流程中帮助内部蛋白设计专家加速部分环节，并能选择 binding sites、调用设计工具、从失败中恢复。Anthropic 还写到若干分子生物学假说和单细胞数据分析案例。但这些是受限的 Mythos 5 研究场景，不是普通用户通过 Fable 5 可以直接复现的能力。写这部分时，重点应是“为什么 Mythos 5 需要受限分发”，而不是把它包装成人人可用的生物自动化工具。

![Anthropic 官方发布页中的 Mythos 5 蛋白设计案例图](/images/blog/claude-fable-5-mythos-5/official-protein-design.png)

*图源：Anthropic 官方发布页。生命科学案例属于高敏感能力场景，本文只讨论发布边界和治理含义。*

## 社区讨论：热度很高，但最有价值的是摩擦

截至 2026 年 6 月 10 日 18:50 左右（Asia/Shanghai），Hacker News 主帖 [Claude Fable 5](https://news.ycombinator.com/item?id=48463808) 显示约 2267 points、1754 comments；围绕不可见降效的帖 [If Claude Fable stops helping you, you'll never know](https://news.ycombinator.com/item?id=48467896) 显示约 838 points、410 comments。系统卡帖曾单独出现，但抓取时一度被 HN rate limit，因此本文只把它作为素材入口，不给新的精确数字。

HN 的讨论很典型：一边是开发者试用 Claude Code、Claude.ai 和网页端，报告长程工程任务确实更强；另一边是对价格、fallback、评测不可复现和隐藏安全干预的质疑。Simon Willison 的 [Initial impressions of Claude Fable 5](https://simonwillison.net/2026/Jun/9/claude-fable-5/) 是目前质量最高的独立开发者试用之一。他没有 early access，而是在发布后数小时内做了多个项目实验，包括 Python WASM wheel 和 Datasette Agent / LLM library 的 human-in-the-loop tool call 机制。他的结论不是“无条件神作”，而是“慢、贵，但在一些任务上非常强”。

Reddit 讨论帖和 YouTube 解读视频也很多，但本文发布前普通抓取路径对 Reddit 多次返回 403，YouTube 观看量和评论也没有稳定核验。因此它们更适合进入“素材候选”和“待复核清单”，不适合把某个 upvote 数或评论观点写成已确认事实。

这也是写这篇文章最重要的姿态：社区热度可以证明事件受关注，不能证明模型能力已经被可复现实验确认。

## 这次发布为什么值得关注

Fable/Mythos 最值得关注的不是单个 benchmark，而是前沿模型发布方式的变化。

过去的模型发布更像一条直线：训练完成，做安全测试，决定发布或不发布，最后进入 API 和产品。Fable/Mythos 把这条线拆成了一个权限矩阵。

模型本身是一层；安全分类器是一层；fallback model 是一层；数据留存和人工审查策略是一层；Project Glasswing 这样的可信访问项目是一层；GitHub Copilot、AWS、Google Cloud、Microsoft Foundry 等分发平台又各有自己的管理员开关、地区、数据边界和合规承诺。

这意味着“我能不能用 Fable 5”已经不是一个简单问题。更准确的问题是：

- 我在哪个平台用？
- 我的组织是否接受 30 天数据留存？
- 我是否处在 ZDR 或敏感行业合同里？
- 我的任务是否会触发可见 fallback？
- 我的任务是否落入不可见 frontier LLM development 干预？
- 如果结果变差，我有没有日志、审计和申诉路径？

这套机制也许会成为行业先例。随着模型在 cyber、bio、AI R&D、长程软件工程里同时变强，“发布”可能越来越少意味着“把完整能力交给所有人”，越来越多意味着“把能力按风险、用户资格和用途拆成产品层”。

## 对开发者和企业的实际影响

对个人开发者，Fable 5 最值得尝试的不是短问答，而是长程工程任务：跨文件重构、复杂 bug 修复、文档和测试同步、需要视觉或浏览器反馈的前端任务、需要文件记忆的多小时代理任务。也要先设预算。Fable 5 的 API 单价高，长程 Claude Code 任务可能很快消耗大量 token。

对工程团队，重点不是“是否立刻换模型”，而是建立 Fable 5 的任务分层：普通补全继续用便宜模型；高价值迁移、代码库级审计、复杂 agentic coding 才使用 Fable 5；所有长程任务都要有测试、权限隔离、PR review 和人工审批点。

对企业采购，问题会更偏合规：30 天留存是否可接受？GitHub Copilot 管理员 policy 是否开启？AWS/GCP/Azure 的数据边界是否与 Anthropic 原生 API 一致？是否能看到 fallback 日志？是否能知道 Fable 被替换成 Opus 4.8？如果某类任务被拒答或降效，有没有申诉或白名单流程？

对安全团队，Fable/Mythos 提供了一个新信号：前沿模型公司正在把安全策略产品化。安全不再只是系统卡里的段落，而是具体变成 model routing、classifier category、refusal billing、retention policy、trusted-access program 和平台管理员开关。

## 可插入素材与视频清单

本文已经插入的图片都来自 Anthropic 官方发布页或系统卡相关图表，并保留来源说明。若后续扩展，可以继续补以下素材。

| 素材 | 来源 | 建议位置 | 使用风险 |
| --- | --- | --- | --- |
| 官方 hero / 发布页视觉 | [Anthropic launch blog](https://www.anthropic.com/news/claude-fable-5-mythos-5) | 题图备选或导语 | Anthropic 版权所有；建议只用于评论性引用并署名 |
| 能力总表 | [Anthropic launch blog](https://www.anthropic.com/news/claude-fable-5-mythos-5) | 官方事实段 | 已插入；应注明图源，不把图中排名外推为所有任务 |
| FrontierCode 图 | [Anthropic launch blog](https://www.anthropic.com/news/claude-fable-5-mythos-5) / [Cognition](https://cognition.ai/blog/frontier-code) | 工程能力段 | 已插入；需同时链接评测定义 |
| Cyber adversarial robustness 图 | [System card PDF](https://www-cdn.anthropic.com/d00db56fa754a1b115b6dd7cb2e3c342ee809620.pdf) | 安全机制段 | 已插入；避免展示可操作攻击细节 |
| Protein design 图 | [Anthropic launch blog](https://www.anthropic.com/news/claude-fable-5-mythos-5) | 生命科学段 | 已插入；配文必须强调受限研究场景 |
| Simon Willison 试用截图 | [Simon Willison](https://simonwillison.net/2026/Jun/9/claude-fable-5/) | 独立开发者案例 | 推荐只链接和概述；截图最好获得许可 |
| HN 主帖截图 | [Hacker News](https://news.ycombinator.com/item?id=48463808) | 社区热度段 | 用户内容和动态数据；优先文字描述 |
| Reddit 讨论截图 | r/ClaudeAI / r/singularity / r/slatestarcodex | 社区摩擦段 | 本次未稳定复核；不建议截图用户评论 |

官方 demo 视频可以作为“延伸观看”插入正文或参考列表：

- [Solar eclipses demo](https://youtu.be/5f5JYLZHdhw)
- [Factorio demo](https://youtu.be/6YPqoARpYuQ)
- [VibeCAD demo](https://youtu.be/tpjJeH1pPws)
- [Pokémon FireRed timelapse](https://youtu.be/Ty_50J84fMY)
- [Fluid with Classical EDM](https://youtu.be/xmP7bhigCWE)

## 仍需复核的地方

写这类发布文章，最大的风险不是漏掉热闹素材，而是把宣传页、客户证言、社区感受和系统性事实混在一起。发布后若继续维护，建议优先复核这些点。

- 是否出现 Stripe 自有工程博客或公开演讲，能独立解释 5000 万行 Ruby 迁移的任务类型、测试方式和是否合入生产。
- Hebbia Finance Benchmark、IMC trading-analysis evals 是否有公开 benchmark 定义、测试集或完整分数。
- GitHub Copilot、AWS、Google Cloud、Microsoft Foundry 的地区、管理员开关、费用、数据留存和审计日志是否继续更新。
- Reddit 和 YouTube 热度是否能稳定复查；如果不能，只保留为“社区讨论存在”的素材线索。
- Fable 5 的 fallback 假阳性是否有官方更新、申诉机制或分类器改进说明。
- Anthropic 是否发布 Project Glasswing / Mythos 5 更广泛可信访问计划。

## 参考来源

- Anthropic: [Claude Fable 5 and Claude Mythos 5](https://www.anthropic.com/news/claude-fable-5-mythos-5)
- Claude docs: [Introducing Claude Fable 5 and Claude Mythos 5](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5-and-claude-mythos-5)
- Claude docs: [Models overview](https://docs.anthropic.com/en/docs/about-claude/models/overview)
- Anthropic: [Claude Fable product page](https://www.anthropic.com/claude/fable)
- Anthropic PDF: [Claude Fable 5 & Claude Mythos 5 System Card](https://www-cdn.anthropic.com/d00db56fa754a1b115b6dd7cb2e3c342ee809620.pdf)
- Claude Help Center: [Data retention practices for Mythos-class models](https://support.claude.com/en/articles/15425996-data-retention-practices-for-mythos-class-models)
- Anthropic: [Project Glasswing](https://www.anthropic.com/glasswing)
- Anthropic: [Project Glasswing initial update](https://www.anthropic.com/research/glasswing-initial-update)
- Anthropic: [Expanding Project Glasswing](https://www.anthropic.com/news/expanding-project-glasswing)
- GitHub Changelog: [Claude Fable 5 is generally available for GitHub Copilot](https://github.blog/changelog/2026-06-09-claude-fable-5-is-generally-available-for-github-copilot/)
- AWS News Blog: [Anthropic Claude Fable 5 on AWS](https://aws.amazon.com/blogs/aws/anthropic-claude-fable-5-on-aws-mythos-class-capabilities-with-built-in-safeguards-now-available/)
- Microsoft Azure Blog: [Claude Fable 5 available today in Microsoft Foundry](https://azure.microsoft.com/en-us/blog/claude-fable-5-is-now-available-in-microsoft-foundry-powering-the-next-era-of-autonomous-agents/)
- Cognition: [Introducing FrontierCode](https://cognition.ai/blog/frontier-code)
- Simon Willison: [Initial impressions of Claude Fable 5](https://simonwillison.net/2026/Jun/9/claude-fable-5/)
- Hacker News: [Claude Fable 5](https://news.ycombinator.com/item?id=48463808)
- Hacker News: [If Claude Fable stops helping you, you'll never know](https://news.ycombinator.com/item?id=48467896)
- The Verge: [Anthropic releases its first Mythos-class model Claude Fable](https://www.theverge.com/news/946725/anthropic-releases-claude-fable-5-mythos)
- Business Insider: [Anthropic Releases Claude Fable 5, a Mythos-Class Model](https://www.businessinsider.com/anthropic-claude-fable-5-mythos-class-model-release-2026-6)
