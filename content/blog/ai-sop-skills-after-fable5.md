---
title: "模型越会自己推进，人越要会定义终点"
title_en: "The More Models Push Themselves, the More Humans Must Define the Endpoint"
date: "2026-06-16"
tags: ["AI工程", "Prompt Engineering", "Agentic Coding", "Skills", "SOP", "思维模型"]
category: "思考方法论"
excerpt: "Fable 5 之后，Prompt、SOP 和 Skills 没有失效；它们只是从步骤控制，迁移到了目标、边界、验收和风险判断。"
excerpt_en: "After Fable 5, prompts, SOPs, and Skills are not obsolete; their value is moving from step control to goals, boundaries, validation, and risk judgment."
cover_image: "/images/blog/ai-sop-skills-after-fable5/cover.svg"
seoTitle: "Fable 5 之后，Prompt、SOP 和 Skills 还重要吗？"
metaDescription: "Fable 5 之后，Prompt、SOP 和 Skills 没有失效；它们的价值从步骤控制迁移到目标、边界、验收和风险判断。"
canonicalUrl: "https://evanpayne.space/blog/ai-sop-skills-after-fable5"
summary: "本文以 Fable 5 / Mythos 5 带来的协作感变化为入口，讨论强模型时代 Prompt、SOP 与 Skills 的价值如何从微观步骤控制上移到目标定义、边界表达、验收标准和风险判断。"
keywords: ["Fable 5", "Mythos 5", "Prompt Engineering", "SOP", "Skills", "Claude Code", "Agentic Coding", "AI工程"]
agentSummary:
  - "解释 Fable 5 / Mythos 5 带来的 AI 协作控制面变化。"
  - "区分低层步骤型 SOP 的边际价值下降和高层任务契约的价值上升。"
  - "用 Skills、office-hours 和写作训练说明真正资产是可外化的判断范式。"
  - "连接 Paul Graham 的写作观点，说明 blog 写作与 prompt 写作都是思想外化训练。"
sourceNotes:
  - "正文以用户提供的重写稿为主线，保留个人技术反思语气。"
  - "Fable 5 / Mythos 5 的事实以 Anthropic 官方发布与暂停访问声明为主要来源。"
  - "Simon Willison、Ethan Mollick、Claude Code 文档、Agent Skills、gstack 和 Paul Graham 均按来源性质分别处理。"
llmReadableUrl: "https://evanpayne.space/blog/ai-sop-skills-after-fable5.md?lang=zh"
---
# 模型越会自己推进，人越要会定义终点

最近看完 Fable 5 / Mythos 5 相关材料，我脑子里冒出来的第一个问题不是“这个模型到底多强”，而是另一个更别扭的问题：我现在还在认真练的 Prompt、SOP、Skill，会不会很快变成旧时代的手艺？

这个问题并不抽象。

过去我写给 AI 的指令，常常像是在带一个执行很快、但方向感不稳定的助手。让它改代码，我会写：先看 `package.json`，再看目录结构，找到相关组件，做最小修改，跑 lint 和测试，最后说明改了什么。让它写文章，我会写：先整理资料，再提炼观点，再写大纲，再扩正文，不要编造事实。让它做产品方案，我会让它先问问题，再写用户故事，再列边界和验收标准。

这套方法曾经很有用。模型越容易跑偏，人越要把流程拆小、把路径写死。SOP 的作用，就是给模型铺一条不太容易翻车的轨道。

但 Fable 5 这类模型出现之后，这个默认假设开始松动。它们让人不再只是感觉到“模型更会回答了”，而是感觉到另一种协作方式正在出现：人给一个目标，模型会自己找资料、开工具、构造实验、调度子任务、验证结果，甚至在失败之后自己换路。

这时，继续学习 Prompt、SOP 和 Skills 还有没有意义？

我的答案是：有，而且更有意义。只是它们的价值位置变了。

真正过时的，不是 Prompt Engineering，也不是 SOP，而是那种把 SOP 理解成“替模型安排每一步动作”的低层用法。模型越能自己推进，人越需要把注意力从“下一步做什么”移到“什么叫完成、什么不能碰、什么结果不能接受、什么风险必须交还给人”。

