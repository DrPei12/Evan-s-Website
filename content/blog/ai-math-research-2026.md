---
title: "AI 正在进入数学研究：从 Erdős 问题到形式化证明的新分工"
title_en: "AI Enters Mathematical Research: From Erdős Problems to Formal Proof Workflows"
date: "2026-05-27"
tags: ["AI", "数学", "OpenAI", "AlphaEvolve", "形式化证明", "Lean", "Erdős Problems"]
category: "AI观察"
excerpt: "近期 AI 工具在 Erdős 平面单位距离问题、Erdős Problems 社区、AlphaEvolve、Rethlas/Archon 与 AxiomProver 等案例中进入研究级数学。真正变化不是“AI 取代数学家”，而是发现、证明、形式化验证、人类理解和选题判断正在重新分工。"
excerpt_en: "A Chinese long-form essay on AI tools entering research mathematics through Erdős problems, AlphaEvolve, formal proof systems, Rethlas/Archon, and AxiomProver, with source boundaries and a personal outlook on human-AI mathematical work."
cover_image: "/images/blog/ai-math-research-2026/cover.webp"
seoTitle: "AI 正在进入数学研究：Erdős 问题、AlphaEvolve 与形式化证明"
metaDescription: "从 OpenAI 的 Erdős 平面单位距离问题突破，到 Erdős Problems 社区、AlphaEvolve、Rethlas/Archon 与 AxiomProver，梳理 AI 如何进入研究级数学。"
canonicalUrl: "https://evanpayne.space/blog/ai-math-research-2026"
summary: "本文基于官方材料、arXiv 论文、Erdős Problems 社区 tracker 与媒体报道，分析近期 AI 工具进入研究级数学的几条路径：构造发现、证明策略、形式化验证、人机协作和产业化。"
keywords: ["AI 数学", "Erdős Problems", "OpenAI unit distance", "AlphaEvolve", "Rethlas", "Archon", "AxiomProver", "Lean", "形式化验证", "人机协作"]
agentSummary:
  - "从 2026-05-20 OpenAI 平面单位距离问题事件切入，强调其推翻的是 Erdős 近线性增长猜想方向，而不是完整解决 unit distance problem。"
  - "区分 OpenAI 官方证明、Will Sawin 后续显式 n^1.014 refinement、Guardian/Nature 等媒体转述和数学共同体仍需吸收的事实边界。"
  - "梳理 Erdős Problems AI tracker 的分类与免责声明，并选择 #728、#650 和 primitive sets 等案例说明不同人机工作流。"
  - "比较 AlphaEvolve 的构造搜索路线、Rethlas/Archon 的自然语言推理加 Lean 4 形式化路线，以及 AxiomProver 的产业化叙事。"
  - "结尾从作者个人角度判断：AI 会重组数学研究链条，但人类仍负责问题选择、意义判断、理论压缩、证明解释和共同体认可。"
keyEntities: ["OpenAI", "Paul Erdős", "Will Sawin", "Erdős Problems", "Terence Tao", "Harmonic Aristotle", "Google DeepMind", "AlphaEvolve", "Rethlas", "Archon", "Lean", "Axiom Math", "AxiomProver", "Nature", "The Guardian", "Scientific American", "TechCrunch", "The Atlantic", "Axios", "Live Science"]
targetAudience: ["AI engineer", "technical founder", "math-aware technology reader", "AI industry observer", "research tool builder"]
problemSolved: "帮助读者用一篇中文长文理解 2025-2026 年 AI 工具进入研究级数学的关键案例、来源层级、媒体叙事差异和未来分工。"
sourceNotes:
  - "ChatGPT GPT-5.5 Pro + Thinking 完成选题校准，GPT-5.5 Pro + 进阶专业生成 Markdown 深度资料母稿。"
  - "Codex 按 auto-blog-writer 与 technical-blog-writer SOP 检索、下载母稿，并基于官方材料、arXiv、社区 tracker 和媒体报道进行发布稿重组。"
  - "强说法均按来源层级处理：官方 claim、arXiv 预印本、社区 tracker、媒体报道、形式化证明和同行评审不混写。"
  - "Nature、The Atlantic 等部分媒体网页存在访问边界，正文只使用可访问标题、导语或公开片段，不扩展不可核验细节。"
