---
title: "红杉 AI Ascent 2026 长篇报道：Agent、软件 3.0 与 AI 前沿基础设施"
title_en: "Sequoia AI Ascent 2026 Report: Agents, Software 3.0, and Frontier AI Infrastructure"
date: "2026-05-23"
tags: ["AI", "Sequoia", "AI Ascent", "Agent", "Software 3.0", "机器人", "AI基础设施"]
category: "AI观察"
excerpt: "长篇复盘红杉 AI Ascent 2026：大会时间线、红杉对 AI 创业范式的框架输出，以及 Karpathy、OpenAI、Anthropic、DeepMind、NVIDIA、Waymo 等嘉宾公开议题。"
excerpt_en: "A long-form Chinese report on Sequoia AI Ascent 2026, covering the conference timeline, Sequoia's AI founder framework, and public talks from Karpathy, OpenAI, Anthropic, DeepMind, NVIDIA, Waymo, and others."
cover_image: "/images/blog/sequoia-ai-ascent-2026/cover-labeled.webp"
seoTitle: "红杉 AI Ascent 2026：Agent、Software 3.0、机器人与 AI 基础设施"
metaDescription: "长篇复盘红杉 AI Ascent 2026：大会时间线、get MAD、agents 之年、Karpathy、OpenAI、Anthropic、DeepMind、NVIDIA 与 Waymo。"
canonicalUrl: "https://evanpayne.space/blog/sequoia-ai-ascent-2026"
summary: "本文按公开来源复盘 2026-04-20 红杉 AI Ascent IV，并区分大会事实、嘉宾观点、会外背景和未确认信息。"
keywords: ["红杉 AI Ascent 2026", "Sequoia AI Ascent", "Agent", "Software 3.0", "Andrej Karpathy", "Greg Brockman", "Claude Code", "AI基础设施"]
agentSummary:
  - "复盘 2026-04-20 在旧金山举办的 Sequoia AI Ascent IV，并记录官方页面 2026-05-08 发布事实。"
  - "总结 Pat Grady 的 computation revolution / get MAD、Sonya Huang 的 agents 之年，以及 Konstantine Buhler 的 cognitive revolution 框架。"
  - "逐条整理 Karpathy、Greg Brockman、Boris Cherny、Demis Hassabis、Jim Fan、Dmitri Dolgov 等公开视频议题。"
  - "区分大会事实、嘉宾观点、会外 Google DeepMind 背景资料和未找到一手确认的信息。"
  - "正文插入 Sequoia 官方页面图和官方 YouTube 缩略图，并标明来源和使用注意。"
keyEntities: ["Sequoia Capital", "AI Ascent 2026", "Pat Grady", "Sonya Huang", "Konstantine Buhler", "Andrej Karpathy", "Greg Brockman", "Boris Cherny", "Demis Hassabis", "Jim Fan", "Dmitri Dolgov", "Waymo", "NVIDIA", "Anthropic", "OpenAI", "Google DeepMind", "Starcloud", "Ricursive", "XBOW", "ElevenLabs"]
targetAudience: ["AI engineer", "technical founder", "AI product builder", "technology reader", "AI industry observer"]
problemSolved: "帮助读者用一篇中文长文理解 Sequoia AI Ascent 2026 的公开事实、主要议题、视频时间线、来源归因和事实边界。"
sourceNotes:
  - "ChatGPT GPT-5.5 Pro + 进阶专业生成初稿，并通过下载链接提供 Markdown 源文件。"
  - "Codex 按 technical-blog-writer 流程核验官方 Sequoia 页面、官方 YouTube playlist、YouTube 元数据、Karpathy 个人博客和已下载字幕。"
  - "正文中的大会时间、地点、届数、参会规模和主办方框架以 Sequoia 官方页面为主来源。"
  - "正文图片来自 Sequoia 官方页面 OG 图和 Sequoia Capital 官方 YouTube 视频缩略图；发布中仅作资讯报道配图，保留来源说明。"
llmReadableUrl: "https://evanpayne.space/blog/sequoia-ai-ascent-2026.md?lang=zh"
---
# 红杉 AI Ascent 2026 长篇报道：Agent、软件 3.0 与 AI 前沿基础设施

