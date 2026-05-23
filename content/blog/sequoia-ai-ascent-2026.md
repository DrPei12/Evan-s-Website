---
title: "红杉 AI Ascent 2026：从 AGI 叙事到智能体交付工作"
title_en: "Sequoia AI Ascent 2026: From AGI Framing to Agentic Work"
date: "2026-05-23"
tags: ["AI", "Sequoia", "AI Ascent", "Agent", "Software 3.0", "机器人", "AI基础设施"]
category: "AI观察"
excerpt: "长篇复盘红杉 AI Ascent 2026：大会背景、红杉 AGI 与 agent 叙事、Karpathy、OpenAI、Anthropic、DeepMind、NVIDIA、Waymo 以及基础设施创业公司的公开内容。"
excerpt_en: "A long-form Chinese report on Sequoia AI Ascent 2026, covering Sequoia's AGI and agent framing, Karpathy, OpenAI, Anthropic, DeepMind, NVIDIA, Waymo, and AI infrastructure startups."
cover_image: "/images/blog/sequoia-ai-ascent-2026/cover-labeled.webp"
seoTitle: "红杉 AI Ascent 2026：AGI、Agent、Software 3.0 与 AI 基础设施"
metaDescription: "长篇复盘红杉 AI Ascent 2026：AGI 叙事、智能体工作、Software 3.0、Claude Code、机器人、Waymo 与 AI 基础设施。"
canonicalUrl: "https://evanpayne.space/blog/sequoia-ai-ascent-2026"
summary: "本文按公开来源复盘 2026-04-20 红杉 AI Ascent IV，梳理大会主线、嘉宾观点、子议题、时间线和仍需核验的事实边界。"
keywords: ["红杉 AI Ascent 2026", "Sequoia AI Ascent", "AGI", "Agent", "Software 3.0", "Andrej Karpathy", "Claude Code", "AI基础设施"]
agentSummary:
  - "复盘 2026-04-20 在旧金山举办的 Sequoia AI Ascent IV，并记录 Sequoia 官方页面 2026-05-08 发布的会后信息。"
  - "把红杉 2023 Act Two、2024 Act o1、2026 This is AGI 与 AI Ascent 2026 放在同一条叙事线上阅读。"
  - "逐项整理 Andrej Karpathy、Greg Brockman、Boris Cherny、Demis Hassabis、Jim Fan、Dmitri Dolgov、Starcloud、Ricursive、XBOW、ElevenLabs 等公开视频或公开资料。"
  - "区分大会事实、嘉宾观点、会外背景、媒体报道和仍待逐条视频核验的信息。"
  - "正文插入 Sequoia 官方页面图和 Sequoia Capital 官方 YouTube 视频缩略图，并标明来源。"
keyEntities: ["Sequoia Capital", "AI Ascent 2026", "Pat Grady", "Sonya Huang", "Konstantine Buhler", "Andrej Karpathy", "Greg Brockman", "Boris Cherny", "Demis Hassabis", "Jim Fan", "Dmitri Dolgov", "Waymo", "NVIDIA", "Anthropic", "OpenAI", "Google DeepMind", "Starcloud", "Ricursive", "XBOW", "ElevenLabs", "Flapping Airplanes", "Unconventional AI"]
targetAudience: ["AI engineer", "technical founder", "AI product builder", "technology reader", "AI industry observer"]
problemSolved: "帮助读者用一篇中文长文理解 Sequoia AI Ascent 2026 的公开事实、主要议题、来源归因、时间线和事实边界。"
sourceNotes:
  - "ChatGPT GPT-5.5 Pro + 进阶专业生成深度资料草稿，并通过下载链接提供 Markdown 源文件。"
  - "Codex 按 auto-blog-writer 与 technical-blog-writer 流程归档旧文、下载草稿、重组正文、插入真实来源图片、保留核验边界并发布。"
  - "大会时间、地点、届数、参会规模和主办方框架以 Sequoia 官方 AI Ascent 2026 页面为主来源。"
  - "正文图片来自 Sequoia Capital 官方 YouTube 视频缩略图；作为资讯报道配图使用，并保留图源说明。"
llmReadableUrl: "https://evanpayne.space/blog/sequoia-ai-ascent-2026.md?lang=zh"
---
# 红杉 AI Ascent 2026：从 AGI 叙事到智能体交付工作

> 本文基于 Sequoia 官方页面、官方公开视频、嘉宾本人文章、公司官方资料与可信媒体报道整理。文中将大会事实、嘉宾观点、会外背景、媒体报道和待核验信息分开处理；涉及 AGI、商业指标、技术路线和未来预测的内容，均按来源口径呈现。

## 摘要 / 导语

