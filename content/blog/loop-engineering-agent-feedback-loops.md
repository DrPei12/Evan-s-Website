---
title: "Loop Engineering：当我们不再提示 Agent，而是设计让 Agent 自己前进的循环"
title_en: "Loop Engineering: Designing Feedback Loops That Keep AI Agents Moving"
date: "2026-06-17"
updated: "2026-10-15"
tags: ["Loop Engineering", "AI Agents", "Agent Workflow", "Harness Engineering", "OpenAI Codex", "Claude Code"]
category: "AI观察"
excerpt: "Loop Engineering 让我重新看待 AI Agent 的使用重心：难点不再只是写好 prompt，而是把目标、反馈、验证、状态和停止条件工程化，让 Agent 能在边界内自己推进。"
excerpt_en: "Loop Engineering shifts the focus from writing prompts to engineering goals, feedback, validation, state, and stopping conditions so AI agents can make progress within clear boundaries."
cover_image: "/images/blog/loop-engineering-agent-feedback-loops/cover.svg"
cover_image_en: "/images/blog/loop-engineering-agent-feedback-loops/cover-en.svg"
---

# Loop Engineering：当我们不再提示 Agent，而是设计让 Agent 自己前进的循环

最近几天我在 AI coding agent 圈子里连续看到一个词：**Loop Engineering**。

我一开始是有点警惕的。Agent 领域这两年太容易长出新名词了：Prompt Engineering、Context Engineering、Harness Engineering、Agent Workflow、Skills、Subagents、Dynamic Orchestration。很多词第一次听都像新大陆，过一阵又发现只是旧工程习惯换了一个 AI 外壳。

但这次我没有很快划走。

原因很具体：我最近用 Codex、Claude Code 和一堆本地 skill 做网站、写文章、跑截图 QA 时，越来越明显地感到，真正消耗人的地方已经不只是“下一句 prompt 怎么写”。很多时候，我是在做人肉 loop。

我让 Agent 改一个文件，它改完后我看 diff。  
我跑测试，把失败贴回去。  
它再改，我再跑 lint、build、页面截图。  
如果图片没加载、SVG 太挤、文章里有暗色代码框，我再提醒它一轮。

表面上这是聊天，实际上控制器还是我。我负责触发下一轮，负责判断上一轮有没有错，负责把错误信息塞回上下文，负责决定什么时候停。

Loop Engineering 让我停下来想的，就是这个控制器能不能被工程化。

