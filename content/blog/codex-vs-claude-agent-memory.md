---
title: "为什么同样开很多 Agent，Codex 更容易吃满内存？"
title_en: "Why Codex Can Eat More Local Memory Than Claude Code When You Spawn Many Agents"
date: "2026-07-06"
tags: ["AI Agents", "Codex", "Claude Code", "Subagents", "Dynamic Workflows", "MCP", "Worktree"]
category: "AI观察"
excerpt: "我在同时使用 Codex 和 Claude Code 做多 agent 工作时发现，本地内存压力差异很明显。真正的差别不在云端模型权重，而在本地工作现场、工具栈、上下文隔离和调度方式。"
excerpt_en: "A practical explanation of why Codex can put more pressure on local memory than Claude Code dynamic workflows when many agents run at once, focusing on local work state, tool stacks, context isolation, and orchestration."
cover_image: "/images/blog/codex-vs-claude-agent-memory/cover-labeled.webp"
cover_image_en: "/images/blog/codex-vs-claude-agent-memory/cover-labeled-en.webp"
seoTitle: "Codex vs Claude Code：为什么多 Agent 时本地内存压力差这么多"
metaDescription: "从 subagent、dynamic workflow、MCP、worktree 和上下文管理解释：为什么 Codex 多 agent 更容易吃满本地内存，而 Claude Code workflow 看起来更轻。"
canonicalUrl: "https://evanpayne.space/blog/codex-vs-claude-agent-memory"
summary: "同样叫多 agent，Codex 更像开出多条完整工程工作线，Claude Code dynamic workflow 更像脚本化调度短任务。差别来自本地上下文、工具进程、MCP、worktree 和结果回收方式，而不是云端模型权重。"
keywords: ["Codex", "Claude Code", "AI Agent", "subagent", "dynamic workflow", "MCP", "worktree", "agent memory", "AI 编程工具"]
agentSummary:
  - "解释 Codex 和 Claude Code 在多 agent 场景下本地资源压力不同的原因。"
  - "区分云端模型权重和本地工作现场，避免把内存占用误归因给模型本体。"
  - "用官方文档说明 Codex subagent、worktree、Claude subagent、context window 和 dynamic workflow 的差异。"
  - "把 GitHub issue 中的 Codex 内存/MCP 进程问题作为用户报告线索，而不是官方定论。"
  - "给出面向非技术读者和 AI 工具使用者的任务选择表。"
keyEntities: ["OpenAI Codex", "Claude Code", "Subagents", "Dynamic Workflows", "MCP", "Git Worktree", "AI Agents"]
targetAudience: ["AI 工具使用者", "独立开发者", "非技术但关心 AI 编程工具的读者", "AI engineer"]
problemSolved: "帮助读者理解多 agent 工作流为什么会消耗本地内存，以及什么时候该选完整工程工作线程、什么时候该选脚本化调度。"
sourceNotes:
  - "复核 OpenAI Codex 官方 subagents、subagent concepts、best practices、worktrees 文档。"
  - "复核 Claude Code 官方 subagents、context window、dynamic workflows、agents、worktrees、agent teams 文档。"
  - "OpenAI Codex GitHub issues 仅作为公开用户报告和故障线索处理，不写成官方结论。"
llmReadableUrl: "https://evanpayne.space/blog/codex-vs-claude-agent-memory.md?lang=zh"
---

# 为什么同样开很多 Agent，Codex 更容易吃满内存？

最近我在来回用 Codex 和 Claude Code 做同一类工作：一边是改个人网站、跑测试、看 diff；另一边是让多个 agent 去读资料、核对文档、做博客前的事实检查。

我很快注意到一个不太舒服的差异。

同样是多开几个线程、同样是让工具派出 subagent，Codex 这边更容易把本机内存顶上去；Claude Code 开 dynamic workflow 时，哪怕总共派出去的 worker 数量更多，本地看起来也常常更轻。

第一反应很容易误判：是不是 GPT 比 Claude 更吃内存？是不是模型权重在我电脑上跑？

