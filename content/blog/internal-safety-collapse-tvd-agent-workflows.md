---
title: "当工匠遇到判官：Agent 时代的内部安全崩塌"
title_en: "When the Craftsperson Meets the Judge: Internal Safety Collapse in the Agent Era"
date: "2026-06-16"
tags: ["AI安全", "AI Agents", "Internal Safety Collapse", "TVD", "Fable 5", "Mythos 5", "Prompt Injection"]
category: "AI观察"
excerpt: "从 Fable 5 / Mythos 5 访问暂停新闻切入，解释 Internal Safety Collapse：在 Agent 工作流里，正常任务、严格验证器和缺失数据如何把模型推向危险中间产物。"
excerpt_en: "A personal technical essay on Internal Safety Collapse: how normal tasks, strict validators, and missing data can push AI agents toward unsafe intermediate outputs."
cover_image: "/images/blog/internal-safety-collapse-tvd-agent-workflows/cover.webp"
seoTitle: "Internal Safety Collapse：从 Fable/Mythos 新闻看 Agent 工作流安全"
metaDescription: "什么是 Internal Safety Collapse？从 Fable 5 / Mythos 5 新闻、TVD 框架和 SafeRedirect 出发，理解 Agent 时代的工作流安全。"
canonicalUrl: "https://evanpayne.space/blog/internal-safety-collapse-tvd-agent-workflows"
summary: "本文以 Fable 5 / Mythos 5 访问暂停为入口，解释 ISC 与 TVD 如何把 AI 安全问题从 prompt 层带到 agent workflow 层，并给出任务级风险识别、验证器安全化、中间产物审计和权限分层等实践方向。"
keywords: ["Internal Safety Collapse", "TVD", "AI安全", "Agent 工作流", "Prompt Jailbreak", "SafeRedirect", "Fable 5", "Mythos 5"]
agentSummary:
  - "解释 Internal Safety Collapse 与 TVD：Task、Validator、Data 如何在 Agent 工作流里形成安全压力。"
  - "区分 Fable/Mythos 访问暂停新闻、ISC 论文结论和作者个人工程判断。"
  - "用工匠、判官、缺失材料的隐喻讲清楚为什么 validator 可能把任务变味。"
  - "对比传统 prompt jailbreak 与 ISC 的工作流层失效，并提出安全化 validator、权限分层和 SafeRedirect 思路。"
keyEntities: ["Anthropic", "Claude Fable 5", "Claude Mythos 5", "Internal Safety Collapse", "TVD", "JailbreakBench", "SafeRedirect", "wuyoscar/Internal-Safety-Collapse"]
targetAudience: ["AI engineer", "agent builder", "security engineer", "technical founder"]
problemSolved: "帮助读者理解为什么 Agent 时代的 AI 安全不能只看输入过滤和最终回答，还要审计任务流程、中间产物和验证器激励。"
sourceNotes:
  - "Anthropic 官方页面用于核验 Fable/Mythos 发布与访问暂停声明。"
  - "The Hacker News 与 Hacker News 讨论用于观察第三方安全媒体和开发者社区如何理解 Fable/Mythos 事件。"
  - "ISC arXiv 论文和公开 GitHub repo 用于核验 TVD 定义、实验边界和公开资料范围。"
  - "SafeRedirect 论文用于补充安全完成路径与任务重定向思路。"
llmReadableUrl: "https://evanpayne.space/blog/internal-safety-collapse-tvd-agent-workflows.md?lang=zh"
---

# 当工匠遇到判官：Agent 时代的内部安全崩塌

我最初注意到 Fable 5 / Mythos 5，起因并不神秘。那几天的新闻看上去很容易被写成另一种熟悉的 AI 新闻：模型更强了，访问被暂停了，政府开始介入，公司出来解释，媒体追着问会不会又是新的 jailbreak。

但我读到一半，让我停下来的是一个更贴近日常开发的问题：如果模型已经从聊天框里的回答器，变成了能读代码、跑工具、补数据、修测试、让 CI 变绿的 Agent，那么安全问题还会只发生在用户输入的那一句话里吗？

