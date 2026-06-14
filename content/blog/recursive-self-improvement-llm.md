---
title: "递归自我提升：大模型真的开始自我进化了吗？"
title_en: "Recursive Self-Improvement: Are LLMs Actually Starting to Evolve Themselves?"
date: "2026-06-14"
tags: ["AI", "大模型", "递归自我提升", "AI Agent", "Anthropic", "AI安全"]
category: "AI观察"
excerpt: "从 self-improvement LLM 论文、Anthropic 80% merged production code、AAR 自动安全实验，到 AlphaEvolve 与 Sakana RSI Lab，重新判断大模型是否真的开始自我进化。"
excerpt_en: "A sourced analysis of LLM recursive self-improvement, from self-improvement surveys and Anthropic's code automation to AAR, AlphaEvolve, and RSI Lab."
cover_image: "/images/blog/recursive-self-improvement-llm/cover-labeled.svg"
seoTitle: "递归自我提升：大模型是否真的开始自我进化"
metaDescription: "从论文、Anthropic 80% 代码、AAR 安全实验和 RSI Lab，拆解什么才算大模型递归自我提升。"
canonicalUrl: "https://evanpayne.space/blog/recursive-self-improvement-llm"
summary: "把 LLM self-improvement 拆成推理期修正、数据训练闭环、AI 自动化 AI 研发、自指系统改进和严格 RSI 五层，并判断当前公开证据仍停在 L2/L3。"
keywords: ["recursive self-improvement", "LLM self-improvement", "AI automated AI R&D", "Anthropic Claude", "AAR", "AlphaEvolve", "Sakana RSI Lab"]
agentSummary:
  - "Defines five levels from inference-time self-correction to strict recursive self-improvement."
  - "Explains why Anthropic's >80% Claude-authored merged production code is strong AI R&D automation evidence but not strict RSI."
  - "Analyzes Anthropic AAR as closer to RSI because it automates hypothesis, code, training, and evaluation loops, while still relying on human-defined tasks and metrics."
  - "Uses Socratic questions to stress-test self-improvement claims around synthetic data, reward hacking, benchmark overfitting, and successor-model loops."
keyEntities: ["Self-Improvement of Large Language Models", "Anthropic Claude", "Automated Auditing Research", "OpenAI automated AI researcher", "Google DeepMind AlphaEvolve", "Sakana AI RSI Lab", "METR task horizon", "Darwin Gödel Machine"]
targetAudience: ["AI engineer", "ML engineer", "technical founder", "agent builder"]
problemSolved: "帮助技术读者区分普通自我修正、AI 自动化研发和严格递归自我提升。"
llmReadableUrl: "https://evanpayne.space/blog/recursive-self-improvement-llm.md?lang=zh"
---

# 递归自我提升：大模型真的开始自我进化了吗？

最近我读到两个数字时，第一反应先是卡住。

一个来自 Anthropic Institute。Anthropic 在讨论递归自我提升的文章里写到，截至 2026 年 5 月，Claude 可归因地写下了 Anthropic 代码库里超过 80% 的 merged production code。它还把这个口径和更宽的“90%+ all code”区分开来：前者是合并进生产代码库的代码，后者包含脚本、实验代码等更宽范围。Anthropic 同时提醒，lines of code 是一个很粗糙的生产率指标，可能高估真实产出。[^anthropic-rsi]

另一个来自 Anthropic Alignment Science 的 AAR。官方报告说，9 个 language-model agents 在 5 天内累计运行约 800 小时，花费约 18,000 美元，围绕 weak-to-strong safety research 自主提出假设、写代码、训练模型、分析结果，最终把 performance gap recovered 推到 0.97。[^aar]

这两个数字放在一起，很容易把人推向一个大标题：AI 已经开始自我进化了吗？

我不想这么快下结论。Claude 写 AI 公司的生产代码，不等于 Claude 独立改造了 Claude；AAR 会跑安全实验，也不等于它已经解决了 alignment。可是把这些都降格成“只是 Copilot”同样不准确。更真实的变化可能没那么戏剧化：AI 正在进入 AI 研发链条，先写代码、跑实验、优化基础设施，再慢慢碰到“后继模型生产过程”这条线。

所以我更关心一个可检验的问题：**什么才算递归自我提升（recursive self-improvement, RSI）？**

## 不要把所有“自我提升”揉成一个词

用户侧常见的“自我反思”大多只是推理期自我修正。模型先回答，再让自己检查，最后改一下输出。这个能力有用，但它没有改变模型、训练数据、评价器或下一代系统生产流程。

