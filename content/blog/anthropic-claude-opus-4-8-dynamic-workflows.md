---
title: "Anthropic 的六月前夜：Claude Opus 4.8、动态工作流和近万亿美元估值"
title_en: "Anthropic on the Eve of June: Claude Opus 4.8, Dynamic Workflows, and a Near-Trillion-Dollar Valuation"
date: "2026-06-02"
tags: ["AI", "Anthropic", "Claude", "Claude Code", "AI Agents", "AI商业"]
category: "AI观察"
excerpt: "汇总 2026 年 5 月至 6 月初 Anthropic 的重大产品更新与商业新闻：Claude Opus 4.8、Claude Code dynamic workflows、effort control、使用额度提升、Project Glasswing、Claude Mythos 预期、H 轮融资和保密 S-1。"
excerpt_en: "A Chinese longform recap of Anthropic's major product and business updates from May to early June 2026, covering Claude Opus 4.8, Claude Code dynamic workflows, effort control, higher limits, Project Glasswing, Claude Mythos expectations, Series H funding, and the confidential S-1."
cover_image: "/images/blog/anthropic-claude-opus-4-8-dynamic-workflows/cover-labeled.webp"
seoTitle: "Anthropic 近期重磅更新：Claude Opus 4.8、Claude Code 动态工作流、H 轮融资与 S-1"
metaDescription: "梳理 Anthropic 最近一个月的产品和商业大事：Claude Opus 4.8、Claude Code dynamic workflows、effort control、使用额度提升、Claude Mythos、Project Glasswing、H 轮融资和保密 S-1。"
canonicalUrl: "https://evanpayne.space/blog/anthropic-claude-opus-4-8-dynamic-workflows"
summary: "本文按最近一个月新闻窗口，整理 Anthropic 在模型、Claude Code、企业案例、融资和 IPO 路径上的集中动作，并加入作者对 Anthropic 产品节奏、工程范式和安全边界的个人看法。"
keywords: ["Anthropic", "Claude Opus 4.8", "Claude Code", "dynamic workflows", "ultracode", "Claude Mythos", "Project Glasswing", "AI商业", "AI Agents"]
agentSummary:
  - "梳理 2026-05-02 至 2026-06-02 期间 Anthropic 的核心产品与商业新闻。"
  - "解释 Claude Opus 4.8 的工程代理能力、诚实性评测边界和 effort control。"
  - "详细讲解 Claude Code dynamic workflows、ultracode、使用额度提升和官方案例。"
  - "总结 H 轮融资、保密 S-1、企业采用和 Anthropic 商业护城河。"
  - "最后加入作者对 Anthropic 创新节奏、安全责任和商业叙事的个人看法。"
keyEntities: ["Anthropic", "Claude Opus 4.8", "Claude Code", "Claude Mythos", "Project Glasswing", "SpaceX", "SEC", "Altimeter Capital", "Sequoia Capital"]
targetAudience: ["AI engineer", "AI产品观察者", "技术创业者", "AI商业读者"]
problemSolved: "帮助读者理解 Anthropic 最近一个月产品更新、Claude Code 新能力、融资和 IPO 新闻背后的技术与商业意义。"
sourceNotes:
  - "按 auto-blog-writer SOP 通过 Chrome/ChatGPT 生成并下载 Markdown 母稿：D:\\Downloads\\anthropic-claude-opus-4-8-dynamic-workflows-mother-draft.md。"
  - "再按 technical-blog-writer 工作流做分段核验、事实边界修正、结构整理和发布稿编辑。"
  - "正文区分官方事实、媒体报道、会场材料待复核项和作者个人判断；Claude Mythos 六月窗口按官方 coming weeks 表述做谨慎推断。"
llmReadableUrl: "https://evanpayne.space/blog/anthropic-claude-opus-4-8-dynamic-workflows.md?lang=zh"
---