![Sequoia AI Ascent 2026 keynote thumbnail](/images/blog/sequoia-ai-ascent-2026/this-is-agi-keynote.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[This is AGI: Sequoia AI Ascent 2026 Keynote](https://www.youtube.com/watch?v=LRo33rnv6rQ)。*

2026 年 4 月 20 日，Sequoia 在旧金山举办第四届 **AI Ascent**。官方会后页面于 2026 年 5 月 8 日发布，称这届 AI Ascent 是 “AI Ascent IV”，并确认现场聚集了 150 多位 AI 创业者和研究者，嘉宾包括 Google DeepMind CEO Demis Hassabis、Andrej Karpathy、OpenAI 联合创始人兼总裁 Greg Brockman、Anthropic 的 Boris Cherny、Waymo 的 Dmitri Dolgov、NVIDIA Robotics 的 Jim Fan 等人。[S1]

如果只看嘉宾名单，这像是一场 AI 行业高端闭门会议的公开视频合集；但如果把它放回红杉过去三年的 AI 叙事中，它更像是一次阶段性“产业定义”。红杉从 2023 年《Generative AI’s Act Two》开始强调 AI 应用要从模型演示走向 customer-back 的完整工作流；2024 年《Generative AI’s Act o1》把推理、test-time compute、cognitive architecture 和 “Service-as-a-Software” 放到同一框架；2026 年 1 月《2026: This is AGI》则用功能性定义宣称：AGI 的关键不是哲学意义上的“像人”，而是“能把事情搞定”。[S4][S5][S6]

AI Ascent 2026 的重要性就在这里：它不是单点发布会，也不是某家公司产品更新，而是红杉把若干条正在汇合的行业线索——long-horizon agents、agentic coding、Claude Code、OpenAI 的 agentic tools、DeepMind 的科学 AI、NVIDIA 的机器人路线、Waymo 的自动驾驶经验、太空数据中心、AI 设计芯片、自动化安全、语音智能体、数据效率与非常规计算——放在同一个会场中集中展示。

本文的主线是：**红杉试图把 2026 年描述为 AI 从“会说话的模型”进入“能交付工作的执行系统”的年份。** 但这条主线只负责组织材料，不替代材料本身。下文会先重建大会整体背景，再逐项讲述重要演讲、访谈、公开视频和子事件，最后再归纳这些事件合起来说明什么。

---

## 0. 资料边界与阅读说明

### 0.1 已能较高置信确认的事实

- **大会日期与地点**：Sequoia 官方页面确认，AI Ascent 2026 于 2026 年 4 月 20 日在旧金山举办。[S1]
- **大会性质**：Sequoia 称其为第四届 AI Ascent，并称聚集 150 多位 AI 创业者和研究者。[S1]
- **官方会后资料发布时间**：Sequoia 官方《AI Ascent 2026》页面显示发布于 2026 年 5 月 8 日。[S1]
- **官方公开内容渠道**：Sequoia YouTube playlist、Training Data podcast / Apple Podcasts 页面、各公开视频页面和部分嘉宾博客构成主要公开资料池。[S2][S3]
- **红杉前置叙事**：2023 年《Generative AI’s Act Two》、2024 年《Generative AI’s Act o1》、2026 年 1 月《2026: This is AGI》是理解本次大会的前置材料。[S4][S5][S6]
- **Karpathy 会后总结**：Andrej Karpathy 于 2026 年 4 月 30 日发布《Software 3.0, Agentic Engineering, and Jagged Intelligence》，说明这是他在 Sequoia Ascent 2026 fireside chat 的 summary 和 transcript，经 LLM 清理整理。[S7]

### 0.2 需要谨慎处理的材料

- **部分 YouTube 视频的完整 transcript 未能在公开网页中直接核验**。因此，除 Karpathy 有本人会后总结、Sequoia podcast 页面有较完整节目说明、XBOW / Starcloud 早期 Training Data 访谈有 transcript 外，若使用视频简介、搜索摘要、LinkedIn 转述或第三方摘要，本文会明确标注为“公开视频说明 / 公开转述 / 第三方摘要，需二次核验”。
- **“AGI 已经到来”“AGI 已完成 70%-80% / 3/4”**这类说法属于红杉或嘉宾的功能性定义、投资叙事或个人判断，不应直接写成行业共识。
- **融资、ARR、估值、排行榜等商业指标**需区分公司官方公告、投资人文章、媒体报道和二级聚合。本文仅在有来源时引用，并提示口径差异。
- **正文配图只使用真实来源图片或视频缩略图线索**，不使用 AI 生成图。所有图片均保留来源说明，并需遵守平台条款和授权边界。

---

## 1. 总体背景：红杉为什么把 AI Ascent 2026 放在 “AGI / agents / work” 的框架里

### 1.1 事件坐标：AI Ascent IV，不只是年度聚会

Sequoia 官方页面将本届大会称为 **AI Ascent IV**，并在开头写明：2026 年 4 月 20 日，红杉在旧金山举办第四届年度 AI Ascent，现场有 150 多位 AI 创业者和研究者，嘉宾包括 Demis Hassabis、Andrej Karpathy、Greg Brockman、Boris Cherny、Dmitri Dolgov、Jim Fan 等。[S1]

官方页面同时概括了大会横跨的主题：long-horizon agent revolution、robotics endgame、space data centers、data efficiency、neural network science 等。[S1] 这几个短语已经说明，Sequoia 并没有把大会限定为“模型公司大会”，而是把应用、机器人、自动驾驶、基础设施、硬件和科学研究放在同一个叙事空间里。

这正是本文采用“大会整体背景 -> 分环节深度讲述 -> 综合趋势判断”结构的原因。大会本身是红杉搭建的场；每个视频、访谈和子事件是场内材料；最后的行业意义，必须从这些材料之间的相互支撑关系中得出，而不能先有结论再去挑选证据。

### 1.2 红杉的三年叙事：从 Act Two 到 Act o1，再到 “This is AGI”

要理解 AI Ascent 2026，不能只看 2026 年 5 月的官方汇总页。红杉对 AI 的叙事已经连续推进了至少三年。

**2023 年 9 月 20 日，《Generative AI’s Act Two》**提出的核心判断是：第一幕的 generative AI 是 technology-out，即从模型能力出发展示 demo；第二幕应该是 customer-back，即围绕客户问题重构端到端工作流。文章强调，基础模型只是更完整解决方案的一部分，真正的应用层价值在于用户界面、工作流、数据、用户网络和实际业务场景。[S4]

这篇文章还有两个对 2026 年大会很重要的伏笔。第一，红杉当时已经把应用形态从自动补全、初稿生成，推向更高自主程度的 agentic systems。第二，文章提到 L0 到 L5 的 autonomy 分级，表明“自主性”很早就是红杉判断 AI 应用价值的关键维度。[S4]

**2024 年 10 月 9 日，《Generative AI’s Act o1》**把重点转向 reasoning 和 test-time compute。红杉认为，行业从 “thinking fast” 进入 “thinking slow”，模型不再只是即时补全，而是通过 inference-time reasoning 在任务过程中使用更多计算。更重要的是，红杉在这篇文章中系统强调了 **cognitive architecture**：真正有价值的 AI 应用不是“套壳 UI”，而是多模型路由、RAG、向量或图数据库、guardrails、应用逻辑和工作流编排的组合。[S5]

这篇文章还提出 “Service-as-a-Software”：AI 应用的目标不是只替代软件席位，而是进入更大的服务市场，按工作、结果或解决的问题收费。它提到 Sierra 可以按 resolved case 收费，Harvey、Glean、Factory、Abridge、XBOW、Sierra 等则被放入 agentic applications 的样本池。[S5]

**2026 年 1 月 14 日，《2026: This is AGI》**则进一步激进。红杉在文中用功能性定义处理 AGI：AGI 是 “the ability to figure things out”，即把复杂问题搞定的能力，而不是必须先解决意识、人格或哲学定义问题。文章认为 AGI 的三个功能性组成部分是：预训练带来的知识，inference-time compute 带来的推理，以及 long-horizon agents 带来的迭代执行。[S6]

这篇文章尤其重要，因为它把 **long-horizon agents** 放在 2026 年核心位置。红杉提出，两条路径正在推进 long-horizon agents：一条是 reinforcement learning，另一条是 application layer 设计出的 agent harness。文中举到 Manus、Claude Code、Factory 的 Droids 等案例，并引用 METR 关于模型可完成任务时长随时间增加的研究指标。[S6]

因此，AI Ascent 2026 不是突然出现的“AGI 大会”。它更像红杉把前几年的判断集中放到公开舞台上：

- 2023 年：应用必须从客户问题和工作流出发；
- 2024 年：reasoning、test-time compute 和 cognitive architecture 成为新应用结构；
- 2026 年 1 月：long-horizon agents 让 AI 从 “talkers” 变成 “doers”；
- 2026 年 4 月 AI Ascent：把这个判断放到具体人物、公司、产品和技术路线中展开。

### 1.3 大会 keynote：红杉把 “agents” 定义为 2026 年产业关键词

官方页面对 keynote 的摘要给出了红杉三位合伙人的 framing。

Pat Grady 在开场中把 AI 称为“计算革命”，不是 “faster horses”，而是 “cars”。他给创业者的建议被概括为 **MAD**：从客户出发建立 moats、为 affordance 设计产品、利用 diffusion gap。[S1]

Sonya Huang 则直接把 2026 年称为 **year of agents**。在官方页面的概括中，她把 agent 成熟的必要材料分为三类：models、tools 和 harnesses。[S1]

Konstantine Buhler 的 framing 更宏观：他把 cognitive revolution 与 Industrial Revolution 做对照，认为智能的流动、组织和调度，会像工业时代的能量与机器那样改变社会经济结构。[S1]

这三段 framing 构成了大会主线：AI 的下一个阶段不是单纯模型榜单竞赛，而是模型、工具、harness、组织流程和执行环境的组合；创业公司不只是卖软件，而是卖 work、outcome 和能力闭环。

---

## 2. 分环节深度讲述：模型实验室、编程智能体、科学 AI 与 AGI 叙事

### 2.1 Andrej Karpathy：从 vibe coding 到 agentic engineering，Software 3.0 是大会的技术中轴

![Andrej Karpathy AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/karpathy-agentic-engineering.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[Andrej Karpathy: From Vibe Coding to Agentic Engineering](https://www.youtube.com/watch?v=96jN2OCOfLs)。*

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- Karpathy 会后总结：2026 年 4 月 30 日，标题为《Software 3.0, Agentic Engineering, and Jagged Intelligence》。[S7]
- Apple Podcasts / Training Data 页面显示，Karpathy 这一集于 2026 年 4 月 30 日发布，标题为 “Andrej Karpathy: From Vibe Coding to Agentic Engineering”。[S3]
- YouTube 视频链接：`https://www.youtube.com/watch?v=96jN2OCOfLs`。[S2]

Karpathy 的这场对话是整届 AI Ascent 中最适合作为技术中轴的内容。它不是创业公司融资故事，也不是某个模型发布，而是试图给 2026 年的 AI 编程范式命名。

Karpathy 在会后总结中说，2025 年 12 月前后是一个 agentic inflection point。他认为 Claude Code、Codex、Cursor-like agents 等工具在短时间内显著提升，使编程的基本单位从“手写一行行代码”变成“把更大粒度的动作委派给 agent”。[S7]

这引出他对 **Software 3.0** 的定义。按照 Karpathy 的框架：

- **Software 1.0** 是人类手写代码；
- **Software 2.0** 是神经网络权重，即通过训练获得的软件；
- **Software 3.0** 则是 LLM 以 context window 为运行介质，结合 prompt、工具、文档、memory、外部执行环境，在上下文中解释和执行任务。[S7]

这里的关键不是“prompt engineering”这个旧词，而是 **context window as program**。在 Software 3.0 中，程序不再只是磁盘上的代码文件，而是进入模型上下文的任务说明、约束、历史、工具调用记录、验证结果和工作流状态。LLM 像 interpreter 一样在 context 上运行。[S7]

Karpathy 的另一组概念是 **agentic engineering** 与 **vibe coding** 的区分。vibe coding 更接近低摩擦探索：人提出意图，模型补齐实现，人用感觉和结果判断；agentic engineering 则更严肃，需要工程化地设计任务分解、上下文管理、验证机制和反馈循环。换句话说，前者是“让模型帮我写”，后者是“搭一个可被委派、可被检查、可持续迭代的智能体系统”。

他在总结中还提出两个对行业很有解释力的概念：

第一是 **verifiability**。传统软件擅长自动化“你能精确定义的事情”；LLM 和 RL 更擅长自动化“你能验证的事情”。这解释了为什么 coding 是 agent 最先爆发的场景之一：代码天然有测试、编译、运行结果、CI、benchmark 和用户反馈，agent 可以不断尝试并被机器或人类验证。[S7]

第二是 **jagged intelligence**。Karpathy 认为 LLM 能力不是平滑连续的，它在某些维度上极强，在某些维度上又会出现意料之外的短板。能力峰值取决于任务是否可验证、训练中是否受到足够关注，以及系统外部 harness 是否能弥补模型的短板。[S7]

这也是 Karpathy 与红杉 keynote 之间的连接点。Sonya Huang 提到 agent 需要 models、tools 和 harnesses；Karpathy 则进一步解释了为什么 harness 会成为新一代 AI 产品的核心壁垒：模型本身强大但不稳定，真正的工程能力在于把上下文、工具、验证、memory、反馈和用户判断组织成可交付系统。

**小结**：Karpathy 这一节更像整场大会的“技术解释器”。Software 3.0、context window as program、agentic engineering、verifiability、jagged intelligence 五个关键词，是理解其他 coding、security、robotics、science agent 材料的共同语言。

**来源边界**：Karpathy 文章是本人会后整理，可信度高；但它是 summary + transcript 的混合文本，不等同逐字官方 transcript。[S7]

---

### 2.2 Greg Brockman / OpenAI：从算力瓶颈到人类注意力瓶颈

![Greg Brockman AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/greg-brockman-attention-bottleneck.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[OpenAI's Greg Brockman: Why Human Attention Is the New Bottleneck](https://www.youtube.com/watch?v=bBS93A0BeNI)。*

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- Apple Podcasts 页面显示，Greg Brockman 这一集于 2026 年 5 月 1 日发布，标题为 “OpenAI's Greg Brockman: Why Human Attention Is the New Bottleneck”。[S3]
- YouTube 视频链接：`https://www.youtube.com/watch?v=bBS93A0BeNI`。[S2]
- The Next Web 于 2026 年 5 月 1 日报道并分析了 Brockman 关于 “80% code” 的说法。[S12]

Brockman 的发言承接了 OpenAI 一贯的 full-stack 叙事：模型、基础设施、产品、研究和使用反馈共同推进。他在 Sequoia 对话中的节目说明强调三个判断：OpenAI 永远不会有足够的 compute；他个人认为行业已经走到 AGI 的大约 80%；agentic coding tools 从去年 12 月写 20% 代码，发展到现在写 80%；人类注意力正在成为 AI 增强工作中的稀缺资源。[S3]

这一段有两个层次。

第一层是 **compute 仍是前沿实验室的瓶颈**。Brockman 的叙事没有否认 scaling 的重要性，反而强调 frontier labs 对算力的饥饿不会消失。这里与红杉的 agent 叙事并不矛盾：agents 不是替代基础模型 scaling，而是在更强模型和更多 inference-time compute 的基础上，把模型能力转化为长期任务执行。

第二层是 **人类注意力成为新瓶颈**。如果 agentic coding tools 确实能承担越来越多实现细节，人类工程师的主要工作会从写代码转向判断、验收、设定目标、管理上下文、处理例外和承担责任。这正是“从工具到组织”的转变：未来的个人可能不是操作一个 agent，而是管理一组 agent；Brockman 甚至讨论过一种由 100,000 个 agents 构成的组织想象。[S3]

但 “80% code” 需要谨慎处理。The Next Web 指出，这个数字至少有两种不同含义：一种是 AI 生成了 80% 被提交的代码行；另一种是 AI 以某种形式参与了 80% 的 coding 工作，例如 autocomplete、refactoring、生成后人类修改等。Brockman 的表述更接近后者，即“AI 在工作中大量参与”，而非严格可审计的代码行占比。[S12]

**行业意义**：Brockman 的发言强化了大会的一个关键主题：当 agent 能力提升后，瓶颈会从“模型能不能做”转向“人类如何分配注意力、验证结果、设置治理与安全边界”。这与 Karpathy 的 verifiability、Boris Cherny 的 Claude Code workflow、XBOW 的安全 agent 形成同一条线。

**来源边界**：OpenAI 没有在这场会中发布可独立核验的新模型或完整技术论文；“80% 到 AGI”“80% code”属于 Brockman 的现场观点或节目说明中的概括，应作为嘉宾判断处理，不应写成行业共识或公司可审计指标。

---

### 2.3 Boris Cherny / Anthropic：Claude Code 与“编程的印刷机时刻”

![Boris Cherny Claude Code AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/boris-cherny-coding.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[Anthropic's Boris Cherny: Coding's Printing Press Moment](https://www.youtube.com/watch?v=SlGRN8jh2RI)。*

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- Apple Podcasts 页面显示，Boris Cherny 这一集于 2026 年 5 月 5 日发布，标题为 “Anthropic's Boris Cherny: Coding's Printing Press Moment”。[S3]
- YouTube 页面标题显示为 “Anthropic's Boris Cherny: Why Coding Is Solved, and What Comes Next”。[S2]
- Business Insider 于 2026 年 5 月 13 日报道了 Cherny 在 Sequoia 采访中展示的 Claude Code 使用方式。[S14]

Boris Cherny 是 Claude Code 的 creator。Sequoia 的节目说明把这场对话概括得非常激进：Cherny 讨论“no line of code in 2026”、从手机上每天发出大量 PR、coding 对他自己的代码而言已经“effectively solved”，以及未来 Claude Code 本身可能只需要很少的人类代码维护。[S3]

Business Insider 的报道提供了更具体的工作流细节。报道说，Cherny 在 Sequoia 采访中展示了手机上的 Claude Code sessions，通常同时运行 5 到 10 个 sessions，每个 session 里又有多个 agents；他还说晚上会有几千个 sub-agents 做更深层的工作。他提到 `/loops` 和 Routines 这类持久自动化功能：前者可以本地定时运行，后者可以在服务器上运行 recurring tasks。[S14]

这场对话的重要性不在于“人是不是再也不用写代码”这个标题，而在于它把 AI coding 从交互式工具推向 **持续运行的工程系统**：

- 编码不再只发生在 IDE 中，也可以发生在手机上；
- agent 不再只响应一次 prompt，而是持续执行 loop；
- PR、CI 修复、code review、用户反馈聚类等任务可以被拆解为一组 recurring workflows；
- 工程师的身份从实现者转向任务调度者、评审者和系统设计者。

这一点与 Karpathy 的 agentic engineering 高度一致。Claude Code 的关键不只是“模型会写代码”，而是它把模型接入文件系统、版本控制、测试、执行环境和长期任务管理，使代码场景成为 agent 最容易形成闭环的行业之一。

同时，这也解释了红杉为什么把 Claude Code 放入《2026: This is AGI》的 long-horizon agents 示例中。[S6] 对红杉来说，Claude Code 的意义不是代码编辑器，而是一个 agent harness 样本：模型、工具、上下文、权限、循环执行和人类验收被组织到一起。

**行业意义**：Claude Code 代表了 “software labor” 被重新组织的早期形态。如果本文需要一个具体场景来解释 “sell work, not software”，Claude Code 可以和 Factory Droids、OpenAI Codex、XBOW pentesting agent 放在同一组里：它们都不是卖一个按钮，而是让 AI 接管一个可验证工作流程的一部分。

**来源边界**：Cherny 的个人 workflow 不能直接外推为整个软件行业的平均生产方式；Business Insider 也注明 Anthropic 未对其报道发表评论。[S14] 正文写作时应避免把“几千个 sub-agents”写成 Anthropic 官方产品承诺。

---

### 2.4 Demis Hassabis / Google DeepMind：AGI 的“最后一段路”与科学 AI 的合法性

![Demis Hassabis AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/demis-hassabis-agi.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[Demis Hassabis on Building DeepMind, AlphaFold, and the Final Stretch to AGI](https://www.youtube.com/watch?v=AFpeWo1GTeg)。*

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- Apple Podcasts 页面显示，Demis Hassabis 这一集于 2026 年 4 月 30 日发布，标题为 “Demis Hassabis on Building DeepMind, AlphaFold, and the Final Stretch to AGI”。[S3]
- YouTube 标题显示为 “Demis Hassabis: We're Three Quarters of the Way to AGI”。[S2]
- Nobel Prize 官方页面确认，2024 年诺贝尔化学奖一半授予 David Baker，另一半共同授予 Demis Hassabis 和 John Jumper，后两者获奖理由是 protein structure prediction。[S15]

Hassabis 的出场为大会提供了另一种权威性：不是只来自创业公司和模型实验室的商业乐观，而是来自 DeepMind 在科学 AI 中的里程碑。Sequoia 的节目说明称，Hassabis 谈到通向 AGI 的路径、2030 年前后实现 AGI 的可能性、药物发现从十年缩短到数天的信息密度，以及未来一到两年的关键性。[S3]

在这场大会中，Hassabis 的意义不只是“AGI 预测”。他代表的是 DeepMind 一贯的路线：用游戏、强化学习、科学任务和通用模型连接起来。AlphaFold 的成功为“AI 能在高价值科学问题上产生结构性突破”提供了最强案例之一。诺奖官方材料明确说，Hassabis 和 Jumper 的 AlphaFold2 解决的是从氨基酸序列预测蛋白质三维结构这一长期难题，并称 AlphaFold2 已能预测研究者识别出的几乎所有 2 亿种蛋白质结构，且被全球 190 个国家的 200 多万人使用。[S15]

这使 Hassabis 的 AGI 叙事与红杉的 “work” 叙事形成不同角度的呼应。红杉关注 agent 如何进入服务市场和工作流；DeepMind 的科学案例则说明 AI 的高价值任务不只在企业软件，而在 drug discovery、材料、生命科学和基础研究。

**行业意义**：Hassabis 这一节可以作为“AI 从软件生产力进入科学生产力”的桥梁。若 Brockman 和 Cherny 讲的是工程组织的注意力瓶颈，Hassabis 讲的是科学发现的时间尺度可能被压缩。

**来源边界**：“Three quarters of the way to AGI”和“AGI by 2030”属于 Hassabis 在对话中的判断或节目说明概括，不是可实验验证的进度条。本文只把它们处理为嘉宾观点，不写成既成事实。

---

## 3. 分环节深度讲述：从数字智能体到物理世界

### 3.1 Jim Fan / NVIDIA Robotics：机器人是否正在复制 LLM 的扩展路径

![Jim Fan NVIDIA Robotics AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/jim-fan-robotics.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[Robotics' End Game: NVIDIA's Jim Fan](https://www.youtube.com/watch?v=3Y8aq_ofEVs)。*

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- YouTube 视频链接：`https://www.youtube.com/watch?v=3Y8aq_ofEVs`。[S2]
- 公开视频标题 / 搜索摘要显示为 “Robotics’ End Game: Nvidia’s Jim Fan”。[S2]
- 公开转述材料显示，Jim Fan 以 “The Great Parallel” 描述机器人与 LLM 发展路径的相似性，并讨论 VLA、video world models、world action models、EgoScale、DreamDojo、Physical RL 等主题；该部分需以公开视频或完整 transcript 二次核验。[S27]

Jim Fan 的发言把大会从软件 agent 推向机器人。按照公开摘要，他的核心观点是：机器人正在进入 “end game”，其路径与 LLM 的发展存在“伟大平行线”。如果 LLM 的成功来自预训练、推理、RL 和工具化，那么机器人也可能出现类似路线：用世界模型替代语言模型，用 egocentric video 和物理交互数据替代纯文本数据，用 world action models 连接感知和动作，用 simulation 与 physical RL 处理最后一公里。[S27]

这场 talk 的技术关键词值得保留：

- **VLA / Vision-Language-Action**：把视觉、语言和动作连接起来的机器人模型路线。公开摘要称 Jim Fan 讨论了 VLA 的不足，需完整视频核验其具体批评边界。[S27]
- **Video world models**：把视频作为第二种预训练范式，让模型学习物理世界的时空动态。
- **World Action Models / WAM**：不仅预测世界如何变化，还学习动作如何改变世界。
- **EgoScale**：公开摘要称其与大规模人类第一视角视频和机器人 dexterity scaling law 有关，需核验具体数据与论文来源。[S27]
- **DreamDojo**：公开摘要称其为 end-to-end neural physics engine，用于在模拟中扩展 RL；需二次核验。[S27]

这组概念的行业意义在于：机器人不是单纯把 LLM 装进机器身体，而是需要新的数据飞轮、新的模拟环境、新的动作表示和安全验证机制。它与大会中 Waymo 的自动驾驶、Flapping Airplanes 的数据效率、Unconventional AI 的计算效率构成相互补充：AI 进入物理世界后，瓶颈从“语言理解”变成“世界建模、动作学习、数据采集、仿真真实性和安全责任”。

**行业意义**：Jim Fan 的 talk 可以被放在“AI 从屏幕走向物理世界”的第一节。它更偏前沿研究路线，Waymo 则提供已经商业化运行多年的物理世界部署经验。

**来源边界**：由于可访问资料主要是视频标题、公开摘要和社交媒体转述，具体术语、时间码和技术细节必须在后续修订时回看 YouTube 原视频核验。本文将其作为“公开转述的技术线索”，不作为完整 transcript 引用。

---

### 3.2 Waymo / Dmitri Dolgov：自动驾驶是最早进入物理世界的 long-horizon agent 样本之一

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- Apple Podcasts 页面显示，Dmitri Dolgov 这一集于 2026 年 5 月 4 日发布，标题为 “Waymo’s Dmitri Dolgov: Building the World’s Most Experienced Driver”。[S3]
- YouTube 视频链接：`https://www.youtube.com/watch?v=I_0Kuf6Aa2c`。[S2]
- Waymo 于 2026 年 3 月 19 日发布 1.7 亿英里 fully autonomous miles 的安全分析更新；Waymo Safety Impact hub 列出截至 2025 年 12 月的 rider-only miles 与事故率对比。[S16][S17]
- Reuters 于 2026 年 5 月 21 日报道 Waymo 因施工区和积水道路风险进行软件更新、暂停部分 freeway operations，并涉及数千辆 robotaxi 的召回事项。[S18]

Waymo 这场对话提供了大会中最成熟的“物理世界 AI”样本。Sequoia 的节目说明称，Dolgov 回顾了从 DARPA Grand Challenge 到 fully autonomous service 的 20 年路径，Waymo 服务已经进入 11+ 城市，完成 2000 万次 autonomous rides，其中 1000 万次发生在最近 7 个月。节目说明还提到 Waymo Foundation Model 是一个 multimodal world action model，驱动 driver、simulator 和 critic；并提到 Waymo 系统相较人类驾驶者更安全，以及 LiDAR 能识别公交车后方行人脚部返回信号等细节。[S3]

为了避免只引用会场说法，需要把这些判断与 Waymo 自己的安全数据相互校验。Waymo Safety Impact hub 显示，截至 2025 年 12 月，Waymo 累计 170.7M rider-only miles，覆盖洛杉矶、旧金山湾区、凤凰城和奥斯汀等地。Waymo 称其与同区域人类驾驶基准相比，有 92% fewer serious injury or worse crashes、83% fewer airbag deployment crashes、82% fewer injury-causing crashes。[S17]

2026 年 3 月 19 日，Waymo 又发布基于 1.7 亿 fully autonomous miles 的更新分析，称其在严重或致命伤害事故、airbag deployment crash、injury-causing crash 等指标上相比人类驾驶基准显著更低。[S16]

但 Waymo 的材料也必须与后续运营风险一起写。Reuters 2026 年 5 月 21 日报道称，Waymo 因 construction zones 和 flooded roadways 风险进行软件更新，并暂停部分 freeway operations；报道还提到与积水道路有关的 robotaxi 召回问题。[S18]

这并不必然推翻 Waymo 在 AI Ascent 上的叙事，反而使其更有资料价值：自动驾驶是 long-horizon physical agent 的真实压力测试。它已经不是 demo，也不是只在沙盒里跑的机器人；它面对的是城市交通、施工、天气、传感器遮挡、乘客体验、监管、召回和公众安全。

**行业意义**：Waymo 是大会中“agent 已经在物理世界交付服务”的最强案例之一。它说明 long-horizon agent 不是只有网页浏览或写代码，真正高风险、高价值的 agent 需要 sensor stack、world model、simulator、critic、安全评估、运营体系和监管接口共同构成。

**来源边界**：Waymo 的安全数据来自公司自有统计与其定义的 human benchmark，虽然有方法说明，但仍应注明口径。Reuters 报道提供了运营风险和召回边界，适合放在“反例 / 不确定性 / 现实约束”部分。[S16][S17][S18]

---

## 4. 分环节深度讲述：基础设施、芯片、能源与数据效率

### 4.1 Starcloud / Philip Johnston：太空数据中心，把 AI 基础设施搬出地球？

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- YouTube 视频链接：`https://www.youtube.com/watch?v=94b6i5jI1nE`，公开视频标题显示为 “Starcloud’s Philip Johnston: Why the Cheapest Compute Will Be in Space”。[S2]
- Y Combinator 公司页介绍 Starcloud 是 “Data centers in space”，并称其 2025 年 11 月发射 Starcloud-1，搭载 Nvidia H100，成为首个在太空训练 LLM、运行 Gemini 版本的实体；同时称其 2026 年 3 月完成 1.7 亿美元 Series A，成为 YC 历史上最快 unicorn。[S19]
- Reuters 2026 年 3 月 30 日报道称 Starcloud 完成 1.7 亿美元融资、估值 11 亿美元，长期计划建设 88,000 颗卫星的数据中心星座，并与 Nvidia、Amazon、Google 的云部门合作相关项目。[S20]
- Sequoia Training Data 早前 Starcloud 访谈称 Philip Johnston 认为十年内 space 会成为 AI compute infrastructure 的主要位置，并讨论 launch cost、solar power、vacuum heat dissipation 和 terrestrial energy / land constraints。[S21]

Starcloud 是整场大会中最像“疯狂基础设施下注”的案例。它的命题非常直接：如果 AI 计算的长期瓶颈是能源、土地、冷却和电网，那么地球表面未必是数据中心的最终位置。

根据 Y Combinator 页面，Starcloud 的短期目标是为其他卫星提供 GPU compute，长期则是应对 AI 部署带来的快速能源需求。YC 页面还称，Starcloud-1 搭载 Nvidia H100，H100 的能力比此前在太空运行过的 GPU 高 100 倍，并称公司成为第一个在太空训练 LLM、第一个在太空运行 Gemini 版本的实体；Starcloud 计划 2026 年 10 月发射第二颗卫星，发电能力达到第一颗的 100 倍。[S19]

Reuters 的报道把这件事放进更大背景：AI 数据中心正在挤压地面能源和土地资源，空间基础设施因近连续太阳能而吸引投资。报道中，Starcloud 计划 88,000 颗卫星的数据中心星座，使用新融资推进下一代卫星、制造扩张和未来发射合同。Reuters 还报道，Starcloud 与 Nvidia、Amazon、Google 的云部门开展合作，且 CEO Philip Johnston 预计 launch cost 到 2028 或 2029 年足以让太空数据中心与地球数据中心竞争。[S20]

AI Ascent 上的 Starcloud talk 标题是 “Why the Cheapest Compute Will Be in Space”。从公开简介和早前 Sequoia 访谈看，Philip Johnston 的论证大致包含三部分：

1. **能源**：太空太阳能不受大气、昼夜和土地限制，单位面积太阳能更稳定；
2. **冷却**：真空中的 radiative cooling 与地面水冷 / 风冷逻辑不同，散热设计是核心工程问题；
3. **经济性**：只有当发射成本下降到某个阈值，轨道数据中心才可能从概念变成成本优势。[S20][S21]

**行业意义**：Starcloud 代表了红杉大会中“基础设施想象力”的一端。它说明 AI 产业对算力的需求已经把创业叙事推向能源地理学：不是只买更多 GPU，而是重新选择计算发生的位置。

**来源边界**：Starcloud 的长期计划仍高度前瞻。88,000 星座、2028/2029 成本竞争、近万亿美元 CapEx 等属于公司愿景或媒体报道中的规划，不等同已实现能力。本文把“已发射 Starcloud-1”“已融资”“已公布合作”与“十年内主要计算上天”分开处理。

---

### 4.2 Ricursive / Anna Goldie & Azalia Mirhoseini：AI 设计芯片，芯片再训练 AI

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- YouTube 视频链接：`https://www.youtube.com/watch?v=K05Dh-QjM8c`，标题显示为 “AI That Designs Its Own Chips: Ricursive's Anna Goldie and Azalia Mirhoseini”。[S2]
- Sequoia 公司页称 Ricursive builds the AI stack that designs, verifies and closes silicon，并提出从 fabless 到 “designless” 的范式转变。[S22]
- Google DeepMind 于 2024 年 9 月 26 日发布 AlphaChip 介绍，作者为 Anna Goldie 和 Azalia Mirhoseini；文章称 AlphaChip 使用强化学习加速和优化芯片布局，方法已用于 Google 过去几代 TPU 的布局设计。[S23]
- 公开 LinkedIn 转述称两位创始人在 AI Ascent 上讲述 AlphaChip 的故事，并提出三阶段路线：AI-powered design tools -> designless platform for custom silicon -> vertical integration / recursive AI；该部分需回看视频核验。[S28]

Ricursive 的出现，是 AI Ascent 2026 中非常关键的“递归”样本：AI 不只是跑在芯片上，AI 也开始参与设计下一代芯片；下一代芯片再反过来训练更强的 AI。这正是 Ricursive 这个名字的产业寓意。

Sequoia 公司页对 Ricursive 的定义很直接：它构建设计、验证和收敛 silicon 的 AI stack，使模型与芯片在紧密循环中共同演进；它试图实现从 fabless 到 “designless” 的范式转变，即客户只需要选择重要 tradeoffs，Ricursive 交付优化后的、可制造芯片设计。[S22]

这个叙事背后有一个重要历史来源：AlphaChip。Google DeepMind 在 2024 年文章中说，Anna Goldie 和 Azalia Mirhoseini 的 AlphaChip 方法使用强化学习处理 chip floorplanning，把芯片布局视为类似游戏的问题：从空白网格开始，逐个放置电路组件，最终根据布局质量获得 reward；其图神经网络能学习组件互联关系并泛化到其他芯片。DeepMind 称，AlphaChip 能在数小时内生成 superhuman 或 comparable chip layouts，而传统人类工作需要数周或数月；文章还称该方法用于 Google 最近几代 TPU。[S23]

AI Ascent 中 Ricursive 的新意，在于把 AlphaChip 从单一“用 RL 做 floorplanning”的研究成果，推进为一家公司的完整商业路线。公开转述称，Ricursive 的路线不是只做 EDA 工具提效，而是先加速 chip design，再成为 custom silicon 的 “designless” 平台，最后进一步纵向整合自己的芯片和模型。[S28]

这与红杉大会主线高度一致：

- coding agent 让软件生产自动化；
- Ricursive 试图让芯片设计自动化；
- 如果软件、模型和硬件共同进入 agentic loop，AI 基础设施的边界会重新打开。

**行业意义**：Ricursive 可以被放入“AI 基础设施的递归飞轮”板块。它不是单纯半导体公司，也不是单纯 AI 应用，而是试图把 EDA、芯片架构、模型需求和验证系统组织成智能体工作流。

**来源边界**：AlphaChip 的官方影响有 Google DeepMind 资料支持；Ricursive 的三阶段商业路线目前主要来自 Sequoia 公司页和公开社交转述，仍需要完整视频 transcript 进一步核验。另需注意，AlphaChip 相关学术争议与方法学讨论存在，但超出本次大会报道主线；本文涉及“superhuman chip layout”措辞时，均按 DeepMind 官方说法处理，而非独立验证。

---

### 4.3 Flapping Airplanes / Ben & Asher Spector：数据效率作为下一轮 frontier lab 命题

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- YouTube 视频链接：`https://www.youtube.com/watch?v=ZBpY7MEra9w`，公开标题 / 播客聚合页显示为 “Building Frontier AI With 100,000x Less Data: Flapping Airplanes’ Ben and Asher Spector”。[S2]
- Sequoia 于 2026 年 1 月 28 日发布《Partnering With Flapping Airplanes》。[S24]
- GV 于 2026 年 1 月 28 日发布《Better Wings: Why We Invested in Flapping Airplanes》，称该公司反共识地押注 fundamental research 与数据效率，而非单纯扩大集群。[S25]
- Index Ventures 公司页称 Flapping Airplanes 是 devoted to solving the data-efficiency problem 的 foundational AI research lab，创始人为 Aidan Smith、Asher Spector、Ben Spector。[S26]

Flapping Airplanes 在大会中的位置，与 Starcloud、Ricursive、Unconventional AI 构成一组“基础约束重开”的样本。Starcloud 处理能源和地理位置，Ricursive 处理芯片设计，Unconventional 处理计算 substrate，Flapping Airplanes 处理的是 **data efficiency**。

Sequoia 的投资文章重点介绍了团队：Ben Spector 是 Prod 的 founder，Asher Spector 是 Stanford statistics PhD，联合创始人 Aidan Smith 曾在 Neuralink 工作。红杉称他们正在建设 “young person’s AGI lab”，并强调 raw talent 对下一阶段 AI 开发的重要性。[S24]

GV 的文章更直接地解释了投资 thesis：当主流 AI 产业把注意力集中在更大模型、更大数据和更大集群上时，Flapping Airplanes 选择回到基础研究，认为通向真正智能需要新方法，不只是喂入更多数据和算力。GV 称，行业正在用超过人类一生感知量的数据训练模型，但模型仍缺乏真正人类智能的流动性、效率和鲁棒性。[S25]

公开视频标题中的 “100,000x Less Data” 指向一个关键问题：如果搜索、代码等领域的数据相对丰富，机器人、科学、金融、供应链、专业工业流程等领域的数据则可能稀缺。下一代 AI 如果只依赖互联网级数据规模，可能很难进入这些长尾、高价值、数据贫乏领域。

**行业意义**：Flapping Airplanes 不是大会中信息最完整的子事件，但它在结构上很重要。它提醒读者：agent 和 AGI 叙事不只需要更强模型，也需要解决样本效率问题。若不能显著提高数据效率，AI 进入物理世界、科学实验和小样本企业流程时会受到根本限制。

**来源边界**：公开视频具体技术路线、是否涉及 custom VM、重新思考 loss function / gradient descent 等，需要回看视频或获取 transcript；本文只把这些作为后续核验线索。已确认的是：该公司被 Sequoia、GV、Index 等投资方公开定义为面向 data-efficiency problem 的 frontier / foundational AI research lab。[S24][S25][S26]

---

### 4.4 Unconventional AI / Naveen Rao：能源瓶颈与“非常规计算”

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- YouTube 视频链接：`https://www.youtube.com/watch?v=Zw1J5pJJMGw`，公开标题显示为 “Why the Brain Computes 1,000,000x More Efficiently Than A GPU: Unconventional AI’s Naveen Rao”。[S2]
- Unconventional AI 于 2025 年 12 月 8 日发布官方介绍文章，称其目标是 building a new physical substrate for intelligence，以 biology-scale energy efficiency 解决 AI energy bottleneck；同时确认 4.75 亿美元 seed funding 和 45 亿美元估值。[S29]
- a16z 于 2025 年 12 月 8 日发布投资文章，称其共同领投 4.75 亿美元 seed round，并认为 Unconventional 的核心观察是 AI workloads 是 probabilistic，而当前运行它们的芯片不是；文章提到 analog / mixed-signal 设计理论上可能带来 O(1,000x) lower power consumption。[S30]

Unconventional AI 是大会中基础设施想象的另一端：不是把现有 GPU 数据中心搬到太空，而是质疑 GPU / 数字计算是否是长期 AI 计算的最优 substrate。

Unconventional 官方文章的论点可以概括为：未来 AI 的能源瓶颈要求计算效率出现巨大提升；人脑以约 20 瓦运行，说明生物系统在某些维度上有极高能效；神经网络本质上与生物神经系统存在类比，而传统数字计算把概率性、随机性和物理连续性强行离散化为数字抽象，因此可能存在大量低效。[S29]

文章称，Unconventional 要构建能体现类似生物神经元非线性动力学的 silicon circuits，直接利用 silicon 的物理性质运行智能，而不是在数字计算机上模拟这些物理过程。它还明确表示，该公司已获得 4.75 亿美元 seed funding，估值 45 亿美元，投资方包括 Lightspeed、a16z、Sequoia、Lux、DCVC、Future Ventures、Jeff Bezos 等，Naveen Rao 个人也投资 1000 万美元。[S29]

A16z 的解释更适合补充技术背景：AI 模型是概率性的，但 GPU 和数字处理器不是；GPU 把概率分布表示为浮点数组并进行高效数字运算，这非常强大，但仍是一种昂贵抽象。Unconventional 试图用 analog 和 mixed-signal 设计，把概率分布存储或表达在底层物理 substrate 中，而不是只用数字近似。[S30]

**行业意义**：Unconventional AI 与 Starcloud 一起说明，AI Ascent 2026 的基础设施讨论已经远远超出“买多少 GPU”。一个方向是寻找新位置、新能源和新冷却方式；另一个方向是重新设计计算本身。两者都来自同一个压力源：如果 agent、science AI 和 physical AI 真正大规模部署，能源和计算效率会成为产业瓶颈。

**来源边界**：Analog / mixed-signal / physics-based computing 的长期可扩展性并未被本次大会证明。a16z 自身也承认这是“ambitious bet”，并提到 analog computers 过去面临 scaling challenges。[S30] 因此本文把它作为高风险高潜力方向处理，而不是已确定替代 GPU 的路线。

---

## 5. 分环节深度讲述：AI 应用公司如何从工具走向“交付工作”

### 5.1 XBOW / Oege de Moor：自动化黑客与 AI offensive security

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- YouTube 视频链接：`https://www.youtube.com/watch?v=eHsr1Fl2jNA`，公开视频标题为 “Inside the Rise of Autonomous AI Hackers: XBOW’s Oege de Moor”。[S2]
- XBOW 官方于 2026 年 3 月 18 日宣布完成 1.2 亿美元 Series C，估值超过 10 亿美元。[S31]
- Sequoia 早前 Training Data 访谈页有 Oege de Moor 的访谈 transcript，称 XBOW 的 AI offensive security system 能匹配甚至超过顶尖人类 penetration testers，并把 security assessments 从数天缩短到数分钟。[S32]
- Northzone 2026 年 3 月 18 日投资文章称，XBOW 在 2025 年成为 HackerOne global leaderboard 上排名第一的 autonomous penetration tester，之后 HackerOne 将 human 和 machine rankings 分开。[S33]

XBOW 是红杉 “Service-as-a-Software” 叙事中最清晰的安全样本。它不只是给安全团队提供 copilot，而是试图直接执行 penetration testing 工作：发现漏洞、验证 exploitability、生成报告并持续测试。

在 Sequoia 早前 Training Data transcript 中，Oege de Moor 和 Konstantine Buhler 讨论了 AI offensive security 的市场逻辑。Sequoia 摘要称，AI 生成代码增加后，软件数量和潜在漏洞也会增加；攻击者会用 AI 提高攻击效率，防御者则需要自动化 offensive testing。XBOW 的价值在于 continuous testing：不是一年一两次 pentest，而是在每次代码变更后都能测试，帮助团队在上线前修复漏洞。[S32]

AI Ascent 公开视频的标题 “Inside the Rise of Autonomous AI Hackers” 表明大会重点已从“AI 辅助安全”推进到“autonomous AI hackers”。公开视频摘要称，de Moor 解释 XBOW bot 如何只用 black-box access 在 2025 年 8 月成为 HackerOne 第一名，并讨论 autonomous hacking 已经开始赢过人类黑客。[S2]

XBOW 的重要性在于：安全测试具有高 verifiability。漏洞能否被复现、exploit 是否有效、报告是否能修复，这些都能形成相对明确的验证回路。它因此成为 Karpathy 所说“能验证的工作可被自动化”的典型场景。

**行业意义**：XBOW 是 AI Ascent 2026 中“AI 直接交付专业服务”的强案例。它支撑了红杉在《Generative AI’s Act o1》和《2026: This is AGI》中的判断：AI 应用会进入服务市场，按结果或工作收费，而不只是卖软件席位。[S5][S6]

**来源边界**：HackerOne 排名和 XBOW 的具体漏洞案例应继续查验 HackerOne 原始榜单或官方说明。Northzone 与 Sequoia 均是投资相关方，存在正向叙事动机；第三方视频摘要中提到的具体漏洞案例不应在本文中作为唯一证据。

---

### 5.2 ElevenLabs / Mati Staniszewski：语音成为 AI 交互界面，还是智能体工作入口？

**确认日期与来源**：

- Sequoia AI Ascent 现场：2026 年 4 月 20 日。[S1]
- Apple Podcasts 页面显示，Mati Staniszewski 这一集于 2026 年 5 月 8 日发布，标题为 “ElevenLabs’ Mati Staniszewski: How Voice Becomes the Interface for Everything”。[S3]
- YouTube 视频链接：`https://www.youtube.com/watch?v=ZNzYN2jyVTU`。[S2]
- ElevenLabs 官方于 2026 年 2 月 4 日宣布 5 亿美元 Series D，估值 110 亿美元，并称 2025 年 ARR 超过 3.3 亿美元；融资由 Sequoia 领投。[S34]
- ElevenLabs 官网展示其 ElevenAgents、ElevenCreative、ElevenAPI 等产品线，并称 ElevenAgents 可部署 voice / chat agents，支持多语言、低延迟、测试、guardrails、workflows 和 integrations。[S35]

ElevenLabs 这场 talk 与 coding agent、security agent 不同，它聚焦的是 interface。Sequoia 的节目说明称，Mati Staniszewski 讨论 ElevenLabs 如何从 2022 年被低估的 audio AI 切入，早期即开始 monetization，并认为 voice 会成为 agents、robots 和下一代计算的主要界面。节目说明还提到公司规模 just over 400 people 和 over $400M in revenue，以及 emotional intelligence、voice agent vs voice agent 等话题。[S3]

ElevenLabs 官方 2026 年 2 月融资公告提供了更硬的商业背景：公司完成 5 亿美元 Series D，估值 110 亿美元，2025 年 ARR 超过 3.3 亿美元；新资金将重点投入 ElevenAgents，即面向客户体验、销售营销和内部工作流的 voice / conversational AI 平台。公告还提到升级 voice agents 的响应速度和表达能力，并继续投入 emotional conversational models、dubbing 和 audio general intelligence。[S34]

官网产品页进一步说明 ElevenLabs 已经不是单纯 text-to-speech 工具。其 ElevenAgents 可配置、部署和监控 voice / chat agents，支持 70+ languages，并包括 omnichannel agents、analytics、testing、guardrails 和 workflows。这些功能说明，voice AI 正在从生成媒体内容走向 agent 操作界面。[S35]

**行业意义**：ElevenLabs 支撑的是“agent interface”这条线。文本界面对工程师和知识工作者很强，但如果 agent 要进入客服、销售、政府服务、机器人、车载系统、可穿戴设备和家庭场景，语音可能成为更自然的入口。它把 AI 从“屏幕上的助手”推向“环境中的交互层”。

**来源边界**：Apple 节目说明中的 “over $400M in revenue” 仍需进一步确认口径，是 revenue、run-rate revenue 还是 ARR。ElevenLabs 官方融资公告确认 2025 年 ARR 超过 3.3 亿美元，但不等于 2026 年实时收入。[S34]

---

## 6. 总结：这些事件合起来说明什么

### 6.1 红杉真正想强调的不是“AGI 口号”，而是“AI 能交付 work”

如果只看标题，“This is AGI”“Three Quarters of the Way to AGI”“Why Coding Is Solved”很容易被理解为硅谷式高调口号。但把所有环节放在一起看，红杉真正强化的是一个更具体的产业判断：**AI 的商业单位正在从软件席位转向工作结果。**

在这个框架中：

- OpenAI 和 Anthropic 的 coding tools 说明，软件工程是 agent 最先规模化的专业劳动场景之一；
- Karpathy 的 Software 3.0 解释了为什么 context、tools、verification 和 harness 会成为新工程层；
- XBOW 把 agentic work 推向 cybersecurity，直接执行 pentesting；
- ElevenLabs 把 voice 变成 agent 进入人类世界的接口；
- Waymo 证明 autonomous system 已能在物理世界交付服务，但仍需面对安全和运营尾部风险；
- NVIDIA Robotics 把这种物理世界 agent 推向更通用机器人；
- Starcloud、Ricursive、Flapping Airplanes、Unconventional AI 则说明：如果 agent 真正扩张，计算、能源、芯片和数据效率会成为新的产业约束。

这与红杉《2026: This is AGI》中的 “talkers -> doers” 完全一致。[S6]

### 6.2 2026 年的关键不是单一模型突破，而是 agent harness 的系统工程

大会反复出现的关键词不是某个模型名称，而是 **harness**、context、tools、verification、loops、world models、simulator、critic、guardrails、workflows。

这说明应用层的壁垒正在从“谁接入了最强 API”转向“谁能把模型组织成稳定执行系统”。

- Coding agent 需要 repo、tests、CI、code review、版本控制和权限管理；
- Security agent 需要 reconnaissance、exploit validation、false positive 控制和报告生成；
- Voice agent 需要低延迟 turn-taking、情绪表达、业务系统集成和合规 guardrails；
- Autonomous driving 需要 sensor fusion、world model、simulator、critic、安全评估和召回机制；
- Robotics 需要视频世界模型、动作模型、仿真和物理 RL；
- Chip design agent 需要 PPA tradeoffs、verification、EDA flow 和 manufacturing closure。

这就是“主线不能替代材料”的原因：每个领域的 harness 都不同。写作中不能只说“agent 来了”，必须讲清不同场景中 agent 要连接哪些工具、数据、反馈和验证系统。

### 6.3 编程为什么是第一波？因为它最容易验证

Karpathy 的 verifiability 框架可以解释大会中多位嘉宾的共识：coding 是 agent 爆发最早的领域之一，不是因为写代码最简单，而是因为代码最容易形成机器可验证闭环。

代码能被编译、测试、运行、benchmark、review；安全漏洞也能被复现和验证；芯片设计可以用仿真和指标评估；自动驾驶可以用 simulator、closed-loop evaluation 和真实运营数据评估。相比之下，战略咨询、管理判断、复杂谈判等任务的验证延迟更长、反馈更模糊，因此 agent 落地节奏会不同。

这对本文很关键：不要把 coding agent 的速度简单外推到所有行业。红杉的叙事虽然强调 “sell work”，但不同 work 的可验证性、风险、数据密度和责任结构完全不同。

### 6.4 物理世界是下一阶段最大外延，也是最大约束

Jim Fan 和 Waymo 的内容说明：AI 正在从屏幕和代码库走向物理世界。但物理世界 agent 与文本 agent 的难度不在一个数量级。

Waymo 的 20 年路径说明，自动驾驶并不是“模型突然变强”就能完成的任务；它需要长期积累传感器、地图、仿真、运营、安全数据和监管关系。Reuters 5 月 21 日关于 freeway operations 暂停和 flooded roadways 风险的软件更新报道，也提醒读者：现实世界的长尾问题并不会因为模型更大而消失。[S18]

NVIDIA Robotics 的路线则更偏前沿：如果机器人也要复制 LLM 的成功，需要新的数据形式、世界模型、动作模型和仿真系统。这里可能是 AI 下一个最大市场，也可能是最难兑现的市场。

### 6.5 AI 基础设施的边界被重新打开

AI Ascent 2026 的后半组材料显示，红杉已经把 AI 基础设施问题从“GPU 供给”扩展到四个方向：

1. **计算发生在哪里**：Starcloud 把数据中心搬到太空，押注发射成本下降、太空太阳能和辐射散热；
2. **芯片如何被设计**：Ricursive 把 AI 引入 silicon design，使模型和芯片形成递归飞轮；
3. **数据是否足够**：Flapping Airplanes 把 sample efficiency 作为 frontier lab 命题；
4. **计算 substrate 是否要变**：Unconventional AI 试图用 analog / mixed-signal / physics-based computing 解决能源效率瓶颈。

这些方向都不确定，但共同说明一点：当 AI 从聊天、代码、客服扩展到科学、机器人、自动驾驶、企业工作和持续运行 agent，基础设施不再只是云厂商资本开支问题，而会成为创业公司重新切入的深水区。

### 6.6 本次大会的最大行业意义：投资机构版本的 AI 产业地图

AI Ascent 2026 最适合被理解为 **Sequoia 版本的 2026 AI 产业地图**。

这张地图不是中立百科，而是投资机构构建的方向性叙事。它的重点不是“哪家公司赢了”，而是“哪些约束正在松动，哪些新瓶颈正在出现，哪些工作可以被 agent 交付，哪些基础设施必须重建”。

从这个角度看，大会传递出的系统判断是：

- 模型能力仍在推进，但单独模型不等于产品；
- agent 的价值在于长期任务执行，而不是一次回答；
- harness、verification、context 和工具链是应用壁垒；
- coding、安全和部分企业服务会最先被 agent 重构；
- 物理世界是下一阶段核心外延，但安全和运营约束更强；
- 算力、能源、芯片、数据效率和计算 substrate 会成为新的创业入口；
- “AGI”在这里更像一种功能性产业语言：AI 能不能把真实工作做完。

---

## 7. 时间线

| 日期 | 事件 | 来源性质 | 说明 |
|---|---|---|---|
| 2023-09-20 | Sequoia 发布《Generative AI’s Act Two》 | 红杉官方文章 | 提出从 technology-out 走向 customer-back，强调端到端工作流、应用层壁垒和 agentic systems。[S4] |
| 2024-10-09 | Sequoia 发布《Generative AI’s Act o1》 | 红杉官方文章 | 将 reasoning、test-time compute、cognitive architecture、Service-as-a-Software 放入同一框架。[S5] |
| 2024-10-09 | Nobel Prize 官方宣布 2024 年化学奖，Demis Hassabis 与 John Jumper 因 protein structure prediction 共同获得一半奖项 | Nobel 官方 | 为 DeepMind / AlphaFold 在科学 AI 中的地位提供背景。[S15] |
| 2024-09-26 | Google DeepMind 发布 AlphaChip 文章 | Google DeepMind 官方 | 介绍 Anna Goldie 和 Azalia Mirhoseini 的 RL chip floorplanning 方法及其在 TPU 中的应用。[S23] |
| 2025-12-08 | Unconventional AI 发布官方介绍，宣布 4.75 亿美元 seed funding 和 45 亿美元估值 | 公司官方 | 提出 biology-scale energy efficiency、新计算 substrate 和 AI energy bottleneck。[S29] |
| 2026-01-14 | Sequoia 发布《2026: This is AGI》 | 红杉官方文章 | 功能性定义 AGI，强调 long-horizon agents、agent harnesses、selling work。[S6] |
| 2026-01-28 | Sequoia 发布《Partnering With Flapping Airplanes》 | 红杉官方文章 | 介绍 Flapping Airplanes 团队与 “young person’s AGI lab” 叙事。[S24] |
| 2026-02-04 | ElevenLabs 宣布 5 亿美元 Series D，估值 110 亿美元 | 公司官方 | Sequoia 领投，强调 ElevenAgents 和 conversational AI。[S34] |
| 2026-03-18 | XBOW 宣布 1.2 亿美元 Series C，估值超过 10 亿美元 | 公司官方 | 定位为 autonomous offensive security。[S31] |
| 2026-03-19 | Waymo 发布 1.7 亿 fully autonomous miles 安全分析更新 | 公司官方 | 声称相较人类驾驶基准显著降低严重事故、airbag deployment crash 和 injury-causing crash。[S16] |
| 2026-03-30 | Reuters 报道 Starcloud 完成 1.7 亿美元融资，估值 11 亿美元 | 媒体报道 | 报道其 88,000 卫星数据中心星座计划、与 Nvidia/Amazon/Google 合作、2028/2029 成本竞争判断。[S20] |
| 2026-04-20 | Sequoia AI Ascent 2026 在旧金山举办 | 红杉官方 | 第四届 AI Ascent，150+ founders / researchers，多个主题演讲和访谈。[S1] |
| 2026-04-30 | Karpathy 发布会后总结；Training Data 发布 Karpathy / Demis 相关集数 | 嘉宾博客 / 红杉 podcast | Karpathy 系统阐述 Software 3.0、agentic engineering、jagged intelligence；Demis 访谈讨论 AGI、AlphaFold 和科学 AI。[S7][S3] |
| 2026-05-01 | Training Data 发布 Greg Brockman 相关集数；TNW 报道 80% code 说法 | 红杉 podcast / 媒体报道 | 讨论 compute、AGI 进度、agentic coding 和 human attention bottleneck；媒体强调“80% code”口径存在歧义。[S3][S12] |
| 2026-05-04 | Training Data 发布 Waymo / Dmitri Dolgov 相关集数 | 红杉 podcast | 讨论 Waymo 20 年路径、autonomous rides、Waymo Foundation Model 和安全数据。[S3] |
| 2026-05-05 | Training Data 发布 Boris Cherny / Anthropic 相关集数 | 红杉 podcast | 讨论 Claude Code、coding printing press moment、loops 和 agentic workflow。[S3] |
| 2026-05-08 | Sequoia 发布 AI Ascent 2026 官方会后页面；Training Data 发布 ElevenLabs 相关集数 | 红杉官方 | 官方汇总大会；ElevenLabs 访谈讨论 voice as interface、voice agents、公司增长。[S1][S3] |
| 2026-05-13 | Business Insider 报道 Boris Cherny 在 Sequoia 对话中展示的 Claude Code 使用方式 | 媒体报道 | 5-10 sessions、几千个 sub-agents、/loops 和 Routines 等；需注意 Anthropic 未评论。[S14] |
| 2026-05-21 | Reuters 报道 Waymo 暂停部分 freeway operations 并进行软件更新 / 召回 | 媒体报道 | 为自动驾驶物理世界 agent 的风险边界提供后续材料。[S18] |

---

## 8. 视频 / 子资讯来源索引

| 类型 | 标题 / 事件 | 日期 | 链接 | 核心内容 | 来源边界 |
|---|---|---:|---|---|---|
| 大会官方页 | AI Ascent 2026 | 2026-05-08 发布；大会 2026-04-20 | https://sequoiacap.com/article/ai-ascent-2026/ | 大会整体背景、嘉宾名单、keynote framing、主题范围 | 官方会后页面，可信度高；但为红杉叙事口径 |
| 前置文章 | 2026: This is AGI | 2026-01-14 | https://sequoiacap.com/article/2026-this-is-agi/ | AGI 功能性定义、long-horizon agents、agent harness、selling work | 红杉投资叙事；不是行业共识定义 |
| 前置文章 | Generative AI’s Act Two | 2023-09-20 | https://www.sequoiacap.com/article/generative-ai-act-two/ | customer-back、应用层、agentic systems | 红杉官方观点 |
| 前置文章 | Generative AI’s Act o1 | 2024-10-09 | https://www.sequoiacap.com/article/generative-ai-act-o1/ | reasoning、test-time compute、cognitive architecture、Service-as-a-Software | 红杉官方观点 |
| Playlist | Sequoia AI Ascent 2026 YouTube playlist | 2026-05 前后公开 | https://www.youtube.com/playlist?list=PLOhHNjZItNnOkkZThzULo1Ygg7JR6T3MG | 大会公开视频集合 | YouTube 页面可能需手动核对完整标题、发布日期、时长 |
| 视频 | This is AGI: Sequoia AI Ascent 2026 Keynote | 公开视频；大会 2026-04-20 | https://www.youtube.com/watch?v=LRo33rnv6rQ | Pat Grady / Sonya Huang / Konstantine Buhler 对 AI、agents 和认知革命的 framing | 官方视频；建议后续按 transcript 精确摘录 |
| 视频 / 嘉宾博客 | Andrej Karpathy: From Vibe Coding to Agentic Engineering | 2026-04-30 podcast / blog | https://www.youtube.com/watch?v=96jN2OCOfLs；https://karpathy.bearblog.dev/sequoia-ascent-2026/ | Software 3.0、agentic engineering、context window as program、verifiability、jagged intelligence | Karpathy 本人总结可信度高，但并非逐字 transcript |
| 视频 / podcast | OpenAI’s Greg Brockman: Why Human Attention Is the New Bottleneck | 2026-05-01 | https://www.youtube.com/watch?v=bBS93A0BeNI | compute、AGI 进度判断、agentic coding 20%->80%、human attention bottleneck、100,000 agents 组织想象 | 红杉节目说明 + 媒体报道；80% code 需注明口径不清 |
| 视频 / podcast | Anthropic’s Boris Cherny: Coding’s Printing Press Moment / Why Coding Is Solved | 2026-05-05 | https://www.youtube.com/watch?v=SlGRN8jh2RI | Claude Code、no line of code in 2026、phone workflow、loops / Routines | 红杉节目说明 + BI 报道；个人 workflow 不等于行业平均 |
| 视频 / podcast | Demis Hassabis on Building DeepMind, AlphaFold, and the Final Stretch to AGI | 2026-04-30 | https://www.youtube.com/watch?v=AFpeWo1GTeg | AGI by 2030 判断、AlphaFold、scientific discovery | 嘉宾观点；AGI 时间表不是共识 |
| 视频 | Robotics’ End Game: NVIDIA’s Jim Fan | 公开视频；大会 2026-04-20 | https://www.youtube.com/watch?v=3Y8aq_ofEVs | Robotics endgame、world models、world action models、physical RL | 技术细节主要来自公开视频说明 / 社交转述，需回看核验 |
| 视频 / podcast | Waymo’s Dmitri Dolgov: Building the World’s Most Experienced Driver | 2026-05-04 | https://www.youtube.com/watch?v=I_0Kuf6Aa2c | Waymo 20 年路径、autonomous rides、Waymo Foundation Model、safety | 红杉节目说明 + Waymo 官方安全数据 + Reuters 风险边界 |
| 视频 | Starcloud’s Philip Johnston: Why the Cheapest Compute Will Be in Space | 公开视频；大会 2026-04-20 | https://www.youtube.com/watch?v=94b6i5jI1nE | space data centers、solar power、launch cost、radiative cooling、inference | 部分内容来自公司页、Reuters、早前 Sequoia podcast；具体 talk 需核验 |
| 视频 | AI That Designs Its Own Chips: Ricursive’s Anna Goldie and Azalia Mirhoseini | 公开视频；大会 2026-04-20 | https://www.youtube.com/watch?v=K05Dh-QjM8c | AI chip design、AlphaChip 背景、designless silicon | Sequoia 公司页 + DeepMind AlphaChip 官方资料；roadmap 需回看视频 |
| 视频 | Inside the Rise of Autonomous AI Hackers: XBOW’s Oege de Moor | 公开视频；大会 2026-04-20 | https://www.youtube.com/watch?v=eHsr1Fl2jNA | autonomous AI hackers、black-box pentesting、HackerOne 排名、AI security | XBOW / Sequoia / Northzone 有交叉支持；具体漏洞案例需二次核验 |
| 视频 / podcast | ElevenLabs’ Mati Staniszewski: How Voice Becomes the Interface for Everything | 2026-05-08 | https://www.youtube.com/watch?v=ZNzYN2jyVTU | voice AI、voice agents、emotional intelligence、公司增长 | Apple 节目说明 + ElevenLabs 官方融资和产品页；收入口径需核验 |
| 视频 | Building Frontier AI With 100,000x Less Data: Flapping Airplanes’ Ben and Asher Spector | 公开视频；大会 2026-04-20 | https://www.youtube.com/watch?v=ZBpY7MEra9w | data efficiency、frontier AI research lab、100,000x less data | 公司/投资方资料确认研究方向；具体技术路线需回看视频 |
| 视频 | Why the Brain Computes 1,000,000x More Efficiently Than A GPU: Unconventional AI’s Naveen Rao | 公开视频；大会 2026-04-20 | https://www.youtube.com/watch?v=Zw1J5pJJMGw | energy bottleneck、biology-scale efficiency、analog / mixed-signal / physics-based computing | 公司官方 + a16z 投资文章支持基础论点；技术兑现仍高不确定 |

---

## 核验边界与仍待确认的信息

1. **逐条回看 YouTube 视频**：尤其是 Jim Fan、Starcloud、Ricursive、XBOW、Flapping Airplanes、Unconventional AI 等短视频，确认时间码、原话和技术术语。
2. **确认每条 YouTube 视频的准确发布日期和时长**：Apple Podcasts 页面给出部分节目发布日期，但 YouTube 页面具体发布日期需手动核对。
3. **Greg Brockman “80% code” 的口径**：确认是代码行、任务、工作流参与度，还是现场比喻；本文继续保留 TNW 的歧义分析。[S12]
4. **Boris Cherny 的 Claude Code workflow**：确认 `/loops`、Routines、sub-agents 数量是否为产品功能、个人用法还是媒体转述；Business Insider 报道需与视频原文交叉。[S14]
5. **Starcloud 技术细节**：Starcloud-1 是否可独立确认“first LLM in space / Gemini in space”；88,000 星座、AWS Outposts 二次发射、2028/2029 成本竞争等应分别区分“已发生 / 已计划 / 公司预测”。[S19][S20]
6. **Ricursive 产品进展**：区分 AlphaChip 已有研究成果与 Ricursive 商业产品成熟度；确认三阶段路线是否来自视频原话。[S22][S23]
7. **XBOW 排名与漏洞案例**：最好找到 HackerOne 原始排名 / 官方说明；对“Bing Image Search RCE”等具体案例不要只依据第三方摘要。
8. **ElevenLabs 收入口径**：Apple 节目说明称 over $400M in revenue，官方融资公告称 2025 ARR over $330M；这里仍需区分 ARR、run-rate revenue 和实际 revenue。[S3][S34]
9. **Flapping Airplanes 技术路线**：确认是否有公开论文、招聘页面或博客能支持“custom VM / rethink loss / gradient descent”等说法。
10. **Unconventional AI 的 1,000,000x 与 1,000x 口径**：视频标题强调 brain vs GPU 的百万倍效率；a16z 投资文章强调 analog / mixed signal 理论上可能 O(1,000x) lower power。两个数字来自不同语境，不能混用。[S2][S30]

---

## 参考资料

### 红杉官方与公开视频

- **[S1] Sequoia Capital — AI Ascent 2026**，2026-05-08。https://sequoiacap.com/article/ai-ascent-2026/
- **[S2] Sequoia AI Ascent 2026 YouTube Playlist**。https://www.youtube.com/playlist?list=PLOhHNjZItNnOkkZThzULo1Ygg7JR6T3MG
- **[S3] Apple Podcasts — Training Data by Sequoia Capital**。https://podcasts.apple.com/us/podcast/training-data/id1750736528
- **[S4] Sequoia Capital — Generative AI’s Act Two**，2023-09-20。https://www.sequoiacap.com/article/generative-ai-act-two/
- **[S5] Sequoia Capital — Generative AI’s Act o1**，2024-10-09。https://www.sequoiacap.com/article/generative-ai-act-o1/
- **[S6] Sequoia Capital — 2026: This is AGI**，2026-01-14。https://sequoiacap.com/article/2026-this-is-agi/
- **[S7] Andrej Karpathy — Software 3.0, Agentic Engineering, and Jagged Intelligence**，2026-04-30。https://karpathy.bearblog.dev/sequoia-ascent-2026/

### 大会单条视频链接

- **Keynote**：https://www.youtube.com/watch?v=LRo33rnv6rQ
- **Andrej Karpathy**：https://www.youtube.com/watch?v=96jN2OCOfLs
- **Greg Brockman**：https://www.youtube.com/watch?v=bBS93A0BeNI
- **Boris Cherny / Anthropic**：https://www.youtube.com/watch?v=SlGRN8jh2RI
- **Demis Hassabis**：https://www.youtube.com/watch?v=AFpeWo1GTeg
- **Jim Fan / NVIDIA Robotics**：https://www.youtube.com/watch?v=3Y8aq_ofEVs
- **Waymo / Dmitri Dolgov**：https://www.youtube.com/watch?v=I_0Kuf6Aa2c
- **Starcloud**：https://www.youtube.com/watch?v=94b6i5jI1nE
- **Ricursive**：https://www.youtube.com/watch?v=K05Dh-QjM8c
- **XBOW**：https://www.youtube.com/watch?v=eHsr1Fl2jNA
- **ElevenLabs**：https://www.youtube.com/watch?v=ZNzYN2jyVTU
- **Flapping Airplanes**：https://www.youtube.com/watch?v=ZBpY7MEra9w
- **Unconventional AI**：https://www.youtube.com/watch?v=Zw1J5pJJMGw

### 公司、技术与外部报道

- **[S12] The Next Web — Greg Brockman says 80% of OpenAI’s code is now written by AI**，2026-05-01。https://thenextweb.com/news/openai-brockman-80-percent-code-ai-productivity-claim
- **[S14] Business Insider — Claude Code's creator says his setup involves thousands of AI sub-agents doing 'deeper work' overnight**，2026-05-13。https://www.businessinsider.com/anthropic-engineer-claude-boris-cherny-ai-agent-use-overnight-2026-5
- **[S15] Nobel Prize — Press release: The Nobel Prize in Chemistry 2024**，2024-10-09。https://www.nobelprize.org/prizes/chemistry/2024/press-release/
- **[S16] Waymo — New analysis: Waymo is reducing serious crashes and making roads safer**，2026-03-19。https://waymo.com/blog/2026/03/new-analysis-waymo-is-reducing-serious-crashes-and-making-roads-safer/
- **[S17] Waymo — Safety Impact hub**。https://waymo.com/safety/impact/
- **[S18] Reuters — Waymo suspends freeway operations in some US cities amid software update**，2026-05-21。https://www.reuters.com/business/autos-transportation/waymo-suspends-freeway-operations-some-us-cities-amid-software-update-2026-05-21/
- **[S19] Y Combinator — Starcloud: Data centers in space**。https://www.ycombinator.com/companies/starcloud
- **[S20] Reuters — Starcloud reaches $1.1 billion valuation as AI space race heats up**，2026-03-30。https://www.reuters.com/business/retail-consumer/starcloud-reaches-11-billion-valuation-ai-space-race-heats-up-2026-03-30/
- **[S21] Sequoia Training Data — Greetings, Earthlings: Philip Johnston of Starcloud on Data Centers in Space**。https://sequoiacap.com/podcast/greetings-earthlings-philip-johnston-of-starcloud-on-data-centers-in-space/
- **[S22] Sequoia Companies — Ricursive Intelligence**。https://sequoiacap.com/companies/ricursive-intelligence/
- **[S23] Google DeepMind — How AlphaChip transformed computer chip design**，2024-09-26。https://deepmind.google/blog/how-alphachip-transformed-computer-chip-design/
- **[S24] Sequoia Capital — Partnering With Flapping Airplanes**，2026-01-28。https://sequoiacap.com/article/partnering-with-flapping-airplanes/
- **[S25] GV — Better Wings: Why We Invested in Flapping Airplanes**，2026-01-28。https://www.gv.com/news/why-we-invested-in-flapping-airplanes
- **[S26] Index Ventures — Flapping Airplanes**。https://www.indexventures.com/companies/flapping-airplanes/
- **[S27] Jim Fan / NVIDIA Robotics AI Ascent 公开视频与社交转述线索**：https://www.youtube.com/watch?v=3Y8aq_ofEVs
- **[S28] Ricursive AI Ascent 公开转述线索**：https://www.youtube.com/watch?v=K05Dh-QjM8c
- **[S29] Unconventional AI — Introducing Unconventional AI**，2025-12-08。https://unconv.ai/blog/introducing-unconventional-ai/
- **[S30] Andreessen Horowitz — Investing in Unconventional**，2025-12-08。https://a16z.com/announcement/investing-in-unconventional/
- **[S31] XBOW — XBOW Raises $120M to Scale its Autonomous Hacker**，2026-03-18。https://xbow.com/news/xbow-raises-120m-to-scale
- **[S32] Sequoia Training Data — XBOW CEO and GitHub Copilot Creator Oege de Moor: Cracking the Code on Offensive Security With AI**。https://sequoiacap.com/podcast/training-data-oege-de-moor/
- **[S33] Northzone — Partnering with XBOW to scale autonomous offensive security**，2026-03-18。https://northzone.com/insights/partnering-with-xbow-to-scale-autonomous-offensive-security
- **[S34] ElevenLabs — ElevenLabs raises $500M Series D at $11B valuation**，2026-02-04。https://elevenlabs.io/blog/series-d
- **[S35] ElevenLabs 官网 / ElevenAgents 产品信息**。https://elevenlabs.io/
