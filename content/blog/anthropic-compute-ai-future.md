---
title: "当 AI 公司开始争抢电力、芯片和时间"
title_en: "When AI Companies Start Competing for Power, Chips, and Time"
date: "2026-05-08"
tags: ["AI", "Anthropic", "SpaceXAI", "算力", "GPU", "TPU", "Trainium", "AI治理", "基础设施"]
category: "AI观察"
excerpt: "从 Anthropic 与 SpaceXAI 的 Colossus 1 算力合作，到 Google、Amazon、Microsoft 与 NVIDIA 的多方绑定，前沿 AI 竞争正在从模型发布会进入基础设施时代。真正的问题不再只是模型有多聪明，而是谁能持续拿到电力、芯片、机房、资本和足够稳的安全治理。"
excerpt_en: "From Anthropic's SpaceXAI compute deal to its Google, Amazon, Microsoft, and NVIDIA partnerships, frontier AI competition is moving into an infrastructure era. The question is not only how smart the model is, but who can keep securing power, chips, data centers, capital, and credible safety governance."
cover_image: "/images/blog/anthropic-compute-ai-future/cover-labeled.webp"
cover_image_en: "/images/blog/anthropic-compute-ai-future/cover-labeled-en.webp"
---

# 当 AI 公司开始争抢电力、芯片和时间

讨论 AI 公司时，我们常把注意力放在模型名字、排行榜和发布会演示上。Claude、ChatGPT、Gemini、Grok，像是一组不断刷新的产品标签。但这些标签背后，还有一张更基础、更昂贵，也更不容易被普通用户看见的网络：数据中心、GPU、TPU、Trainium、云平台、资本合作、电力供应、网络互联，以及越来越复杂的安全承诺。

Anthropic 最近的一系列算力合作，正好把这张网络推到了台前。

我关心这件事，不是因为“谁租了谁的 GPU”这个八卦本身，而是因为它让我更强烈地感觉到：前沿模型公司正在变成一种基础设施公司。它们既要做研究，也要做容量规划、供应链谈判、电力调度、云厂商博弈和安全治理。

2026 年 5 月 6 日，Anthropic 宣布与 SpaceX 达成算力合作，称将使用 SpaceX 的 Colossus 1 数据中心全部算力。Anthropic 给出的规模是：超过 300 兆瓦的新容量，超过 22 万张 NVIDIA GPU，并称这些容量会在当月内上线，直接改善 Claude Pro、Claude Max 和 API 等产品的可用容量。

几乎同一时间，围绕 xAI、SpaceXAI、Colossus 1 和 Anthropic 的讨论开始在科技媒体和中文科技圈里快速传播。最吸引眼球的说法是：“xAI 解散，把 22 万张 GPU 租给 Anthropic。”

这句话有一部分接近事实，也有一部分需要更谨慎地写。

更稳妥的说法是：**在 xAI 被 SpaceX 收购并被纳入 SpaceXAI 叙事之后，Anthropic 获得了 Colossus 1 的大规模 NVIDIA GPU 算力访问权。** 这听起来没有“解散”那么刺激，但更接近公开资料能确认的事实。

而这件事真正值得讨论的，也不是马斯克是不是突然改主意，不是 Grok 是否失败，更不是哪家公司“投降”了。真正值得讨论的是：前沿 AI 公司正在从“谁的模型更聪明”，进入“谁能持续获得足够算力”的阶段。

算力正在成为 AI 竞赛的地基。

![xAI Colossus 数据中心航拍图](/images/blog/anthropic-compute-ai-future/xai-colossus-site.webp)

*Colossus 数据中心航拍图。图片来源：xAI Colossus 官方页面。*

这篇文章的主线不是“谁赢谁输”，而是：**前沿 AI 的竞争正在基础设施化。模型能力、资本、芯片、电力、云平台和安全治理开始绑成一个系统。** 具体事实边界我放到文末，避免把这件事写成一场简单的公司输赢戏。

---

## 一、AI 公司越来越像能源公司和芯片公司

如果把大模型看作一座正在扩建的城市，模型参数只是楼层，产品界面只是门面。真正决定城市能否继续长高的，是电力、道路、供水、物流和调度系统。

对 Anthropic 这样的公司来说，GPU、TPU 和云资源不是技术新闻里的配角，而是它能否训练下一代模型、服务更多用户、维持研究节奏的底层条件。

