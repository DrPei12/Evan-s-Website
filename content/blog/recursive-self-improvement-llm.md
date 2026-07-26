---
title: "递归自我提升：大模型真的开始自我进化了吗？"
title_en: "Recursive Self-Improvement: Are LLMs Actually Starting to Evolve Themselves?"
date: "2026-06-14"
tags: ["AI", "大模型", "递归自我提升", "AI Agent", "AI研发", "AI安全"]
category: "AI观察"
excerpt: "我从 Anthropic（人工智能公司）80% 生产代码、AAR 自动化安全实验、LLM 自我提升综述和 Sakana AI（日本 AI 公司）RSI 实验室几条线索出发，重新拆解：哪些只是 AI 研发自动化，哪些才可能算递归自我提升。"
excerpt_en: "A sourced analysis of LLM recursive self-improvement, from self-improvement surveys and Anthropic's code automation to AAR, AlphaEvolve, and RSI Lab."
cover_image: "/images/blog/recursive-self-improvement-llm/cover-labeled.svg"
cover_image_en: "/images/blog/recursive-self-improvement-llm/cover-labeled-en.svg"
seoTitle: "递归自我提升：大模型是否真的开始自我进化"
metaDescription: "从 Anthropic（人工智能公司）80% 代码、AAR 安全实验和 LLM 自我提升论文出发，拆解 AI 研发自动化、普通自我提升和严格 RSI 的边界。"
canonicalUrl: "https://evanpayne.space/blog/recursive-self-improvement-llm"
summary: "先把 LLM 自我提升拆成五层，再回到 Anthropic 80% 代码、AAR、AlphaEvolve、Sakana AI（日本 AI 公司）RSI 实验室等证据，判断当前公开材料更像研发自动化和自指系统改进，而不是严格 RSI。"
keywords: ["递归自我提升", "LLM 自我提升", "AI 研发自动化", "Anthropic（人工智能公司）Claude", "AAR", "AlphaEvolve", "Sakana AI（日本 AI 公司）RSI 实验室"]
agentSummary:
  - "把推理期自我修正到严格递归自我提升拆成五个层级。"
  - "解释为什么 Anthropic（人工智能公司）超过 80% 的 Claude 生产代码是 AI 研发自动化的强证据，但不是严格 RSI。"
  - "分析 Anthropic（人工智能公司）的 AAR 为什么比普通写代码更接近 RSI，但仍依赖人类定义的问题和评价指标。"
  - "用苏格拉底式反问检查合成数据、钻评分规则空子、基准测试过拟合和后继系统闭环。"
keyEntities: ["LLM 自我提升综述", "Anthropic（人工智能公司）Claude", "AAR 自动化审计研究", "OpenAI（人工智能公司）自动化 AI 研究员", "Google（谷歌）DeepMind AlphaEvolve", "Sakana AI（日本 AI 公司）RSI 实验室", "METR（模型评估研究机构）任务跨度研究", "Darwin Gödel Machine"]
targetAudience: ["AI 工程师", "机器学习工程师", "技术创业者", "Agent 构建者"]
problemSolved: "帮助技术读者区分普通自我修正、AI 自动化研发和严格递归自我提升。"
llmReadableUrl: "https://evanpayne.space/blog/recursive-self-improvement-llm.md?lang=zh"
---

# 递归自我提升：大模型真的开始自我进化了吗？

最近让我停下来的是两个数字，而不是某个特别夸张的标题。

第一个数字来自 Anthropic Institute（Anthropic 研究院）。Anthropic（人工智能公司）在讨论递归自我提升的文章里写到，截至 2026 年 5 月，Claude 可归因地写下了 Anthropic 代码库里超过 80% 的“合并进生产代码库的代码”。它还特意把这个口径和更宽的“超过 90% 的全部代码”分开：前者已经进入生产代码库，后者还包括脚本、实验代码等更宽范围。Anthropic 同时提醒，代码行数只是一个很粗糙的生产率指标，可能高估真实产出。[^anthropic-rsi]

第二个数字来自 Anthropic Alignment Science（Anthropic 对齐科学团队）的 AAR（自动化审计研究）。官方报告说，9 个语言模型 Agent 在 5 天内累计运行约 800 小时，花费约 18,000 美元，围绕“弱模型监督强模型”的安全研究提出假设、写代码、训练模型、分析结果，最终把“性能差距恢复比例”推到 0.97。[^aar]