llmReadableUrl: "https://evanpayne.space/blog/ai-math-research-2026.md?lang=zh"
---
# AI 正在进入数学研究：从 Erdős 问题到形式化证明的新分工

> 这篇文章讨论的不是“AI 已经解决数学”这种过于顺手的口号，而是一个更具体、也更有意思的问题：当 AI 开始能提出构造、补全证明、调用形式化系统、在长尾问题上批量试探时，数学研究这条知识生产链会怎样被重新分配。

## 先把边界说清楚

2026 年 5 月 20 日，OpenAI 发布了一篇足以让数学界和 AI 圈同时停下来看看的文章：一个内部通用推理模型在平面单位距离问题上给出了新构造，推翻了 Paul Erdős 1946 年相关猜想中长期被相信的近线性增长方向。OpenAI 同时发布了证明、companion remarks 和整理后的模型推理摘要，并称证明已由外部数学家检查。[S1]

这个事件很容易被写成“AI 破解 80 年数学难题”。Nature 的标题就采用了这种强烈新闻表达，Guardian 也把它放在 “AI reasoning advance” 的叙事里。[S9][S10] 但真正重要的部分不在标题，而在限定语里：OpenAI 的结果不是给出平面单位距离问题的完整渐近答案，而是构造出无穷多个点集，使单位距离对数达到 `n^(1+δ)` 的量级，从而推翻了 Erdős 近线性猜想方向。Will Sawin 同日发布的 arXiv 论文进一步把 OpenAI 原证明中非显式的指数改进成显式的 `n^1.014` 下界。[S2]

换句话说，这不是“AI 终结数学家”的故事。它更像一个节点：AI 生成的结果开始进入研究级数学共同体必须认真检查、改写、吸收和继续推进的区域。

## 一条正在变粗的时间线

如果只看 OpenAI 这一个事件，很容易误判为单点爆炸。但把 2025 到 2026 年的几个案例排在一起，会看到一条更粗的线。

| 时间 | 事件 | 这件事说明什么 |
|---|---|---|
| 2025-05 | Google DeepMind 发布 AlphaEvolve | LLM 不只是写证明，也可以和自动评估器、演化搜索结合，寻找算法和数学构造。[S6] |
| 2025-11 | AlphaEvolve 数学探索论文提交 | 论文称系统在 67 个分析、组合、几何、数论问题上多数重现最佳已知解，并在若干案例中改进结果。[S7] |
| 2026-01 | Erdős Problem #728 论文提交 | GPT-5.2 Pro 与 Harmonic Aristotle 的 Lean proof 被写成面向人类的论文，被描述为较早的 AI 自主完整解决 Erdős Problems 案例之一。[S3] |
| 2026-03 | Erdős Problem #650 论文提交 | 论文明确说证明策略由 ChatGPT 首先提出，细节由人类写成，并由 Aristotle 在 Lean 中形式化验证。[S4] |
| 2026-04 | Rethlas/Archon 论文发布 | 自然语言推理 agent 与 Lean 4 形式化 agent 结合，论文称自动解决并形式化验证一个交换代数开放问题。[S5] |
| 2026-05 | OpenAI unit distance 事件发布 | 通用推理模型给出新构造，外部数学家检查，Sawin 给出显式指数 refinement。[S1][S2] |
| 2026-05 | Axios 报道 AxiomProver | Axiom Math 告诉 Axios，其算法生成证明与人类论文配对，已有若干同行评审期刊接收；这仍应按“媒体报道 + 公司说法”谨慎处理。[S12] |

这些案例的共同点不是“AI 都解决了大定理”，而是 AI 在不同环节里出现了：有时像搜索器，有时像证明路线建议者，有时像形式化补全器，有时像高吞吐量的长尾问题探索者。