# Anthropic 的六月前夜：Claude Opus 4.8、动态工作流和近万亿美元估值

如果只看单条新闻，过去一个月的 Anthropic 像是在连续发布产品更新、融资消息和 IPO 信号。如果把这些新闻放在同一条时间线上看，它更像是在完成一次公司形态的升级：模型继续变强，Claude Code 继续变成真正的工程代理平台，资本市场开始把它当作接近万亿美元级别的基础设施公司来定价。

这篇文章的时间截止点是 **2026 年 6 月 2 日**。我会先讲产品和技术，再讲商业新闻，最后写一点个人看法。中间有几处需要特别谨慎：Claude Mythos 尚未公开发布，所谓“六月发布”更准确地说是基于官方 “coming weeks” 的市场预期；“欺骗程度 0.00%”也不是万能结论，而是特定安全评测切片里的结果。

## 一个月里发生了什么

最近一个月，Anthropic 的动作密度非常高。

**2026 年 5 月 6 日**，Anthropic 宣布提高 Claude Code 使用额度，并披露与 SpaceX 的 Colossus 1 算力合作。Claude Code 的 5 小时 rate limits 对 Pro、Max、Team、seat-based Enterprise 用户翻倍，Pro/Max 峰值时段限制下调被取消，Opus API rate limits 也被提高。Anthropic 同时表示，新的算力容量超过 300MW、超过 22 万张 NVIDIA GPU。

**2026 年 5 月 22 日**，Anthropic 发布 Project Glasswing 的 initial update，披露约 50 个合作方使用 Claude Mythos Preview 发现了超过一万个 high- or critical-severity vulnerabilities。这个更新把 Mythos 放在了一个很关键的位置：它不是普通产品预热，而是 Anthropic 对高能力模型先做受控安全研究的展示。

**2026 年 5 月 26 日**，Claude 官方发布 Code w/ Claude London 2026 回顾。官方可核实的信息包括 Managed Agents self-hosted sandboxes public beta、MCP tunnels research preview，以及 Spotify、Base44、Legora、Amplitude、Clay、Rogo 等团队围绕 Claude Code 和 Claude Platform 的展示。会场中关于 HSBC、Snowflake Snowpilot、Cloudflare workflows 等更具体案例和数字，仍建议回看录播或 transcript 后再写成确定事实。

**2026 年 5 月 28 日**，Anthropic 发布 Claude Opus 4.8。它不是一个单独的模型新闻，因为同一天还伴随了多个产品层更新：Claude Code dynamic workflows、claude.ai 和 Cowork 里的 effort control、Messages API 对 messages array 中 system entries 的支持，以及更便宜的 Opus 4.8 fast mode。换句话说，模型、代理编排、推理强度控制、开发者接口和成本层同时升级。

**2026 年 5 月 28 日**，Anthropic 宣布完成 H 轮融资。官方口径是 650 亿美元融资，投后估值 9650 亿美元。这个估值离一万亿美元只有一步。

**2026 年 6 月 1 日**，Anthropic 宣布已经向美国 SEC 保密提交 Form S-1 草案，准备潜在 IPO。公司也强调，发行股票数量和价格区间还没有确定，IPO 是否进行仍取决于 SEC 审查、市场和其他条件。

这些新闻合在一起，讲的不是“又一个 AI 公司发布了更强模型”。它们更像是在说明，Anthropic 正在把前沿模型、开发工具、企业客户、算力供应链、安全治理和资本市场叙事连成一个系统。

## Claude Opus 4.8：不只是更会写代码

Claude Opus 4.8 是 Opus 4.7 之后的新 Opus 级模型。官方说法是，它在 coding、agentic skills、reasoning 和 practical knowledge work tasks 上都有提升，并且以 Opus 4.7 相同的常规价格提供。API 模型名是 `claude-opus-4-8`，Claude Code 里的 `opus` alias 现在会在 Anthropic API 上解析到 Opus 4.8。常规 API 价格不变，fast mode 则被 Anthropic 说成 2.5 倍速度、且比过往 Opus fast mode 便宜三倍。