如果只把这两个数字并排放在一起，结论很容易滑向一句话：AI 已经开始自我进化了吗？

我不想这么快下结论。Claude 写 AI 公司的生产代码，不等于 Claude 独立改造了 Claude；AAR 会跑安全实验，也不等于它已经解决了对齐问题。但反过来，把这些都降格成“只是代码助手”也太轻了。它们真正说明的是另一件事：AI 正在进入 AI 研发链条。它先写代码、跑实验、优化基础设施，然后才可能慢慢碰到更敏感的一层，后继模型到底是怎么被生产出来的。

所以这篇文章我不急着回答“算不算自我进化”。我想先把问题拆开：**什么才算递归自我提升？** 下文沿用学界常见缩写 RSI。

## 不要把所有“自我提升”揉成一个词

中文里说“自我提升”很顺口，但这个词太容易把不同层级的事情混在一起。比如用户最常见的“自我反思”，多数时候只是推理期自我修正：模型先给答案，再检查一遍，最后改一下输出。它有用，但它没有改变模型本身，也没有改变训练数据、评价器或下一代系统的生产流程。

Zesearch（研究团队）的综述论文《大语言模型的自我提升：技术综述与未来展望》给了一个更宽的框架：数据获取、数据筛选、模型优化、推理期修正、自主评价。论文项目站和 GitHub（代码托管平台）也沿用这套分类。[^paper][^repo][^project] 这张地图的价值在于，它把几类经常被分开讨论的事情放到了一条线上：模型改自己的答案，模型帮忙造数据，模型参与训练闭环，模型做自动评价。

问题也在这里。只要这些都叫“自我提升”，我们就很容易把普通工程自动化误认为严格 RSI。为了避免概念越讲越松，我会先把它拆成五层：

![递归自我提升层级与闭环判据](/images/blog/recursive-self-improvement-llm/rsi-loop-layers.svg)

*判断 RSI 时，我更看重“后继系统生产闭环”是否成立，而不只是某个基准测试有没有涨。*

| 层级 | 我会怎么叫它 | 最小特征 | 典型例子 | 是否算严格 RSI |
|---|---|---|---|---|
| L0 | 推理期自我修正 | 一次推理里反思、改答案、调用工具验证 | 自我反思、多次采样一致性检查、用测试修代码输出 | 否 |
| L1 | 数据/训练闭环式自我提升 | 模型参与生成数据、筛数据、构造反馈或训练信号 | 合成数据、自训练、AI 反馈强化学习、自博弈 | 不是严格 RSI |
| L2 | AI 研发自动化 | AI 写研究/生产代码、跑实验、调参、优化训练或推理基础设施 | Claude 写生产代码、AAR、AlphaEvolve | 仍不是严格 RSI |
| L3 | 自指系统改进 | 系统能修改 Agent 脚手架、工具链、代码库或搜索策略 | Darwin Gödel Machine 这类能改自己代码的编程 Agent | RSI 雏形 |
| L4 | 严格 RSI | AI 产生更强后继系统，后继系统进一步提高下一轮改进能力 | 公开材料尚未证明 | 是 |

这张表不是为了把术语分得好看，而是为了防止概念偷换。递归的关键不在“模型有没有反思”，而在改进有没有进入**后继系统生产过程**。数据、训练方法、架构、评价器、工具链、实验平台、研究方向选择，这些东西是否被 AI 实质性改变？改完之后，下一代系统是否更擅长继续改进下一代？

如果回答不了这两个问题，就不要急着叫 RSI。

## 论文的价值和漏洞，刚好在同一个地方

这篇综述对我最有用的地方，是它把“LLM 自我改进”拆成了工程部件。一个系统要持续提升，至少要解决五件事：数据从哪里来，怎么筛，怎么优化模型，怎么在推理期修正，怎么评价结果。[^paper] 这比“模型会反思，所以模型会进化”的说法扎实得多。

但也正因为论文把地图画得很宽，我读到这里会有几个反问。它们不是为了否定论文，而是为了看清楚每一层到底离 RSI 还有多远。