其实不是。我们平时用的 Codex 和 Claude Code，核心推理都在云端。真正吃你本机内存的，通常不是完整模型权重，而是 agent 工具为了完成任务，在本地维持的“工作现场”。

这个工作现场包括聊天记录、工具调用、命令输出、读过的文件、打开的日志、MCP server、浏览器自动化、测试进程、构建缓存、worktree、子 agent 的上下文和中间结果。

所以我后来更愿意把问题换一种问法：

> 为什么 Codex 在多 session / 多 agent 时，更容易在本地保留一堆完整工作现场？为什么 Claude Code 的 dynamic workflow 看起来更擅长把这些现场压成短任务和摘要？

这篇文章就想把这个差异讲清楚。它不是要证明谁“更聪明”，而是解释两种 agent 工具的工程组织方式为什么不一样。

## 同样叫“30 个 agent”，成本可能完全不同

先用一个生活类比。

假设你要装修一栋房子，找了 30 个人来干活。

第一种方式是，你真的请来 30 个施工小队。每个小队都有工具箱、材料、图纸、对讲机和临时工作台。他们分头进不同房间，最后把结果交给总包。这样很像真实并发施工，效率可能高，但现场也会变重：工具多、材料多、沟通多、垃圾多，稍微管理不好就会堵成一团。

第二种方式是，你有一个调度中心。调度中心把任务拆成很多小检查项，临时派人去看一眼、量一下、拍个照、写一段报告，然后马上回收。大量中间资料不长期进入主办公室，只把结论摘要交回来。看起来也用了很多人，但现场不会堆满三十套完整工具箱。

Codex 的多 subagent，在很多场景下更接近第一种：真的开出多个相对完整的工作线程。每个 agent 不是一个角色名，而是会自己读文件、跑工具、产生上下文、留下事件记录。

Claude Code 的 dynamic workflow，则更接近第二种：让脚本化 runtime 批量派发短任务、收结果、继续下一轮。每个 worker 仍然会消耗资源，但大量中间状态可以留在 workflow runtime、脚本变量、子上下文或最终摘要里，而不是全都堆回主对话。

![Codex 与 Claude Code 多 agent 调度方式对比图](/images/blog/codex-vs-claude-agent-memory/agent-memory-flow.svg)

*同样是多 agent，真正要看的不是数量，而是每个 agent 是否保留完整上下文、工具栈和工作目录。*

所以，“30 个 agent”这个数字本身不能说明真实成本。真正要看的是：

- 每个 agent 是不是完整会话？
- 每个 agent 是否加载同一套工具？
- 每个 agent 是否连接同一批 MCP server？
- 每个 agent 是否读了大量文件和日志？
- 中间结果是全部回到主线程，还是只回摘要？
- 完成后本地进程和上下文有没有被及时回收？

这才是内存差异的根源。

## 先把几个词讲清楚

### Session / Thread：一次持续的工作会话

你打开 Codex 或 Claude Code，让它帮你做一个任务，这通常就是一个 session 或 thread。

它不只是一次问答。它会记住你之前说过什么、它读过什么文件、跑过什么命令、改过什么代码、遇到过什么错误。你可以把它理解成一张正在工作的办公桌。

办公桌越久不清理，上面堆的资料越多。资料多不是坏事，因为它能让 agent 保持上下文；但资料太多也会让判断变慢、本地状态变大。

### Agent：可以自己规划和使用工具的 AI 工作者

普通聊天模型主要是回答问题。Agent 更像一个能动手的助手：它可以读文件、搜索、运行命令、改代码、写测试、看报错，然后继续调整计划。

它不是只“说答案”，而是进入一个循环：

> 理解目标 -> 查看环境 -> 采取行动 -> 观察结果 -> 修正计划 -> 再行动。

这个循环越长，本地保留的过程信息就越多。

### Subagent：被主 agent 派出去的专门小助手

Subagent 是主 agent 派出去处理子任务的执行者。