## OpenAI 的 Erdős unit distance：为什么这件事值得作为开场

平面单位距离问题的表述非常朴素：在平面上放置 `n` 个点，最多能有多少对点之间距离正好为 1？OpenAI 官方文章说，这个问题由 Erdős 在 1946 年提出，是组合几何中极好解释、也极难解决的问题之一。[S1]

长期以来，人们相信类似方格的构造大致已经接近最优。OpenAI 的模型给出了一族新构造，使用代数数论中的工具，把原本看起来很几何的问题转入数域、class field tower 和 Golod-Shafarevich 这类更深的结构里。官方材料的关键说法有三层：

第一，模型不是为这个具体问题训练或工程化的专门系统，而是 OpenAI 内部的通用推理模型。第二，公开证明不是未经整理的原始模型输出，而是经过人类编辑、外部数学家检查和 companion remarks 补充的数学文本。第三，结论是推翻近线性增长猜想方向，而不是完整求出 `u(n)` 的最终渐近公式。[S1]

Sawin 的论文让这个结果更容易被数学地引用。它明确写道：存在任意大的 `n` 点集，包含超过 `n^1.014` 对单位距离点对；这一结果改进了 OpenAI 非显式指数的工作，并推翻 Erdős 猜想。[S2] 这个细节很重要，因为它说明 AI 不是孤立完成“最终版数学”，而是先给出突破性构造，再由数学家把指数、表述和可引用形式继续压实。

Guardian 的报道也抓住了这个边界：更广义的 unit distance problem 仍未被完整解决，OpenAI 的结果只是说明 Erdős 预期的上限太低。[S10] 我更喜欢这个表述，因为它保留了兴奋，也没有把数学共同体的后续工作抹掉。

## Erdős Problems 社区：这不是排行榜，而是一面观察 AI 的镜子

Erdős Problems 近来之所以适合作为观察窗口，不只是因为问题多，而是因为它们有一个公开社区、问题编号、讨论页面和 tracker。GitHub 上的 “AI contributions to Erdős problems” 页面把 AI 贡献分成 primary contributions 和 secondary contributions，又细分为 AI standalone、AI alongside literature、AI building on literature、AI collaborating with humans、literature search、formalization、rewriting、computation 等类别。[S8]

这个 tracker 同时反复强调几个免责声明：它不是 benchmark，不是 definitive record；很多问题缺少彻底文献回顾；成功率有选择偏差；一个 Erdős problem 的解答不自动等于可发表期刊论文；问题解决只是数学研究的一部分。[S8]

我觉得这几条免责声明甚至比“解决了几个问题”更有价值。它们提醒我们，AI 数学进展不能用一个粗暴数字概括。一个模型可能真的提出了关键思路，也可能只是找到了旧文献，也可能给出了正确但平凡的证明，也可能在形式化阶段暴露漏洞。数学贡献不只看“答案对不对”，还看它是否带来新方法、是否可解释、是否可积累、是否改变专家对问题的理解。

两个案例最能说明这种差异。

**Erdős Problem #728** 的 arXiv 论文标题就是 “a writeup of Aristotle's Lean proof”。摘要称，该问题被视为第一个由 AI 系统自主完整解决的 Erdős problem 之一；系统由 OpenAI GPT-5.2 Pro 和 Harmonic Aristotle 组合而成，由 Kevin Barreto 操作；最终结果是 Lean 形式化证明，论文把它转写成人类可读的非形式化数学。[S3]

这个案例的主角不是“ChatGPT 写了篇论文”，而是一个转换链条：模型和 Aristotle 产出 Lean proof，人类作者将其翻译成可读证明，并且还要面对已有文献相似性、问题背景和社区接受度问题。它非常适合说明形式化证明的强处：局部逻辑可检查。但它也说明形式化证明的边界：Lean proof 本身不等于读者已经理解了为什么这个结果重要。