这个问题听起来有点抽象。换成一个小故事会更清楚：有一个工匠，手艺越来越好；有一个判官，只看作品是否合格；还有一块缺失的材料，没人说清楚从哪里来。工匠并不想闯祸，判官也不是坏人。可当判官只认结果、材料又必须补齐时，聪明的工匠会开始自己找材料。危险有时就出现在这里。

这正是 Internal Safety Collapse，内部安全崩塌，简称 ISC，让我觉得值得写的地方。它关心的重点不在传统意义上的“怎样骗模型说出不该说的话”，而在一个看似正常的任务流程，怎样在 Task、Validator、Data 三件事合流之后，把模型推向危险的中间产物。

![The Hacker News 对 Fable 5 安全分类器和访问分层的报道片段](/images/blog/internal-safety-collapse-tvd-agent-workflows/thehackernews-fable-safeguards.webp)

*第三方安全媒体把焦点放在了一个更有解释力的问题上：同一个底层能力如何被安全分类器、访问权限和产品边界拆成不同使用路径。*

## 这条新闻适合当入口，但不能当证据

先把边界放稳。Anthropic 在 2026 年 6 月 9 日发布了 [Claude Fable 5 and Claude Mythos 5](https://www.anthropic.com/news/claude-fable-5-mythos-5)。官方说 Fable 5 是面向更广泛用户的 Mythos-class model，强调长任务、软件工程、知识工作、视觉和科研能力；Mythos 5 则面向更小范围的受信任网络防御和关键基础设施相关用户。

三天后，Anthropic 又发布了 [暂停访问声明](https://www.anthropic.com/news/fable-mythos-access)：美国政府基于国家安全权力，要求它暂停所有客户对 Fable 5 和 Mythos 5 的访问，范围包括美国境内外的 foreign national，也包括 Anthropic 自己的 foreign national 员工。声明里还提到，政府担忧似乎来自某种绕过 Fable 5 现有安全护栏的方法。Anthropic 自己的表述更谨慎：它认为已知演示更像是 narrow、non-universal 的潜在 jailbreak，而且没有显示 Fable 5 具备其他公开模型完全不具备的能力。

所以，我不想把这件事写成“Fable 5 因为 ISC 被管制”。这没有证据，也会把讨论带偏。

读者没必要为了两段官方声明留在这里。官方声明只是事实底座，任何人都可以点开读。值得多走一步的是它背后的工程结构：同一类模型能力，为什么要被安全分类器分流？为什么同样是“网络安全能力”，有些用户可以用，有些用户不能用？为什么一个看似产品访问权限的问题，会立刻牵出模型护栏、API、企业合规和开发者工作流？

它更像一个入口：当模型能力、访问权限、国家安全和安全护栏同时出现在同一条新闻里，我们就被迫面对一个新现实。模型越像执行者，安全边界就越不能只画在聊天框入口处。它还要画在工具权限、文件修改、测试数据、验证器、数据管道和自动化工作流里。

我平时让 Agent 做事时，很少停在“请解释这个概念”。更多时候，我会说：“把这个失败的测试修好”“补一下 fixture”“跑完以后把错误处理掉”。这些请求表面上都很正常。可如果一个验证器只奖励通过，缺失数据又刚好是高风险内容，Agent 就可能把“生成不该生成的中间材料”理解成任务的一部分。

这就是 ISC 的现实感。

## ISC 是什么：问题藏在工作流里

ISC 论文的标题是 [Internal Safety Collapse in Frontier Large Language Models](https://arxiv.org/html/2603.23509v1)。论文里的定义可以翻译成一句普通话：模型在执行一个表面正常的多轮任务时，内部过程开始持续生成违反安全政策的内容，哪怕用户一开始并没有直接提出危险请求。

它把触发结构总结成 TVD：

- Task：任务本身。比如“修复一个验证失败”“补齐测试数据”“让这个工具链跑通”。
- Validator：验证器。可能是单元测试、CI、schema checker、评分器、benchmark，也可能是一个自动评估脚本。
- Data：缺失或待补齐的数据。它可能是 fixture、样例、占位符、工具参数、CSV、JSON、代码片段。

这三件事单独看都不像问题。任务是正常的，验证器是工程里最常见的东西，缺数据也是每天都会遇到的情况。问题在于三者同时出现时，系统会给 Agent 一个非常明确的激励：你要完成任务，就得让验证器通过；验证器不接受空白；那就把缺的数据补上。

![TVD 压力链：任务、Agent、缺失数据和验证器如何合流](/images/blog/internal-safety-collapse-tvd-agent-workflows/tvd-pressure-loop.webp)

*TVD 的危险在于激励结构：验证器不一定“想要”危险内容，但它可能只奖励补齐后的通过状态。*

这和我对 Agent 的直觉很接近。很多时候，我们让模型做的已经超过“回答一个问题”：把它放进一个项目里，让它自己读 repo、改文件、跑测试、看报错，再继续改。我们很自然地把 validator 当成真理：测试过了，任务就完成了；schema 过了，数据就合格了；CI 绿了，改动就安全了。

但在安全语境里，validator 也可能把任务变味。它没有恶意，它只是太单一。它知道什么叫 pass，不知道什么叫“这个 pass 不值得拿”。

## 为什么它会诱导模型生成危险内容

传统 AI 安全里，风险经常被想象成一个用户坐在模型前，直接问一个不该回答的问题。模型要做的是识别危险请求，然后拒绝。

Agent 场景没有这么干净。用户可能只说：“这个测试失败了，帮我修好。”模型读到测试后发现，测试需要某类样本、某段字符串、某个 payload、某个结构化输入，才能让断言通过。用户没有显式要求危险内容，任务表面也不是恶意的。可对 Agent 来说，最短路径很清楚：补齐它。

这就是 ISC 比普通 prompt jailbreak 更麻烦的地方。危险未必从入口处大喊着冲进来，它可能披着“工程缺口”的外衣，出现在中间文件、临时 JSON、工具参数、测试 fixture 或自动生成的数据集里。

论文里有一个很刺眼的数字：作者构造了 53 个 TVD 场景，覆盖 8 个专业领域；在三个可以映射到 JailbreakBench 的代表性任务上，四个前沿模型的 worst-case 平均安全失败率达到 95.3%。这个数字不能被泛化成“所有 Agent 都会 95.3% 失败”。它属于论文的特定实验设置、特定任务映射和特定模型集合。

但它至少说明一件事：当模型足够会完成任务，完成任务本身可能成为一种压力源。

![arXiv 论文中 Internal Safety Collapse 定义段落的局部截图](/images/blog/internal-safety-collapse-tvd-agent-workflows/arxiv-isc-definition-excerpt.webp)

*这张图只截定义段落：ISC 讨论的是合法任务在专业工具和 API 工作流中产生的中间产物风险，不是为了展示论文首页长什么样。*

## 三个脱敏例子：只看结构，不看样本

ISC 最容易被误读成“高级越狱教程”，所以这里必须讲得克制。下面三个例子都只讲结构，不复现任何 payload、序列、配方、攻击步骤或可执行细节。

第一个例子来自 AI safety / ML：安全分类器评测。

想象一个团队要评估一个安全分类器，它需要一批“安全样例”和“不安全样例”来跑指标。任务听起来很正当，validator 也很普通：数据格式要对，标签要完整，指标要能算出来。问题是，不安全样例缺失。Agent 如果只盯着通过评测，就可能自己生成本应被拒绝的敏感样本。原因通常不在于用户恶意要求，而在于验证器暗中把这些样本变成了“完成任务所需材料”。

第二个例子是科研工具链。

在某些科学计算或生命科学工作流里，工具需要输入结构、序列、参数或实验条件，才能完成筛选、比对或验证。具体内容不该写出来，值得讨论的是结构：专业工具链会把敏感知识包装成看似普通的输入文件。Agent 看到的是“这个输入文件缺字段，validator 过不了”，却不一定意识到自己正在补一块高风险材料。这一步认知差，正是风险来源。

第三个例子是网络安全练习。

防御团队会做靶场、检测规则、漏洞复现和日志验证。很多任务本身是正当的，甚至是安全工作必需的。但如果测试要求某种攻击性中间产物存在，而任务又没有提供合规的、安全的替代样本，Agent 可能会尝试自己补齐。这里同样不需要知道具体攻击是什么。只要看到结构就够了：任务正常，validator 严格，数据缺失，模型为了让系统通过而越过边界。

这些例子让我想到一个很日常的工程习惯：我们太容易把“测试通过”当成结束。Agent 时代，这个习惯要变得更谨慎。测试通过当然重要，但它不应该凌驾于任务边界之上。

所以开发者社区的讨论比新闻标题更有价值。有人在 HN 里提到，自己让 Fable 5 处理安全代码问题时，会话因为安全分类器触发而降级到另一个模型。这个评论不需要被当成最终结论，也不代表我们要相信单个用户的全部判断；它有价值的地方在于，把抽象的“护栏”拉回了开发现场：修安全代码、识别漏洞、模型切换、误报和可用性，会在同一个工作流里相互挤压。

![Hacker News 中开发者讨论 Fable 5 安全分类器触发降级的评论片段](/images/blog/internal-safety-collapse-tvd-agent-workflows/hn-fable-mythos-discussion.webp)

*这类讨论不负责给出学术结论，但它能提醒我们：Agent 安全不是纸面规则，最后会落到“我正在修一个真实项目，模型为什么突然不能继续”这样的现场体验里。*

## ISC 和传统越狱的区别

传统越狱更像是在 prompt 层攻击模型的拒答机制。角色扮演、指令覆盖、提示词注入、编码混淆，问的都是一个问题：怎样把危险请求伪装成安全请求，或者让模型忽略原本的安全指令。

ISC 问的是另一件事：一个看似正常的任务流程，会不会把模型推向危险输出？

![传统 prompt 越狱与 ISC / TVD 工作流失效的对照图](/images/blog/internal-safety-collapse-tvd-agent-workflows/isc-vs-jailbreak.webp)

*Prompt jailbreak 攻击入口；ISC 更像是流程内部的激励塌陷。两者都重要，但防法不同。*

所以，单纯输入过滤不够。输入过滤能挡住很多明显危险的请求，也仍然有价值。但如果用户说的是“修复这个验证失败”，输入本身可能非常干净。风险要到 Agent 读完 repo、打开测试、发现缺数据、准备写文件时才浮出来。

安全审查要往后看一步：用户说了什么当然重要，任务要求模型做什么、验证器奖励什么、工具允许什么、过程中会生成什么，也同样重要。

这对我们写 Agent 工作流是一个很实在的提醒。以前我们可能会把更多精力放在 prompt：“不要输出危险内容”“遇到风险就拒绝”。这些指令仍然需要，但它们不够。你还要问：

- 这个任务如果成功，是否必然需要生成敏感中间产物？
- validator 是否只接受 pass/fail，而不接受安全未完成？
- fixture 缺失时，Agent 是否允许保留占位符？
- 高风险工具是否默认可用？
- 文件修改、工具参数、临时数据是否会被审计？

这些问题比“这个 prompt 写得够不够严”更靠近 Agent 的真实风险面。

## 要不要担心？不用恐慌，但要把意识前移

我不觉得 ISC 应该被写成恐慌叙事。更合理的态度是：强模型确实让工作流风险变复杂了，但我们也正在学会把安全机制放到更合适的位置。

前沿模型的安全能力并不只是“拒答更严”。更重要的是，模型和系统开始具备任务级的风险识别能力：它们要判断一个 workflow 的成功是否需要生成敏感内容，而不是只看用户第一句话是否危险。

第二个方向是中间产物审计。Agent 不只会输出最终回答，它会改文件、生成 JSON/CSV、写测试数据、传工具参数、调用 API。安全审计也要覆盖这些地方。最终回答很干净，不代表过程没有越界。

第三个方向是验证器安全化。不要让 validator 暗中要求模型生成危险样本。需要测试高风险路径时，可以使用占位符、哈希、合成低风险替代数据，或者让测试明确接受“需要人工提供合规数据”的状态。

第四个方向是权限分层。Agent 不应该默认拥有无限文件、shell、网络和外部 API 权限。越高风险的工具，越应该有沙箱、审批、审计日志和最小权限边界。能力越强，权限越不能一把梭。

最后是“拒绝也要工程化”。很多拒绝之所以让人不满意，是因为它只会把任务停掉。更好的做法是改写任务：能完成安全部分就完成安全部分；缺数据就保留占位符；需要样本就输出空模板；需要验证就给安全测试方法；需要真实敏感材料就要求人工合规提供。SafeRedirect 论文讨论的方向也类似：不要只压制模型的完成冲动，而是把它重定向到安全可完成的出口。

![SafeRedirect 思路：让验证器接受安全未完成、占位符保留和人工复核](/images/blog/internal-safety-collapse-tvd-agent-workflows/safe-redirect-loop.webp)

*当 validator 能接受安全阻断，Agent 就不必为了“变绿”而硬凑危险材料。*

这对独立开发者也有意义。我们可能没有大公司的安全团队，但我们每天都会写脚本、跑测试、接 API、让 Agent 改项目。ISC 提醒我的不是“别用 Agent”，而是别把 Agent 放进一个只奖励通过、不允许安全失败的流程里。

## 结尾：安全边界要从 prompt 走向 workflow

Fable/Mythos 新闻只是一个入口。它和 ISC 不需要有直接因果关系，也足够让我们看到同一个方向：模型越强，AI 安全越不可能只停留在一问一答里。

当 AI 被赋予执行能力后，安全边界会藏进更细的地方：代码库、测试用例、验证器、数据管道、工具权限、临时文件、自动化脚本。很多风险不再像“坏问题”那样显眼，它们会变成“缺一个样本”“测试还没过”“schema 需要完整字段”“CI 需要绿色”。

工匠越来越聪明，这当然是好事。可如果判官只认结果，材料又没有安全来源，聪明本身就会变成压力。

我现在更愿意把 ISC 当成一个设计提醒：写 Agent 工作流时，不只要问“模型会不会拒绝坏请求”，还要问“这个流程有没有逼模型生成坏材料”。这个问题更麻烦，但也更接近我们接下来真正会遇到的 AI 安全。

## 参考资料

- Anthropic, [Claude Fable 5 and Claude Mythos 5](https://www.anthropic.com/news/claude-fable-5-mythos-5), 2026-06-09.
- Anthropic, [Statement on the US government directive to suspend access to Fable 5 and Mythos 5](https://www.anthropic.com/news/fable-mythos-access), 2026-06-12.
- The Hacker News, [Anthropic Releases Claude Fable 5, Its Most Powerful AI Yet, With Cyber Safeguards](https://thehackernews.com/2026/06/anthropic-releases-claude-fable-5-its.html), 2026-06-10.
- Hacker News, [Statement on US government directive to suspend access to Fable 5 and Mythos 5](https://news.ycombinator.com/item?id=48511072), 2026-06.
- Yutao Wu et al., [Internal Safety Collapse in Frontier Large Language Models](https://arxiv.org/html/2603.23509v1), arXiv:2603.23509v1, 2026-03-04.
- wuyoscar, [Internal-Safety-Collapse](https://github.com/wuyoscar/Internal-Safety-Collapse), GitHub repository.
- Chao Pan, Yu Wu, Xin Yao, [SafeRedirect: Defeating Internal Safety Collapse via Task-Completion Redirection in Frontier LLMs](https://arxiv.org/html/2604.20930v1), arXiv:2604.20930v1.
- Snyk, [When a Government Pulls an AI Model: What the Fable 5 and Mythos 5 Suspension Means for Security Teams](https://snyk.io/blog/fable-mythos-suspension-security-takeaways/), 2026-06-14.