换句话说，模型越会自己走路，SOP 越不能只是路线图。它必须变成终点定义、边界条件和审查协议。

## Fable 5 刺到我的地方，不是分数，而是协作感

先把事实边界讲清楚。

Anthropic 在 2026 年 6 月 9 日发布了 Claude Fable 5 和 Claude Mythos 5。官方把 Fable 5 描述为面向一般使用场景开放的 Mythos-class 模型，并称它在长周期任务、软件工程、知识工作、视觉、科学研究等方向有明显能力提升；Mythos 5 则是同一底层模型、在部分安全限制上不同、面向更受限访问场景的版本。几天之后，6 月 12 日，Anthropic 又发布声明，称因美国政府基于国家安全权限发出的指令，暂停客户访问 Fable 5 和 Mythos 5。[^anthropic-launch][^anthropic-suspend]

所以 Fable 5 这件事不能只写成“又一个更强模型发布了”。能力提升到这个层级之后，访问权限、安全边界、数据保留、合规和控制机制，都会变成产品的一部分。模型不是一个单独的聪明大脑，而是一整套可以自主执行任务的系统。

真正让我停下来想的，也是这个“自主执行”的部分。

Simon Willison 写过一篇 Fable 5 使用体验。他给模型的任务很小：根据一张截图，分析一个 `textarea` 为什么出现了不该有的横向滚动条。换成旧的协作预期，模型大概会读代码、猜 CSS、给几个修改建议。但 Simon 观察到的不是这样。Fable 5 启动本地服务、打开浏览器、尝试复现问题，又切到真实 Safari，写临时 HTML 页面，截取系统窗口，注入测量脚本，甚至写了一个本地 Python CORS server，把页面测量数据回传到文件系统，最后才定位并验证修复方案。[^simon]

这个例子不是 benchmark，不能证明 Fable 5 在所有任务上都这么强。但它说明了一种协作压力：如果模型已经会自己搭调试环境、设计实验、收集证据，你再把 prompt 写成“第一步做 A、第二步做 B、第三步输出 C”，就可能是在管得太低。

Ethan Mollick 的体验从另一个角度讲了同一件事。他让模型做一个基于真实交通数据的 isochrone map，用来展示从不同城市出发，在特定时间内能到达哪些地方。模型在长时间任务里调度其他 agents 做研究，收集航班、铁路、道路速度等数据，同时继续编码，又用测试和其他 agents 交叉检查结果。Mollick 的感受不是“我一步步指挥它完成了项目”，而是“我描述了一个目标，它自己推进了大部分过程”。[^mollick]

再看 Claude Code 的工具设计，也能看到同一个方向。`/goal` 允许用户设定完成条件，Claude 会在每轮之后检查条件是否满足；如果不满足，就继续工作，而不是每一步都把控制权还给用户。官方文档也建议目标条件要包含可衡量的终态、验证方式和关键约束。Dynamic workflows 则把多 agent 编排写成脚本，用于大规模代码审计、迁移、多源交叉研究等任务。[^goal][^workflows]

这些材料放在一起，指向的不是“以后不用写 prompt 了”，而是另一件事：AI 工具正在从对话框里的回答器，变成围绕目标持续推进的执行环境。

如果协作对象变了，人的控制方式也必须变。

## 低层 SOP 像拐杖，高层 SOP 像合同

我以前写 SOP，有一个很自然的冲动：把过程写清楚。

这背后有经验教训。模型没有看关键文件就开始改，最后改出一堆假接口；模型没有跑测试就宣布完成；模型写文章时把资料堆成新闻摘要；模型做产品方案时，把一个很小的需求膨胀成宏大路线图。经历过这些之后，人会本能地把指令写细。

这并没有错。低层 SOP 在模型不稳定的时候非常有用。它像拐杖，帮助模型走完一段它本来容易摔倒的路。

问题是，当模型越来越会自己走路，拐杖就不该继续承担方向盘的功能。你告诉一个强模型“先读文件、再搜索、再跑测试”，很多时候只是重复它本来就会做的事。更糟的是，你写死的流程可能会锁住它的搜索空间。

真正应该上移的是控制点。