> 本文只汇报可核验公开资讯、会议内容与演讲者观点，不包含个人判断，也不构成投资建议。时间以公开页面、视频上传日期和来源页面标注为准。

## 本文速览

- **2026-04-20**，Sequoia Capital 在旧金山举办第四届 AI Ascent，即 AI Ascent IV。官方页面称，本届聚集了 150 多位 AI 创始人与研究者。
- **2026-05-08**，Sequoia 发布会后官方页面，概括大会主线：AI 是一场 computation revolution；应用层创始人要从客户回推护城河、围绕 affordance 设计，并利用模型能力与企业部署之间的 diffusion gap。
- 官方 YouTube playlist 标题为 **AI Ascent 2026**，公开可见的视频覆盖 keynote、机器人、OpenAI、Google DeepMind、Waymo、Karpathy、太空算力、芯片设计、AI 安全、语音、Anthropic、数据瓶颈和新计算架构等议题。元数据中可见 13 个公开视频、1 个不可用/private 视频。
- 本届大会不是单一产品发布会。它更像是 Sequoia 对 2026 年 AI 创业议题的集中编辑：agents、harnesses、软件 3.0、可验证任务、具身智能、科学发现、算力基础设施和 AI-native company 被放在同一条叙事线上。
- 本文把内容分为四层：大会事实、演讲观点、会外背景、未找到一手确认的信息。尤其是 Google DeepMind 相关内容，Demis Hassabis 的大会访谈可以确认；AlphaEvolve、Gemini Diffusion、Gemini 3.5 等属于会外官方背景，不能直接写成 AI Ascent 现场发布。