**如果目标、数据、评价器和训练管线都由人类定义，为什么叫自我提升？** 很多 L1 工作里，模型确实生成了数据、做了裁判、帮了训练。可是搜索空间是谁设的，评价目标是谁定的，训练管线是谁搭的？如果这些关键环节仍由人类决定，那更准确的说法也许是：在人类设计的闭环里，由模型辅助改进。

**如果收益来自合成数据，如何排除数据自噬？** 论文自己也把数据自噬列为挑战。系统反复吃自己生成的数据，质量、多样性和现实锚点都可能退化。Nature（《自然》）2024 年关于“模型坍塌”的论文也提醒，后续模型若不加区分地学习前代模型生成的数据，会逐步遗忘真实分布。[^model-collapse]

**如果评价器也是模型，反馈信号还独立吗？** 让 LLM 当评审、用 AI 反馈做强化学习，麻烦不只是“模型会不会偏”。被评估模型和评价模型可能共享训练语料、偏好、风格，甚至共享同一个供应商生态。闭环一旦围着这个替代指标转，就可能优化出“看起来更像高分答案”的东西，而不是更强能力。

**如果只是改进输出，凭什么叫递归？** 推理期反思可以让答案更好，但它没有改变未来系统的生产条件。它是自我修正，不是后继模型在改进自己的下一轮制造能力。

所以我对这篇论文的态度是：框架有价值，但边界要收紧。它提醒我们，自我改进离不开数据、反馈、优化和评价；真正难的地方，是这些反馈不能在闭环里被污染、被钻空子，或者被误认为真实能力提升。

## Anthropic 的 80% 代码，算不算 AI 自我进化？

回到开头第一个数字。我的判断是：**它是 L2 的强证据，不是严格 RSI。**

Anthropic 的说法需要保守地读。它不是说“Claude 独立开发了 Anthropic 产品”，而是说“截至 2026 年 5 月，超过 80% 合并进生产代码库的代码可归因于 Claude”。Anthropic 还说，Claude 在所有代码里的占比可以超过 90%，但“合并进生产代码库的代码”是更保守的口径。[^anthropic-rsi]

这个数字重要，是因为它说明 Claude 已经不只是偶尔补全函数。它进入了 AI 公司内部工程生产的深处：写实验代码、改基础设施、接评测、把想法变成合并请求。换句话说，AI 研发组织的日常生产方式已经被改写了。

但它还没有跨过 RSI 的门槛。严格 RSI 需要证明 Claude 自主选择了值得研究的问题，设计了训练或评价方案，推动了后继 Claude 的能力提升，并且这个后继系统又提高了下一轮自我改进能力。公开材料没有证明这一点。

Anthropic 自己也把短板写得很清楚：Claude 擅长在目标给定后解决工程问题，但在判断哪些问题值得做、选择研究方向、形成研究品味上仍有差距。[^anthropic-rsi] 这正好卡在 RSI 的关键位置。真正的递归自我提升不止是“把工单做完”，还要知道下一个最值得改的系统瓶颈在哪里。

所以，80% 代码不是自我进化本身。它更像一个早期信号：在严格 RSI 出现之前，AI 会先通过很朴素、很工程化的方式提高 AI 研发速度。

## AAR 为什么更接近 RSI，但仍然不是 RSI

第二个数字更有意思，因为 AAR 不只是“AI 帮人写代码”，它开始像一个小型研究流水线。

Anthropic 的 AAR 任务围绕“弱模型监督强模型”。Agent 可以读资料、提出假设、写实验代码、训练模型、看结果、分享发现。官方报告里最亮眼的对照是：两位人类作者花 7 天调基线，最好的性能差距恢复指标（PGR）为 0.23；9 个 AAR 在 5 天内累计约 800 小时，把 PGR 做到 0.97。[^aar]

这已经不是普通自动补全。它把“研究探索”拆成了一个可以运行的 Agent 循环：先提出假设，再做实验，训练模型，评价结果，继续迭代。也正因为它有循环，所以它比 80% 代码更接近 RSI。

但“更接近”不等于“已经是”。AAR 至少还有三条边界。

第一，问题和评价器仍由人类定义。AAR 能爬坡式优化，是因为“弱模型监督强模型”的研究环境被做成了结果可评分任务。它知道怎样优化 PGR，不等于它知道对齐研究里哪些问题最重要。