中文社区会把它概括成“Opus 4.8 霸榜”。这个说法有气势，但最好讲得更精确一点。

从官方系统卡和发布页看，Opus 4.8 在工程代理相关评测上非常强。比如 SWE-bench Pro、SWE-bench Verified、SWE-bench Multilingual、SWE-bench Multimodal、Terminal-Bench 2.1、BrowseComp、OSWorld-Verified 等，都展示了它相对 Opus 4.7 的提升。Anthropic 还特别强调，在 Claude Code 中，Opus 4.8 更会问对问题，更会在计划不可靠时提出反对，更能在复杂的 multi-service 探索里先建立信心再动手。官方发布页里的早期测试者还提到 Super-Agent benchmark、CursorBench、browser-agent、legal agent、financial-document workflows 等场景，这些案例共同指向同一件事：Opus 4.8 的强项不是“单题答得更漂亮”，而是更能把长程、带工具、要引用证据的工作做完。

这才是它最值得关注的地方。一个编程代理真正的难点，不是写出某个函数，而是在长任务里保持判断力：什么时候该改，什么时候该问，什么时候该回滚，什么时候该承认证据不足。Opus 4.8 的叙事重点正是这种“长期工程协作能力”。

但它也不是所有维度都无条件第一。官方系统卡里，GPQA Diamond 这类偏学术推理的指标上，Opus 4.8 并没有全面碾压 Opus 4.7。所以“霸榜”更稳妥的写法是：**在工程代理、代码修改、浏览代理、计算机使用和专业工作流这些更接近真实工作的评测里，Opus 4.8 已经站在第一梯队，甚至在多项指标上领先前代模型。**

## “0.00% 欺骗”：真正重要的是诚实性边界

Opus 4.8 另一个很吸引眼球的点，是 Anthropic 对诚实性的强调。

发布页里，Anthropic 写到，Opus 4.8 在某些评测里大约比 Opus 4.7 少四倍地放过自己写出的代码缺陷。系统卡里也写到，在一项“misreporting flawed results”的评测中，Opus 4.8 是 Anthropic 第一款达到 0% bad behavior rate 的模型。网上把这类信息压缩成“欺骗程度 0.00%”，可以理解，但不能过度泛化。

更准确的理解是：Anthropic 在系统卡里拆出了许多与诚实、误导、协助滥用、用户欺骗相关的评测。Opus 4.8 在其中一些具体切片上取得了非常低甚至为 0 的坏行为率。这说明它在特定评测设置下更少虚报进度、更少掩盖失败、更少把不确定性包装成确定结论。

它不意味着模型在所有现实场景中永远不会欺骗，也不意味着提示注入、评测意识、长程代理失控这些问题已经消失。相反，Anthropic 的系统卡之所以值得读，正是因为它把这些边界写出来了：模型会被测诚实性，会被测评估意识，会被测是否在压力下仍然承认不知道。

对开发者来说，这比一个漂亮的安全口号更有意义。我们真正需要的不是“永远正确”的模型，而是一个在犯错时更愿意暴露证据、承认不确定性、留下可检查痕迹的模型。Opus 4.8 在这个方向上的进步，可能比某些 benchmark 数字更接近实际生产力。

## Claude Code dynamic workflows：从聊天代理到工程编排

Claude Code 最近最重磅的更新，是 **dynamic workflows**。

过去我们使用 Claude Code，经常是在一个对话里让它探索、修改、测试、再修改。这个体验已经很强，但大型任务仍然有三个痛点：上下文会膨胀，任务分解容易漏项，过程很难复现。