这几年，大模型公司不断变强，但也不断变贵。训练一个前沿模型，需要持续数周甚至数月的大规模集群运行。推理服务则更像日常运营：每当用户向 Claude 或 ChatGPT 提一个问题，背后都要消耗计算资源。用户越多，模型越大，回答越长，上下文越长，工具调用越复杂，成本就越高。

训练像盖楼。推理像每天让商场开门营业。

盖楼需要集中资源，不能中途断电；开商场则要求每天稳定、快速、便宜地接待大量顾客。前沿 AI 公司两个都要做，而且都越来越贵。

这就是为什么 Anthropic 的公告并不只是“多拿了一批机器”。在公告里，它明确把 SpaceX 的 Colossus 1 算力和提高 Claude 使用限制联系起来。这说明算力短缺已经不是实验室里的抽象问题，而是会直接影响普通用户能不能更频繁地使用 Claude Code、Claude API 和更强模型的问题。

过去我们问的是：这个模型聪不聪明？

现在还要问：这家公司有没有足够的电、芯片、机房、网络和钱，让这个模型稳定服务更多人？

---

## 二、竞争对手为什么也能卖算力？

从直觉上看，Anthropic 与 SpaceXAI 的合作有点反常识。

xAI 和 Anthropic 都在做前沿 AI。Grok 和 Claude 是竞争关系。为什么一个竞争者会把超大规模 GPU 集群开放给另一个竞争者？

答案可能没那么戏剧化：**算力本身已经成为一种可以出售、出租、抵押和金融化的基础设施资产。**

Colossus 1 最初被外界视为 xAI 训练 Grok 的重要底座。现在 Anthropic 获得这部分算力访问权，至少说明两件事。

第一，对 Anthropic 来说，短期可用的大规模 GPU 容量非常有价值。不是一年后建好的数据中心，不是还在合同里的承诺，而是当月可以上线、可以缓解用户限流和 API 容量压力的资源。在 AI 产品需求爆发时，“现在能用”本身就是溢价。

第二，对 SpaceXAI 来说，Colossus 1 也可以被重新理解为一种算力资产。TechCrunch 把这种模式称作 neocloud，也就是购买大量 GPU，再把算力出租给其他 AI 公司。这个词不一定完美，但它抓住了一个变化：一些 AI 公司不再只是消耗算力，也开始把算力变成业务。

这并不意味着 xAI 不再做模型，也不意味着 Anthropic 把自己的未来押给了马斯克。更合理的理解是：当 AI 训练和推理需求变得足够大，算力会像云服务、电力和航运一样，进入复杂的商业调度网络。

今天你是竞争者，明天你也可能是供应商。

这在 AI 行业并不罕见。Google 既有 Gemini，又投资 Anthropic，还向 Anthropic 提供 Google Cloud 和 TPU 资源；Amazon 既有自己的 AI 战略，也深度投资 Anthropic，并把 AWS Trainium 作为 Claude 的重要训练和部署平台；Microsoft 与 OpenAI 关系紧密，同时也把 Claude 引入 Azure Foundry。

前沿 AI 的竞争不是简单的“你死我活”。它更像一张相互竞争、相互供货、相互绑定的网络。

---

## 三、Anthropic 的算力多边主义

把 SpaceXAI、Google、Amazon、Microsoft、NVIDIA、Broadcom 和 Fluidstack 这些名字放在一起，Anthropic 的战略轮廓就很清楚了。

它不是只押一种芯片，也不是只押一家云。

它正在做的是“算力多边主义”。

| 合作方 | 公开信息中的关键点 | 对 Anthropic 的意义 |
| --- | --- | --- |
| SpaceX / SpaceXAI | Colossus 1，超过 300MW，超过 22 万张 NVIDIA GPU，当月上线 | 短期缓解 Claude Pro、Max、API 与 Claude Code 的容量压力 |
| Amazon / AWS | 最多 5GW 新容量，接近 1GW Trainium2/Trainium3 容量在 2026 年底前上线；AWS 仍是主要训练与云提供商 | 获得长期训练与部署底座，强化 Bedrock 企业分发 |
| Google / Broadcom | 多吉瓦级下一代 TPU 容量，预计 2027 年开始上线；Broadcom 8-K 披露约 3.5GW 通过 Broadcom 获得 | 获得 TPU 路线的规模化选择，降低对单一硬件生态的依赖 |
| Microsoft / NVIDIA | Anthropic 承诺购买 300 亿美元 Azure 算力，并规划最高 1GW NVIDIA 系统容量 | 进入 Azure 企业生态，并与 NVIDIA 在模型和架构优化上深度协作 |
| Fluidstack | Anthropic 宣布 500 亿美元美国 AI 基础设施投资，在 Texas 和 New York 建设数据中心 | 从租云走向更直接的基础设施建设，争取长期容量控制权 |