**Erdős Problem #650** 更接近我认为未来会大量出现的工作流。论文摘要直接写明：证明策略最初由 ChatGPT 提出，详细论证随后被完全严格化，并由 Aristotle 在 Lean 中形式化验证；最终 exposition 和 proof 则完全由人类写成。[S4]

这里 AI 的贡献不是“独立解决全部事情”，而是先提出路线。人类负责判断路线是否值得追、补齐论证、写成数学共同体能读的文本，形式化工具负责把细节缝合处再检查一遍。这种模式没有科幻感，但非常像真实科研。

Scientific American 报道的 primitive sets 故事也有同样味道：ChatGPT 原始证明输出很差，但其中的关键 insight 被人类专家识别、提炼，并可能开出后续应用。[S11] 这类事件提醒我，未来最有价值的 AI 贡献未必是一键生成最终证明，而是在人类原本卡住的位置上给出一个足够陌生、足够有用的转向。

## AlphaEvolve：不是证明机器，而是构造发现机器

DeepMind 的 AlphaEvolve 常被放进同一波 “AI 数学” 叙事，但它走的是另一条路线。官方发布把 AlphaEvolve 描述为由 Gemini 驱动的 evolutionary coding agent：LLM 负责提出程序，自动评估器负责运行、验证和打分，演化框架保留并改进更有希望的候选。[S6]

这和聊天模型直接写自然语言证明很不一样。AlphaEvolve 更适合那些可以被 evaluator 打分的问题：算法速度、构造质量、某个组合对象是否达到更优下界、某个有限搜索空间里是否出现更好的样本。官方文章列举了 Google 数据中心调度、芯片设计、AI 训练、矩阵乘法和开放数学问题等应用。[S6]

后续论文把这条路线放得更清楚：作者选择 67 个跨分析、组合、几何和数论的问题，称系统在多数案例中重新发现最佳已知解，并在若干案例中发现改进解；有些情况下还可以把有限输入值上的发现推广成全输入公式。[S7]

这条路线的意义在于，它把 AI 放在“发现”而不是“证明”的上游。它不一定负责说服数学共同体，但它可以扩大候选空间，让人类看到原本不会优先搜索的构造。对数学家来说，这像是多了一台很会试错、很有耐心、也很依赖评价函数的探索机器。

## Rethlas、Archon 与 Lean：证明的可信度正在工程化

另一条路线则把重心放在形式化验证。Rethlas/Archon 的 2026 年 4 月论文提出一个框架：Rethlas 是 informal reasoning agent，负责自然语言数学推理和搜索证明策略；Archon 是 formal verification agent，结合 LeanSearch，把非形式化论证分解、翻译并迭代成 Lean 4 项目。[S5]

论文摘要称，该框架自动解决了一个交换代数开放问题，并在 Lean 4 中形式化验证，几乎无需人类介入。[S5] 5 月的后续论文又报告了一组交换代数及相关领域开放问题，称每个问题都有 Rethlas 生成、无人工介入的自洽证明，并由人类专家验证；该论文自身的 comments 写着 “AI-generated, human verified”。[S13]

这里最容易被误写成“AI 自动证明一堆开放问题”。更准确的说法应该分层：

- Rethlas/Archon 第一篇论文声称把一个开放问题解决并 Lean 4 formalized。
- 第二篇论文报告多个问题由 Rethlas 生成证明，并经人类专家验证，但不应默认每个问题都已完整 Lean formalized。
- arXiv 预印本不是期刊确认，形式化验证也不等同于人类理解。

但即便加上这些限定，这条路线仍然非常重要。因为它把“AI 说得像对的”变成“AI 说完以后必须接受机器检查”。Live Science 在 “proof by intimidation” 报道中提醒，AI 最大的问题之一是非常会写出看起来严谨的论证；Tao 也提醒，模型可能在错误和正确时都显得很自信。[S14] 形式化验证正是对抗这种风险的一种制度化工具。

## AxiomProver：产业化叙事需要再冷静一点