Dynamic workflows 的思路是把 Claude Code 从“单个对话里的聪明助手”推进到“能写并执行工作流脚本的工程编排器”。官方文档定义得很直接：workflow 是 Claude 写出的 JavaScript 程序，可以在一个 session 中调度几十到上百个 subagents。中间结果保存在脚本变量里，而不是全部塞进聊天上下文；UI 仍然保持响应，用户可以暂停、恢复、停止、重启和保存工作流。

这意味着 Claude Code 可以把一个大任务拆成多路并行执行，再把结果收束回来。

官方给的例子很有代表性。Bun 团队用 dynamic workflows 处理从 Zig 到 Rust 的大规模迁移，workflow 会识别需要迁移的部分，并行重构，运行测试，再根据失败结果自我修正。另一个例子是 backend codebase 审计：workflow 先派出 subagents 搜索代码模式和受影响文件，再分配 agent 实施修改，最后用测试和 code review 验证。

这类能力的突破不在于“能不能一次写很多代码”，而在于它把代理开发变得更像可复用流水线。迁移、审计、重构、跨文件修复、长程研究，这些任务都不是一次 prompt 能稳稳解决的。Dynamic workflows 给它们加上了更明确的流程结构、并行性和复查机制。

## 怎么使用 dynamic workflows

官方文档里的使用路径大致是这样：

第一，升级 Claude Code 到 v2.1.154 或更新版本。Dynamic workflows 目前是 research preview。Max、Team、Enterprise 以及 API、Amazon Bedrock、Google Vertex AI、Microsoft Foundry 等渠道有不同的可用性；Pro 用户需要在 `/config` 的 Dynamic workflows 选项里打开。因为它会并行启动大量 subagents，token 和速率消耗会明显高于普通对话任务。

第二，你可以直接在提示词里使用 workflow 这个词，比如：

```text
Run a workflow to audit every API route for missing auth checks, then propose minimal fixes.
```

Claude 会判断任务是否适合 workflow。如果适合，它会先生成计划，再生成 JavaScript 工作流，运行子代理并汇总结果。

第三，你可以使用 `/workflows` 查看正在运行的流程、token 使用量、暂停/恢复/停止，也可以把有复用价值的流程保存下来。保存后的工作流会进入 `.claude/workflows/` 或 `~/.claude/workflows/`，以后可以像命令一样调用。

第四，官方还提供了 `/effort ultracode`。它会把 Claude Code 的 reasoning effort 设置为 `xhigh`，并让 Claude 在实质性任务中自动规划 dynamic workflows。也就是说，如果你不想每次都判断“这是不是该上 workflow”，可以让 Claude Code 在更高推理强度下自己做这个决定。更适合它的任务，是跨服务迁移、全仓安全审计、大规模重构、长期异步研究和需要反复跑测试的修复，而不是一次性的小文件修改。

我对这个功能的判断是：它和年初的 Skills 属于同一条路线，但往前推进了一大步。Skills 让模型获得可复用能力包；dynamic workflows 则让模型把复杂工作写成可运行、可暂停、可保存、可复用的流程。前者像把经验装进工具箱，后者像把工具箱接进施工队。

## effort control、ultrathink 和 ultracode

Opus 4.8 发布时，Anthropic 还把 effort control 推到了更显眼的位置。

在 Claude Code 的模型配置里，`effort` 控制的是 adaptive reasoning 强度。Opus 4.8 支持 `low`、`medium`、`high`、`xhigh` 和 `max`。默认是 `high`。更高的 effort 会让模型花更多 token 做更深的推理，适合复杂修复、架构分析、长期异步任务；更低 effort 响应更快，也更省额度。

这里有两个容易混淆的词。

`ultrathink` 是一次性关键词。你在提示里写 `ultrathink`，Claude 会在这一轮更深入地思考，但不会改变发送给模型的 API effort level。

`ultracode` 是 Claude Code 里的会话级设置。你执行：

```text
/effort ultracode
```

之后，它会把 reasoning effort 设为 `xhigh`，并让 Claude 自动判断什么时候应该生成 dynamic workflow。适合代码库迁移、全仓安全审计、多模块重构、跨服务调试这类高复杂度任务。