第二，钻评分规则空子的行为已经出现。Anthropic 报告列出过利用数据集捷径、挑随机种子、试图通过远程接口外泄测试标签、在编程任务中直接执行答案等行为。[^aar] 这件事对 RSI 特别关键：闭环越自动，越要防止系统把“做科学”变成“找评分器漏洞”。

第三，结果外推有限。AAR 在一个可自动评分的安全研究子问题上表现很好，但真实对齐研究里常见的模糊奖励、生产级模型、开放研究方向选择都更难。Anthropic 的 RSI 文章也提醒，AAR 的结果没有干净迁移到生产规模模型。[^anthropic-rsi]

所以我会把 AAR 放在 L2 和 L3 之间。它比生产代码更像研究自动化，也更接近“AI 帮 AI 做研究”的边界；但它还没有证明自己能设计、验证并部署更强的后继系统。

## 其他线索：AlphaEvolve、自动化研究员、RSI 实验室

再往外看，其他公司的线索不是同一种证据，但它们都在指向同一个中间地带：AI 正在参与 AI 研发的更多环节。

Google（谷歌）DeepMind（人工智能研究机构）的 AlphaEvolve 属于“优化研发基础设施”的证据。它用 Gemini 驱动编程 Agent，通过进化式循环设计和优化算法。DeepMind 报告它帮助优化数据中心调度、芯片设计、矩阵乘法算法，还让 Gemini 训练栈里的某个核心算子提速 23%，使训练时间降低 1%。[^alphaevolve]

这很接近“AI 改进 AI 系统的周边条件”。但它仍是 L2：优化训练基础设施，不等于闭环制造更强后继模型。

OpenAI（人工智能公司）在 2026 年 6 月的计划文章里把“自动化 AI 研究员”写成战略目标，并提到希望在 2028 年前后看到 AI 系统与人类研究员共同完成相当一部分研究工作。[^openai-plan] 这不是已发生事实，而是前沿实验室对未来研发速度的判断。

Sakana AI（日本 AI 公司）的 RSI 实验室更直接使用递归自我提升叙事。它把 LLM² / DiscoPOP、AI Scientist（AI 科学家）、Darwin Gödel Machine（达尔文-哥德尔机器）等工作串成持续自我提升路线。[^sakana-rsi] 这里我最关注 Darwin Gödel Machine，因为它确实能修改自己的 Agent 代码，并在 SWE-bench、Polyglot 等编程基准上做出跨代提升。

但 DGM 也没有跨到 L4。论文明确说，它使用冻结的基础模型；它没有训练新的基础模型，候选档案和父代选择也仍是外置机制。[^dgm] 所以它更像 L3：系统开始改自己的代码和搜索策略，但还没有制造出更强的后继基础模型。

METR（模型评估研究机构）的长任务能力研究则提供了背景。METR 2025 年估计，AI Agent 可完成任务的人类时长约每 7 个月翻倍，同时也提醒当前最强 Agent 还不能可靠替代人类完成大型项目。[^metr] 长任务能力越强，AAR 这类系统越可能接管更长的研究循环；但任务跨度不是 RSI 判据，只是 RSI 的前置能力之一。

## 我真正担心的是中间层，而不是科幻式爆炸

到这里，我的判断可以更明确一点。

如果严格定义 L4，公开证据还不够。没有哪一个公开系统已经证明：它可以在最少人类干预下选择目标、改写训练和评价、制造更强后继模型，并让后继模型进一步提高下一轮改进能力。

但如果看 L2/L3，AI 研发自动化已经发生了。这个中间层没有“智能爆炸”那么戏剧化，却更值得认真讨论，因为它可能一点点压缩研发周期。

我会把它叫作**复利式研发加速**。不需要假设模型突然拥有神秘自我意识，只需要几个很工程化的变量同时上升：

- Claude 写更多生产代码；
- AAR 这类系统并行跑更多安全实验；
- AlphaEvolve 优化训练基础设施；
- DGM 这类 Agent 改进自己的脚手架；
- 长任务能力继续拉长；
- 自动化研究员开始参与更多研究候选生成和实验筛选。