![Sequoia AI Ascent 2026 keynote thumbnail](/images/blog/sequoia-ai-ascent-2026/this-is-agi-keynote.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[This is AGI: Sequoia AI Ascent 2026 Keynote](https://www.youtube.com/watch?v=LRo33rnv6rQ)。*

## 事实核验方法

这篇文章的源稿来自 ChatGPT GPT-5.5 Pro + 进阶专业生成的 Markdown 文件，随后按 `technical-blog-writer` 流程重新核验、修缮和发布。核验时采用以下分层：

| 类型 | 定义 | 本文处理方式 |
|---|---|---|
| 大会事实 | Sequoia 官方页面、官方 YouTube playlist、官方视频元数据可确认的信息 | 作为报道主干 |
| 演讲观点 | 嘉宾在视频、播客简介、个人博客或一手帖子中表达的判断 | 明确写作“认为”“主张”“判断”，不写成已证实行业事实 |
| 会外背景 | 相关机构在大会前后发布的官方资料，但未能证明是大会现场发布 | 用于补充上下文，并明确标注为会外资料 |
| 未确认项 | 没有找到官方页面、视频、播客或一手发布支撑的信息 | 明确写作“未找到一手确认” |

主要核验入口包括：[Sequoia 官方 AI Ascent 2026 页面](https://sequoiacap.com/article/ai-ascent-2026/)、[Sequoia Capital 官方 YouTube playlist](https://www.youtube.com/playlist?list=PLOhHNjZItNnOkkZThzULo1Ygg7JR6T3MG)、[Andrej Karpathy 的会后总结](https://karpathy.bearblog.dev/sequoia-ascent-2026/)，以及各视频的公开元数据和已下载字幕。

## 大会概览

| 项目 | 信息 | 来源与可信度 |
|---|---|---|
| 大会名称 | Sequoia AI Ascent 2026 / AI Ascent IV | Sequoia 官方页面，高 |
| 举办日期 | 2026-04-20 | Sequoia 官方页面，高 |
| 举办地点 | 美国旧金山 | Sequoia 官方页面，高 |
| 主办方 | Sequoia Capital | Sequoia 官方页面，高 |
| 届数 | 第四届 | Sequoia 官方页面，高 |
| 参会规模 | 150 多位 AI 创始人与研究者 | Sequoia 官方页面，高 |
| 已确认嘉宾 | Demis Hassabis、Andrej Karpathy、Greg Brockman、Boris Cherny、Dmitri Dolgov、Jim Fan 等 | Sequoia 官方页面，高 |
| 官方视频集合 | AI Ascent 2026 playlist | Sequoia 官方 YouTube playlist，高 |

从官方页面看，AI Ascent 2026 并不是围绕某一个模型、某一家公司的新品或某个融资事件展开。Sequoia 把它写成一场“frontier”大会：议题从 long-horizon agents 延伸到 robotics endgame、data centers in space、data efficiency 和神经网络科学。这种编排让大会更像一张 AI 产业地图：模型能力是起点，真正被反复追问的是能力如何扩散到组织、软件、科学、机器人、算力和安全系统中。

## 红杉给出的三条主线

### 1. AI 是 computation revolution

Sequoia 官方页面称，Pat Grady 在开场中把 AI 定义为一场 **computation revolution**。这个说法的重点不是“AI 让软件更快”，而是“计算本身可承担的任务边界在变化”。官方页面用“不是更快的马，而是汽车到来”来概括这一层差异。

在应用层，Pat Grady 给创始人的框架被压缩为 **get MAD**：

- **Moats from the customer back**：从客户工作流、组织语境和具体痛点回推护城河，而不是从模型能力出发寻找包装层。
- **Affordance**：围绕用户能理解、能接入、能持续使用的产品形式设计。模型能力再强，也需要被组织实际采用。
- **Diffusion gap**：利用前沿模型能力和财富 500 强企业真实部署之间的扩散差距。

这一框架是本届大会的主干。它把 AI 创业问题从“谁有最强模型”转到“谁能把能力转译成可用、可部署、可验证的工作系统”。

### 2. 2026 是 agents 之年

Sequoia 官方页面写到，Sonya Huang 将 2026 定义为 **agents 之年**，并把 agent 成熟所需的条件概括为 **models、tools、harnesses**。这里的 harness 不是普通外壳，而是围绕模型限制构造的运行环境：任务分解、上下文管理、工具调用、权限控制、失败恢复、评估反馈和审计。

这解释了为什么大会把 Claude Code、OpenAI coding agents、XBOW、Waymo、机器人和语音 interface 放在同一条叙事线里。它们讨论的并不是同一种产品，而是同一个转向：AI 从“回答问题”转向“接收任务、调用工具、持续执行、被人类监督”。

### 3. Cognitive revolution：认知劳动的规模化

Konstantine Buhler 在官方页面中被概括为把 AI 放入 **cognitive revolution** 的历史框架：如果工业革命改变了体力劳动和物质生产，AI 则可能改变认知劳动的组织方式。这个框架能解释本届大会议题为什么跨度很大：自动驾驶、机器人、芯片设计、科学发现、脑机接口、太空数据中心都被放在“认知能力如何外化并规模化”的同一个问题下。

## 重点议题逐条复盘

### Andrej Karpathy：从 vibe coding 到 agentic engineering

**时间**：大会访谈发生于 2026-04-20；YouTube 视频元数据显示 2026-04-29 上传；Karpathy 个人博客会后总结发布于 2026-04-30。  
**来源**：[YouTube 视频](https://www.youtube.com/watch?v=96jN2OCOfLs)、[Karpathy 个人博客](https://karpathy.bearblog.dev/sequoia-ascent-2026/)。

![Andrej Karpathy AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/karpathy-agentic-engineering.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[Andrej Karpathy: From Vibe Coding to Agentic Engineering](https://www.youtube.com/watch?v=96jN2OCOfLs)。*

Karpathy 的访谈是整场大会里最能承接“agents 之年”的内容之一。他在会后博客中把 2025 年底前后的编码体验变化称为一个 agentic inflection point：程序员的默认动作正在从逐行写代码、补全函数，转向委托 agent 执行更大的任务，例如实现功能、重构子系统、研究库、写测试并修复失败。

他继续使用 Software 1.0 / 2.0 / 3.0 的框架：Software 1.0 是人类写显式代码；Software 2.0 是通过数据、目标和神经网络权重来“编程”；Software 3.0 则是通过 prompt、上下文、工具、示例、记忆和指令来“编程”LLM。Karpathy 的一个关键判断是：context window 正在成为新的程序界面，LLM 则像解释器一样对上下文执行信息计算。

他把 **vibe coding** 和 **agentic engineering** 分开。前者降低了原型软件的门槛，让非专业开发者也能描述需求并得到可运行结果；后者则是专业工程纪律：写规格、监督计划、检查 diff、写测试、隔离工作树、管理权限、做安全边界和维护质量。这个区分让大会对 coding agent 的讨论不止停留在“工具更强”，而是进入团队如何重新组织工程流程。

### Greg Brockman：human attention 成为新瓶颈

**时间**：大会访谈发生于 2026-04-20；YouTube 视频元数据显示 2026-04-30 上传。  
**来源**：[YouTube 视频](https://www.youtube.com/watch?v=bBS93A0BeNI)。

![Greg Brockman AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/greg-brockman-attention-bottleneck.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[OpenAI's Greg Brockman: Why Human Attention Is the New Bottleneck](https://www.youtube.com/watch?v=bBS93A0BeNI)。*

Greg Brockman 的访谈主题是 **Why Human Attention Is the New Bottleneck**。在大会语境中，这个标题非常关键：如果模型、工具和 harness 让 agent 能并行执行更多任务，组织的瓶颈就不再只是“谁来写代码”或“谁来做第一版产物”，而是“谁来设定目标、提供上下文、审查结果、分配注意力并承担最终判断”。

这与 Karpathy 的 agentic engineering 形成呼应。AI 可以生成代码、研究资料、设计方案、测试补丁，但人类仍要决定任务是否值得做、结果是否可信、系统边界是否正确、风险是否可接受。这里的“human attention”不是简单的时间管理，而是组织中的判断力、审查流程和反馈闭环。

源稿中提到“OpenAI 内部代码产出比例”的讨论，本文只把它保留为访谈/媒体语境中的口径，不写成外部可审计统计。原因是这类数字可能指代码行、提交、工作流参与度或开发者使用程度，若没有可复验定义，不能扩写成“AI 独立完成了某个比例的软件工程”。

### Boris Cherny：Claude Code 与 coding loop

**时间**：大会访谈发生于 2026-04-20；YouTube 视频元数据显示 2026-05-04 上传。  
**来源**：[YouTube 视频](https://www.youtube.com/watch?v=SlGRN8jh2RI)、[Claude Code 官方页面](https://www.anthropic.com/claude-code)。

![Boris Cherny AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/boris-cherny-coding.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[Anthropic's Boris Cherny: Why Coding Is Solved, and What Comes Next](https://www.youtube.com/watch?v=SlGRN8jh2RI)。*

Boris Cherny 讨论的是 Claude Code 与编码工作流的变化。视频标题使用了 “Why Coding Is Solved, and What Comes Next”，但本文不把 “coding is solved” 写成行业事实，而只作为演讲者/节目标题表达的观点口径处理。

这场访谈在大会结构中承担的是产品层案例：如果 Karpathy 给出工程纪律，Brockman 强调组织注意力，Cherny 则展示 coding agent 如何进入真实循环。Claude Code 这类工具的重点不只是“生成代码”，而是能在终端、代码库、测试、diff、错误信息和用户反馈之间来回执行。换句话说，AI 编码从一次性补全转向了多轮 loop。

对于创业公司和工程团队，这个议题的实际含义是：软件生产的稀缺资源会从写样板代码，转向规格质量、测试质量、权限边界、上下文整理和代码审查。如果没有这些约束，agent 产出的速度反而会放大系统债务。

### Demis Hassabis：AGI、AlphaFold 与 AI for science

**时间**：大会访谈发生于 2026-04-20；YouTube 视频元数据显示 2026-04-29 上传。  
**来源**：[YouTube 视频](https://www.youtube.com/watch?v=AFpeWo1GTeg)、Google DeepMind 会外资料。

![Demis Hassabis AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/demis-hassabis-agi.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[Demis Hassabis: We're Three Quarters of the Way to AGI](https://www.youtube.com/watch?v=AFpeWo1GTeg)。*

Demis Hassabis 的访谈把大会从应用层拉回到基础研究与科学发现。公开标题强调 AGI 进展，源稿也提到 AlphaFold、AI for science 和 DeepMind 的长期研究路线。本文将这部分分成三层处理：

第一层是大会可确认内容：Demis Hassabis 出席 AI Ascent 2026，并在 Sequoia 场景下讨论 AGI、DeepMind、AlphaFold 和 AI for science。

第二层是会外官方背景：Google DeepMind 在 2025-05-14 发布 AlphaEvolve，在 2026-02-11 发布 Gemini Deep Think 与科学发现相关资料，在 2026-05-19 发布 Gemini 3.5 相关页面。这些资料可以帮助理解 DeepMind 的研究方向，但不能自动写成 AI Ascent 的现场发布。

第三层是未找到一手确认的信息：本文未找到官方 AI Ascent 页面、视频标题、播客条目或 Sequoia 一手帖子明确显示 Gemini Diffusion、AlphaEvolve 或 Jeff Dean 本人是 AI Ascent 2026 的现场议题或嘉宾。因此，相关内容只作为会外背景，不并入大会发布清单。

### Jim Fan：机器人、世界模型与 physical Turing test

**时间**：大会发言发生于 2026-04-20；YouTube 视频元数据显示 2026-04-30 上传。  
**来源**：[YouTube 视频](https://www.youtube.com/watch?v=3Y8aq_ofEVs)。

![Jim Fan AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/jim-fan-robotics.webp)

*图源：Sequoia Capital 官方 YouTube 视频缩略图，[Robotics' End Game: Nvidia's Jim Fan](https://www.youtube.com/watch?v=3Y8aq_ofEVs)。*

NVIDIA 的 Jim Fan 代表了本届大会的具身智能线索。视频标题是 **Robotics' End Game**，公开元数据显示时长约 20 分钟。源稿将这场演讲概括为 robotics endgame、world models、video world models、行动模型和机器人路线图。

在大会语境中，机器人议题的重要性在于把 agents 从数字任务推进到物理世界。如果数字 agent 的关键是工具调用、上下文、权限和反馈，那么机器人 agent 还需要世界模型、视觉/动作数据、仿真、真实交互和安全边界。Jim Fan 对 physical Turing test 等时间判断应被视为演讲者预测，而不是已发生事实。

### Waymo：自动驾驶进入数据与安全扩展阶段

**时间**：大会访谈发生于 2026-04-20；YouTube 视频元数据显示 2026-05-01 上传。  
**来源**：[YouTube 视频](https://www.youtube.com/watch?v=I_0Kuf6Aa2c)、[Waymo safety 页面](https://waymo.com/safety/)。

Waymo 的 Dmitri Dolgov 访谈标题包含 **20 Million Rides and the Road to Full Autonomy**。这场内容在大会中的位置与 Jim Fan 互补：一个讨论机器人终局，一个讨论自动驾驶如何在真实道路、真实乘客和安全系统中扩展。

自动驾驶是少数已经长期运行在物理世界中的 AI 系统之一，因此它对本届大会的意义并不只是“汽车更智能”。它提供了一个可观察的 agent 扩展问题：系统如何在真实环境中积累数据、处理长尾场景、证明安全收益，并把模型能力转化为规模化服务。

### 基础设施前沿：太空算力、芯片设计、数据效率、AI 安全与语音界面

**时间**：相关视频大多在 2026-05-06 上传。  
**来源**：Sequoia 官方 YouTube playlist 各视频。

除几场主访谈外，AI Ascent 2026 还把若干“边缘但重要”的基础设施议题放入同一个公开视频集合：

| 议题 | 视频上传日期 | 公开标题 | 核心内容边界 |
|---|---:|---|---|
| 太空数据中心 | 2026-05-06 | Starcloud's Philip Johnston: Why the Cheapest Compute Will Be in Space | 属于演讲者/公司观点，重点是 AI 算力成本、能源与空间基础设施假设 |
| AI 设计芯片 | 2026-05-06 | AI That Designs Its Own Chips: Ricursive's Anna Goldie and Azalia Mirhoseini | 属于芯片设计自动化和 RL/AI for EDA 方向；可用 DeepMind AlphaEvolve 作会外背景，但不能写成同一现场发布 |
| AI 安全攻防 | 2026-05-06 | Inside the Rise of Autonomous AI Hackers: XBOW's Oege de Moor | 将 agent 能力应用到安全测试/攻防自动化；需区分产品能力主张与独立安全评估 |
| 语音界面 | 2026-05-06 | ElevenLabs' Mati Staniszewski: How Voice Becomes the Interface for AI | 把 voice 作为 agents、robots 和下一代计算界面的输入/输出层 |
| 数据瓶颈 | 2026-05-06 | Why Data Is the Real AI Bottleneck: Flapping Airplanes' Ben and Asher Spector | 强调数据效率和长尾任务数据构造；属于演讲者观点 |
| 新计算架构 | 2026-05-06 | Why the Brain Computes 1,000,000x More Efficiently Than A GPU: Unconventional AI's Naveen Rao | 讨论非传统计算和能耗边界；标题中的倍数是演讲话题口径，正文不扩写为独立验证结论 |

这组议题说明 Sequoia 并未把 AI 基础设施等同于“更多 GPU”或“更大数据中心”。大会同时讨论了算力位置、芯片自动化、数据效率、语音入口、安全自动化和新计算底座。这些内容大多还处在公司主张或技术路线陈述阶段，但它们共同指向一个问题：当模型能力变成普遍假设，新的稀缺资源会出现在数据、能源、验证、安全、接口和部署环境上。

## 时间线

| 日期 | 事件 | 来源 | 可信度 |
|---:|---|---|---|
| 2026-01-14 | Sequoia 发布《2026: This is AGI》，提前阐述 long-horizon agents、harnesses 等主线 | Sequoia 官方文章 | 高 |
| 2026-04-20 | AI Ascent IV 在旧金山举行 | Sequoia 官方页面 | 高 |
| 2026-04-29 | Demis Hassabis、Andrej Karpathy 相关公开视频上传 | YouTube 元数据 | 高 |
| 2026-04-30 | Keynote、Jim Fan、Greg Brockman 相关公开视频上传；Karpathy 发布个人总结 | YouTube 元数据、Karpathy 博客 | 高 |
| 2026-05-01 | Waymo / Dmitri Dolgov 公开视频上传 | YouTube 元数据 | 高 |
| 2026-05-04 | Boris Cherny / Anthropic 公开视频上传 | YouTube 元数据 | 高 |
| 2026-05-06 | Starcloud、Ricursive、XBOW、ElevenLabs、Flapping Airplanes、Unconventional AI 公开视频上传 | YouTube 元数据 | 高 |
| 2026-05-08 | Sequoia 官方 AI Ascent 2026 会后页面发布 | Sequoia 官方页面 | 高 |
| 2026-05-23 | 本文整理、核验并发布 | 本站发布记录 | 高 |

## 子资讯来源索引

| 主题 | 主要链接 | 图片候选 |
|---|---|---|
| 大会总览与 keynote | [Sequoia 官方页面](https://sequoiacap.com/article/ai-ascent-2026/)、[Keynote](https://www.youtube.com/watch?v=LRo33rnv6rQ) | `/images/blog/sequoia-ai-ascent-2026/this-is-agi-keynote.webp` |
| Karpathy / Software 3.0 | [YouTube](https://www.youtube.com/watch?v=96jN2OCOfLs)、[Karpathy 博客](https://karpathy.bearblog.dev/sequoia-ascent-2026/) | `/images/blog/sequoia-ai-ascent-2026/karpathy-agentic-engineering.webp` |
| Greg Brockman / human attention | [YouTube](https://www.youtube.com/watch?v=bBS93A0BeNI) | `/images/blog/sequoia-ai-ascent-2026/greg-brockman-attention-bottleneck.webp` |
| Boris Cherny / Claude Code | [YouTube](https://www.youtube.com/watch?v=SlGRN8jh2RI)、[Claude Code](https://www.anthropic.com/claude-code) | `/images/blog/sequoia-ai-ascent-2026/boris-cherny-coding.webp` |
| Demis Hassabis / AI for science | [YouTube](https://www.youtube.com/watch?v=AFpeWo1GTeg)、[Google DeepMind](https://deepmind.google/) | `/images/blog/sequoia-ai-ascent-2026/demis-hassabis-agi.webp` |
| Jim Fan / robotics | [YouTube](https://www.youtube.com/watch?v=3Y8aq_ofEVs) | `/images/blog/sequoia-ai-ascent-2026/jim-fan-robotics.webp` |
| Waymo / autonomy | [YouTube](https://www.youtube.com/watch?v=I_0Kuf6Aa2c)、[Waymo safety](https://waymo.com/safety/) | 官方 YouTube 缩略图，可后续补入 |
| 基础设施前沿 | [Starcloud](https://www.youtube.com/watch?v=94b6i5jI1nE)、[Ricursive](https://www.youtube.com/watch?v=K05Dh-QjM8c)、[XBOW](https://www.youtube.com/watch?v=eHsr1Fl2jNA)、[ElevenLabs](https://www.youtube.com/watch?v=ZNzYN2jyVTU)、[Flapping Airplanes](https://www.youtube.com/watch?v=ZBpY7MEra9w)、[Unconventional AI](https://www.youtube.com/watch?v=Zw1J5pJJMGw) | 官方 YouTube 缩略图，可后续按授权补充 |

## 未确认与边界

- 未找到一手材料确认 Jeff Dean 出席 AI Ascent 2026。Jeff Dean 与 Google DeepMind 2026 年 5 月部分官方发布相关，但这属于会外背景。
- 未找到一手材料证明 Gemini Diffusion 或 AlphaEvolve 是 AI Ascent 2026 现场发布或正式展示内容。相关资料只能作为 Google DeepMind 会外背景。
- Sonya Huang 的 lineup 帖可以作为 DJ Seo / Neuralink、Dylan Field / Figma 等嘉宾线索，但本文未找到完整公开视频或文字记录，因此不扩写其大会观点。
- 视频标题中的强表达，例如 “coding is solved” 或 “1,000,000x more efficiently”，本文均作为标题/演讲口径处理，不写成独立验证结论。

## 参考链接

- [Sequoia Capital：AI Ascent 2026](https://sequoiacap.com/article/ai-ascent-2026/)
- [Sequoia Capital：AI Ascent 2026 YouTube playlist](https://www.youtube.com/playlist?list=PLOhHNjZItNnOkkZThzULo1Ygg7JR6T3MG)
- [Sequoia：2026: This is AGI](https://sequoiacap.com/article/2026-this-is-agi/)
- [Andrej Karpathy：Sequoia Ascent 2026 summary](https://karpathy.bearblog.dev/sequoia-ascent-2026/)
- [Anthropic：Claude Code](https://www.anthropic.com/claude-code)
- [Waymo：Safety](https://waymo.com/safety/)
- [Google DeepMind：AlphaEvolve](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)
- [Google DeepMind：Gemini 3.5 frontier intelligence with action](https://deepmind.google/blog/gemini-3-5-frontier-intelligence-with-action/)

## 图片清单

本文已插入的正文图片均为真实来源图片，未使用 AI 生成图：

- `this-is-agi-keynote.webp`：Sequoia Capital 官方 YouTube keynote 缩略图。
- `karpathy-agentic-engineering.webp`：Sequoia Capital 官方 YouTube Karpathy 访谈缩略图。
- `greg-brockman-attention-bottleneck.webp`：Sequoia Capital 官方 YouTube Greg Brockman 访谈缩略图。
- `boris-cherny-coding.webp`：Sequoia Capital 官方 YouTube Boris Cherny 访谈缩略图。
- `demis-hassabis-agi.webp`：Sequoia Capital 官方 YouTube Demis Hassabis 访谈缩略图。
- `jim-fan-robotics.webp`：Sequoia Capital 官方 YouTube Jim Fan 演讲缩略图。
- `cover-labeled.webp`：基于 Sequoia 官方 AI Ascent 页面 OG 图制作的站内封面图，添加了可读标题层。

版权说明：上述图片用于资讯报道配图和来源指向。若未来用于商业发行、转载或平台分发，应按 Sequoia / YouTube / 原始权利方政策进一步确认授权或合理使用边界。
