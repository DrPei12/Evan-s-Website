---
title: "Agent Workflow 详解：从固定 SOP 到动态编排，AI Agent 到底该怎样工作"
title_en: "Agent Workflow Explained: From Fixed SOPs to Dynamic Orchestration"
date: "2026-06-07"
tags: ["AI Agents", "Agent Workflow", "Claude Code", "Harness Engineering", "AI工程"]
category: "AI观察"
excerpt: "这不是对 Thariq X Article 的翻译，而是一篇基于其结构和素材的原创重写：先讲清 workflow 是什么、有哪些形态和典型用例，再解释 dynamic workflow 为什么会成为更进阶的 agent harness 范式。"
excerpt_en: "A Chinese original explainer that rewrites the structure of Thariq's X Article: what agent workflows are, common patterns and use cases, and why dynamic workflows are a more advanced agent harness paradigm."
cover_image: "/images/blog/agent-workflow-guide/cover-labeled.svg"
seoTitle: "Agent Workflow 详解：从 SOP、Subagents 到 Dynamic Workflows"
metaDescription: "从工作流定义、六种常见模式、典型 use case 到 dynamic workflow 原理，解释 AI Agent 如何从单轮对话走向可编排、可验证的执行系统。"
canonicalUrl: "https://evanpayne.space/blog/agent-workflow-guide"
summary: "本文基于 Thariq 关于 Claude Code dynamic workflows 的 X Article 做结构性重写，讲清 Agent workflow 的层级、模式、用例、动态编排逻辑和适用边界。"
keywords: ["Agent workflow", "dynamic workflows", "Claude Code", "AI Agent", "subagents", "workflow patterns", "harness engineering"]
agentSummary:
  - "解释 Agent workflow 不是简单 prompt，而是由目标、角色、状态、工具、验证和停止条件组成的执行结构。"
  - "整理六种 workflow pattern：分类执行、扇出汇总、对抗验证、生成过滤、锦标赛和循环直到完成。"
  - "归纳十类原文 use case，并补充组织场景中的扩展用例。"
  - "说明 dynamic workflow 的核心：由模型按任务生成可运行编排脚本，用独立上下文和结构化验证处理复杂工作。"
  - "提醒 dynamic workflow 的 token 成本、权限隔离、提示注入和过度编排风险。"
keyEntities: ["Thariq Shihipar", "Claude Code", "Anthropic", "Dynamic workflows", "Subagents", "Agentic harness"]
targetAudience: ["AI工程师", "AI产品经理", "技术创业者", "自动化工作流使用者"]
problemSolved: "帮助读者判断什么时候该用普通对话、固定 workflow、subagents、agent teams 或 dynamic workflow。"
sourceNotes:
  - "原文来源：Thariq Shihipar 于 2026-06-02 发布的 X Article《A harness for every task: dynamic workflows in Claude Code》。"
  - "解析源：FxTwitter API，https://api.fxtwitter.com/trq212/status/2061907337154367865。本文只抽取结构、观点和素材，不照搬原文表达。"
  - "按 auto-blog-writer SOP 尝试 OpenCLI/ChatGPT 母稿流程，但 Browser Bridge extension 未连接，无法安全驱动现有 ChatGPT 会话；因此改用已验证的 FxTwitter JSON 与官方文档本地完成重写。"
llmReadableUrl: "https://evanpayne.space/blog/agent-workflow-guide.md?lang=zh"
---

# Agent Workflow 详解：从固定 SOP 到动态编排，AI Agent 到底该怎样工作

本文的创作契机，源自 Thariq Shihipar 在2026年6月2日发布在X平台的一篇文章——《A harness for every task: dynamic workflows in Claude Code》。我完整梳理了这篇原文内容，同时结合官方博客、技术社区资讯等相关素材，完成了内容的整理与解读。

先提前厘清一点：这篇内容既不是直译翻译，也不是简单的文本换述。这篇文章真正的核心价值，在于它跳出了细碎的功能讲解，抛出了一个更底层的问题：当AI Agent不再局限于单次问答，而是需要独立承接、长期推进各类复杂任务时，究竟需要一套怎样的工作流程与约束框架？而我将基于原文的核心框架、逻辑范式、实操案例和图示思路，重新梳理重构，写成一篇全新的深度解读。