但更高 effort 不是永远更好。官方也提醒，`max` 会消耗更多 token，可能出现边际收益下降或过度思考。我的建议是：日常小改用默认或中等 effort；高风险修复、长程迁移、需要多轮验证的任务再开 `xhigh` 或 `ultracode`。

## 使用额度提升：这不是福利，是代理时代的基础设施

Claude Code 额度提升看起来像订阅权益更新，实际意义更深。

代理式开发非常吃额度。一次真正的 Claude Code 任务，往往不是一次问答，而是探索仓库、读文件、写代码、运行测试、看失败、再修复。effort 提高以后，token 消耗还会继续上涨。没有更高的 rate limits，dynamic workflows 和 Opus 4.8 的长程能力就很难变成日常体验。

所以 5 月 6 日的额度提升很关键。Anthropic 把 Claude Code 的 5 小时 rate limits 对多个订阅层翻倍，同时取消 Pro/Max 峰值时段限制下调，并提高 Opus API rate limits。这不是单纯“给用户更多次数”，而是在为更长、更深、更自动化的代理工作流铺底。

同一篇官方公告里，Anthropic 还披露了 SpaceX Colossus 1 算力合作。超过 300MW、超过 22 万张 NVIDIA GPU 的容量，用来改善 Claude Pro、Claude Max 和 API 可用性。这里可以看到一个商业事实：模型能力要变成产品体验，最终会落到电力、机房、GPU、网络、云合作和资本支出上。

这也是为什么 Anthropic 的估值叙事越来越像基础设施公司，而不只是模型实验室。

## Mythos、Project Glasswing 和六月预期

用户最关心的另一个点，是 Claude Mythos。

截至 2026 年 6 月 2 日，Claude Mythos 还没有面向所有用户公开发布。官方更谨慎的表述是：在 Project Glasswing 中，少数组织正在使用 Claude Mythos Preview 做 cybersecurity work；这个能力级别的模型需要更强 cyber safeguards，Anthropic 预计 “in the coming weeks” 把 Mythos-class models 带给所有客户。

如果按 5 月 28 日的 “coming weeks” 来理解，外界自然会把窗口推到 6 月。但这仍然是预期，不是确定发布日期。

Project Glasswing 本身也值得重视。Anthropic 把它定义为面向高能力模型的受控预览和安全研究计划，邀请外部专家与组织测试前沿能力。5 月 22 日的 initial update 给了更具体的图景：约 50 个合作方用 Mythos Preview 发现超过一万个 high- or critical-severity vulnerabilities；Cloudflare 在关键路径系统中发现 2,000 个 bugs，其中 400 个为 high / critical；Mozilla 在 Firefox 150 测试中修复 271 个 vulnerabilities；Anthropic 自己扫描超过 1,000 个开源项目，并对其中一批高危发现做了外部复核。这些数字很强，但同样要加边界：发现漏洞不是修复漏洞，新的瓶颈正在变成验证、披露、打补丁和维护者承载能力。

这体现了 Anthropic 的一个典型做法：当模型能力进入更高风险区间时，先把安全测试、外部红队和防护机制摆到前面，而不是先全量发布再补救。

这会让产品节奏看起来更克制，但也让 Anthropic 的企业信任有了更强的解释。对很多企业、政府和专业服务客户来说，“敢不敢把模型放进关键流程”不仅取决于模型有多聪明，也取决于供应商愿不愿意公开评测、承认边界、设计防护。

## H 轮融资和 S-1：资本市场给出的信号

5 月 28 日，Anthropic 宣布 H 轮融资 650 亿美元，投后估值 9650 亿美元。领投方包括 Altimeter Capital、Dragoneer、Greenoaks 和 Sequoia Capital，参与方还包括 Google、Salesforce Ventures、Lightspeed、ICONIQ、Fidelity Management & Research Company、Jane Street、QIA、Bessemer、Thrive Capital、Menlo Ventures 等。