这不是“路线混乱”。这更像一家航空公司不想只依赖一种飞机，一家跨国企业不想只依赖一个港口，一家银行不想只依赖一个清算通道。

多云、多芯片、多供应商，带来的好处很明显：

- 更容易拿到稀缺算力；
- 避免被单一供应商卡住；
- 在价格谈判中拥有更多筹码；
- 能针对训练、推理、评测、企业部署等不同任务选择不同资源；
- 在一个云或一个集群出问题时，有更强的业务连续性。

但代价也很明显。

多硬件不是免费午餐。不同芯片的软件栈、编译器、分布式训练框架、网络拓扑、性能调优方法都不同。你不能简单把一个在 NVIDIA GPU 上高效运行的训练任务复制到 TPU 或 Trainium 上，然后期待它自动达到同样效率。

多云也不只是“多开几个账号”。合同、合规、数据驻留、客户分发、模型部署、计费、监控、安全审计，都会变复杂。

所以 Anthropic 的能力不只是“训练模型”。它必须成为一家能编排算力的公司。

![前沿 AI 算力飞轮架构图](/images/blog/anthropic-compute-ai-future/compute-flywheel-architecture-labeled.svg)

*算力多边主义更像一个飞轮：电力、数据中心、GPU/TPU/Trainium、云平台、资本和自动化研发互相强化，也共同放大治理复杂度。*

![AWS Project Rainier 数据中心机房内景](/images/blog/anthropic-compute-ai-future/aws-rainier-interior.webp)

*Project Rainier 机房内景。图片来源：About Amazon / AWS。*

---

## 四、GPU、TPU、Trainium 不是二选一的信仰问题

很多读者看到这里会有一个自然疑问：

Colossus 1 是 NVIDIA GPU 集群，Google 提供的是 TPU，Amazon 提供的是 Trainium。Anthropic 到底用哪一种？一个模型不是应该绑定一种芯片吗？

答案是：不是。

现代 AI 公司不是只能选择一种芯片。更准确地说，它们会根据任务、云平台、成本、可用性和软件栈，在不同硬件之间做调度。

GPU 更像通用型高端设备。NVIDIA 的 CUDA、库、开发者生态和云支持构成了极强优势。对很多模型开发团队来说，GPU 是最容易上手、最容易迁移、最容易找到人才和工具支持的平台。

TPU 更像 Google 为机器学习工作负载定制的专线铁路。在 Google 自己的软件、编译器和数据中心体系里，TPU 可以为特定计算任务提供很强的效率和规模化能力。Google 自己长期用 TPU 支撑搜索、YouTube、DeepMind 和 Gemini 相关工作，这让 TPU 不只是芯片，而是一整套云端机器学习基础设施。

Trainium 则是 Amazon 把模型训练和推理绑定到 AWS 生态里的自研芯片路线。它的优势不只是芯片本身，也包括 AWS 的采购、部署、网络、数据中心和企业客户分发能力。

Anthropic 在 2025 年 10 月的 Google Cloud TPU 扩容公告里就明确说过，它的算力策略是多平台的，包括 Google TPUs、Amazon Trainium 和 NVIDIA GPUs。2026 年 4 月的 Google/Broadcom 公告也再次强调，Claude 的训练和运行使用一系列 AI 硬件，目的是把不同工作负载匹配到最合适的芯片，提高性能和韧性。

一句话说：

**GPU、TPU、Trainium 不是互斥信仰，而是不同云和不同任务下的算力选项。多硬件可行，代价是软件栈和工程复杂度。**

![Google Tensor Processing Unit 3.0 电路板](/images/blog/anthropic-compute-ai-future/google-tpu-board.webp)

*Google TPU 3.0 电路板。图片来源：Wikimedia Commons，Zinskauf，CC BY-SA 4.0。*

![AWS Trainium2 芯片特写](/images/blog/anthropic-compute-ai-future/aws-trainium2-chip.webp)

*Trainium2 芯片特写。图片来源：About Amazon / AWS。*

真正困难的不是“能不能跑”，而是“能不能跑得快、稳定、便宜，并且在十万卡、百万芯片、吉瓦级容量上保持效率”。