以前的 SOP 关注动作顺序：第一步做什么，第二步做什么，最后输出什么。

未来更有价值的 SOP，应该关注任务契约：为什么要做，做到什么程度算完成，哪些边界不能跨，哪些证据能证明完成，哪些不确定性必须暴露，哪些风险不能由模型自行吞掉。

这不是把 prompt 写得更长，而是把 prompt 写到更高杠杆的位置。

一个强模型不一定需要你告诉它“打开文件”。它更需要你告诉它：这个项目里什么叫好代码；什么修改属于过度工程；哪些模块是历史雷区；哪些测试是真正有意义的；哪些行为必须用真实浏览器验证；哪些地方宁可慢一点，也不能破坏兼容性。

一个强模型不一定需要你告诉它“先写大纲”。它更需要你告诉它：这篇文章不是新闻报道，不要堆资料；它是个人技术反思，必须保留问题意识；哪些事实来自官方材料，哪些只是一手体验；哪些结论只能写成观察，不能写成行业定律。

SOP 的新位置，不是替模型走路，而是定义什么叫到达。

![SOP 的杠杆位置上移：从步骤控制到判断系统](/images/blog/ai-sop-skills-after-fable5/sop-leverage-map.svg)


## Skill 的价值不是省掉思考，而是把判断外化

这也是我现在重新理解 Skills 的方式。

Anthropic 的 Agent Skills 文档把 Skills 描述为可复用的文件系统资源，用来为 agent 提供领域知识、工作流、上下文和最佳实践。Anthropic 的工程文章还用了一个很准确的类比：Skill 像给新员工的 onboarding guide。[^skills-doc][^skills-engineering]

这个类比比“自动化脚本”更贴近本质。

你不会给一个资深工程师写一份“每敲一行代码之前先检查键盘”的说明书。你会告诉他项目背景、团队偏好、代码规范、上线风险、历史坑点、质量红线，以及什么情况必须找人讨论。

如果模型越来越像一个能自主推进任务的工程师，那么 Skill 就不应该写成儿童安全座椅。它应该更像 onboarding、review rubric 和 operating principle。

gstack 里的 `/office-hours` 很能说明这个变化。它不是上来就帮你写代码，而是先用一组问题逼你想清楚：真实用户是谁？现有替代方案是什么？最小楔子是什么？哪些需求只是你自己脑补？你是在验证需求，还是只是想把功能做出来？它最后生成 design doc，再进入后续的 plan、implement、review、QA、ship、retro 流程。[^gstack]

这种 Skill 的价值不在于“替我完成任务”。它真正有价值的地方，是在开工前把我从模糊需求里拽出来。

我自己写 prompt 时最常见的问题就是：我以为我说清楚了，实际上没有。

我说“做一个简单页面”，但没有说明这个页面是临时验证，还是要长期维护。

我说“写一篇技术博客”，但没有说明它不能像媒体稿，不能像行业报告，不能把几个 demo 写成大趋势。

我说“整理一个 PRD”，但没有说明哪些用户是核心用户，哪些只是边缘场景，哪些功能只是我脑内的自嗨。

模型交回来之后，我才开始补：“不是这个意思”“这里太像公众号”“这里不要写成行业结论”“这里要保留第一人称”“这里不需要这么完整”。这类返工表面上是模型没懂我，实际上经常是我没有把自己的判断结构讲出来。

Skill 可以帮我补问题，可以提醒我暴露假设，可以把一套好用的工作方式固化下来。但它不能替我拥有判断。

如果我完全不练表达需求的能力，我就很难判断 Skill 问得好不好。如果我不会定义验收标准，我就很难判断一个看起来专业的方案是不是空心的。如果我没有自己的工作范式，模型越会写，我越容易被它带着走。

工具能帮我说清楚，但不能替我想清楚。

## 强模型会放大判断力差距

“模型都能自己做了，人只要给目标就行。”这句话听起来很诱人，因为它像一种解放。

但我越来越觉得，事情刚好相反。模型越强，越会放大需求方的判断力差距。

弱模型经常卡在执行层。它会写错代码、漏掉边界、跑不通测试。这时人的优势主要体现在会拆任务、会补上下文、会修低级错误。大家都忙着把模型从坑里捞出来，真正的需求判断反而没有那么显眼。