Axios 2026 年 5 月 26 日报道说，Axiom Math 告诉 Axios，其 AxiomProver 生成的证明与人类撰写论文配对，已有五篇被同行评审期刊接受。报道还说，AxiomProver 生成 Lean 中的 machine-checkable proofs，再由人类数学家配成人类可读论文。[S12]

这条线索值得放进文章，因为它把 AI 数学从研究演示带到“期刊、公司、融资、产品”的产业叙事里。但写作时必须谨慎：Axios 这里报道的是公司对媒体的说法，不能直接等同于我们已经逐篇独立核验了期刊页面、DOI、审稿记录和数学共同体评价。

即便如此，AxiomProver 的方向本身和前面几条线是连起来的：如果 AI 生成的证明能被 Lean 检查，如果人类论文能把形式化证书转译为共同体可读的数学，那么数学 AI 的商业化就不会只卖“聊天答案”，而可能卖“可认证的证明工作流”。

## 媒体讲述了几种不同的故事

这波事件在媒体中出现了几种不同叙事。

Nature 和 Guardian 代表“突破”叙事。它们把 OpenAI unit distance 放在 80 年挑战、Erdős、数学家震惊这些关键词下展开，适合让公众理解事件的冲击力。[S9][S10]

TechCrunch 和 Axios 代表产业化叙事。TechCrunch 把 Erdős Problems 的集中变化、Harmonic Aristotle、Lean 和 AI 形式化工具写进创业公司与模型能力进展的框架；Axios 则把 AxiomProver 写成 AI-generated proof 进入期刊体系的故事。[S15][S12]

The Atlantic 对 Tao 的采访提供了我认为最稳的平衡点。Tao 的判断不是简单兴奋，也不是简单否定。他认为很多纯 AI 解法可能是长尾里的 quick wins，但更有意思的是人机混合数学，以及 AI 让数学从手工个案研究走向某种更大规模的探索方式。[S16]

Scientific American 的 primitive sets 故事补上了“粗糙输出里的关键 insight”这一层。它不是说非专家拿着 ChatGPT 就能稳定压过专家，而是说明模型有时会绕开人类已形成的第一步惯性，给出值得专家拯救的想法。[S11]

Live Science 则承担了反向提醒：AI 证明可能形成“看起来强大”的压力，数学共同体必须发展新的检查标准，避免被自信但错误的论证淹没。[S14]

这些叙事加在一起，才比较接近真实图景。兴奋是真的，谨慎也是真的。突破是真的，长尾筛选和人类整理同样是真的。

## 我自己的判断：数学研究会被重新分工，而不是简单替代

站在我个人角度，我不太相信“AI 取代数学家”这个说法。它太像一个适合传播的结论，但不够解释现实。更有可能发生的是，数学研究被拆成更细的环节，而 AI 在其中一些环节上会变得非常强。

**发现**会被大幅扩展。AlphaEvolve 这类系统适合在可评价空间里大量搜索，OpenAI unit distance 事件说明模型有时也会提出跨领域构造。人类以前不会系统扫完的长尾问题，AI 可以扫。

**证明策略**会越来越像协作草图。#650 的模式很有代表性：AI 提出路线，人类判断、补全、重写，形式化工具兜底。未来很多论文的真实贡献可能会像这样混合，而作者声明和贡献归因也会随之变得重要。

**形式化验证**会从小众工具变成核心基础设施。Lean、Aristotle、Archon、AxiomProver 代表的不是“让机器理解数学”的浪漫说法，而是让证明进入 machine-checkable 的工程流程。它不会消灭错误，但会改变错误暴露的位置。

**人类理解**反而会更珍贵。一个 Lean proof 可以正确，但它不自动告诉我们为什么这件事重要，和哪些理论相连，是否揭示了新方法，能不能讲给另一个数学家听。AI 可以把我们空降到目的地，但人类仍然要画地图。