这就是前沿 AI 的工程门槛。

---

## 五、只讲“算力越多越强”也会片面

这类基础设施新闻很容易滑向另一种简单叙事：谁拿到更多芯片，谁就赢。这个判断有一部分道理，但不完整。

算力当然重要。没有足够计算资源，前沿模型训练、长上下文推理、代码 agent、评测和安全研究都会受限。但算力不是魔法。它至少会遇到三类约束。

第一，算力不等于能力。

更大的集群可以提供更高上限，但模型能力还取决于数据质量、训练目标、后训练方法、评测体系、产品反馈、人才密度和组织决策。历史上每一轮技术扩张都会让“资源最多者”更有优势，但资源最多并不自动等于产品最好。

第二，电力和社区不是背景板。

当 AI 数据中心从兆瓦级走向吉瓦级，它们不只是技术设施，也是能源项目、土地项目、用水项目和地方政治项目。谁来建电网？谁承担电价波动？数据中心是否挤占居民和制造业用电？地方社区能得到什么就业和税收？这些问题不能被“模型更强”一句话盖过去。

Anthropic 也意识到了这个压力。它在 2026 年的 SpaceX 合作公告中提到，正在探索覆盖数据中心导致的消费者电价上涨，并会把一部分国际扩容放在法律和供应链框架更可控的国家。这个表述本身说明：AI 基础设施已经从技术公司内部问题，变成公共政策问题。

第三，安全研究也需要算力，但安全不应只靠公司自我叙事。

Anthropic 一直有“安全 AI 公司”的品牌。它强调可解释、可控、对齐和负责任部署。但现在它也在参与算力军备竞赛：数十万 GPU、百万 TPU、多吉瓦容量、数百亿美元云承诺、跨云分发。

外界自然会问：一家强调安全的公司，为什么也要如此激进地扩张算力？

这个问题不能用一句“安全也需要算力”打发，但这句话本身并不假。更强的模型需要算力，更严格的评测也需要算力。红队测试、模型解释、对齐研究、危险能力评估、不同版本对比、长期智能体行为观察，都需要大量计算资源。

真正的问题在于：当商业增长、投资人预期、云合同和模型竞赛同时推着公司往前跑时，安全机制能否真正拥有足够权重？

这才是 Anthropic 未来最难回答的问题。

## 六、2028 年“AI 自我改进”：不要写成科幻，要写成研发自动化

这篇文章的另一条线，是 Anthropic 联合创始人 Jack Clark 关于 2028 年的判断。

2026 年 5 月 4 日，Jack Clark 在 Import AI 455 中写道，根据公开信息，他认为到 2028 年底前出现自动化 AI R&D 的概率约为 60%。他定义的场景大致是：一个足够强的前沿模型，可以在很大程度上自主训练自己的后继版本。

这里要特别谨慎。

这不是已经发生的事实。

这也不是说 AI 已经有意识，或者机器马上会觉醒。

更准确的说法是：**AI 参与 AI 研发的程度正在快速上升，未来几年可能形成更强的自动化研发闭环。**

所谓“AI 自我进化”，如果讲得不严谨，很容易滑向玄学。但如果拆开看，它其实由一组具体能力组成：

- AI 写代码；
- AI 写测试；
- AI 复现实验；
- AI 阅读论文；
- AI 清洗数据；
- AI 设计训练方案；
- AI 优化模型推理和训练内核；
- AI 评估另一个 AI 的输出；
- AI 根据结果调整下一轮实验；
- AI 帮助训练或微调较小模型。

这些事情里，有些已经在发生，有些只是局部发生，有些仍然离完整自动化很远。关键变化在于：AI 不再只是被研发出来的产品，它正在变成研发流程的一部分。

Anthropic Institute 的研究议程也把 AI-driven R&D 和 recursive self-improvement 放在了需要研究、度量、预警和治理的问题清单里。它没有说“机器已经会自我进化”，而是在问：如果 AI 系统被用于自主开发和改进自身，人类如何保持可见性和控制力？

这个问题比“AI 会不会毁灭人类”更具体，也更紧迫。因为它问的不是遥远的意识问题，而是研发系统本身的速度问题。

```mermaid
flowchart LR
  A["更多算力"] --> B["更强模型"]
  B --> C["更高研发自动化"]
  C --> D["更快实验与迭代"]
  D --> E["更高算力需求"]
  E --> A
  C --> F["更高安全评测需求"]
  F --> E
```