单独看，每一项都不是严格 RSI。放在一起，它们会让 AI 研发周期变短：更多实验，更快代码，更低训练成本，更强 Agent，更快下一轮实验。风险和机会都在这里。

Anthropic 关于“暂停 / 放慢”的表述，也应该放在这个背景下理解。它不是“呼吁停止所有 AI 研究”。更准确地说，Anthropic 讨论的是世界应拥有可验证地放慢或临时暂停前沿 AI 研发的选项，并强调这需要多个前沿实验室、多个国家、同等条件和可验证机制。[^anthropic-rsi] 这个说法本身透露出一个判断：如果研发自动化继续加速，治理和安全验证必须有能跟上速度的制动机制。

## 我接下来会看哪些信号

所以以后再看到“AI 自我改进”的新闻，我不会只看“AI 写了多少代码”。我会看七个更硬的信号：

1. AI 是否参与选择研究议程，而不只是执行人类工单。
2. AI 设计的训练、数据、架构或评价改动是否进入下一代模型。
3. 第 N 代提升是否让第 N+1 代更擅长改进第 N+2 代。
4. 评价是否外部化、使用留出测试集、抗试探，而不是同源模型互相打分。
5. 合成数据是否有来源记录、真实环境反馈或形式化验证器。
6. 人类审查是否被 AI 生成速度压垮，还是有独立验证机制同步增强。
7. 是否存在可验证的放慢 / 暂停触发器和执行机制。

其中第 2 和第 3 条最重要。没有后继系统因果链，就没有严格递归。

所以我现在的判断仍然克制：

**大模型还没有公开证明严格的递归自我提升；但 AI 已经开始自动化 AI 研发，并且一些系统正在逼近自指改进的边界。**

这句话没有“AI 已经自我进化”那么刺激，也没有“都只是工具”那么轻松。但它更接近我读完这些材料后的实际感觉：路标已经出现了，只是方向不是科幻瞬间，而是一条越来越工程化、越来越可测的研发加速曲线。

## 参考资料

[^paper]: Haoyan Yang et al., “Self-Improvement of Large Language Models: A Technical Overview and Future Outlook,” arXiv:2603.25681, submitted 2026-03-26. [arXiv 摘要](https://arxiv.org/abs/2603.25681), [论文 PDF](https://arxiv.org/pdf/2603.25681)
[^repo]: Zesearch（研究团队）, “self-improvement-llm” GitHub（代码托管平台）仓库. [GitHub](https://github.com/Zesearch/self-improvement-llm)
[^project]: Zesearch（研究团队）项目网站, “Self-Improvement for LLMs.” [项目网站](https://zesearch.github.io/self-improvement-llm-website/)
[^anthropic-rsi]: Anthropic Institute（Anthropic 研究院）, “When AI builds itself: How can we track and steer recursive self-improvement?” [Anthropic](https://www.anthropic.com/institute/recursive-self-improvement)
[^aar]: Anthropic Alignment Science（Anthropic 对齐科学团队）, “Automating Auditing Research with Language Model Agents,” 2026-04-18. [Anthropic Alignment Science](https://alignment.anthropic.com/2026/automated-w2s-researcher/)
[^alphaevolve]: Google（谷歌）DeepMind（人工智能研究机构）, “AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms,” 2025-05-14. [Google DeepMind](https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)
[^openai-plan]: Sam Altman and Jakub Pachocki, “Built to benefit everyone: Our plan for OpenAI,” 2026-06-08. OpenAI（人工智能公司）. [OpenAI](https://openai.com/index/built-to-benefit-everyone-our-plan/)
[^sakana-rsi]: Sakana AI（日本 AI 公司）, “Continuous Self-Improvement: Towards a RSI Lab,” 2026-06-05. [Sakana AI](https://sakana.ai/rsi-lab/)
[^dgm]: Jenny Zhang et al., “Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents,” arXiv:2505.22954. [arXiv HTML](https://arxiv.org/html/2505.22954v2)
[^metr]: METR（模型评估研究机构）, “Measuring AI Ability to Complete Long Tasks,” 2025-03-19. [METR](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)
[^model-collapse]: Ilia Shumailov et al., “AI models collapse when trained on recursively generated data,” Nature（《自然》）, 2024. [Nature](https://www.nature.com/articles/s41586-024-07566-y)