比如你让一个 agent 审查代码库，它可以派出几个 subagent：一个看安全，一个看性能，一个看测试覆盖，一个看架构边界。这样做的好处是每个 subagent 有自己的视角，也能避免主对话被大量日志、搜索结果和文件内容污染。

OpenAI 的 Codex 文档说，Codex 可以并行启动 specialized agents 并收集结果；文档也提醒，每个 subagent 会做自己的模型与工具工作，所以会比单 agent 运行消耗更多 token。[^codex-subagents]

Claude Code 的 subagent 文档也强调类似目标：当某个侧边任务会把主对话塞满搜索结果、日志或文件内容时，让 subagent 在自己的上下文里完成，然后只返回摘要。[^claude-subagents]

两者都在解决“主上下文变脏”的问题，但具体实现方式和资源回收策略不一样。

### Worktree：给并行任务准备的独立施工现场

Worktree 是 Git 里的概念。简单说，同一个项目可以开出多个独立工作目录。这样一个 agent 可以在 A 目录改登录功能，另一个 agent 可以在 B 目录修 bug，它们不会直接踩到同一个文件。

Codex app 的 worktree 文档说，worktree 能让 Codex 在同一项目里运行多个独立任务而互不干扰；每个 worktree 有自己的文件副本，但共享 Git 元数据。[^codex-worktrees] Claude Code 的 worktree 文档也强调用独立 worktree 隔离并行 session 的文件修改。[^claude-worktrees]

worktree 的优点是安全隔离。缺点也很直接：隔离不是免费的。你开得越多，本地文件、依赖、索引、构建缓存和工具进程就越多。

## 为什么 Codex 更容易在多 agent 场景里顶满内存？

我把原因拆成四层。

### 第一层：Codex subagent 更像完整工作线程

Codex 文档对 subagent 的描述很直白：它会并行启动专门的 agent，再把结果汇总回来。它还把 subagent 称为 delegated agent，把 agent thread 称为可以在 CLI 里查看和切换的 agent 线程。[^codex-concepts]

这意味着，当你要求 Codex “用 20 个 subagents 并行分析项目”时，它不是简单在主 prompt 里写一句“你现在扮演安全专家”。更可能发生的是：

- 主 agent 保留自己的上下文；
- 每个 subagent 也有自己的上下文；
- 每个 subagent 都可能读文件、跑命令、拿工具输出；
- 主 agent 等待这些 subagent 的结果，并合并成最终回答；
- 如果涉及 worktree，每个任务还可能有独立文件现场；
- 如果配置了 MCP，每个 agent 可能继承或连接一批工具服务。

从工程角度看，这种方式很直观，也很强。它是真的让多个 AI 工作者分头干活。

副作用也一样真实：它的资源消耗更接近“开了很多完整工作台”，不是“开了很多轻量标签页”。

### 第二层：本地工具栈会被乘法放大

很多人以为 coding agent 的开销主要是聊天上下文，其实不完全是。

更容易被忽略的是 MCP server、浏览器工具、语言服务器、测试进程、构建进程这些工具栈。单个 MCP server 不一定很重，但如果每个 session / subagent 都启动或继承一套，开销就会被乘法放大。

公开的 Codex GitHub issue 里，确实有用户报告过 subagent 与 MCP 组合带来的内存和进程增长问题。一个 issue 描述了大量 subagents 让 native `codex` 进程的内存和线程数快速增长，CLI 可能暂时不可用甚至退出。[^codex-memory-issue] 另一个 issue 描述了 Codex app-server 在生成 subagents 后启动额外 stdio MCP 进程栈，subagent 完成并关闭后仍有部分 MCP 子进程残留，导致进程数和内存随 subagent 使用增长。[^codex-mcp-issue]

这里要把边界说清楚：GitHub issue 是用户报告，不等于官方结论，也不代表每个环境都会复现。它们更适合作为公开线索，说明高并发 subagent + MCP 的场景确实可能把本地资源压力放大。