这个飞轮不必然意味着“智能爆炸”马上发生。现实世界里还有很多刹车：能源、电网、芯片供应、HBM 内存、数据质量、评估可靠性、安全审查、监管、组织决策，以及最朴素的一点：很多研究不是只靠算力堆出来的。

但它确实会改变技术进步的节奏。

过去，AI 研发主要由人类研究员提出想法、写代码、做实验、看结果、再改进。现在，AI 开始参与其中越来越多的环节。未来最关键的问题可能不是“AI 有没有灵魂”，而是“AI 能不能把人类研发周期压缩到更短”。

如果答案是能，那么社会面对的不是一个单独的聊天机器人，而是一套会加速发明的基础设施。

---

## 七、普通人应该关心什么？

这些新闻听起来像巨头之间的交易：SpaceXAI、Google、Broadcom、AWS、Microsoft、NVIDIA，动辄几十万芯片、几吉瓦容量、几十亿到上百亿美元承诺。普通人似乎离这些很远。

但它们最终会落到普通人的工作和生活里。

短期影响，是 AI 工具会更可用。更高的算力意味着更高的调用频度、更低的高峰限制、更快的响应、更长的上下文、更强的代码代理。一个程序员、设计师、律师、研究员或学生，可能会更频繁地把 AI 放进日常工作流。

中期影响，是很多工作的“入门任务”会被重写。过去初级工程师写样板代码，初级分析师整理资料，实习生做表格，研究助理复现实验。现在这些任务越来越容易被 AI 协助完成。问题不是所有人马上失业，而是很多职业的训练路径会变化。

如果 AI 吃掉了大量初级任务，人类怎么积累经验？

如果 AI 能让一个三人团队完成过去三十人团队的工作，组织会变小，还是会变大？

如果最先进的 AI 需要海量算力，而海量算力掌握在少数公司和云厂商手里，创新会更开放，还是更集中？

这些问题比“AI 会不会替代人类”更现实。

长期影响，则是人类角色的上移。也许未来很多具体执行会交给 AI，但人类仍然需要设定目标、定义边界、审计结果、分配收益、承担责任。问题在于，我们是否真的准备好了这些制度。

今天的 AI 讨论经常在两个极端之间摇摆：要么把 AI 写成万能神谕，要么把 AI 写成即将失控的怪物。更清醒的看法可能是：AI 正在变成一种基础设施，一种认知和研发基础设施。它不像一个单独的机器对手，而像一套越来越自动化、越来越昂贵、越来越集中的技术系统。

人类要面对的，不只是“和 AI 比谁更聪明”。

人类要面对的是：如何在这套系统变强时，仍然保留理解、选择和纠错的能力。

---

## 结尾：未来不是自动到来，而是被基础设施和制度共同塑造

回到开头的那笔算力交易。

Anthropic 使用 SpaceXAI 的 Colossus 1，不只是一次商业合作。Google 给 Anthropic 提供 TPU 和云资源，也不只是一笔云服务采购。Jack Clark 谈 2028 年 AI R&D 自动化，也不只是一个科幻式预测。

它们共同指向同一个事实：**AI 竞争已经进入基础设施时代。**

模型能力仍然重要，但模型背后的东西变得同样重要：谁能拿到芯片，谁能拿到电力，谁能建成数据中心，谁能编排多云平台，谁能把 GPU、TPU、Trainium 和软件栈协调起来，谁能在扩张能力的同时建立足够可信的评估和安全机制。

AI 的未来不会只由某一个模型发布决定。它会由算力、资本、能源、工程、监管和社会选择共同塑造。

我不太想把它写成末日预言，也不想写成技术福音。更现实的问题是：这套系统正在变贵、变强，也变得更难被普通人理解。它可能让科研更快，让小团队更强，让知识工作更高效；也可能让权力更集中，让岗位转换更剧烈，让社会更依赖少数不可见的技术基础设施。

2028 年是否真的会出现 Jack Clark 所说的高度自动化 AI R&D，现在没人能确定。

但有一点已经很清楚：AI 公司已经开始公开把“AI 帮助研发下一代 AI”当成严肃问题来讨论，而不是遥远幻想。与此同时，它们正在以前所未有的速度锁定算力。

这两条线一旦合流，AI 的问题就不再只是模型问题。

它会变成一个关于人类如何管理加速的文明问题。

---

## 资料口径

这类新闻最容易被讲成一个简单戏剧：某家公司失败了，另一家公司接管了它的机器，AI 竞赛发生了突变。但现实更像一组商业、资本和工程安排的叠加。

