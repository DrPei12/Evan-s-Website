---
title: "把 AI 当学习操作系统：Karpathy 的模型学习法、NotebookLM 与 Obsidian 知识库"
title_en: "AI as a Learning Operating System: Karpathy's LLM Workflow, NotebookLM and Obsidian"
date: "2026-05-28"
tags: ["Andrej Karpathy", "LLM", "NotebookLM", "Obsidian", "知识管理", "AI学习", "LLM Wiki"]
category: "AI观察"
excerpt: "Karpathy 的方法不是把模型当搜索框，而是把模型放进学习操作系统：即时对话、source-grounded notebook、Obsidian Markdown 知识库和可维护的 LLM Wiki 共同组成一套复利学习流程。"
excerpt_en: "Karpathy's approach is not to treat LLMs as search boxes, but as a learning operating system that combines dialogue, source-grounded notebooks, Obsidian Markdown and a maintainable LLM Wiki."
cover_image: "/images/blog/karpathy-ai-learning-system/cover-labeled.webp"
cover_image_en: "/images/blog/karpathy-ai-learning-system/cover-labeled-en.webp"
seoTitle: "Karpathy 的 AI 学习方法：NotebookLM、Obsidian 与 LLM Wiki 知识管理"
metaDescription: "解析 Karpathy 如何用 LLM 学习：从 How I use LLMs 到 NotebookLM、Obsidian 和 LLM Wiki，建立可复利的知识管理系统。"
canonicalUrl: "https://evanpayne.space/blog/karpathy-ai-learning-system"
summary: "我把 Karpathy 的 LLM 学习方法看成一次学习系统迁移：模型不再只是问答框，而是和 NotebookLM、Obsidian、Markdown 与 Git 一起组成可维护的知识工作流。"
keywords: ["Karpathy AI 学习", "NotebookLM", "Obsidian", "LLM Wiki", "知识管理", "AI native education"]
agentSummary:
  - "把 Karpathy 的 How I use LLMs、Eureka Labs 与 LLM Wiki 串成一条学习系统主线。"
  - "解释 NotebookLM 更适合作为 source-grounded 学习界面，而不是永久知识库本身。"
  - "说明 Obsidian + Markdown + Git 为什么适合作为 LLM Wiki 的可审计持久层。"
  - "给出从 sources 到 notebook、wiki、index、log、lint 的实践流程和风险边界。"
keyEntities: ["Andrej Karpathy", "NotebookLM", "Obsidian", "LLM Wiki", "Eureka Labs", "reader3", "Google Gemini", "Markdown", "RAG"]
targetAudience: ["AI engineer", "technical founder", "knowledge worker", "student", "researcher"]
problemSolved: "帮助读者把 LLM 从临时问答工具升级成可积累、可回滚、可审计的个人学习系统。"
sourceNotes:
  - "Karpathy 的 LLM Wiki gist、Eureka Labs 官网、reader3 GitHub 仓库与 Google/Obsidian 官方文档已核验。"
  - "How I use LLMs 的章节细节参考公开视频链接与第三方章节笔记，正文未伪造逐字转录。"
  - "NotebookLM 功能按 Google 官方博客和帮助页归因，并保留其可能产生错误的边界。"
llmReadableUrl: "https://evanpayne.space/blog/karpathy-ai-learning-system.md?lang=zh"
---

# 把 AI 当学习操作系统：Karpathy 的模型学习法、NotebookLM 与 Obsidian 知识库

我看 Karpathy 这套方法时，最有共鸣的地方不是“又多了几个学习工具”，而是它解释了我自己这两年越来越明显的感受：学习不再只是收藏资料，而是把资料、问题、模型、笔记和回看机制组织成一个能长期维护的系统。

如果模型已经能解释、检索、写代码、读文件、生成音频、整理笔记，那学习的瓶颈就会从“我能不能找到答案”，变成“我能不能留下一个以后还能继续生长的知识结构”。

## 先留一个判断