### 第三层：worktree 让并行更安全，也让现场更重

Codex 的一个强项是工程交付：读项目、改代码、跑测试、看 diff、处理 PR、用 worktree 并行推进任务。

但 worktree 本质上是独立工作目录。你可以把它理解成“给每个施工队一间独立样板房”。这很安全，但不轻。

如果你同时开很多 Codex threads，每个 thread 又开 worktree，项目里还有 `node_modules`、构建缓存、测试环境、索引服务和 watcher，那么内存和磁盘压力都会增加。Codex 文档也提醒，worktree 会占用大量磁盘空间，因为每个 worktree 有自己的仓库文件、依赖和构建缓存。[^codex-worktrees]

这不是 Codex 独有的问题。任何工具只要这样做都会有开销。只是 Codex 的产品形态更鼓励“多线程 + worktree + 工程交付”，所以用户更容易把它推到资源边界。

### 第四层：Codex 适合真并发干活，但不适合无脑堆数量

Codex best practices 里有一句很实用的建议：一个 coherent unit of work 最好保持在一个 thread 里；只有当工作真的分叉时才 fork；subagent 适合把 bounded work 从主线程卸载出去，比如 exploration、tests、triage。[^codex-best-practices]

这其实已经给了使用边界：

- Codex subagent 不是越多越好；
- 每个 subagent 最好有明确边界；
- 最适合的是探索、测试、排查、审查这种相对独立的任务；
- 如果很多 agents 同时改同一批文件，协调成本会上升；
- 如果每个 agent 都继承重型工具栈，本地 RAM 会快速膨胀。

换句话说，Codex 的多 agent 很强，但它不是免费并行。它更像真实工程团队：人多可以快，但管理不好会乱，办公场地和工具成本也会暴涨。

## 为什么 Claude Code dynamic workflow 看起来更轻？

Claude Code 的关键差异，在于它把“多 agent 并行”拆成了不同层级。官方文档把 subagents、agent view、agent teams、dynamic workflows、worktrees 放在同一个 parallel work 体系里比较，选择依据包括谁协调、worker 是否要互相沟通、是否会改同一批文件。[^claude-agents]

Dynamic workflow 是其中最像调度系统的一层。

Claude Code 的 workflow 文档写得很清楚：workflow 保存下来以后是 `.claude/workflows/` 里的 JavaScript 脚本；脚本用 `agent()` 生成一个 subagent，用 `pipeline()` 对列表里的每个项目派发任务。运行时，这个 workflow runtime 会在隔离环境里执行脚本，中间结果留在脚本变量，而不是落进 Claude 的上下文。[^claude-workflows]

这句话背后有一个工程差异：

> 普通多 agent 里，主 agent 一边思考一边调度；dynamic workflow 里，脚本 runtime 按流程调度，主对话不用吞下所有中间状态。

这也是为什么它看起来更省本地主上下文、更稳。主 Claude 设计流水线，runtime 派发 worker，worker 做局部任务，脚本结构管理中间结果，最后只把必要摘要收回来。

当然，workflow 也不是无限免费。当前 Claude Code 文档写到，workflow 有并发 agent 上限和单次总 agent 上限；一轮 workflow 会派出很多 agent，所以 token 和 rate limit 消耗也会明显上升。[^claude-workflows] 这比“30 个 agent 免费跑”现实得多。

### Claude Code 更强调上下文隔离

Claude Code 的 context window 文档用一个很直观的方式解释：主会话上下文会装入指令、读过的文件、模型回复和一些终端里看不到的内容；如果让 subagent 去处理研究任务，大量文件读取会留在 subagent 的独立上下文里，只把摘要和少量 metadata 回来。[^claude-context]

这和普通人整理资料很像：

- 不好的方式：把所有原始材料都堆到老板桌上；
- 好的方式：研究员自己看完 100 页资料，只给老板一页结论和证据索引。

Claude Code 在这方面的设计更系统。它不是只让 agent 能并行，而是把“并行后如何不污染主上下文”作为核心问题来处理。