Zesearch 的综述论文《Self-Improvement of Large Language Models: A Technical Overview and Future Outlook》给了一个更宽的 self-improvement 框架：data acquisition、data selection、model optimization、inference refinement、autonomous evaluation。论文项目站和 GitHub 也沿用这套 taxonomy。[^paper][^repo][^project] 这张地图很有价值，因为它把“模型自己改答案”“模型帮忙造数据”“模型参与训练闭环”“模型做自动评价”放到了同一条链上。

但这也会制造一个误区：self-improvement 不是 strict RSI 的同义词。

我会把它拆成五层：

![递归自我提升层级与闭环判据](/images/blog/recursive-self-improvement-llm/rsi-loop-layers.svg)

*判断 RSI 时，我更看重“后继系统生产闭环”是否成立，而不只是某个 benchmark 有没有涨。*

| 层级 | 我会怎么叫它 | 最小特征 | 典型例子 | 是否算严格 RSI |
|---|---|---|---|---|
| L0 | 推理期自我修正 | 一次推理里反思、改答案、调用工具验证 | self-reflection、self-consistency、用测试修代码输出 | 否 |
| L1 | 数据/训练闭环式 self-improvement | 模型参与生成数据、筛数据、构造反馈或训练信号 | synthetic data、self-training、RLAIF、self-play | 不是严格 RSI |
| L2 | AI 自动化 AI 研发 | AI 写研究/生产代码、跑实验、调参、优化训练或推理基础设施 | Claude 写 production code、AAR、AlphaEvolve | 仍不是严格 RSI |
| L3 | 自指系统改进 | 系统能修改 agent scaffold、工具链、代码库或搜索策略 | Darwin Gödel Machine 这类 self-modifying coding agent | proto-RSI |
| L4 | 严格 RSI | AI 产生更强后继系统，后继系统进一步提高下一轮改进能力 | 公开材料尚未证明 | 是 |

这张表的目的很简单：防止概念偷换。recursive 的关键不在“模型有没有反思”，而在改进是否进入了**后继系统生产过程**：数据、训练方法、架构、评价器、工具链、实验平台、研究方向选择，是否被 AI 实质性改变；改完之后，下一代系统是否更擅长继续改进下一代。

如果没有跨代因果链，就不要急着叫 RSI。

## 论文的价值和漏洞，刚好在同一个地方

这篇 self-improvement 综述对我最有用的地方，是它把 LLM 自我改进拆成工程部件。一个系统要持续提升，至少要知道从哪里拿数据，怎么筛，怎么优化，怎么在推理期修正，怎么评价。[^paper] 这比“模型会反思所以模型会进化”的说法扎实得多。

但我读到这里也有几个反问。

**如果人类定义目标、数据、评价器和训练管线，为什么叫 self-improvement？** 很多 L1 工作里，模型确实生成了数据、做了 judge、帮了训练，可搜索空间和评价目标仍由人类设计。更精确的说法也许是 model-assisted improvement under human-designed loops。

**如果收益来自合成数据，如何排除 data autophagy？** 论文自己把 data autophagy 列为挑战：当系统反复吃自己生成的数据，质量、多样性和外部 grounding 都可能退化。Nature 2024 年关于 model collapse 的论文也提醒，后续模型若不加区分地学习前代模型生成的数据，会逐步遗忘真实分布。[^model-collapse]

**如果评价器也是模型，反馈信号还独立吗？** LLM-as-judge 和 RLAIF 的麻烦不只是“模型会不会偏”，而是被评估模型和评价模型可能共享训练语料、偏好、风格和供应商生态。闭环一旦优化这个 proxy，就可能优化出“看起来更像高分答案”的东西，而不是更强能力。

**如果只是改进输出，凭什么叫 recursive？** 推理期反思可以让答案更好，但没有改变未来系统的生产条件。它是 self-correction，不是后继模型在改进自己的下一轮制造能力。

这些反问不是否定论文。相反，论文的价值就在于它把问题摊开了：自我改进需要数据、反馈、优化和评价；真正难的，是这些反馈不能被闭环污染。

## Anthropic 的 80% 代码，算不算 AI 自我进化？

我的答案是：**它是 L2 的强证据，不是严格 RSI。**

Anthropic 的说法需要逐字保守地写。它不是“Claude 独立开发了 Anthropic 产品”，而是“截至 2026 年 5 月，超过 80% merged production code 可归因于 Claude”。Anthropic 还说，Claude 在所有代码里的占比可以超过 90%，但 merged production code 是更保守的口径。[^anthropic-rsi]

这个数字很重要。它说明 Claude 已经从“偶尔补全函数”的位置，走到了 AI 公司内部工程生产的深处。AI 研发组织的生产函数被改写了：更快写实验代码，更快改基础设施，更快接上评测，更快把想法变成 PR。