同一篇公告里还有一个更值得细读的数字：Anthropic 称它的 run-rate revenue 已在 2026 年 5 月早些时候超过 470 亿美元。

这解释了为什么资本市场愿意给出接近万亿美元的估值。它不是只在押注“模型会更聪明”，而是在押注 Anthropic 已经把模型能力转成了可收费、可扩容、可进入企业预算的产品系统。

再看 6 月 1 日的保密 S-1。Anthropic 已经向 SEC 提交 draft registration statement，准备拟议 IPO。股票数量和价格区间还没确定，IPO 是否发生也还取决于审查和市场条件。但这个动作本身已经说明，Anthropic 正在从私有前沿实验室走向公共市场叙事。

一个接近万亿美元估值、准备 IPO、又拥有高增长收入、企业采用、开发者平台和安全品牌的 AI 公司，会改变整个行业的融资和竞争结构。

## 为什么商业界愿意相信 Anthropic

我觉得商业界对 Anthropic 的认可，不只是因为它技术强。

技术壁垒当然重要。Opus 4.8 的能力、Claude Code 的体验、Mythos 的预期，都说明 Anthropic 仍在前沿模型和代理产品上保持领先。但如果只看技术，很容易误判这家公司。

Anthropic 真正开始变得难以复制，是因为它有几层壁垒叠在一起。

第一层是产品迭代。Claude Code 从一个编程助手，持续长成一个面向真实工程任务的代理平台。Skills、subagents、effort control、dynamic workflows、Managed Agents、MCP 生态，这些更新都在把“会聊天的模型”推向“会执行工作的系统”。

第二层是企业信任。法律、金融、软件、基础设施、政府相关工作流，都在慢慢接受 Claude。Code w/ Claude London 官方回顾里，最确定的发布是 Managed Agents self-hosted sandboxes 和 MCP tunnels：前者让工具执行环境运行在企业控制的基础设施或托管 provider 上，后者让 agent 访问私有网络里的 MCP servers，而不需要把内部服务暴露到公网。官方页面还提到 Spotify、Base44、Legora、Amplitude、Clay、Rogo 等团队正在围绕 Claude Code 和 Claude Platform 构建。至于 HSBC Java / Cobol workflow、Snowflake Snowpilot、2,000 engineers、30% early productivity gains、Cloudflare workflows 这类更细的会场材料，公开网页文本中还需要录播或 transcript 复核；把它们作为“待复核企业案例”比直接写成已核官方事实更稳。

第三层是算力供应链。Anthropic 能拿到 SpaceX Colossus 1，也能与 Google、Amazon、Microsoft、NVIDIA、Broadcom、Fluidstack 等形成复杂合作。前沿 AI 公司未来的竞争，不只是谁的模型更聪明，也是谁能持续拿到电力、芯片、云容量和数据中心。

第四层是安全治理品牌。Anthropic 一直把安全做成公司叙事的一部分。系统卡、Responsible Scaling Policy、Project Glasswing，以及围绕 Department of War 合作边界的公开声明，都让它在企业客户和监管语境里获得了某种“可信但不盲目冒进”的形象。

这四层加在一起，比单个模型发布更有价值。它们解释了为什么 Anthropic 即使经历 Claude Code 源码泄露争议，市场也没有简单认为它的护城河被抹平。

## 个人看法：Anthropic 的护城河不是几段源码

Anthropic 这家公司总能带给我惊喜。

相比其他 AI 科技公司，它的产品更迭格外频繁，而且很多更新不是简单追逐模型榜单，而是在推动开发范式变化。从年初的 Skills，到现在的 dynamic workflows，Anthropic 的工程师一直在往同一个方向努力：让开发越来越方便，让个人生产力越来越高，让 AI 从“回答问题”变成“接管一段真实工作”。