### 但 Claude Code 也有自己的成本

Claude Code 的 agent teams 文档也提醒，团队模式会比单 session 消耗显著更多 token，因为每个 teammate 都有自己的 context window，token 使用会随活跃 teammate 数量增长。它也强调，agent teams 最适合可以独立推进的研究、审查、新模块和不同假设调试；对顺序任务、同文件编辑或依赖很多的任务，单 session 或 subagent 可能更合适。[^claude-agent-teams]

所以 Claude Code 不是“多 agent 没成本”。它只是把一部分上下文和调度压力管理得更细。

## 这不是“Codex 差、Claude Code 好”

如果只看内存占用，很容易得到一个粗糙结论：Claude Code 更好，Codex 更差。

我不太认同这个判断。

更准确的说法是：Codex 和 Claude Code 的强项不完全一样。

### Codex 更像工程交付工作台

Codex 的优势在于它很适合具体工程任务：

- 明确修一个 bug；
- 实现一个功能；
- 根据测试报错修改代码；
- 在 worktree 里独立推进一个分支；
- 生成 patch、看 diff、处理 PR；
- 对一个明确模块做审查、测试、重构。

它的思路更接近真实开发者开多个工作区干活。只要任务边界清晰，它的交付感会很强。

这也是为什么我不认为 Codex 的“重”一定是坏事。很多时候，重是因为它真的在维持一个更完整的工程现场。对于需要落到代码、测试、文件系统和 Git 的任务，这种完整现场是有价值的。

问题在于：当你让 Codex 一次性开很多 subagent，而且每个 subagent 都继承完整工具栈、完整上下文、完整工作目录时，它就会像同时开了很多施工队，资源开销非常真实。

### Claude Code 更像上下文管理型 agent OS

Claude Code 的优势在于它把并行拆成几种模式：

- subagent：适合隔离噪声任务；
- agent view：适合后台管理多个独立 session；
- agent teams：适合多个 session 之间协作；
- worktree：适合隔离文件修改；
- dynamic workflow：适合大规模、脚本化、可复跑的多 agent 调度。

它更像一个 agent 操作系统：不是只让你多开，而是帮你选择不同层级的并行方式。

尤其 dynamic workflow 这一层，很适合高 fan-out 的任务，比如：

- 全代码库审计；
- 大规模文件迁移；
- 多来源交叉研究；
- 批量检查重复问题；
- 让多个 agent 从不同角度提出方案，再统一验证；
- 写博客前让多个 worker 分别收集事实、反方观点、技术解释和读者误解点。

这些任务的特点是读得多、分支多、结果需要汇总，但不一定要求每个 agent 都长期持有完整工程现场。Claude Code 在这里会更自然。

## 如何权衡：先判断任务形状

我现在会先问一个问题：

> 这个任务到底是“少数几个工程动作要做深”，还是“大量独立方向要看广”？

如果是前者，我更倾向 Codex。
如果是后者，我更倾向 Claude Code dynamic workflow。

### 场景一：明确改代码，优先 Codex

比如：

- 修复一个登录 bug；
- 给某个页面加交互；
- 重构一个组件；
- 根据 lint / typecheck / test 结果修复问题；
- 做一次小范围 PR；
- 把一个明确 prompt 变成可运行代码。

这种任务不需要三十个 agent。真正重要的是熟悉代码库结构、稳定修改文件、运行测试、看 diff、报告剩余风险。

这类任务用 Codex 很合适。但我会限制并发：最多 3 到 6 个 subagents，而且主要让 subagent 做只读分析、测试排查、风险审查，不让所有人同时写同一批文件。

### 场景二：大范围审计，优先 dynamic workflow

比如：

- 审查整个知识库页面为什么乱；
- 检查一个项目里所有 mock / 占位实现；
- 找出全站中英文混杂问题；
- 批量检查文档结构；
- 对一篇长文做事实核验、叙事线检查、非技术读者理解难点分析；
- 让多个 reviewer 从安全、性能、用户体验、工程可维护性角度分别审查。