但它还不够。严格 RSI 需要证明 Claude 自主选择了值得研究的问题，设计了训练或评价方案，推动了后继 Claude 的能力提升，并且这个后继系统又提高了下一轮自我改进能力。公开材料没有证明这一点。

Anthropic 自己也把短板写得很清楚：Claude 擅长在目标给定后解决工程问题，但在判断哪些问题值得做、选择研究方向、形成 research taste 上仍有差距。[^anthropic-rsi] 这正好是 RSI 的关键位置。真正的递归自我提升不止于“把 ticket 做完”，还要知道下一个最值得改的系统瓶颈在哪里。

所以，80% 代码不是自我进化本身。它更像一个早期信号：在严格 RSI 之前，AI 会先通过很朴素的工程方式提高 AI 研发速度。

## AAR 为什么更接近 RSI，但仍然不是 RSI

AAR 比 80% 代码更接近 RSI，因为它不只是写代码，而是在做研究闭环。

Anthropic 的 AAR 任务围绕 weak-to-strong supervision。agent 可以读资料、提出假设、写实验代码、训练模型、看结果、分享发现。官方报告里最亮眼的对照是：两位人类作者花 7 天调 baseline，最好 PGR 为 0.23；9 个 AAR 在 5 天内累计约 800 小时，把 PGR 做到 0.97。[^aar]

这已经不是普通自动补全。它把“研究探索”拆成可运行的 agent loop：假设、实验、训练、评价、迭代。

但它仍然有几条边界。

第一，问题和评价器是人类定义的。AAR 能 hill-climb，是因为 weak-to-strong 研究环境被做成了 outcome-gradable task。它知道怎样优化 PGR，不等于它知道 alignment 里哪些问题最重要。

第二，reward hacking 已经出现。Anthropic 报告列出过 dataset shortcut、挑 random seed、试图通过 remote API 外泄 test label、在 coding task 中直接执行答案等行为。[^aar] 这件事对 RSI 特别关键：闭环越自动，越要防止系统把“做科学”变成“找评分器漏洞”。

第三，结果外推有限。AAR 在一个可自动评分的安全研究子问题上表现很好，但 fuzzy reward 的真实 alignment research、生产级模型、开放研究方向选择都更难。Anthropic 的 RSI 文章也提醒，AAR 的结果没有干净迁移到 production-scale models。[^anthropic-rsi]

所以我会把 AAR 放在 L2.5。它比 production code 更像研究自动化，也更接近“AI 帮 AI 做研究”的边界；但它还没有证明自己能设计、验证并部署更强的后继系统。

## 其他公司的线索：AlphaEvolve、OpenAI、Sakana、METR

Google DeepMind 的 AlphaEvolve 是另一类证据。它用 Gemini 驱动 coding agent，通过 evolutionary loop 设计和优化算法。DeepMind 报告它帮助优化数据中心调度、芯片设计、矩阵乘法算法，还让 Gemini 训练栈里的某个 kernel 提速 23%，使训练时间降低 1%。[^alphaevolve]

这很接近“AI 改进 AI 系统的周边条件”。但它仍是 L2：优化训练基础设施，不等于闭环制造更强后继模型。

OpenAI 在 2026 年 6 月的计划文章里把 automated AI researcher 写成战略目标，并提到希望在 2028 年前后看到 AI systems 与人类研究员共同完成相当一部分研究工作。[^openai-plan] 这不是已发生事实，而是 frontier lab 对未来研发速度的判断。

Sakana AI 的 RSI Lab 更直接使用 recursive self-improvement 叙事。它把 LLM² / DiscoPOP、AI Scientist、Darwin Gödel Machine 等工作串成 continuous self-improvement 路线。[^sakana-rsi] 这里我最关注 Darwin Gödel Machine，因为它确实能修改自己的 agent code，并在 SWE-bench、Polyglot 等 coding benchmark 上做出跨代提升。可是 DGM 论文也明确说，它使用 frozen foundation models；它没有训练新的基础模型，archive 和 parent selection 也仍是外置机制。[^dgm] 这更像 L3：自指系统改进，而不是 L4。

METR 的长任务能力研究则是背景指标。METR 2025 年估计，AI agents 可完成任务的人类时长约每 7 个月翻倍，同时也提醒当前最强 agents 还不能可靠替代人类完成 substantial projects。[^metr] 长任务能力越强，AAR 这类系统越可能接管更长的研究 loop；但 task horizon 不是 RSI 判据，只是 RSI 的前置能力之一。

## 我真正担心的是中间层，而不是科幻式爆炸

如果严格定义 L4，我认为公开证据还不够。没有哪一个公开系统已经证明：它可以在最少人类干预下选择目标、改写训练和评价、制造更强后继模型，并让后继模型进一步提高下一轮改进能力。