| 容易被写偏的说法 | 更稳妥的写法 |
| --- | --- |
| xAI 已经“解散”，所以把算力全交给 Anthropic | xAI 官方页面称 SpaceX 在 2026 年 2 月收购 xAI；5 月的公告由 SpaceXAI 发布，并称向 Anthropic 提供 Colossus 1 访问权。是否停止 Grok 研发，不能由这笔交易直接推出。 |
| Anthropic 会用 Colossus 1 训练下一代 Claude | Anthropic 明确说这笔容量会改善 Claude Pro、Max 和 API 可用性。是否用于下一代模型训练，除非有后续披露，最好写成“增加训练和推理弹性”，不要断言具体用途。 |
| Google、Amazon 投资 Anthropic 就是控制 Anthropic | 云厂商投资 AI 公司，同时让 AI 公司使用自家云和芯片，是当前行业常见结构。它确实带来绑定和利益冲突风险，但不能简化成单向控制。 |
| 2028 年 AI 自我进化已经确定会发生 | Jack Clark 给的是一个概率判断和研究警示，不是已经发生的事实，也不是 Anthropic 官方产品路线图。更准确的说法是：AI 参与 AI R&D 的程度正在上升，可能形成更强的自动化研发闭环。 |

## 参考资料与延伸阅读

- Anthropic, [Higher usage limits for Claude and a compute deal with SpaceX](https://www.anthropic.com/news/higher-limits-spacex), 2026-05-06
- xAI, [New Compute Partnership with Anthropic](https://x.ai/news/anthropic-compute-partnership), 2026-05-06
- xAI, [xAI joins SpaceX](https://x.ai/news/xai-joins-spacex), 2026-02-02
- xAI, [Colossus: The World's Largest AI Supercomputer](https://x.ai/colossus)
- Anthropic, [Anthropic Partners with Google Cloud](https://www.anthropic.com/news/anthropic-partners-with-google-cloud), 2023-02-03
- Anthropic, [Anthropic Raises $450 Million in Series C Funding](https://www.anthropic.com/news/anthropic-series-c), 2023-05-23
- Axios, [Google is investing $2 billion into Anthropic](https://www.axios.com/2023/10/30/google-invests-2-billion-anthropic-openai), 2023-10-30
- Anthropic, [Expanding our use of Google Cloud TPUs and Services](https://www.anthropic.com/news/expanding-our-use-of-google-cloud-tpus-and-services), 2025-10-23
- Anthropic, [Anthropic expands partnership with Google and Broadcom for multiple gigawatts of next-generation compute](https://www.anthropic.com/news/google-broadcom-partnership-compute), 2026-04-06
- Broadcom SEC 8-K, [Current Report](https://www.sec.gov/Archives/edgar/data/1730168/000119312526144028/d87999d8k.htm), 2026-04-06
- Anthropic, [Anthropic and Amazon expand collaboration for up to 5 gigawatts of new compute](https://www.anthropic.com/news/anthropic-amazon-compute), 2026-04-20
- About Amazon, [AWS activates Project Rainier: One of the world’s largest AI compute clusters comes online](https://www.aboutamazon.com/news/aws/aws-project-rainier-ai-trainium-chips-compute-cluster)
- Wikimedia Commons, [Tensor Processing Unit 3.0](https://commons.wikimedia.org/wiki/File:Tensor_Processing_Unit_3.0.jpg)
- Anthropic, [Microsoft, NVIDIA, and Anthropic announce strategic partnerships](https://www.anthropic.com/news/microsoft-nvidia-anthropic-announce-strategic-partnerships), 2025-11-18
- Anthropic, [Anthropic invests $50 billion in American AI infrastructure](https://www.anthropic.com/news/anthropic-invests-50-billion-in-american-ai-infrastructure), 2025-11-12
- Anthropic, [Covering electricity price increases from our data centers](https://www.anthropic.com/news/covering-electricity-price-increases), 2026-02
- Jack Clark, [Import AI 455: Automating AI Research](https://jack-clark.net/2026/05/04/import-ai-455-automating-ai-research/), 2026-05-04
- Anthropic, [Focus areas for The Anthropic Institute](https://www.anthropic.com/research/anthropic-institute-agenda), 2026-05-07
- TechCrunch, [Is xAI a neocloud now?](https://techcrunch.com/2026/05/06/is-xai-a-neocloud-now/), 2026-05-06