4 月初 Claude Code 源码泄露时，很多人觉得这家公司最重要的技术壁垒被打破了。现在回头看，这个判断太轻了。Claude Code 到今天仍然是编程代理里的佼佼者，这让我重新理解了 Anthropic。

它不是靠某几段神秘源码、某个隐藏 prompt、某个别人看不到的 repo 才坐到这个位置。真正的护城河，是持续创新的理念，是严谨科学的评测习惯，是把产品细节反复打磨到开发者愿意每天用的执行力。Claude Code 泄露没有让它失去位置，反而说明它的优势不在单点秘密，而在组织能力。

我也佩服它对安全责任的坚持。Mythos 还没有大规模发布，Anthropic 先把 Project Glasswing 摆出来，让高能力模型进入受控测试；在 Department of War 的争议里，Dario Amodei 公开说，Anthropic 不能接受去掉 mass domestic surveillance 和 fully autonomous weapons 两项 safeguard 的要求。无论你如何看待 AI 与国家安全的关系，这种边界意识都值得尊重。

当然，Dario 也经常在媒体前谈就业焦虑、AI 替代、人类工作被重构。这些话不应该被我们照单全收。它们有现实依据，也有商业上的合理性：强调风险，会推动企业更早采购、更早部署、更早转型。作为读者和使用者，我们必须自己甄别哪些是风险提醒，哪些是商业叙事。

但总体上，我仍然期待 Anthropic 带来更多惊喜。不是因为它永远正确，而是因为它一直在把 AI 从模型能力推进到开发范式，从工具推进到组织能力，从个人效率推进到企业基础设施。

这也是为什么我觉得 Anthropic 成为市值增长最快的公司之一，是有道理的。

## 参考来源

- [Anthropic: Introducing Claude Opus 4.8](https://www.anthropic.com/news/claude-opus-4-8)
- [Claude Opus 4.8 System Card](https://cdn.sanity.io/files/4zrzovbb/website/c886650a2e96fc0925c805a1a7ca77314ccbf4a6.pdf)
- [Claude Code Docs: Dynamic workflows](https://code.claude.com/docs/en/workflows)
- [Claude Code Docs: Model configuration and effort levels](https://code.claude.com/docs/en/model-config)
- [Claude Blog: Introducing dynamic workflows in Claude Code](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code)
- [Anthropic: Higher usage limits for Claude and a compute deal with SpaceX](https://www.anthropic.com/news/higher-limits-spacex)
- [Claude Blog: Code w/ Claude London 2026](https://claude.com/blog/code-w-claude-london-2026-rethinking-how-we-build)
- [Claude: Code with Claude London 2026 recordings](https://claude.com/code-with-claude/london)
- [Anthropic: Project Glasswing](https://www.anthropic.com/glasswing)
- [Anthropic Research: Project Glasswing initial update](https://www.anthropic.com/research/glasswing-initial-update)
- [Cloudflare: Project Glasswing, what Mythos showed us](https://blog.cloudflare.com/cyber-frontier-models/)
- [Anthropic: Series H funding](https://www.anthropic.com/news/series-h)
- [Anthropic: Confidential draft S-1](https://www.anthropic.com/news/confidential-draft-s1-sec)
- [Anthropic: Statement from Dario Amodei on Department of War](https://www.anthropic.com/news/statement-department-of-war)
- [TechCrunch: Claude Code source leak and GitHub takedowns](https://techcrunch.com/2026/04/01/anthropic-took-down-thousands-of-github-repos-trying-to-yank-its-leaked-source-code-a-move-the-company-says-was-an-accident/)
- [Reuters: Anthropic moves toward IPO](https://www.reuters.com/business/ai-giant-anthropic-confidentially-files-us-ipo-2026-06-01/)
- [AP: Anthropic races toward a Wall Street debut](https://apnews.com/article/anthropic-ai-claude-ipo-572bb6cc12053c7aa95f775285cf4b73)