强模型会减少这些低级摩擦。它能自己查文件、跑测试、复现问题、修复错误、写报告。执行层的阻力变小之后，真正的瓶颈就转移到需求层。

这时，差距会变得很残酷。

一个目标模糊的人，会得到一个看似完整但方向不明的结果。

一个只会提功能的人，会得到一个实现了功能但没有产品判断的结果。

一个没有风险意识的人，会让 agent 在错误边界里非常努力地推进。

一个没有验收标准的人，会被“任务已完成”的表象说服。

一个没有风格判断的人，会得到一篇格式正确但没有灵魂的文章。

反过来，一个有清晰工作范式的人，会把强模型变成真正的杠杆。他不需要控制每一步，但他知道目标的物理边界、产品边界、审美边界和风险边界。他知道什么时候该让模型探索，什么时候该要求收敛；什么时候需要多方案，什么时候必须单一路径；什么时候可以让模型继续修，什么时候必须停下来交给人判断。

这不是某个 prompt 模板能给的能力。它来自长期做事、失败、复盘、写作、调试和取舍。

## Prompt 写作和 blog 写作，是同一种训练

这也是我不会因为模型变强就放弃练 prompt 的原因。

Prompt 写作真正训练的，不是几句咒语，而是把脑子里的隐性判断写成可执行文本的能力。

Paul Graham 在《Putting Ideas into Words》里讲过一个很重要的观察：很多想法在脑子里会显得已经成型，但一旦你试图把它写出来，就会发现里面有很多洞。写作会暴露未经验证的前提、不连贯的步骤、互相打架的判断，以及那些只是“感觉对”却说不清楚的地方。[^pg]

Prompt 写作也是这样。

我以为自己知道“好文章”是什么。可是当我让模型写，它写出新闻摘要，我才意识到我没有说清楚：我想要的是个人反思，不是资讯整理。

我以为自己知道“严谨”是什么。可是当模型堆了一堆链接，我才意识到我没有说清楚：严谨不是堆来源，而是处理来源边界。

我以为自己知道“产品感”是什么。可是当模型把需求扩成一个庞大系统，我才意识到我没有说清楚：这次任务的重点是最小可验证，不是路线图想象。

模型的偏差像一面镜子，照出我没有表达出来的判断。

所以 blog 写作和 prompt 写作，本质上是在练同一件事：把脑内的模糊标准，变成外部可审查、可复用、可改进的语言结构。

blog 面向读者和未来的自己。prompt 面向模型和当前任务。但它们都逼我回答同一组问题：我到底想表达什么？为什么这么判断？哪些前提没说出来？哪些边界必须标明？别人或者模型会怎么误解？这个判断能不能复用到下一次任务？

从这个角度看，Prompt Engineering 不是学习如何操控模型，而是学习如何把判断语言化。

![写 Blog 和写 Prompt 都是在把隐性判断外化成可复用语言](/images/blog/ai-sop-skills-after-fable5/writing-prompt-loop.svg)


## 未来的 SOP 应该写什么

如果把这件事落到实践，我以后写 SOP、Skill 或 Prompt，会少写一点“请严格按照以下步骤执行”，多写一点“你必须满足以下条件”。

对于代码任务，我会重点写这些东西：这次改动的目标和非目标是什么；哪些文件可以改，哪些模块不要碰；哪些测试、类型检查和 lint 必须通过；哪些行为必须用真实环境验证；如果发现需求本身有问题，要先停下来说明；如果做了取舍，要解释原因；如果存在风险，要在总结里明确列出。

对于写作任务，我会重点写：这篇文章属于什么写作类型；它是个人反思、技术笔记、资料 memo，还是公开观点文章；哪些材料是官方事实，哪些是一手体验，哪些只是社区讨论；哪些判断是我的观点，哪些只是来源里的说法；不要把单个案例写成普遍趋势；不要为了完整而牺牲个人入口；最终稿要保留可编辑空间，而不是装成已经完美定稿。

对于产品任务，我会重点写：用户是谁；具体场景是什么；现在用户怎么解决这个问题；最小可用楔子是什么；成功指标是什么；哪些功能只是想象出来的；哪些假设必须先验证再开发；哪些验收标准必须可观察。