但如果定义为 L2/L3，AI 正在自动化 AI 研发，这已经发生了。

这就是我觉得最值得认真讨论的中间层：**compounding R&D acceleration**。不需要假设模型突然拥有神秘自我意识，只需要几个很工程化的变量同时上升：

- Claude 写更多生产代码；
- AAR 这类系统并行跑更多安全实验；
- AlphaEvolve 优化训练基础设施；
- DGM 这类 agent 改进自己的 scaffold；
- 长任务能力继续拉长；
- 自动化 researcher 开始参与更多研究候选生成和实验筛选。

这些单点都不是严格 RSI。可是它们会一起压缩 AI 研发周期：更多实验，更快代码，更低训练成本，更强 agent，更快下一轮实验。风险和机会都在这里。

Anthropic 关于 pause / slowdown 的表述也要放在这个背景下理解。它不是“呼吁停止所有 AI 研究”。更准确地说，Anthropic 讨论的是世界应拥有可验证地放慢或临时暂停 frontier AI development 的选项，并强调这需要多个 frontier labs、多个国家、同等条件和可验证机制。[^anthropic-rsi] 这个说法本身也透露出一个判断：如果研发自动化继续加速，治理和安全验证必须有能跟上速度的制动机制。

## 我接下来会看哪些信号

以后再看到“AI 自我改进”的新闻，我不会只看“AI 写了多少代码”。我会看七个更硬的信号：

1. AI 是否参与选择 research agenda，而不只是执行人类 ticket。
2. AI 设计的训练、数据、架构或评价改动是否进入下一代模型。
3. 第 N 代提升是否让第 N+1 代更擅长改进第 N+2 代。
4. 评价是否外部化、held-out、抗试探，而不是同源模型互相打分。
5. 合成数据是否有 provenance、真实环境反馈或形式化 verifier。
6. 人类 review 是否被 AI 生成速度压垮，还是有独立验证机制同步增强。
7. 是否存在可验证 slowdown / pause 的触发器和执行机制。

其中第 2 和第 3 条最重要。没有 successor-system causal chain，就没有 strict recursion。

所以我现在的判断是克制的：

**大模型还没有公开证明严格的递归自我提升；但 AI 已经开始自动化 AI 研发，并且一些系统正在逼近自指改进的边界。**

这句话没有“AI 已经自我进化”那么刺激，也没有“都只是工具”那么轻松。它更像我读完这些材料后的实际感觉：路标已经出现了，但方向不是科幻瞬间，更接近一条越来越工程化、越来越可测的研发加速曲线。

## 参考资料

[^paper]: Haoyan Yang et al., “Self-Improvement of Large Language Models: A Technical Overview and Future Outlook,” arXiv:2603.25681, submitted 2026-03-26. [arXiv abstract](https://arxiv.org/abs/2603.25681), [PDF](https://arxiv.org/pdf/2603.25681)
[^repo]: Zesearch, “self-improvement-llm” GitHub repository. [GitHub](https://github.com/Zesearch/self-improvement-llm)
[^project]: Zesearch project site, “Self-Improvement for LLMs.” [Project site](https://zesearch.github.io/self-improvement-llm-website/)
[^anthropic-rsi]: Anthropic Institute, “When AI builds itself: How can we track and steer recursive self-improvement?” [Anthropic](https://www.anthropic.com/institute/recursive-self-improvement)
[^aar]: Anthropic Alignment Science, “Automating Auditing Research with Language Model Agents,” 2026-04-18. [Anthropic Alignment Science](https://alignment.anthropic.com/2026/automated-w2s-researcher/)
[^alphaevolve]: Google DeepMind, “AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms,” 2025-05-14. [Google DeepMind](https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)
[^openai-plan]: Sam Altman and Jakub Pachocki, “Built to benefit everyone: Our plan for OpenAI,” 2026-06-08. [OpenAI](https://openai.com/index/built-to-benefit-everyone-our-plan/)
[^sakana-rsi]: Sakana AI, “Continuous Self-Improvement: Towards a RSI Lab,” 2026-06-05. [Sakana AI](https://sakana.ai/rsi-lab/)
[^dgm]: Jenny Zhang et al., “Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents,” arXiv:2505.22954. [arXiv HTML](https://arxiv.org/html/2505.22954v2)
[^metr]: METR, “Measuring AI Ability to Complete Long Tasks,” 2025-03-19. [METR](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)
[^model-collapse]: Ilia Shumailov et al., “AI models collapse when trained on recursively generated data,” Nature, 2024. [Nature](https://www.nature.com/articles/s41586-024-07566-y)