Addy Osmani 在 2026 年 6 月 7 日发的 [Loop Engineering](https://addyosmani.com/blog/loop-engineering/) 里，把这个变化讲得很直接：重点不再是人一轮一轮提示 Agent，而是设计一个会驱动 Agent 继续行动的系统。

![Addy Osmani 对 Loop Engineering 的定义截图](/images/blog/loop-engineering-agent-feedback-loops/addy-loop-engineering-excerpt.webp)

*Addy 的切入点很锋利：我们不只是写下一句 prompt，而是在设计一个能决定下一轮动作的系统。*

我喜欢这个说法，但我更愿意把它压回工程现场里理解。

一个 Agent loop 不是“让模型多跑几轮”。它应该回答这些问题：目标是什么，失败后看什么，修完怎么验，状态写在哪里，什么时候继续，什么时候停止，什么时候必须交给人。

这比 prompt 大，也比工作流图复杂一点。

## 先别急着把 prompt 扔掉

Loop Engineering 最容易被讲歪的地方，是被包装成“Prompt Engineering 已死”。

我不这么看。

Prompt 仍然重要。一个 loop 里仍然需要清楚的任务说明。Context 也重要，Agent 每一轮读什么文件、看什么日志、拿到什么规则，都会影响它下一步怎么判断。Harness 更重要，因为工具、权限、沙箱、状态和验证都在 harness 里。

Loop Engineering 更像是把这些东西组织成一个会被反馈推动的系统。

我现在会这样拆：

| 层级 | 主要问题 | 工作对象 |
|---|---|---|
| Prompt Engineering | 怎么对模型说清楚 | 单次指令 |
| Context Engineering | 给模型看什么 | 文件、文档、历史、规则、工具结果 |
| Harness Engineering | 模型在什么环境里行动 | 工具、权限、状态、沙箱、观测、评估 |
| Workflow Engineering | 多个步骤和角色怎么组织 | 执行流程 |
| Loop Engineering | 系统如何根据反馈继续、验证或停止 | 目标、观察、验证、状态、停止条件 |

如果一个任务一次回答就结束，Loop Engineering 可能是过度设计。改一句文案、解释一个概念、生成一个小函数，直接 prompt 就够了。

但如果任务会经历多次失败、多次验证、多次状态更新，情况就变了。修 flaky test、迁移 API、处理 PR review comment、自动 triage CI failure、长期整理技术债、持续改进一个 benchmark 分数，这些任务的难点不在第一句 prompt，而在后面每一轮能不能稳。

这才是 Loop Engineering 的入口。

## 我更愿意用值班系统理解它

先想一个普通工程现场。

团队早上看 CI：哪几个 job 挂了，哪些是 flaky，哪些是最近提交引入的，哪些需要 owner，哪些可以直接修。人会打开日志，判断是不是环境问题，找到相关文件，尝试修复，重新跑测试。如果测试通过，就更新 PR；如果修不动，就写清楚缺什么权限、哪个上游服务不稳、哪个业务规则需要人确认。

这就是一个 loop。

以前 loop 的控制器是人。Loop Engineering 的想法，是把这套值班逻辑拆出来，让 Agent 在边界内自己跑。

它能从 CI 失败里发现任务，能读日志，能定位文件，能做最小修改，能跑验证，能在失败时更新假设，也能在超过边界时停下来。

我会把这个 loop 拆成七个组件：

| 组件 | 它回答的问题 |
|---|---|
| Trigger | 这个循环什么时候启动？手动、定时、CI 失败、issue 创建、PR 评论？ |
| Goal | 这次到底要完成什么？什么算 done？ |
| Context | Agent 先读哪些文件、文档、日志、规则和历史？ |
| Action | Agent 可以做哪些动作？读、写、跑命令、调 API、开 PR？ |
| Observation | 它怎么知道刚才的动作有没有效果？测试、lint、build、截图、日志、trace？ |
| Verification | 谁有资格说“通过”？模型 reviewer、静态检查、测试、人工 review？ |
| State & Stop | 进度存在哪里？什么时候继续，什么时候停止，什么时候交给人？ |

这里最关键的不是 Action，而是 Observation、Verification 和 Stop。

很多人第一次理解 Agent，会把重点放在“它能不能动手”：能不能改代码，能不能调用工具，能不能访问数据库，能不能开浏览器。可 Agent 一旦进入工作流，问题很快会变成：它动手之后，怎么知道自己做对了？连续做错时谁把它拦下来？只完成一半时系统会不会误判为完成？

这张图是我更愿意用的 mental model。

![Loop Engineering 控制回路图](/images/blog/loop-engineering-agent-feedback-loops/loop-control-plane.svg)

*一个成熟的 Agent loop 不是“再试一次”，而是由触发、目标、上下文、动作、观察、验证、状态和停止条件共同决定下一轮。*

## 为什么这个词会在现在冒出来

Loop 当然不是新东西。

软件工程里一直有 loop：测试失败再修，CI 挂了再看，生产报警再回滚，用户反馈再迭代。TDD、CI/CD、DevOps、可观测性，本来都在处理反馈回路。

Loop Engineering 新的地方，是 loop 里的执行者变了。

以前测试告诉人失败，人判断，人修，人提交。现在 Agent 已经能承担其中一部分动作：读测试失败、看 stack trace、搜索代码、修改实现、运行命令、根据结果继续下一轮。

这让很多原来藏在人脑里的循环逻辑，必须被写成系统契约。

我觉得 2026 年这个词突然变明显，主要有三个原因。

第一，Agent 的工具能力够用了。

Claude Code、OpenAI Codex、Cursor 这类工具已经不是单纯聊天框。它们能接文件系统、终端、git、浏览器、MCP、issue tracker、CI。Anthropic 的 Claude Code 文档把 project memory、hooks、MCP、skills 这些能力做成了正式概念；OpenAI Codex 文档也把 [goals](https://developers.openai.com/codex/use-cases/follow-goals)、[skills](https://developers.openai.com/codex/use-cases/reusable-codex-skills)、[subagents](https://developers.openai.com/codex/subagents) 和 [sandbox / approvals](https://developers.openai.com/codex/agent-approvals-security) 这些边界写进了产品说明。

这些东西组合在一起，Agent 不再只是回答。

它开始执行。

第二，任务时长变长了。

以前我们习惯把模型当成一次性函数：输入 prompt，输出答案。现在越来越多任务会持续几十分钟甚至更久：迁移、重构、实验、benchmark、CI 修复、文档生成、PR review。

OpenAI Codex 的 `/goal` 文档强调，适合 goal 的任务通常要有清晰目标、验证循环和停止条件。这个设计本身就说明，长任务不能只靠一句开场白撑住。

一旦任务变长，单次 prompt 的边际价值会下降。真正重要的是状态、检查点、验证命令、失败退出和权限边界。

第三，大家开始意识到“让 Agent 自己觉得完成”很危险。

一个 Agent 写完代码后说“已经完成”，这句话本身没有太大意义。人类开发者都可能自信地提交 bug，更何况模型。

SonarSource 在 2026 年 6 月 11 日的文章标题就很狠：[Loop engineering without verification is just automation](https://www.sonarsource.com/blog/loop-engineering-without-verification-is-just-automation/)。

![Sonar 对 verification 的强调截图](/images/blog/loop-engineering-agent-feedback-loops/sonar-verification-excerpt.webp)

*如果没有 verification，loop 只是系统继续动起来；有了 verification，系统才知道为什么继续、为什么停止。*

我觉得这句话抓住了核心。

自动化只要求系统继续动。Loop Engineering 要求系统知道为什么继续，为什么停下，以及这次结果为什么可信。

## ReAct 是动作模式，Loop Engineering 是控制结构

如果往前追，Agent loop 很容易追到 ReAct。

ReAct 这篇 2022 年的论文把 reasoning 和 acting 交替起来：模型不只是想，也不只是做，而是在思考、行动、观察之间来回切换。这解释了一个 Agent 在单个任务里为什么能边试边改。

但我觉得 Loop Engineering 讨论的是另一层。

ReAct 更像 Agent 内部的动作模式：想一下，做一下，看结果，再想一下。

Loop Engineering 更像外部系统的控制结构：谁触发这个 Agent，Agent 读哪些上下文，哪些工具能用，结果由谁验证，状态写到哪里，下次从哪里继续，失败几轮后交给人。

换句话说：

| 问题 | ReAct 更关心 | Loop Engineering 更关心 |
|---|---|---|
| 行动单位 | 单个任务中的推理与行动交替 | 多轮执行系统如何推进 |
| 反馈来源 | 工具观察、环境返回 | 测试、日志、截图、review、状态记录、人工 gate |
| 失败处理 | 继续推理或改动作 | 更新状态、缩小范围、重试、停止或交接 |
| 工程边界 | 模型如何行动 | 系统如何约束行动 |

这也是它和 Harness Engineering 接上的地方。

Harness 让 Agent 有一个可控运行环境。Workflow 让复杂任务有结构。Loop 让反馈真正推动下一轮。

一个没有 loop 的 workflow，可能只是线性 SOP。  
一个没有 verification 的 loop，可能只是自动化。  
一个没有 state 的 loop，很容易每轮都从零开始。  
一个没有 human gate 的 loop，越强越危险。

## 好 loop 的目标不是愿望，而是可验收的终点

我现在会用一个很朴素的标准判断 loop 设计好不好：它能不能让 Agent 在不靠人每轮提醒的情况下，安全地接近目标；如果不能接近目标，它能不能体面地停下来。

第一件事是把目标写成可验收的终点。

“优化 dashboard 性能”不是一个好目标。

更好的写法是：

| 目标字段 | 示例 |
|---|---|
| Objective | 把 dashboard 首屏 P95 加载时间降到 2 秒以内 |
| Success condition | `pnpm test dashboard`、`pnpm lint`、`pnpm build` 通过 |
| Non-goals | 不改数据权限层，不引入新依赖，不做大规模重构 |
| Evidence | Lighthouse 记录、性能日志、目标测试输出 |
| Stop rule | 连续 3 轮没有新进展，或必须改变权限模型时停止 |

差别在于，后者有验收边界。

Agent 不应该靠感觉判断自己完成了。它应该知道完成需要哪些证据。如果证据拿不到，就不能说完成。

这也是我在自己项目里反复被提醒的一点。比如发布一篇文章，看起来只是“写好正文”，但真正的 done 至少包括：Markdown frontmatter 正确、图片路径存在、SVG 能渲染、页面没有横向溢出、移动端不挤、`npm test` 通过、`npm run build` 通过。少一个环节，文章可能在本地看着还行，线上就坏。

Loop Engineering 的价值，就是把这些“人脑里知道要检查”的东西写进任务契约。

## 上下文要被设计，不要临时粘贴

Loop 也不能每次都靠人粘 README、贴报错、补规则。

如果一个项目经常让 Agent 做事，就应该把长期规则沉淀到机器可读的地方：`AGENTS.md`、`CLAUDE.md`、`.codex/skills`、`.claude/skills`、runbook、测试命令、架构约束、review checklist。

Claude Code 的文档把 project memory、hooks、skills、MCP 都放在项目运行方式里讲；Codex 的 skill 文档也强调，把重复工作流存成 skill，可以让 Agent 在后续任务里按稳定步骤行动。

背后的思想很简单：不要让 Agent 每次都重新猜你的项目文化。

如果同一个规则你已经提醒过三次，它就不该继续只存在于聊天记录里。

我对这个点感触很深。这个博客项目里，文章发布已经不只是“写一篇 Markdown”。它有图片规范、封面路径、截图 QA、构建命令、分支发布约定、中文叙事风格、不要把概念材料放进暗色代码框这些细节。只靠我在聊天里临时解释，Agent 每次都会漏一点。

把这些东西写成 skill 和项目规则，才有可能让 loop 稳下来。

## 观察信号必须真实

很多 Agent 失败，不是因为它不会写，而是因为它没有看到真实世界的反馈。

它写了前端组件，但没打开浏览器。  
它改了 API，但没打真实请求。  
它通过了单元测试，但没跑集成测试。  
它说“应该可以”，但没有任何证据。

Daniel Demmel 在 [Feedback loop engineering](https://www.danieldemmel.me/blog/feedback-loop-engineering) 里讨论 inner loop 和 outer loop 时，强调的也是这个方向：不要只让 Agent 做完一堆看起来合理的动作，而要让它看到代码在接近真实生产的环境里怎么表现。

Agent 时代，测试、日志、trace、截图、CLI、结构化错误信息的价值会变得更高。因为它们不只是给人看的，也是给 Agent 看，让 Agent 能修正下一步。

这里我会分三层：

| 信号 | 作用 | 例子 |
|---|---|---|
| 快速反馈 | 让 Agent 尽快知道局部修改有没有破坏 | targeted test、typecheck、schema validate |
| 场景反馈 | 检查用户真实路径 | browser screenshot、API smoke test、integration test |
| 轨迹反馈 | 分析为什么失败 | trace、日志、diff review、失败摘要 |

如果只有第一层，Agent 很容易测试过拟合。  
如果没有第一层，Agent 会在大场景里盲飞。  
如果没有第三层，团队很难把失败沉淀成下一次更好的 loop。

## 验证器不能只是另一个自信的模型

让一个 Agent 写代码，再让同一个 Agent 说“我检查过了”，这不叫 verification。

让另一个模型 reviewer 看一遍，会好一些，但也不够。模型 verifier 可以看意图、语义、边界条件和风险，但最后最好还有确定性 gate：测试、lint、typecheck、静态分析、安全扫描、schema 验证、人工 approval。

Anthropic 在 [Building effective agents](https://www.anthropic.com/research/building-effective-agents) 里讲过 evaluator-optimizer pattern：一个模型生成，另一个模型评价并给反馈，循环直到质量满足要求。这个模式很有用，但在真实工程里，我会再往下接一层硬 gate。

模型 reviewer 负责发现“这不像我们想要的”。  
确定性验证负责说“这过不了”。  
人工 review 负责判断“这该不该合并”。

这三者不是互相替代，而是分层。

一个比较稳的验证结构，大概是这样：

| 层 | 适合检查什么 | 不适合替代什么 |
|---|---|---|
| LLM verifier | 逻辑、意图、遗漏、边界条件、风格偏差 | 真实运行结果 |
| Deterministic gate | 测试、lint、build、schema、快照、可重复检查 | 产品判断和架构取舍 |
| Human gate | 权限、业务规则、安全风险、价值判断、上线责任 | 低风险机械检查 |

这也是为什么我觉得 Loop Engineering 不是让 Agent 更自由，而是给自由加上可验证边界。

没有边界的 loop 会变成 token 漏斗。  
有边界的 loop 才可能变成生产力。

## 状态要写在系统外面

人类做事的时候，状态可以暂时存在脑子里。

Agent 不行。

一个 loop 如果要跨多轮、跨会话、跨 agent，就必须有外部状态：当前目标、已尝试方案、失败原因、通过的验证、剩余风险、下次入口。

形式可以很简单：一个 `.agent-state/fix-ci.md` 文件，一个 issue comment，一段 PR summary，一张 checklist，一条 Linear 记录。

重点不是格式，而是状态不要只存在于模型上下文里。

上下文会压缩，会漂移，会丢细节。外部状态才是可恢复的。

我越来越觉得，这也是很多 Agent 系统从 demo 到生产时会撞墙的地方。Demo 里上下文还短，所有东西都在一个聊天窗口里；生产里任务一长，状态就散了。Agent 还记得“要修好”，但忘了“不能改 schema”“不能扩大范围”“三轮没进展要停”。

Loop Engineering 的一部分工作，就是把这些关键状态放到下一轮一定能读到的位置。

## 必须允许“安全地不完成”

一个成熟 loop 不应该只有 PASS 和 FAIL。

它至少还需要这些状态：

| 状态 | 含义 |
|---|---|
| `DONE_VERIFIED` | 已完成，并且验证通过 |
| `BLOCKED_NEEDS_HUMAN` | 需要人类判断或权限 |
| `SAFE_INCOMPLETE` | 出于安全或边界原因，正确选择是不继续 |
| `NO_PROGRESS_LIMIT_REACHED` | 连续多轮没有新进展，停止消耗 |
| `OUT_OF_SCOPE_CHANGE_REQUIRED` | 要完成目标必须改超出范围的东西 |
| `INSUFFICIENT_EVIDENCE` | 证据不足，不能宣称完成 |

很多自动化系统的问题，是把“没完成”全部当坏结果。

但对 Agent loop 来说，有些“没完成”恰恰是正确结果。

涉及生产数据库、支付流程、用户隐私、安全敏感样本、法律判断、架构方向选择时，Agent 可以整理证据、提出方案、做低风险部分，但不能为了让 loop 变绿就越过边界。

一个成熟的 loop，不是永远完成任务。

它应该知道哪些任务不该由它完成。

## 哪些任务最适合先 loop 化

我不认为所有任务都应该 loop 化。

很多时候，普通对话更快。任务很小、风险很低、验证很弱时，硬上 loop 只会增加复杂度。

我会优先把下面几类任务做成 loop。

**CI triage loop**：每次 CI 失败时触发。Agent 读取失败 job，聚类错误，判断是不是 flaky、环境问题、依赖问题还是代码问题。能修的小问题自己修，不能修的写清楚 owner、证据和下一步。

**PR comment loop**：当 PR 收到 review comment 后，Agent 先把评论分类：bug、style、test、产品问题、架构争议、超出范围。能改的逐项改，不能改的生成解释和问题清单。

**Test-driven bug fix loop**：先复现失败，再最小修复，再跑 targeted test，再跑相关 broader tests。每轮失败都要更新根因假设，而不是重复同一种修改。

**Migration / refactor loop**：先建影响面地图，再分模块推进，每个阶段都有回归测试和兼容性检查。状态文件记录已迁移模块、未迁移调用点、临时兼容层和回滚计划。

**Deep verification loop**：发布文章、技术报告、产品声明之前，抽取文本里的事实声明、数字、日期、引用和因果判断，再逐条找来源，最后给出可信度和需要降级的表述。

**Knowledge reflection loop**：Agent 每次解决一个难问题后，提取值得沉淀的经验：新的测试命令、项目约定、踩坑记录、常见错误、review 偏好。先生成候选，再由人决定是否写进 `AGENTS.md`、skill 或 runbook。

我会先从重复、低风险、验证强的任务开始。不要一上来就 loop 化开放、价值判断重、验证弱的任务。

## 最容易被低估的风险

Loop Engineering 听起来诱人，因为它把“我来回催 Agent”的工作自动化了。

但它也会放大 Agent 的错误。

一个不会 loop 的 Agent，错一轮可能就停了。一个会 loop 的 Agent，如果边界没写清楚，可能会错很多轮，而且每轮都显得很努力。

我最担心六类风险。

**第一，假完成。** Agent 做了一部分工作，然后给出一个完整总结，看起来像完成了。但测试没跑全，边界没覆盖，diff 里还有隐性破坏。解决方法不是让 Agent “更认真一点”，而是把 done 定义成证据。

**第二，测试过拟合。** Agent 为了让测试通过，写出只满足当前用例的修复。Verifier 需要检查有没有硬编码测试值、降低断言、删除失败用例、绕过真实业务逻辑。

**第三，Context drift。** 任务跑久以后，原始目标、禁止项和边界会变淡。经过上下文压缩、多 agent 汇总、状态转写之后，Agent 可能还记得“要修好”，却忘了“不能改 schema”。

**第四，Verifier 盲区。** 两个模型互相确认，不代表真的对。如果 maker 和 reviewer 共享同一个错误假设，它们可能一起错得很顺滑。

**第五，成本失控。** Loop 本质上会消耗更多 token、工具调用和 CI minutes。没有最大轮数、预算、超时、无进展停止条件的 loop，不是工程系统，更像老虎机。

**第六，权限越界。** 读代码、改代码、运行测试、访问网络、连数据库、调用生产 API、推送分支、部署上线，是完全不同的权限层。OpenAI Codex 的安全文档里把 sandbox、approval、network control 单独讲出来，我觉得这不是保守，而是让 Agent 可以被安全使用的前提。

我现在对 Agent 的自由度越来越不浪漫。

能动手很重要，但能被拦住更重要。

## Loop 之后，可能会是 Control Plane

如果把这条线继续往前推，我现在会把下一个关键词暂时放在 **Control Plane Engineering** 上。

Prompt 改变的是一句话怎么写。Context 改变的是模型看到什么世界。Harness 把模型放进有工具、有权限、有沙箱、有观测的执行环境。Loop 又把一次执行，变成一个会被反馈推动、会被验证约束、会在必要时停下来的连续系统。

顺着这个方向，下一层大概不会只是更复杂的 loop。

因为当一个团队里同时存在 CI triage loop、PR review loop、test repair loop、docs update loop、security remediation loop 时，真正麻烦的东西会从单个 loop 内部，转移到 loop 之间。

它们谁先跑？谁能改代码？谁只能提建议？谁可以读生产日志？谁可以访问用户数据？安全 loop 和 release loop 发生冲突时谁优先？某个 Agent 连续失败三轮以后，是继续消耗预算，还是暂停并交给人？

这些问题已经不是单个 prompt、context、harness 或 loop 能单独回答的。

IBM 把 [agent control plane](https://www.ibm.com/think/topics/agent-control-plane) 描述为组织层面部署、运行、监控和治理 AI agents 的系统，并区分了负责执行任务的 data plane 与负责协调、规则和生命周期管理的 control plane。Speakeasy 讨论 [AI control plane](https://www.speakeasy.com/resources/ai-control-plane) 时，也把重点放在 connection、identity、policy、observability 这些更偏运行时治理的部分。Fiddler 的 [Control Plane for AI Agents](https://www.fiddler.ai/control-plane) 则更像把它看成 Agent 行动前后都能介入的 trust layer。

这和 Loop Engineering 并不冲突，反而像自然延伸。

Loop 让单个 Agent 有了习惯。Control Plane 让很多 Agent 的习惯不至于互相打架。

这个名字最后未必会留下来。它可能被叫 AgentOps，叫 Agent Runtime Governance，叫 Agent Operating System，也可能换一个更产品化的名字。但迁移方向已经能看出轮廓：人的位置还会往后移一层。

从亲自写 prompt，到维护 context；从设计 harness，到设计 loop；再往后，可能就是设计一套能让多个 loop 被调度、约束、观察和追责的系统。

低层操作还会继续被自动化。  
高层责任也会被推得更重。

## 我会怎么开始用它

如果今天让我在自己的项目里落地 Loop Engineering，我不会一上来做一个“全自动软件工程师”。

我会从三个很小的 loop 开始。

第一个是 **test repair loop**。

只允许读写当前分支，只允许跑指定测试和 lint，不允许改 schema，不允许引入依赖。连续三轮不收敛就停。每次结束必须写：失败原因、修改文件、验证命令、剩余风险。

第二个是 **PR comment loop**。

只处理明确可执行的 review comment。架构争议、产品判断、范围扩大，全部转成问题，不自动改。这个 loop 的目标不是“让所有评论消失”，而是把评论变成可处理队列。

第三个是 **knowledge reflection loop**。

每次 Agent 完成一个任务后，自动提取值得沉淀的经验：新的测试命令、项目约定、踩坑记录、常见错误、review 偏好。先生成候选，再由人决定是否写进项目记忆、skill 或 runbook。

这三个 loop 都很小，但它们很有代表性。

第一个解决执行。  
第二个解决协作。  
第三个解决复利。

等这三类跑稳了，再考虑更大的 CI triage、migration、deep verification 或自动 issue handling。

## 结尾：Agent 正在从工具变成系统

Loop Engineering 这个词可能很快也会被用烂。

接下来大概率会出现很多“十分钟学会 Loop Engineering”“prompt 已死”“人人都要写 loop”的内容。

但如果把这些噪音拿掉，它背后的方向是清楚的。

AI Agent 不再只是一个聪明的聊天对象。它开始进入 repo、终端、CI、issue tracker、浏览器、日志系统、设计稿、数据库和企业工作流。

一旦 Agent 进入这些地方，我们就不能只问：

“这句 prompt 怎么写？”

还要问：

“这个任务怎么启动？”  
“它读到什么上下文？”  
“它怎么知道自己错了？”  
“谁有资格说它对了？”  
“它把状态写在哪里？”  
“它什么时候必须停？”  
“它越界时系统能不能拦住？”

这就是 Loop Engineering 真正重要的地方。

它不是让我们少做工程。

恰恰相反，它把 AI Agent 重新拉回工程。

过去我们把很多判断放在人脑里，靠经验、靠手感、靠来回对话。现在 Agent 越来越能执行，这些隐含判断就必须被写成目标、上下文、工具、验证器、状态和停止条件。

所以我更愿意把 Loop Engineering 当成一个提醒：

不要只设计 Agent 会怎么做。

还要设计它做完以后怎么知道自己做对了；做不对时怎么继续；继续不了时怎么停下来。

这可能才是从“会用 AI”走向“会工程化 AI”的分界线。

## 参考资料

1. [Addy Osmani, “Loop Engineering”, 2026-06-07](https://addyosmani.com/blog/loop-engineering/)
2. [SonarSource, “Loop engineering without verification is just automation”, 2026-06-11](https://www.sonarsource.com/blog/loop-engineering-without-verification-is-just-automation/)
3. [OpenAI Codex Docs, “Follow a goal”](https://developers.openai.com/codex/use-cases/follow-goals)
4. [OpenAI Codex Docs, “Save workflows as skills”](https://developers.openai.com/codex/use-cases/reusable-codex-skills)
5. [OpenAI Codex Docs, “Subagents”](https://developers.openai.com/codex/subagents)
6. [OpenAI Codex Docs, “Agent approvals & security”](https://developers.openai.com/codex/agent-approvals-security)
7. [Anthropic Docs, “Claude Code overview”](https://docs.anthropic.com/en/docs/claude-code/overview)
8. [Anthropic Docs, “Claude Code hooks”](https://docs.anthropic.com/en/docs/claude-code/hooks-guide)
9. [Anthropic Docs, “Claude Code skills”](https://docs.anthropic.com/en/docs/claude-code/skills)
10. [Shunyu Yao et al., “ReAct: Synergizing Reasoning and Acting in Language Models”, arXiv:2210.03629](https://arxiv.org/abs/2210.03629)
11. [Daniel Demmel, “Feedback loop engineering”, 2026-01-31 / updated 2026-06-02](https://www.danieldemmel.me/blog/feedback-loop-engineering)
12. [Anthropic, “Building effective agents”, 2024-12-19](https://www.anthropic.com/research/building-effective-agents)
13. [IBM, “What is an agent control plane?”](https://www.ibm.com/think/topics/agent-control-plane)
14. [Speakeasy, “AI control plane: the architecture for AI governance and security”](https://www.speakeasy.com/resources/ai-control-plane)
15. [Fiddler AI, “The Control Plane for AI Agents”](https://www.fiddler.ai/control-plane)