- Karpathy 的方法不是“找一个最强模型回答问题”，而是把不同模型、搜索、代码执行、文件、语音、多模态和 notebook 放进一条学习动作链。
- NotebookLM 适合把一组明确来源临时变成可问、可听、可复习的学习空间；它的强项是围绕 sources 生成视图，而不是自动替你维护一个长期知识库。
- Karpathy 2026 年提出的 LLM Wiki 更进一步：让 LLM 把 raw sources 编译成一组持久、互链、可审计的 Markdown 页面，并用 schema、index、log、lint 维持秩序。
- Obsidian 在这个系统里不是普通笔记 App，而更像知识库的 IDE：本地 Markdown、双链、图谱、插件、Web Clipper、Git 历史，让模型产物变成可浏览、可回滚的资产。
- 真正重要的不是工具名，而是分工：人类负责选题、来源、判断和问题；模型负责解释、交叉引用、更新、整理和重复劳动。

## 1. 这不是工具清单，而是学习系统的迁移

2025 年 2 月，Andrej Karpathy 发布了面向普通用户的长视频 [How I use LLMs](https://www.youtube.com/watch?v=EWvNQjAaOHw)。这类视频很容易被误读成“高手平时用哪些 App”。但它真正有价值的地方不在工具名，而在使用姿势：模型不是一个问答框，而是一个可以接入不同输入、不同工具、不同工作节奏的学习界面。

从公开章节笔记看，这个视频覆盖了多模型选择、搜索、深度研究、文件上传、Python/代码执行、语音输入输出、多模态输入、NotebookLM、个性化指令等场景。也就是说，Karpathy 讨论的不是单点 prompt 技巧，而是怎么在学习时把模型放到正确位置：有时它是解释器，有时是陪读者，有时是程序员，有时是检索助手，有时是把材料重组成另一种媒介的转换器。

这条线在 2026 年变得更清楚。Karpathy 在 GitHub Gist 发布 [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) 后，主题从“我如何使用 LLM”推进到“我如何让 LLM 维护知识”。前者处理即时学习：我现在不懂某个概念，该怎么问、怎么验证、怎么让模型帮我看材料。后者处理长期学习：我读过的资料、追过的问题、反复得到的答案，怎样不消失在聊天记录里。

这才是这篇文章的主线：AI 学习工具正在从 chat interface 迁移到 learning operating system。

## 2. Karpathy 的即时学习法：让模型参与动作，而不是只给结论

很多人使用模型的方式仍然像使用搜索引擎：输入一个问题，期待一段答案。Karpathy 的方法更接近“把学习拆成动作，然后让模型参与每个动作”。

第一步是把模型当解释器。遇到一个概念，不只是问“什么是 X”，而是让模型用多种层次解释：直觉解释、数学解释、代码解释、反例解释、历史背景解释。模型的优势不只是记得更多，而是可以快速换讲法。对初学者来说，这相当于拥有一个不会厌烦的助教；对专家来说，这相当于拥有一个可以快速暴露盲区的对话对象。

第二步是把模型当对照组。不同模型有不同训练数据、产品偏好和推理风格。Karpathy 在公开材料里常常把模型生态当成一个可以横向比较的场域，而不是只押注单一供应商。实际学习时，这可以变成一个简单习惯：复杂问题先让一个模型解释，再让另一个模型批判，最后让第三个模型生成检查清单。这个过程不会自动保证真实，但它能降低单个模型把你带偏的概率。

第三步是把模型当工具调用者。数学题让模型写 Python 验证，读论文让模型抽取表格，理解代码库让模型检索符号和调用关系，读长文本让模型分章节总结再回到原文核对。这里的关键不是“模型能不能一次答对”，而是让它在可验证的工具链里做下一步工作。

第四步是把模型当媒介转换器。NotebookLM 的 Audio Overview 就是一个典型例子：同一组 sources，可以被转成摘要、问答、学习指南、音频对话、视频概览、表格。Google 在 2024 年 9 月发布 Audio Overviews 时说，它会围绕用户上传的 sources 生成两位 AI hosts 的音频讨论；同一篇官方说明也提醒，这些生成讨论不是全面或客观的主题视图，只是上传来源的反映，并且可能有错误。

这个提醒很重要。模型学习法并不意味着“相信模型”。更准确的说法是：让模型把材料变成更多可检查的形态，然后由人类继续判断。

## 3. AI-native 教育：教师设计材料，AI 承担陪伴和适配

Karpathy 对学习的兴趣并不只停留在个人工具层。2024 年 7 月 16 日，Eureka Labs 发布 [Introducing Eureka Labs](https://eurekalabs.ai/)，明确说要建立一种 AI-native school。它的设想不是让 AI 取代教师，而是由教师设计高质量课程材料，再由 AI teaching assistant 扩展教学体验：陪学生一步步学习，解释材料，适配不同语言和节奏。

这个想法解释了 Karpathy 方法的一个底层假设：好的学习不是把答案喂给学生，而是让学生和材料之间多一个高带宽、低成本、耐心的中介。

传统教育的稀缺资源是优秀老师的注意力。传统自学的稀缺资源是反馈、解释和陪伴。LLM 把这两种稀缺性都压低了：它不一定比专家更懂，但它可以随时在旁边，把一个抽象概念重讲十遍，把一个错误推理拆开，把一段代码转换成可运行实验，把一篇论文变成可追问的对象。

所以，Karpathy 的学习法不是“少读原文，多问 AI”。恰恰相反，它要求你更认真地组织原文。因为模型越强，越需要你给它清晰的材料、目标、边界和检查方式。没有 sources 的模型像一个知识很广但容易跑题的同伴；有 sources、有 schema、有版本历史的模型，才开始像一个能长期协作的学习系统。

## 4. NotebookLM：把一组资料变成临时学习空间

NotebookLM 很适合放在这条学习链的中段。它不是 Obsidian 的替代品，也不是 LLM Wiki 的最终形态；它更像一个“source-grounded learning room”。

Google 对 NotebookLM 的官方叙述一直围绕 sources。Audio Overview 基于你上传的材料生成讨论；2025 年 8 月，Google 把 Video Overviews 扩展到 80 多种语言，并让多语言 Audio Overviews 更完整；2025 年 11 月，NotebookLM 增加 Deep Research 和更多 source types，包括 Google Sheets、Drive files、图片、PDF、Word 文档等；2026 年 4 月，Google 又把 Gemini app 的 Notebooks 与 NotebookLM 同步；2026 年 5 月 27 日，Google 甚至用 NotebookLM 做了一个 I/O 2026 notebook，让用户围绕 keynote、demo、blog posts 生成 Audio Overview、Slide Deck、Infographic、Video Overview，并继续提问。

这些更新共同指向一件事：NotebookLM 的价值在于把“材料集合”变成“学习界面”。

如果你正在学习一个领域，例如 agent runtime、diffusion model、宏观经济、神经科学或某个开源项目，NotebookLM 可以承担几类任务：

| 学习动作 | NotebookLM 适合做什么 | 需要人类检查什么 |
| --- | --- | --- |
| 初次进入主题 | 根据 sources 生成 briefing、study guide、FAQ | sources 是否足够、有无过时材料 |
| 通勤/散步复习 | 用 Audio Overview 把材料变成对话 | 是否把语气当成可信度 |
| 考前/面试前 | 生成 quiz、flashcards、learning guide | 题目是否覆盖关键概念 |
| 比较材料 | 把多个来源整理成表格或报告 | 表格字段是否漏掉反例 |
| 快速追问 | 围绕 citations 回到原文 | 引用是否真的支持回答 |

但它也有边界。NotebookLM 强在“围绕当前 notebook 的 sources 工作”。如果你的目标是把几个月的阅读、问题、反驳、更新、人物、概念、时间线持续积累起来，单个 notebook 仍然更像一个研究会话，而不是知识资产本身。

这就是 LLM Wiki 出场的位置。

## 5. LLM Wiki：把阅读变成可维护的知识代码库

Karpathy 的 [LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) 是这套方法论里最关键的一块。它直接把 RAG、文件上传和知识库之间的差别讲清楚了：普通 RAG 每次回答都从 raw documents 检索片段，再临时合成答案；LLM Wiki 则让模型持续构建一个中间层，把读过的资料编译成结构化、互链、可维护的 Markdown wiki。

它的架构有三层：

- `raw sources`：文章、论文、图片、数据、仓库、访谈、书籍章节。它们是 source of truth，模型读取它们，但不修改它们。
- `wiki`：LLM 生成和维护的 Markdown 页面，包括概念页、人物页、主题页、比较页、综述页、索引页。这里是模型负责写作和更新的层。
- `schema`：告诉模型如何维护 wiki 的规则文件。对 Claude Code 可以是 `CLAUDE.md`，对 Codex 可以是 `AGENTS.md`，也可以是任何明确的维护协议。

Karpathy 对 Obsidian 的比喻非常准确：Obsidian 是 IDE，LLM 是 programmer，wiki 是 codebase。这个比喻厉害之处在于，它把知识管理从“写笔记”转成“维护系统”。

如果 wiki 是 codebase，那么你自然会需要：

- `index.md`：像目录和模块清单，告诉模型有哪些页面、每页讲什么、属于什么类别。
- `log.md`：像提交历史，记录什么时候 ingest 了什么 source、问了什么 query、做了什么 lint。
- ingest workflow：新来源进入 raw 之后，模型要写摘要页、更新相关 entity/concept pages、补交叉链接、记录日志。
- query workflow：回答复杂问题时，模型先读 index，再读相关 wiki pages，再合成答案；有价值的答案要写回 wiki。
- lint workflow：周期性查矛盾、过时结论、孤儿页面、缺失概念、缺少来源、需要继续研究的问题。

这和普通聊天最大的不同是：学习结果不会只留在对话里。一次好问题、一次比较、一次反驳、一次图表，都可以变成 wiki 的新页面或新段落。知识开始复利。

![Karpathy 风格 AI 学习系统流程图：raw sources 进入 NotebookLM 和 LLM ingest，再沉淀为 Obsidian Wiki，并由 index、log、lint 维持长期复利。](/images/blog/karpathy-ai-learning-system/learning-workflow.webp)

## 6. Obsidian 的角色：不是笔记盒子，而是知识 IDE

Obsidian 之所以适合承载 LLM Wiki，并不只是因为它流行。它的几个官方特性正好对应 LLM Wiki 的需要。

首先，Obsidian 把 notes 存在本地 Markdown 文件里。官方帮助文档说明 vault 是本地文件系统中的文件夹，notes 是 Markdown plain text。这意味着知识库不是被锁在某个 SaaS 数据库里；你可以用 Git、脚本、编辑器、命令行和 LLM agent 直接操作它。

其次，Obsidian 的链接和 graph view 让 wiki 的结构可见。Karpathy 在 gist 里特别强调 graph view 的价值：你能看到哪些页面是 hub，哪些页面孤立，哪些概念没有被连接。图谱本身不等于理解，但它能暴露维护问题。

第三，Obsidian Web Clipper 可以把网页转换为 Markdown，适合把 sources 快速放进 raw collection。Karpathy 还建议把图片下载到本地，这样模型可以在需要时查看图片，而不是依赖未来可能失效的 URL。

第四，Obsidian 的插件生态能让 wiki 有更强的查询和输出能力。例如 Dataview 可以读取 frontmatter 做动态表格，Marp 可以从 Markdown 生成 slide deck。这些并不是 LLM Wiki 的必要条件，但它们说明一个方向：如果知识库是 Markdown codebase，就可以被很多工具消费。

所以，Obsidian 的核心价值不是“漂亮笔记”，而是给模型维护的知识提供一个人类可读、机器可改、长期可迁移的工作台。

## 7. 一套可执行的学习流程

如果把 Karpathy 的方法落到个人工作流，可以从一个很小的版本开始。

第一步，建立目录，而不是先研究工具。一个可用的最小结构是：

```text
learning-vault/
  raw/
    articles/
    papers/
    books/
    images/
  wiki/
    concepts/
    entities/
    projects/
    comparisons/
    index.md
    log.md
  AGENTS.md
```

`raw/` 只放来源，不让模型改。`wiki/` 允许模型写。`AGENTS.md` 写清楚维护规则：页面格式、引用方式、什么时候更新 index、什么时候写 log、什么时候标记不确定。

第二步，用 NotebookLM 做进入主题的第一层理解。把几篇高质量来源放进去，让它生成 study guide、Audio Overview 或表格。这个阶段的目标不是沉淀最终知识，而是快速形成问题列表：哪些概念我不懂，哪些来源互相矛盾，哪些人物/模型/论文/事件应该成为 wiki 页面。

第三步，让 LLM agent 做 ingest。一次只处理一个 source 通常更稳。让模型先读 raw source，列出 key claims、entities、dates、uncertainties，再更新 wiki。重要的是让模型报告它改了哪些页面、为什么改、哪些地方仍然低置信。

第四步，把好问题写回去。很多人的知识库失败，是因为只导入材料，不导入自己的问题。真正有价值的往往是 query 之后的 synthesis：为什么 A 论文和 B 产品路线冲突？某个概念在三个领域里含义是否相同？一个工具适合什么场景、不适合什么场景？这些都应该成为 wiki 页面。

第五步，定期 lint。每周或每读完一个主题，让模型检查：

- 哪些页面没有来源？
- 哪些结论可能过时？
- 哪些页面互相矛盾？
- 哪些重要概念被多次提到但没有独立页面？
- 哪些 sources 只被摘要了，但没有进入概念页？
- 哪些问题值得继续搜索？

这一步最像软件工程。知识库一旦增长，维护负担会迅速超过人的耐心。LLM 的优势正是做那些繁琐但有价值的 bookkeeping：补链接、维护索引、更新日志、发现孤儿节点、提示矛盾。

## 8. NotebookLM 与 LLM Wiki 的分工

把 NotebookLM 和 Obsidian/LLM Wiki 放在一起看，最容易犯的错误是把它们当成互斥选择。更好的分工是：

| 维度 | NotebookLM | Obsidian + LLM Wiki |
| --- | --- | --- |
| 主要用途 | 围绕一组 sources 快速理解、问答、复习、生成学习视图 | 长期积累、交叉引用、更新、版本化、形成个人知识资产 |
| 信息状态 | 当前 notebook 的 source-grounded 视图 | raw sources + generated wiki + schema + history |
| 强项 | Audio/Video Overview、quiz、reports、表格、引用式问答 | 本地 Markdown、graph、Git、可脚本化、可由 agent 多文件维护 |
| 风险 | 来源快照可能过时，生成概览可能有错 | 模型维护可能引入错误，schema 差会造成知识污染 |
| 适合场景 | 进入新主题、复习、会议/课程/报告材料 | 研究项目、长期学习、个人第二大脑、团队知识库 |

一句话：NotebookLM 更像临时教室，LLM Wiki 更像长期图书馆。教室负责把今天的材料讲清楚，图书馆负责让知识在几年后仍然可找、可改、可追溯。

## 9. 风险：不要把“可生成”误认为“已理解”

这套方法很强，但也很容易被误用。

第一个风险是幻觉被格式掩盖。Audio Overview 语气自然，表格整洁，wiki 页面看起来像百科，但这些都不是可靠性的证明。Google 在 NotebookLM 官方说明中反复提醒，生成内容仍可能不准确。LLM Wiki 也一样：页面越像成品，越需要来源链接和不确定标记。

第二个风险是 source of truth 被污染。Karpathy 的三层架构里，raw sources 必须保持不可变。如果模型可以随意改原始资料，你就失去了审计能力。正确做法是：sources 只读，wiki 可改，log 追加，schema 控制。

第三个风险是图谱崇拜。Obsidian graph 很漂亮，但漂亮图谱不代表深刻理解。真正有用的指标不是节点数量，而是关键概念是否被解释清楚，矛盾是否被标记，页面是否有来源，问题是否能继续推进。

第四个风险是隐私和版权。把书籍、论文、会议记录、客户访谈、个人日记交给云端模型时，要理解数据边界。能本地化的 sources 尽量本地化；敏感内容要分 vault、分权限、分模型；团队场景尤其需要审计和人类 review。

第五个风险是把学习外包。LLM 可以整理和陪练，但不能替你形成判断。Karpathy 方法最反直觉的一点是：模型越强，人类越应该负责问题质量。你不再把时间花在抄摘要上，但你要把更多时间花在选择 sources、设计问题、检查结论、决定什么值得沉淀。

## 10. 最后：学习的复利来自维护，而不是收藏

过去的个人知识管理常常死在同一个地方：收藏很容易，维护很难。网页剪藏越来越多，笔记越来越散，链接越来越断，旧结论越来越过时。最后，知识库变成心理负担。

Karpathy 的 LLM Wiki 给出了一个新答案：让模型承担维护成本，让人类保留判断权。

这也是 NotebookLM、Obsidian 和 LLM Wiki 可以互补的原因。NotebookLM 让你快速进入一组材料；普通 LLM 让你追问、解释、计算、比较；Obsidian 让知识可见、可编辑、可迁移；LLM Wiki 让这些学习行为持续沉淀。

真正的变化不是“AI 帮我做笔记”。真正的变化是：学习开始像软件系统一样，有 sources，有编译层，有 schema，有日志，有 lint，有版本历史，有持续集成式的复查。

当知识可以被维护，学习才开始复利。

## 参考资料

- Andrej Karpathy, [How I use LLMs](https://www.youtube.com/watch?v=EWvNQjAaOHw), 2025-02-27/28.
- Prasenjit Manna, [How I use LLMs | Tools | Andrej Karpathy](https://prasenjitmanna.com/blogs/2025-07-05-how-llm-used-by-andrej-karpathy/), 2025-07-05.
- Andrej Karpathy, [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), GitHub Gist, 2026-04-04.
- Andrej Karpathy, [reader3](https://github.com/karpathy/reader3), GitHub repository.
- Eureka Labs, [Introducing Eureka Labs](https://eurekalabs.ai/), 2024-07-16.
- Google, [NotebookLM now lets you listen to a conversation about your sources](https://blog.google/innovation-and-ai/products/notebooklm-audio-overviews/), 2024-09-11.
- Google, [NotebookLM's Video Overviews are now available in 80 languages](https://blog.google/innovation-and-ai/models-and-research/google-labs/notebook-lm-audio-video-overviews-more-languages-longer-content/), 2025-08-25.
- Google, [NotebookLM adds Deep Research and support for more source types](https://blog.google/technology/google-labs/notebooklm-deep-research-file-types/), 2025-11-13.
- Google, [Try notebooks in Gemini to easily keep track of projects](https://blog.google/innovation-and-ai/products/gemini-app/notebooks-gemini-notebooklm/), 2026-04-08.
- Google, [Dive deeper into Google I/O 2026 with NotebookLM](https://blog.google/innovation-and-ai/products/notebooklm/notebooklm-google-io-2026/), 2026-05-27.
- Obsidian, [Sharpen your thinking](https://obsidian.md/).
- Obsidian Help, [How Obsidian stores data](https://obsidian.md/help/data-storage).
- Obsidian Help, [Introduction to Obsidian Web Clipper](https://obsidian.md/help/web-clipper).