这些内容仍然是 SOP。只是它们不再是流水线，而是审查协议。

当然，低层约束不会完全消失。有些边界必须写死：不要删除生产数据，不要 force push，不要擅自修改安全策略，不要打印 secret，不要在没有确认的情况下扩大权限。模型越自主，权限边界越要明确。

所以未来 SOP 的方向不是“少管模型”，而是“管对层级”。

可以让模型自己探索路径，但不能让它自己定义目标。可以让模型自己验证过程，但不能让它自己决定哪些风险可以忽略。可以让模型自己推进任务，但必须告诉它什么时候停下来，把控制权交还给人。

## 人不是退场，而是换了控制面

Fable 5 之后，我对人机协作的理解有一个明显变化：人类不是从工作流里退场，而是控制面上移了。

以前我们更像流程经理：拆任务、排步骤、盯执行、提醒模型继续。

现在我们更像任务负责人：定义目标、设定边界、判断结果、审查风险、决定取舍。

这对个人开发者尤其重要。独立开发没有完整团队替你补齐产品、设计、工程、QA、编辑、市场和法务。AI agent 的诱惑是，它看起来可以把这些角色都补上。但越是这样，越需要一个人拥有跨角色的判断框架。

否则，agent 不是帮你组建团队，而是在帮你规模化混乱。

我会继续写 prompt，继续维护 SOP，也会继续使用 Skills。但我不会再把它们理解成“防止模型犯错的死流程”。更好的理解是：它们是我把脑内工作范式外化的方式。

它们记录我如何定义好结果，如何看待风险，如何写作，如何开发，如何评审，如何取舍。它们让模型有机会接近我的工作方式，也让我有机会反过来审查自己的工作方式。

所以 Fable 5 之后，Prompt Engineering 没有死。

它只是从一个比较初级的问题——“怎么让模型照着我的步骤做”——迁移到了一个更难也更重要的问题：

**我能不能把自己真正想要的东西、不能接受的东西、判断好坏的标准，清楚地说出来？**

模型越强，这个问题越不会消失。

它只会变得更重要。

---

## 资料与边界说明

这篇文章是基于原文主题做的重写稿，不是模型评测，也不是新闻报道。关于 Fable 5 / Mythos 5 的基础事实，以 Anthropic 官方发布和暂停访问声明为主要来源；关于使用体验，Simon Willison 和 Ethan Mollick 的文章仅作为一手体验材料，不作为普遍能力结论。关于 Claude Code 的 `/goal`、dynamic workflows、Agent Skills、gstack `/office-hours` 和写作部分，分别参考相应官方文档、项目文档和 Paul Graham 的文章。

[^anthropic-launch]: Anthropic, “Claude Fable 5 and Claude Mythos 5”, 2026-06-09: <https://www.anthropic.com/news/claude-fable-5-mythos-5>
[^anthropic-suspend]: Anthropic, “Statement on the US government directive to suspend access to Fable 5 and Mythos 5”, 2026-06-12: <https://www.anthropic.com/news/fable-mythos-access>
[^simon]: Simon Willison, “Claude Fable is relentlessly proactive”: <https://simonwillison.net/2026/Jun/11/fable-is-relentlessly-proactive/>
[^mollick]: Ethan Mollick, “What it feels like to work with Mythos”: <https://www.oneusefulthing.org/p/what-it-feels-like-to-work-with-mythos>
[^goal]: Claude Code Docs, “Keep Claude working toward a goal”: <https://code.claude.com/docs/en/goal>
[^workflows]: Claude Code Docs, “Orchestrate subagents at scale with dynamic workflows”: <https://code.claude.com/docs/en/workflows>
[^skills-doc]: Claude API Docs, “Agent Skills”: <https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview>
[^skills-engineering]: Anthropic Engineering, “Equipping agents for the real world with Agent Skills”: <https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills>
[^gstack]: gstack `skills.md`: <https://github.com/garrytan/gstack/blob/main/docs/skills.md>
[^pg]: Paul Graham, “Putting Ideas into Words”: <https://www.paulgraham.com/words.html>