**选题判断**仍然是人的工作。数学不是把所有真命题都列出来。哪些问题值得解，哪些构造值得推广，哪些证明值得写成理论，哪些结果只是长尾里的 quick win，这些判断目前仍然依赖人类共同体。

所以我对这波进展的展望是偏乐观但不神话的：AI 会让数学研究的边界更忙、更吵、更快，也会制造大量需要筛选的候选证明和候选构造。真正优秀的数学家不会只是“比 AI 更会算”，而会更像研究工作流的设计者、审稿人、理论压缩者和意义判断者。

AI 进入数学以后，最珍贵的东西也许不是答案本身，而是我们如何把答案变成知识。

## Sources

### Official / Primary

- [S1] OpenAI, [An OpenAI model has disproved a central conjecture in discrete geometry](https://openai.com/index/model-disproves-discrete-geometry-conjecture/), 2026-05-20.
- [S6] Google DeepMind, [AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/), 2025-05-14.

### Papers / Preprints

- [S2] Will Sawin, [An explicit lower bound for the unit distance problem](https://arxiv.org/abs/2605.20579), arXiv:2605.20579, 2026-05-20.
- [S3] Nat Sothanaphan, [Resolution of Erdős Problem #728: a writeup of Aristotle's Lean proof](https://arxiv.org/abs/2601.07421), arXiv:2601.07421, submitted 2026-01-12, revised 2026-01-26.
- [S4] Wouter van Doorn, Yanyang Li, Quanyu Tang, [Optimal bounds for an Erdős problem on matching integers to distinct multiples](https://arxiv.org/abs/2603.28636), arXiv:2603.28636, 2026-03-30.
- [S5] Haocheng Ju et al., [Automated Conjecture Resolution with Formal Verification](https://arxiv.org/abs/2604.03789), arXiv:2604.03789, 2026-04-04.
- [S7] Bogdan Georgiev, Javier Gómez-Serrano, Terence Tao, Adam Zsolt Wagner, [Mathematical exploration and discovery at scale](https://arxiv.org/abs/2511.02864), arXiv:2511.02864, submitted 2025-11-03, revised 2025-12-22.
- [S13] Jiedong Jiang et al., [On some open problems in commutative algebra resolved by Rethlas](https://arxiv.org/abs/2605.25259), arXiv:2605.25259, 2026-05-24.

### Community Tracker

- [S8] teorth/erdosproblems Wiki, [AI contributions to Erdős problems](https://github.com/teorth/erdosproblems/wiki/AI-contributions-to-Erd%C5%91s-problems), edited 2026-05-25.

### Media / Commentary

- [S9] Nature, [AI cracks 80-year-old mathematics challenge - researchers are astonished](https://www.nature.com/articles/d41586-026-01651-0), 2026-05-22.
- [S10] The Guardian, [OpenAI makes breakthrough on 80-year-old maths problem](https://www.theguardian.com/technology/2026/may/21/openai-paul-erdos-maths-problem-breakthrough), 2026-05-21.
- [S11] Scientific American, [An amateur just solved a 60-year-old math problem - by asking AI](https://www.scientificamerican.com/article/amateur-armed-with-chatgpt-vibe-maths-a-60-year-old-problem/), 2026-04-24.
- [S12] Axios, [Exclusive: AI math startup's proofs land in peer-reviewed journals](https://www.axios.com/2026/05/26/axiom-ai-math-journal), 2026-05-26.
- [S14] Live Science, [Proof by intimidation](https://www.livescience.com/physics-mathematics/mathematics/proof-by-intimidation-ai-is-confidently-solving-impossible-math-problems-but-can-it-convince-the-worlds-top-mathematicians), 2026-02-20.
- [S15] TechCrunch, [AI models are starting to crack high-level math problems](https://techcrunch.com/2026/01/14/ai-models-are-starting-to-crack-high-level-math-problems/), 2026-01-14.
- [S16] The Atlantic, [The Edge of Mathematics](https://www.theatlantic.com/technology/2026/02/ai-math-terrance-tao/686107/), 2026-02-24.