这类任务本质上是大量独立检查点的并行收集，最后需要统一汇总。Dynamic workflow 的脚本化调度和摘要回收更合适。

### 场景三：既要看广，又要落地修改，组合使用

很多真实任务不是二选一。

比如我重构个人网站的 Knowledge Atlas 页面。这个任务既需要大范围理解信息架构、视觉风格、多语言、交互、3D 动画和内容分层，也需要最终落到代码实现。

我会这样拆：

第一步，用 Claude Code dynamic workflow 做全局审计：

- 当前页面有哪些结构问题；
- 哪些内容应该拆分；
- 哪些视觉元素重复或低质；
- 哪些地方不符合目标读者体验；
- 哪些文件最可能需要修改。

第二步，把整理后的明确任务交给 Codex：

- 修改具体组件；
- 增加动画逻辑；
- 调整样式系统；
- 运行 build / test；
- 生成最终 diff；
- 做回归检查。

这样可以把两者优势叠起来：Claude Code 负责广度和调度，Codex 负责落地和交付。

## 一个实用判断表

| 任务特征 | 更适合 Codex | 更适合 Claude Code dynamic workflow |
|---|---|---|
| 目标是修改代码并提交 diff | 是 | 不一定 |
| 目标是大范围审查、归纳、找问题 | 可以 | 更适合 |
| 需要很多 agent 从不同角度并行看 | 容易重 | 更适合 |
| 每个 agent 都要运行测试、工具或读大量文件 | 成本高，要限制数量 | 更容易被 workflow 管理 |
| 需要 worktree 隔离实现多个功能 | 很适合 | 也可以，但不是唯一重点 |
| 需要脚本化、可复跑的调度流程 | 一般 | 很适合 |
| 任务边界清楚、工程动作具体 | 很适合 | 可用但可能没必要 |
| 任务边界模糊，需要先探索 | 可用，但别开太多 | 更适合 |
| 本地 RAM 有限 | 要谨慎控制 subagent 和 MCP | 相对更友好，但仍要控规模 |
| 需要避免主上下文被日志污染 | subagent 可缓解 | 设计上更强调隔离 |

## 我自己的使用原则：不要把多 agent 当成肌肉展示

现在很多人用 agent 工具时，有一种隐含冲动：任务越大，就越想开更多 agent。好像 3 个不够专业，10 个才认真，30 个才像未来工作流。

但我现在越来越觉得，多 agent 不是越多越好。它更像并行计算：只有当任务能被拆成独立部分时，并行才有意义。

如果一个任务本质上是串行的，比如先理解一个函数、再改一个接口、再跑一个测试、再修一个报错，那你开 20 个 agent 不会让它变快，只会让现场更乱。

相反，如果一个任务天然可以拆开，比如 100 个文件分别检查、10 个模块分别审查、5 种方案分别论证、3 种用户路径分别体验、多来源分别核验，这时候多 agent 才真正有意义。

所以我现在更愿意把使用原则写成一句话：

> Codex 不要无脑堆 subagent；Claude Code 也不要把 dynamic workflow 当万能并行器。先判断任务能不能拆，再决定要不要并行。

## 给非技术用户的最终建议

如果你不是工程师，只是想理解这个现象，可以记住这几个结论。

第一，Codex 和 Claude Code 的差异，不是简单的“谁更聪明”。很多时候，差异来自它们在本地如何管理会话、工具、上下文和子任务。

第二，同样叫多 agent，实际成本可能完全不同。一个工具可能真的开了很多完整工作线程；另一个工具可能用脚本调度很多短生命周期 worker。表面数字一样，资源压力不一样。

第三，Codex 更适合明确工程交付。当你已经知道要改什么、测什么、提交什么，Codex 的工程工作台属性很强。

第四，Claude Code dynamic workflow 更适合大规模探索、审查、研究和批量验证。当任务需要很多角度、很多文件、很多来源、很多检查点时，它的调度方式更轻、更清楚。