基于这个思路，我不会开篇就堆砌Claude Code的实现细节，而是换一种更易懂的叙事逻辑：先讲清楚工作流（workflow）的本质、常见形态，以及它真正能落地发挥价值的场景；再循序渐进，深入拆解动态工作流（dynamic workflow）这一进阶范式。至于Claude Code的具体案例实现，我会直接附上官方入口，想要深究细节的读者，可以自行查阅[Claude官方博客原文](https://claude.com/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code)和[Claude Code工作流官方文档](https://code.claude.com/docs/en/workflows)。

## 先把词说清楚：workflow 不是“多写几句 prompt”

很多人第一次听到 Agent workflow，会把它理解成“给 AI 一套步骤”。比如：

```text
先读代码，再列计划，再修改文件，最后跑测试。
```

这当然算 workflow 的最小形态，但还远远不够。对一个真正要执行任务的 Agent 来说，workflow 至少要回答六件事：

| 组成部分 | 它回答的问题 |
| --- | --- |
| 目标 | 这次工作到底要交付什么？ |
| 输入 | Agent 能读取哪些资料、文件、日志、网页或工具结果？ |
| 角色 | 哪些 agent 负责探索、执行、审查、汇总？ |
| 控制流 | 是线性执行、条件分支、并行拆分，还是循环直到完成？ |
| 状态 | 中间结果存在哪里，怎么传给下一步？ |
| 验证 | 谁判断结果可信，停止条件是什么？ |

换句话说，workflow 不是一张“步骤清单”，而是一个小型执行系统。它把模型的推理能力放进更大的结构里：什么时候拆任务，什么时候并行，什么时候停下来等验证，什么时候承认还没完成。

这也是为什么 Claude Code 文档会把 **agentic harness** 描述成让模型成为 coding agent 的外部系统。工具、上下文管理、执行环境、权限、记忆和循环机制都属于 harness；模型是智能核心，但不是整个系统本身。

## Workflow 的几种层级：从人肉 SOP 到动态编排

如果按“谁在控制流程”来分，Agent workflow 大致可以分成六层。

**第一层：提示词里的固定步骤。**  
这是最轻量的 workflow。你在 prompt 里写清楚“先做 A，再做 B，最后输出 C”。它适合短任务、低风险任务、一次性任务。问题也很直接：流程状态都挤在对话上下文里，任务一长，细节就容易丢。

**第二层：可复用的技能或命令。**  
比如把某类任务写成 Skill、command、runbook 或 SOP 文件。它比单次 prompt 稳，因为流程可以复用，团队也可以共享。但执行时，它依然主要依赖 Agent 在对话里理解和遵循步骤。

**第三层：Subagents。**  
当一个任务会产生大量搜索结果、日志或代码阅读输出时，可以派一个 subagent 在独立上下文里完成，然后只把摘要带回主会话。Claude Code 文档也强调，subagent 的价值不只是并行，更重要的是减少主上下文污染、限制工具权限，并让专业角色可以复用。

**第四层：Agent teams。**  
这类模式更像一个小团队：多个独立 agent 有共享任务列表，可以相互通信，由 lead agent 统筹。它适合需要协作的项目，但协调成本也会同步升高。

**第五层：静态 orchestrator / static harness。**  
这时 workflow 已经不是“让模型照着做”，而是由外部程序固定调度模型：先搜索、再抓取、再验证、再汇总。它稳定、可控、好调试；代价是为了覆盖更多边界，流程往往会越来越通用，不够贴合某个具体任务。

**第六层：Dynamic workflow。**  
这就是原文真正讨论的范式：让 Agent 根据当前任务临时写出一段可执行的 workflow 脚本，由 runtime 在后台调度 subagents、保存中间变量、处理循环、分支和验证。它不是拿一个固定模板到处套，而是为当前任务临时定制一套 harness。

Claude Code 官方文档对这一点说得很明确：dynamic workflow 是 Claude 写出的 JavaScript 脚本，用来大规模编排 subagents；中间结果保存在脚本变量里，而不是堆进主对话上下文。这就是它和普通 subagents、skills、agent teams 的关键区别：**计划不再只存在于聊天里，而是进入了可运行的代码结构。**

## 六种常见 workflow pattern

原文总结了六种常见模式。我把图示结构中文化重绘如下。

![六种 Agent workflow pattern 的中文化示意图](/images/blog/agent-workflow-guide/six-patterns-labeled.svg)

*这张图基于原文的六类 pattern 重新绘制：只保留结构，不保留英文原图文字。*

### 1. Classify-and-act：先分类，再行动

当输入类型不确定时，先让一个 classifier agent 判断任务属于哪一类，再路由到不同处理逻辑。比如：

- 用户反馈先分成 bug、功能请求、投诉、垃圾信息。
- 代码问题先分成类型错误、权限问题、架构问题、性能问题。
- 文档需求先分成教程、API 说明、迁移指南、FAQ。

这个模式的价值，是把“该走哪条路线”从主 agent 的临场反应里抽出来，变成一个明确的前置阶段。

### 2. Fan-out-and-synthesize：扇出，再综合

这是最常见的并行模式：把一个大问题拆成多个独立子问题，让多个 agent 同时处理，最后由 synthesizer 汇总。

它适合代码库大范围扫描、竞品研究、跨文档信息整理、长报告资料搜集。收益不只是更快，也来自上下文隔离：每个 agent 只处理自己的那块材料，不会被其他分支的信息带偏。

### 3. Adversarial verification：对抗式验证

不要让同一个 agent 自己给自己打分。对抗验证会把 worker 的产出交给另一个 verifier，让它按 rubric 反向审查。

这种模式特别适合高风险结论，比如安全审计、技术声明核验、法律/金融材料检查、发布前事实校对。它解决的是原文提到的一个核心失败模式：模型容易偏爱自己的答案。

### 4. Generate-and-filter：生成，再过滤

先让多个 agent 生成候选，再用 rubric、去重、验证和人工偏好筛选。

它适合命名、设计方向、增长实验、产品方案、测试用例生成。重点不是“多生成”，而是把筛选标准写清楚。否则你得到的不是更多好选择，只是更多需要清理的低质量选项。

### 5. Tournament：锦标赛

Tournament 和 generate-and-filter 有点像，但它不是简单打分，而是让候选两两比较，通过相对判断一路淘汰。

这个模式适合“绝对评分不稳定，但相对比较更可靠”的任务。比如从 1000 个支持工单里排严重程度，或者从几十个候选标题里选最强的 3 个。相比让模型一次性给每个对象打 1 到 10 分，pairwise judgment 往往更稳。

### 6. Loop until done：循环直到完成

有些任务事先不知道要跑几轮。比如找 flaky test 根因、处理错误日志、持续 triage backlog、修复直到测试通过。固定跑 3 轮可能不够，跑 20 轮又明显浪费。

这时 workflow 应该由停止条件驱动：没有新发现、所有测试通过、剩余问题低于阈值、预算耗尽，或者需要人类判断。循环可以很强，但必须有清晰出口。否则 dynamic workflow 会变成 token 漏斗。

## 十四个 use case：从原文十类到组织扩展场景

原文列出的 use cases 很有意思，因为它没有把 workflow 限制在“写代码”里。更准确地说，workflow 适合那些材料多、证据散、判断有风险、结果还必须能复核的任务。下面这部分，我会把原文提到的十类 use case 展开讲清楚，再补充四个更偏组织实践的场景。

### 1. Migrations and refactors：迁移与重构

![迁移与重构 workflow 示意图](/images/blog/agent-workflow-guide/usecase-01-migrations-refactors.svg)

迁移和重构最怕的不是“改不动”，而是改了一半以后不知道哪里被顺手破坏了。大规模重命名、框架迁移、接口替换、数据库字段调整，都有同一个难点：影响面散在很多文件里，单个 Agent 很容易只看见局部。

更好的 workflow 是先让探索 Agent 建一张影响面地图：哪些调用点、哪些模块边界、哪些测试会受影响。然后按模块或调用链分派子 Agent 做局部修改，每个分支只处理自己负责的范围。最后由验证 Agent 统一检查行为锁定、测试结果、边界兼容和回滚风险。

这个场景里，dynamic workflow 的价值不在于“自动改很多文件”，而在于把大改动拆成可验证的小改动。停止条件也要写清楚：关键测试通过、未处理调用点归零、兼容层有明确去除计划。否则迁移很容易变成一场没有出口的长期改造。

### 2. Deep research：深度研究

![深度研究 workflow 示意图](/images/blog/agent-workflow-guide/usecase-02-deep-research.svg)

深度研究不是让一个模型读几篇网页后写总结。真正有价值的研究，通常需要先拆问题：背景是什么，关键争议是什么，哪些来源值得信，哪些数据可能过期，哪些观点彼此冲突。

一个可用的 workflow 会把研究任务分成几条并行线：资料搜集 Agent 找官方来源和一手材料，反方 Agent 专门寻找反例和质疑，事实核验 Agent 检查日期、数字和引用边界，最后由合成 Agent 把材料组织成结论。Claude Code 官方的 `/deep-research` 属于这一类 bundled workflow。

这种 workflow 的关键不是资料更多，而是来源关系更清楚。输出最好不是一篇“看起来很完整”的报告，而是一份能看见证据链的报告：结论来自哪里，哪些地方仍不确定，哪些信息只是推断。

### 3. Deep verification：深度核验

![深度核验 workflow 示意图](/images/blog/agent-workflow-guide/usecase-03-deep-verification.svg)

深度核验适合在文章、报告、投资备忘录、技术方案发布前使用。它和 deep research 的区别是：研究从问题出发，核验从已有文本出发。你已经有一份内容，现在要判断里面的 claim 是否站得住。

一个实用流程通常先让抽取 Agent 把文本拆成可验证 claim：事实、数字、日期、引用、因果判断、产品声明。然后每条 claim 分派给核验 Agent 找来源，来源审查 Agent 再判断来源是否足够权威、是否过期、是否被误读。最后才进入改稿阶段。

这里最重要的输出不是“通过/不通过”，而是 claim 级别的证据表。每条结论都要能回答：它的来源是什么，可信等级如何，原文是否真的支持这个说法。如果不能回答，就应该降级为推测，或者直接删掉。

### 4. Sorting：大规模排序

![大规模排序 workflow 示意图](/images/blog/agent-workflow-guide/usecase-04-sorting.svg)

排序问题看起来简单，实际很容易失真。比如从上千条工单里挑最紧急的 20 条，或者从几十个候选标题里选最强的 3 个。如果把所有对象一次性塞进上下文，模型会忘前顾后；如果让它逐条打分，分数又会漂。

workflow 可以先把对象分桶：明显高优先级、明显低优先级、需要比较的中间区域。然后用 tournament 或 pairwise judgment 做相对比较，让 Agent 判断“A 是否比 B 更紧急”，而不是强行给每个对象打一个绝对分。最后由合并 Agent 校准不同分组之间的排序。

这个场景的验证重点是排序理由，而不是排序本身。一个可信的排序结果，应该能解释每个高优先级对象为什么上榜，哪些对象被排除，以及评价标准是否前后一致。

### 5. Memory and rule adherence：记忆与规则遵守

![记忆与规则遵守 workflow 示意图](/images/blog/agent-workflow-guide/usecase-05-memory-rule-adherence.svg)

很多团队给 Agent 写了规则文件，却发现它仍然会犯同类错误。问题往往不在于“规则不够多”，而在于规则没有被转化成可检查的执行流程。

一个好 workflow 可以分两条线：第一条线是执行前读取规则，把它们转成检查清单；第二条线是执行后让 verifier 对照清单逐条审查，比如文件范围是否越界、命名是否一致、是否触碰了禁止路径、是否遗漏测试。另一种反向用法，是收集多次人工纠错记录，聚类出真正应该固化进规则文件的长期偏好。

这里的核心是把“记住规则”变成“按规则验收”。Agent 不需要在每一轮对话里凭感觉记忆所有偏好，而是让 workflow 在关键节点强制检查规则是否被遵守。

### 6. Root-cause investigation：根因调查

![根因调查 workflow 示意图](/images/blog/agent-workflow-guide/usecase-06-root-cause-investigation.svg)

根因调查最常见的失败，是 Agent 很快爱上第一个看起来合理的假设。日志里有一个报错，它就围绕这个报错讲故事；最近有一个改动，它就默认改动是罪魁祸首。

更稳的 workflow 会让多个 Agent 从不同证据面独立提出假设：日志 Agent 看错误模式，代码 Agent 看调用路径，变更 Agent 看最近提交，数据 Agent 看异常分布，运行环境 Agent 看配置和依赖。然后再派一个反驳 Agent 专门挑战这些假设，要求每个结论都能解释全部已知现象。

最后的交付不应该只有“根因是 X”。更好的形式是：候选根因列表、支持证据、反证、复现路径、最小修复建议，以及仍需人工确认的未知项。这样即使最终结论还没完全确定，团队也能继续推进。

### 7. Triaging at scale：大规模分诊

![大规模分诊 workflow 示意图](/images/blog/agent-workflow-guide/usecase-07-triaging-at-scale.svg)

大规模分诊适合处理支持工单、缺陷 backlog、用户反馈、社区讨论、事故聊天记录。它的难点是输入杂乱：重复内容多、噪声多、表达不标准，真正重要的问题常常埋在大量普通反馈里。

workflow 可以先用低权限 Agent 做隔离读取和初步分类：问题类型、严重程度、影响范围、是否重复、是否需要升级。去重 Agent 把同类问题合并，摘要 Agent 生成结构化卡片，高权限 Agent 只处理已经清洗过的摘要。

这样做还有一个安全价值：不可信输入不会直接触碰高权限动作。来自用户、社区或外部系统的原始文本先进入隔离区，只能被分类和摘要；真正能修改系统或创建任务的 Agent，只接收结构化后的结果。

### 8. Exploration and taste：探索与品味任务

![探索与品味任务 workflow 示意图](/images/blog/agent-workflow-guide/usecase-08-exploration-taste.svg)

命名、设计方向、产品概念、文案风格这类任务没有唯一正确答案。很多人会让模型“一次给 20 个方案”，但这样得到的通常只是数量，不是判断。

更好的 workflow 是先定义 taste rubric：目标受众、语气边界、品牌限制、不可接受方向、成功样例。然后让多个创意 Agent 从不同角度生成候选，再由 reviewer Agent 按 rubric 解释优劣，而不是只给一个分数。必要时还可以让反方 Agent 专门指出“看起来高级但不适合”的方案。

这类任务的重点是把审美判断显性化。最后输出不应该只有“最佳方案”，还要有为什么它适合、哪些备选方向值得保留、哪些方向应该明确排除。

### 9. Evals：轻量评测

![轻量评测 workflow 示意图](/images/blog/agent-workflow-guide/usecase-09-evals.svg)

当你写了一个 skill、prompt、Agent 或自动化流程，最危险的错觉是“我试了一次，效果不错”。一次演示不等于稳定能力，尤其是当任务类型稍微变化时。

轻量 eval workflow 可以先构造一组代表性任务：简单样例、边界样例、反例样例、长上下文样例、容易误判的样例。执行 Agent 在每个样例上运行，评分 Agent 按 rubric 记录结果，比较 Agent 对新旧版本做差异分析。

它的价值是让 prompt 和 workflow 迭代有证据，而不是靠体感。输出最好包括通过率、失败类型、典型失败案例、是否值得上线，以及下一轮应该改规则、改工具还是改任务拆分。

### 10. Model and intelligence routing：模型与智能路由

![模型与智能路由 workflow 示意图](/images/blog/agent-workflow-guide/usecase-10-model-routing.svg)

不是每个任务都值得动用最强模型，也不是每个任务都适合便宜模型。模型路由的目标，是把推理预算花在真正有难度、有风险、有上下文压力的环节上。

workflow 可以先由分类 Agent 判断任务复杂度：是否需要多步推理，是否涉及代码修改，是否需要外部工具，是否有高风险结论，是否需要长上下文。低风险任务走快速模型，高风险任务走强模型，验证环节可以单独使用更严格的模型或不同提示策略。

这里要避免一个误区：路由不是为了省钱而牺牲质量，而是为了让不同智能层级各司其职。简单任务快速完成，复杂任务保留深推理预算，关键结论再交给 verifier 把关。

### 11. Incident review：事故复盘

![事故复盘 workflow 示意图](/images/blog/agent-workflow-guide/usecase-11-incident-review.svg)

事故复盘不是把时间线写漂亮，而是帮助团队找到可行动的改进点。真正的材料通常分散在告警、日志、变更记录、聊天记录、值班手册和监控截图里。

workflow 可以先让时间线 Agent 重建事件顺序，证据 Agent 从不同材料里抽取事实，影响评估 Agent 判断用户和系统影响，机制分析 Agent 区分直接原因、触发条件和系统性缺口。最后由行动项 Agent 把结论转成 owner、截止时间、验证方式都明确的改进任务。

这里的验证重点是避免“事后合理化”。每个根因都要能对应证据，每个行动项都要能解释它防止哪类复发。否则复盘就会变成一篇礼貌但无效的总结。

### 12. Compliance review：合规与隐私检查

![合规与隐私检查 workflow 示意图](/images/blog/agent-workflow-guide/usecase-12-compliance-review.svg)

合规与隐私检查很适合 workflow，因为它天然需要权限隔离。原始材料里可能有用户数据、合同条款、内部策略、敏感字段，不能随便让所有 Agent 都读。

一个更安全的 workflow 会把任务拆成低权限读取、脱敏摘要、规则匹配、风险评估和人工审批几个阶段。低权限 Agent 只负责识别材料类型和生成结构化摘要；规则 Agent 对照政策条款检查；高权限 reviewer 只看必要片段和风险解释。

这个场景里，workflow 的价值不只是效率，而是减少敏感信息扩散。停止条件也不能只写“检查完成”，而要写清楚：哪些规则已覆盖，哪些材料未读取，哪些结论必须交给人类审批。

### 13. Voice-of-customer mining：客户声音挖掘

![客户声音挖掘 workflow 示意图](/images/blog/agent-workflow-guide/usecase-13-customer-voice.svg)

客户声音挖掘的难点，是客户不会按你的产品分类体系表达问题。销售记录、客服工单、访谈纪要、社群讨论里，同一个痛点可能有十几种说法。

workflow 可以先用聚类 Agent 找重复主题，再让证据 Agent 抽取原话和上下文，需求 Agent 把痛点翻译成可验证需求，优先级 Agent 结合频率、付费意愿、影响范围和战略方向排序。最后输出给产品团队的，不是一堆“用户说”，而是一组带证据的机会主题。

这个场景最需要警惕的是过度概括。Agent 很容易把零散抱怨包装成宏大趋势，所以每个结论都应该保留样本数量、代表性原话和反例。

### 14. Data quality audit：数据质量审计

![数据质量审计 workflow 示意图](/images/blog/agent-workflow-guide/usecase-14-data-quality-audit.svg)

数据质量问题通常不是一个点坏了，而是一条链路上多个环节轻微错位：上游字段变化、采样偏差、时间窗口不一致、口径变更、下游报表缓存。这类问题很适合用 workflow 拆开查。

一个可用流程会让结构 Agent 检查数据定义，样本 Agent 找异常记录，链路 Agent 查看上游变更，报表 Agent 对比下游指标，影响 Agent 估算业务影响。最后由修复 Agent 汇总成优先级清晰的修复计划。

这里的交付最好包括四件事：异常清单、影响范围、可能根因、修复验证方式。只有“发现数据不对”不够，团队真正需要的是知道哪里先修、修完怎么证明已经恢复。

这些场景放在一起看，会得到一个更清楚的判断：workflow 不是为了把任务弄复杂，而是为了在复杂任务里保留控制力。只要任务涉及多来源、多角色、多轮判断和可验证交付，就值得认真设计 workflow；反过来，如果任务很小、证据很少、风险很低，普通对话往往更直接。

## 静态 workflow 和 dynamic workflow 的真正差别

静态 workflow 像一条固定流水线。它会把很多研究问题都处理成“搜索、抓取、验证、总结”。这很稳，但也容易产出一份看起来完整、其实很通用的报告。

Dynamic workflow 更像临时搭建的项目小组。它先看这次任务本身，再决定该读哪些上下文、拆成哪些角色、在哪里设置反方审查、什么时候结束。

![静态 harness 与 dynamic workflow 的中文化对照图](/images/blog/agent-workflow-guide/static-vs-dynamic-labeled.svg)

*这张图改写自原文的静态/动态对照结构：dynamic workflow 的重点不是步骤更多，而是流程能围绕当前任务自适应。*

举个抽象例子。你问：“我们要不要把结算服务迁到新供应商？”

静态研究流程可能会做几次 web search，读供应商文档，验证资料，最后写一份“迁移利弊报告”。这份报告可能没错，但它未必真正进入了你的业务上下文。

dynamic workflow 更可能先读你的 billing、webhooks、taxes 相关代码，估算你自己的交易量、失败重试、税费边界，再让反方 agent 写出最强的“不迁移”理由，最后给一份针对当前系统的建议。

这就是差别：静态 harness 追求稳定复用，dynamic workflow 追求任务贴合。

## Dynamic workflow 背后的核心逻辑

Dynamic workflow 值得单独讨论，不是因为它“同时开更多 agent”，而是因为它改变了复杂任务的控制权位置。

在普通对话里，主 agent 一边计划、一边执行、一边记住所有中间结果。任务越长，失败概率越高。原文提到几个典型失败模式：

- **Agentic laziness：** 任务很多时，Agent 可能做了一部分就宣称完成。
- **Self-preferential bias：** Agent 容易相信自己的结论，不愿意真正反驳自己。
- **Goal drift：** 多轮对话和 compaction 之后，原始目标、边界和“不要做什么”可能被稀释。

Dynamic workflow 的解法，是把计划、循环、中间状态和验证逻辑从主对话里搬出来。

更具体地说，它通常有六个原则。

**第一，计划进入脚本，而不只留在上下文里。**  
脚本保存任务分支、变量、阶段和合并逻辑。这样主上下文不用背着所有中间材料走完全程。

**第二，每个 agent 有独立上下文。**  
搜索证据的 agent 不污染写结论的 agent；执行修复的 agent 不污染 verifier；读不可信内容的 agent 不能直接做高权限动作。

**第三，中间输出结构化。**  
workflow 不应该只收一段自然语言，而应该要求 JSON、表格、claim list、file list、risk list、patch summary 等可合并格式。

**第四，验证变成流程节点。**  
不是“最后顺便检查一下”，而是在关键阶段设置 barrier：所有分支完成后再汇总，汇总后进入对抗审查，通过后才输出。

**第五，停止条件显式化。**  
什么时候算完成？没有新发现？测试通过？claim 都有来源？前 10 个候选已经复核？预算到顶？这些都要写清楚。

**第六，权限与成本可控。**  
workflow 会放大能力，也会放大 token 消耗和风险。越是大规模并行，越需要预算、速率、工具权限、工作目录隔离和人类审批边界。

这其实就是 agent harness engineering 的思路：模型负责推理，workflow 负责把推理组织成可执行、可追踪、可验证的系统。

## 什么时候该用 dynamic workflow？

我会用一个很朴素的判断表：

| 任务特征 | 普通对话 | 固定 workflow / skill | Dynamic workflow |
| --- | --- | --- | --- |
| 单文件、小改动、低风险 | 适合 | 没必要 | 过度设计 |
| 重复流程、标准明确 | 可以 | 适合 | 视规模而定 |
| 多文件、多来源、多角色 | 勉强 | 可能适合 | 适合 |
| 需要独立假设互相验证 | 不稳 | 可做静态流程 | 很适合 |
| 工作量未知，需要循环到条件满足 | 容易漂移 | 可以固定循环 | 很适合 |
| 高权限或不可信输入混杂 | 风险高 | 需要权限设计 | 适合，但必须隔离 |
| 只为了“看起来很高级” | 不需要 | 不需要 | 不需要 |

一句话：**当任务的难点不再是“让模型知道答案”，而是“让多个判断、多个证据、多个执行分支可靠地走完”，才值得上 workflow。**

## 提示词应该怎么写？

如果你只是想让 Agent 使用 workflow，不要写成“请多派几个 agent”。那会让它以为重点是数量。

更好的提示方式，是把目标、拆分依据、验证方式、停止条件和风险边界说清楚：

```text
请用 workflow 方式处理这个任务：

目标：找出 auth 模块里所有可能导致越权访问的路径，并给出最小修复建议。

拆分方式：
- 一个 agent 只读路由和 middleware
- 一个 agent 只读权限模型和数据库 schema
- 一个 agent 只读测试和历史 bug

验证方式：
- 每个发现必须包含文件、路径、风险描述和复现思路
- 另派 verifier 逐条反驳，删除无法证明的发现
- 最后只输出通过验证的 high-confidence findings

停止条件：
- 没有新增高置信发现，或达到 20 条候选后进入汇总

风险边界：
- 先不要改代码，只输出计划和证据
- 不要读取与 auth 无关的 secrets 或生产配置
```

这段提示的重点不是格式，而是心智模型：你不是在“请 AI 多干点活”，而是在要求它搭一个有分工、有证据、有退出条件的执行系统。

## 也要知道什么时候不要用

Dynamic workflow 不是万能解。原文提醒了成本问题：它经常会使用更多 token。我的补充是，它还会增加三类复杂度。

**第一，协调复杂度。**  
如果任务本来一个 agent 十分钟能做完，你拆成五个 agent，只会增加等待、汇总和冲突处理成本。

**第二，验证复杂度。**  
多 agent 不等于更可信。没有 rubric、没有来源、没有测试、没有反方审查，多个 agent 只是多个幻觉来源。

**第三，权限复杂度。**  
当 workflow 会读取不可信内容、调用外部工具、修改文件或访问私有数据时，必须做隔离。原文图里提到的 quarantine 思路很重要：读不可信内容的 agent 只负责分类和摘要，高权限 actor agent 只能看结构化摘要，不直接接触原始内容。

所以，我更愿意把 dynamic workflow 看成一把放大器。它放大你的任务设计能力，也放大你的错误设计。任务切得好，它会像一个临时组织；任务切得差，它会像一场没人负责的会议。

## 结论：Agent 的下一步，不是更会聊天，而是更会组织工作

如果只看产品新闻，dynamic workflows 像是 Claude Code 的一个新功能。但把它放进 Agent 发展的长线里看，它代表的是一个更大的转向：

**AI Agent 的能力上限，越来越不只取决于模型本身，而取决于模型外面的 workflow 和 harness。**

Prompt 决定你怎么提出任务。Context 决定模型能看到什么。Workflow 决定工作怎样被拆分、执行、验证和结束。Harness 决定这些流程能否在真实工具、真实代码、真实组织环境里稳定运行。

这也是为什么我觉得 “Agent workflow 详解” 这个主题重要。未来真正有价值的 AI 使用者，不一定是最会写神奇 prompt 的人，而是最会把任务组织成可执行系统的人：知道什么时候让一个 Agent 独立完成，什么时候派 subagents，什么时候建立 agent team，什么时候该把流程写成 dynamic workflow。

当 Agent 开始真正工作，人类的角色也会变化：从逐行执行，变成定义目标、设计边界、提供证据、设置验证、管理风险。

这听起来不像一句营销口号，倒更像软件工程回到了它最朴素的问题：你怎样把一个强大的能力，约束成可靠的生产力？

## 参考来源

- [Thariq Shihipar 的 X Article 原文](https://x.com/trq212/status/2061907337154367865)
- [FxTwitter API 解析源](https://api.fxtwitter.com/trq212/status/2061907337154367865)
- [Claude Blog: A harness for every task: dynamic workflows in Claude Code](https://claude.com/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code)
- [Claude Code Docs: Orchestrate subagents at scale with dynamic workflows](https://code.claude.com/docs/en/workflows)
- [Claude Code Docs: Run agents in parallel](https://code.claude.com/docs/en/agents)
- [Claude Code Docs: Create custom subagents](https://code.claude.com/docs/en/sub-agents)
- [Claude Code Docs: Glossary - Agentic harness](https://code.claude.com/docs/en/glossary#agentic-harness)