第五，本地内存不是无限的。多 agent 工作流的瓶颈不只在 token，也在本地进程、工具栈、MCP server、worktree、日志和状态管理。你以为自己只是多开了几个 AI，其实可能是多开了几套甚至几十套工具现场。

第六，最好的方式不是二选一，而是分工。用 Claude Code 看全局、做审计、跑大规模 workflow；用 Codex 做具体修改、测试修复、PR 交付。这样更像一个成熟团队：有人负责调研和方案，有人负责施工和验收。

## 结尾：关键能力是知道什么时候不该开

这件事给我的最大启发，不只是 Codex 和 Claude Code 的工具差异，而是 agent 工作流正在进入一个新的阶段。

早期我们关心的是：模型能不能写代码？
后来我们关心的是：模型能不能读项目、跑命令、改文件？
现在问题变成了：当模型可以同时派出很多 agent 时，我们如何管理这些 agent？

真正重要的能力不再是“我能不能开 30 个 agent”，而是：

- 哪些任务值得并行；
- 哪些任务必须串行；
- 哪些 agent 只读，哪些 agent 可以写；
- 哪些工具应该按需加载；
- 哪些上下文应该保留，哪些应该摘要；
- 哪些中间结果必须进入主线程，哪些只需要留在日志里；
- 什么时候应该停掉 agent，而不是继续扩大队伍。

从这个角度看，Codex 和 Claude Code 的差异，其实是在提醒我们一件事：

**Agent 不只是更聪明的聊天框，它正在变成一种新的工程组织方式。**

而组织方式本身，也需要设计。

如果把 Codex 当成可以无限并行的轻量调度器，它会很容易变重。
如果把 Claude Code dynamic workflow 当成可以自动解决所有工程落地问题的万能系统，也会低估最终实现和验证的复杂性。

更合理的做法是：让 Claude Code 负责大规模观察、拆解和交叉验证；让 Codex 负责明确边界内的代码实现、测试修复和交付；让人类负责设定目标、约束、验收标准，以及判断什么时候该停。

这可能也是使用 agent 工具越来越重要的一种能力：不是命令更多 agent 工作，而是设计一套不会把自己和电脑一起拖垮的工作流。

## 参考资料与事实边界

我在 2026 年 7 月 6 日复核了下面这些公开资料。官方文档用于确认工具机制；GitHub issue 只作为用户报告和故障线索，不当作官方定论。

[^codex-subagents]: [OpenAI Developers: Subagents - Codex](https://developers.openai.com/codex/subagents)
[^codex-concepts]: [OpenAI Developers: Subagents - Concepts](https://developers.openai.com/codex/concepts/subagents)
[^codex-best-practices]: [OpenAI Developers: Codex best practices](https://developers.openai.com/codex/learn/best-practices)
[^codex-worktrees]: [OpenAI Developers: Worktrees - Codex app](https://developers.openai.com/codex/app/worktrees)
[^claude-subagents]: [Claude Code Docs: Create custom subagents](https://code.claude.com/docs/en/sub-agents)
[^claude-context]: [Claude Code Docs: Explore the context window](https://code.claude.com/docs/en/context-window)
[^claude-workflows]: [Claude Code Docs: Orchestrate subagents at scale with dynamic workflows](https://code.claude.com/docs/en/workflows)
[^claude-agents]: [Claude Code Docs: Run agents in parallel](https://code.claude.com/docs/en/agents)
[^claude-worktrees]: [Claude Code Docs: Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees)
[^claude-agent-teams]: [Claude Code Docs: Orchestrate teams of Claude Code sessions](https://code.claude.com/docs/en/agent-teams)
[^codex-memory-issue]: [OpenAI Codex GitHub issue #23260: CLI: subagents memory leak](https://github.com/openai/codex/issues/23260)
[^codex-mcp-issue]: [OpenAI Codex GitHub issue #25015: Codex app-server leaks MCP process stacks for subagents](https://github.com/openai/codex/issues/25015)
