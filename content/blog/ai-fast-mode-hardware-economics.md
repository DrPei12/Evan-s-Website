---
title: "为什么“快一点”的 AI 要贵很多"
title_en: "Why Faster AI Costs So Much More"
date: "2026-05-20"
tags: ["AI推理", "Fast Mode", "LLM Inference", "KV Cache", "GPU", "Batching", "AI硬件"]
category: "AI观察"
excerpt: "从 Reiner Pope 与 Dwarkesh Patel 的黑板访谈出发，拆解 Fast mode 为什么常常是同一个模型、更高硬件优先级、更少 batch 摊薄，而不是模型突然变聪明。"
excerpt_en: "A hardware-first explanation of why AI fast modes cost disproportionately more: batching, KV cache, HBM bandwidth, and inference scheduling."
cover_image: "/images/blog/ai-fast-mode-hardware-economics/cover-labeled.webp"
cover_image_en: "/images/blog/ai-fast-mode-hardware-economics/cover-labeled-en.webp"
---

# 为什么“快一点”的 AI 要贵很多

我一开始也觉得 Fast mode 的定价有点反直觉：同一个模型，为什么加钱就能变快？更奇怪的是，速度只快 1.5 倍或 2.5 倍，价格却可能高出更多。

后来把它放回推理服务的硬件账本里看，这件事就没那么神秘了。所谓“快”，很多时候不是模型突然更聪明，而是你的请求拿到了更贵的调度位置：更小的 batch、更高的硬件优先级、更紧张的 KV cache 和显存带宽。

Reiner Pope 和 Dwarkesh Patel 的黑板访谈给了一个很好的低维模型：大模型推理的主要账单不是“模型有没有在思考”，而是**算力、显存带宽、KV cache、batch size 和队列调度**。这些词听起来像基础设施细节，但它们正在决定 AI 产品的速度、价格和可用性。[^dwarkesh-transcript]

一句话先给结论：**Fast mode 通常不是让模型突然更聪明，也不是让自回归生成完全并行，而是让你的请求占据更昂贵的硬件调度位置。**

![LLM 推理成本结构图](/images/blog/ai-fast-mode-hardware-economics/inference-economics-architecture.svg)

*一次大模型请求通常经历 prefill 和 decode 两段。Fast mode 的成本差异，主要来自 decode、batch、KV cache 和硬件优先级的重新分配。*

---

## 1. 先把“模型在云上回答你”这件事降到地面

我们平时说“我问了 Claude / ChatGPT / Gemini 一个问题”，听起来像是在和一个抽象智能体对话。但从硬件视角看，这件事非常具体：你的请求会被塞进某个数据中心里的 GPU/TPU 集群；集群把模型权重从高速显存里读出来，把你的上下文变成一堆中间状态，然后一次又一次运行矩阵乘法，直到生成出下一个 token、再下一个 token、再下一个 token。

这个视角能解释很多看似奇怪的现象：

- 为什么输出 token 通常比输入 token 贵。
- 为什么长上下文会突然变贵。
- 为什么 prompt cache 命中能便宜很多。
- 为什么 Batch / Flex / async 任务便宜，而 Fast / Priority 任务贵。
- 为什么 NVIDIA、Google、MatX 这类硬件玩家越来越强调 rack 级互联、HBM 带宽、scale-up domain，而不只是单颗芯片的 FLOPS。

所以，“快一点”的 AI 不是一个单纯的软件开关。它背后是一套排队、拼车、缓存、显存带宽和硬件占用的经济学。

---

## 2. 一次回答分成两段：prefill 和 decode

要理解“快”，先要把一次回答拆开。大模型服务一个请求通常分两段。

**第一段叫 prefill。** 你把 prompt、系统指令、历史对话、工具结果、代码仓库片段塞进去，模型要把这些输入 token 全部读一遍，建立之后生成答案时会用到的内部表示。这个阶段的特点是：输入 token 已经都在眼前，所以很多计算可以并行做。你可以粗略理解为：模型在“读题”。

**第二段叫 decode。** 模型开始一个 token 一个 token 地写答案。第 101 个输出 token 依赖前 100 个输出 token；第 102 个又依赖第 101 个。因此，对于单个用户的一条回答来说，decode 在时间轴上天然是串行的。硬件内部当然仍在做大规模并行矩阵乘法，但“下一个 token 必须等上一个 token 确定之后才开始”的约束无法消失，除非使用 speculative decoding、多 token prediction 这类改变生成流程的技术。

这就是为什么很多“快速模式”文档特别强调 output tokens per second，而不承诺 time-to-first-token 会同等改善。Anthropic 的 Fast mode 文档把它描述为同一模型、更快的推理配置，速度收益集中在输出 token/s，而不是首 token 延迟。[^anthropic-fast]

用一句话说：**prefill 更像并行读题；decode 更像逐字写作。厂商所谓“快”，多数时候是在让逐字写作阶段更快，而不是让模型忽然学会一次写完整篇文章。**

---

## 3. 模型每生成一个 token，要付两张账单

一次 decode step 可以想成这样：模型已经写了一段文字，现在要生成下一个 token。为了生成这个 token，它要做两类工作。

第一类是**读模型权重并做矩阵乘法**。模型权重就是模型的参数。一个大模型可能有几百亿、几千亿，甚至更多参数。MoE 模型虽然每个 token 只激活一部分专家，但硬件上仍要考虑总权重如何存放、如何读取、如何跨 GPU 分布。Reiner 在访谈里用 DeepSeek V3 举例：它大约有 700B 总参数、37B active parameters。分析推理成本时，真正关键的是单个 token 实际激活了多少参数，以及这些权重如何从内存读取。[^dwarkesh-transcript]

第二类是**读 KV cache**。当模型生成下一个 token 时，它要“看”之前所有相关 token。它不是每次都从头重新计算所有历史 token 的内部表示，而是把之前算出来的 key/value 存在显存里，这就是 KV cache。KV cache 的好处是避免重复计算，坏处是它非常占内存，而且每个用户、每段上下文基本都是独一份，不能像模型权重那样在许多用户之间共享。

可以把一个简化公式写成：

```text
一次 decode step 的时间 ≈ max(计算时间, 内存读取时间)

计算时间 ≈ batch size × active parameters / 芯片 FLOPS

内存读取时间 ≈ 模型总权重 / 显存带宽
             + batch size × 上下文长度 × 每 token 的 KV cache 大小 / 显存带宽
```

这不是精确的工程模型，但已经足够解释大部分现象。模型不是只受“算力”限制，也不是只受“显存容量”限制。很多时候真正卡住的是**显存带宽**：不是东西放不下，而是每秒能从 HBM 里读出多少字节。

这也是 roofline analysis 的直觉：如果某一步计算需要读很多数据、只做少量计算，它就是 memory-bound；如果每读一份数据能做大量计算，它更可能是 compute-bound。JAX Scaling Book 在推理章节里也给出类似结论：prefill 阶段更容易 compute-bound，而 generation/decode 阶段因为要加载大量 KV cache，往往是 memory-bandwidth-bound。[^scaling-inference]

---

## 4. Batch size：便宜来自“多人共乘”，不是模型少干活

现在进入 Fast mode 的核心。

假设一个模型权重很大，每生成一批 token 都要把权重从 HBM 读入计算单元。如果只服务一个用户，那么这次读权重的成本就全由一个用户承担。可如果同一个前向 pass 同时服务 2,000 个用户，每个用户都各自生成一个 token，那么这次读权重的成本就被 2,000 个 token 摊薄了。

这就是 batch size 的经济学。Reiner 在访谈中说，不把用户 batch 在一起，经济性可能会差到上千倍量级。原因不是 batch 让模型少做了某种神秘推理，而是**模型权重这份大公共物品被更多用户同时复用了**。[^dwarkesh-transcript]

可以想象一个每 20 毫秒发车的地铁：

- 标准模式像普通地铁。车按固定节奏发车，尽量多装乘客。你可能要等下一班，但每个人分摊的成本低。
- 快速模式像更小、更空、更优先的车。你少等了，或者车内服务节奏更快，但空座也要有人付钱。
- 批处理模式像货运专列。它不适合实时互动，但能把车装满，因此更便宜。

Reiner 的“火车”比喻非常精确：如果系统选定一个 batch size，并且一次前向 pass 大约 20ms，那么新 batch 就像每 20ms 发一班车；最坏情况是请求刚好错过上一班，要等下一班，再等这一班跑完。[^batch-train]

这解释了一个反直觉点：**快速模式通常不是让模型做更少的事，而是让硬件为你的请求牺牲一部分吞吐效率。**

---

## 5. 为什么“慢一点”不能无限便宜

既然快速模式贵，那是否存在一个“超慢模式”：我愿意等 10 分钟，能不能便宜 100 倍？

答案通常是否定的。原因是，batch size 增大后，权重读取成本可以被摊薄，但有两类成本摊不掉。

第一，**每个 token 的计算本身摊不掉**。不管你等多久，模型最终还是要为你的 token 做一次必要计算。

第二，**KV cache 摊不掉**。你的上下文是你的上下文，别人的上下文是别人的上下文。模型权重可以共享，但 KV cache 与用户序列绑定。Reiner 在访谈里反复强调，KV cache 很麻烦：它既不能通过 batch size 轻松摊薄，也不能靠 pipeline stages 彻底分摊掉。[^pipeline-kv]

所以，当 batch size 增长到足够大，权重读取成本已经被摊得很薄，再继续等更多用户，边际收益就会下降。现实中，厂商可以提供 Batch API、Flex processing、离线任务队列，因为它们能更好地填满硬件、降低调度压力；但价格下降通常是 50% 这类幅度，而不是无限接近于零。Anthropic 的 Batch API 给输入和输出 token 50% 折扣；OpenAI 在 GPT-5.5 发布说明中也提到 Batch 和 Flex 定价为标准 API 的一半。[^anthropic-pricing][^openai-gpt55]

这也是为什么“慢模式”不是魔法折扣。它只是把实时性让给服务端调度，用延迟换硬件利用率。

---

## 6. 长上下文为什么贵：不是“字多”，而是 KV cache 变大

长上下文的成本不是简单的“输入 token 多一点”。真正的问题是：在 decode 阶段，每生成一个新 token，模型都要访问前面上下文的 KV cache。上下文越长，每一步要读的 KV cache 越多。

这使得长上下文对输出阶段特别不友好。你可以把 prompt 一次性 prefill 掉，但只要后续还要生成很多 token，decode 每一步都要背着这段上下文前进。Scaling Book 给过一个直观例子：LLaMA 3 70B 在 int8 KV 下，每 token 的 KV cache 约 160KB；32K 上下文下，单条序列的 KV cache 就约 5.3GB。[^scaling-llama]

这就是为什么“上下文窗口”不是免费功能。它消耗的不只是存储容量，还消耗每一步 decode 的显存带宽。

这里也能理解 prompt cache 的商业价值。如果一段长 prompt、系统指令或对话历史反复出现，厂商可以把已经算好的前缀缓存下来，避免每次都重新 prefill。Anthropic 的 prompt caching 定价显示，5 分钟 cache write 是基础输入价的 1.25 倍，1 小时 cache write 是 2 倍，而 cache hit/read 只按基础输入价的 0.1 倍计费。[^anthropic-cache]

这个价格结构像是在说：第一次把东西读进来并写入缓存不便宜，但只要之后能命中，重复使用就很划算。访谈里 Reiner 进一步把这个问题解释成 memory hierarchy 的选择：到底把 KV 放在 HBM、DDR、flash，还是更慢的存储层，取决于你预计会保存多久、多久会再读一次。[^cache-transcript]

---

## 7. 硬件层面：为什么大家都在谈 HBM、NVLink 和 rack

如果只看营销材料，我们容易以为 AI 硬件竞争就是“谁的 FLOPS 高”。但 Reiner 的访谈提醒我们：对推理来说，HBM 带宽、HBM 容量、芯片间互联，常常比单颗芯片峰值算力更能解释体验。

以 NVIDIA GB200 NVL72 为例，官方资料说它把 36 个 Grace CPU 和 72 个 Blackwell GPU 连接成一个 rack-scale、液冷系统；72 个 GPU 处在一个 NVLink domain 中，官方甚至把它描述成一个巨大的单体 GPU。该系统的规格表列出 13.4TB HBM3E、576TB/s GPU memory bandwidth，以及 130TB/s NVLink bandwidth。[^nvidia-gb200]

这几个数字为何重要？因为如果用 13.4TB / 576TB/s 粗算，把整个 HBM 读一遍的时间大约是 23ms。这个量级与 Reiner 访谈里提到的“很多代硬件上，读完整个 HBM 的时间常落在 20ms 左右”是同一类直觉。[^batch-train]

这就是为什么“20ms 发一班车”不只是随口比喻：硬件的内存容量和带宽本身，就在给推理服务的节奏设定地板。

---

## 8. MoE 像一座专家工厂：快不快取决于专家怎么摆

现在看模型结构。很多前沿模型是 MoE，也就是 mixture of experts。一个 token 进入模型后，router 会决定把它送给哪些专家。每个专家通常是一小块 MLP。好处是：模型总参数可以很大，但每个 token 只激活其中一小部分，因此 active compute 较低。

但 MoE 带来通信问题。如果 256 个专家分布在一整个 GPU rack 里，每个 token 可能要被送到任意专家。于是 GPU 之间会出现 all-to-all 通信：任何 GPU 都可能和任何 GPU 通话。Reiner 说，这种通信模式与 Blackwell rack 内部的全互联很匹配；但一旦跨 rack，rack-to-rack 带宽和延迟就会变成瓶颈。[^moe-rack]

这也是为什么 scale-up domain 变大很重要。所谓 scale-up，可以粗略理解为一个高速互联、可近似当作单个大加速器使用的局部域。Scale-out 则是跨 rack、跨数据中心网络层级的扩展。访谈里 Reiner 提到，rack 内 scale-up 网络通常比 scale-out 快很多；跨 rack 的 all-to-all 很容易成为瓶颈。[^moe-rack]

这并不是纯软件问题。更大的 scale-up domain 需要更多线缆、更复杂背板、更重的机架、更强供电和液冷。AI 进展在这里被物理世界约束：线缆弯曲半径、连接器密度、机架重量、冷却能力，都会影响模型能以什么结构高效运行。

---

## 9. Pipeline parallelism：训练中常见，推理中没那么香

当模型太大，一个 rack 放不下时，一个自然想法是：把模型层切开，前几层放一个 rack，中间几层放另一个 rack，最后几层再放第三个 rack。这叫 pipeline parallelism。

训练时，pipeline parallelism 很重要，因为训练要存激活、做反向传播，还要把很大的 batch 拆成 micro-batches 来填满流水线。

但在推理，尤其是 decode 阶段，它有两个问题。

第一，**decode 是串行的**。一个 token 要按层穿过 pipeline stages，跨 rack hop 的延迟会叠加。Reiner 估算跨 rack hop 可能是毫秒级，具体取决于硬件和部署；如果每 token 的基本节奏是 20ms，多几个毫秒就已经很明显。[^pipeline-latency]

第二，**pipeline 帮权重容量，不帮 KV 本质**。把层分到多个 pipeline stage 可以让每个 GPU 存更少权重；但为了保持所有 stages 忙碌，你需要更多 micro-batches 同时在路上。你减少了每层要存的 KV，但增加了同时在飞的序列数量，两者会抵消。Reiner 的结论是：pipeline 对权重有帮助，但 KV cache 仍会成为主导。[^pipeline-kv]

所以在推理部署里，常见倾向是：尽量把 expert parallelism 用满到 scale-up domain 大小；pipeline 只做一点点，够解决模型权重存放即可，不要把 decode 搞成跨很多 rack 的串行旅程。[^pipeline-kv]

---

## 10. 那么，Fast mode 到底在“快”什么？

现在可以回到最初的问题：同一个模型，为什么有快速模式？

先看公开事实。Anthropic 官方说，Claude Fast mode 是同一模型、更快 inference configuration，不改变智能或能力；Claude Opus 4.6/4.7 下可获得最高 2.5 倍 output tokens/s，价格是标准 Opus 的 6 倍。Claude Code 文档也把 Fast mode 描述为优先速度而非成本效率的不同 API 配置。[^anthropic-fast][^claude-code-fast]

OpenAI 在 GPT-5.5 发布说明中说，Codex 中 GPT-5.5 Fast mode 生成 token 的速度快 1.5 倍，成本为 2.5 倍；同时 API 侧 Batch/Flex 是半价，Priority processing 是 2.5 倍标准价。[^openai-gpt55]

厂商没有公开完整 scheduler 和 kernel 细节，所以不能把某一种机制说成“官方实现”。但结合 Reiner 的推导，可以把 Fast mode 理解成几种机制的组合。

### 10.1 更小的有效 batch：少等车，少拼车

标准模式追求吞吐效率，倾向于把更多请求合在一起，让权重读取成本被更多 token 摊薄。快速模式为了降低单个请求的输出延迟，可能会使用更小的 effective batch、更高优先级队列，或者让 batch 更早发车。

这会提高单用户体验，但降低硬件利用率。于是 2.5 倍速度可能需要 6 倍价格，并不矛盾：你买的不是“模型多算了 6 倍”，而是“少和别人共享硬件效率红利”。

### 10.2 更多 scale-up 资源：用更多并行带宽换每步延迟

如果一个模型能在更大的 scale-up domain 中运行，多个 GPU 可以并行读取权重，显存带宽相加，单步延迟下降。Reiner 在访谈中指出，scale-up size 对读取权重的 memory time 非常有帮助，因为能使用 scale-up domain 内多颗 GPU 的带宽并行加载权重；pipeline stages 则不能同样并行，因为它们不是同时跑同一层。[^scaleup-bandwidth]

这类优化的代价是显而易见的：同一段时间内，占用更多昂贵硬件，或者牺牲原本可以服务其他用户的吞吐。

### 10.3 Speculative decoding / multi-token prediction：猜多个，验证通过就加速

Reiner 在开头提到，除了 batch size，另一个可能影响速度的机制是 speculative decoding 或 multi-token prediction，但那期访谈主要展开的是 batch size。[^dwarkesh-transcript]

这类方法的思路是：先用某种方式预测多个候选 token，再用主模型验证。如果猜得准，就能一次推进多个 token；如果猜错，就回退。它能改善输出速度，但不是免费的：它需要额外模型、额外算力、额外工程复杂度，而且效果取决于任务、模型和采样设置。

---

## 11. “并行模式”和“非并行模式”应该这样理解

很多人听到“快速模式”，会自然想象厂商在幕后打开了某个“并行开关”。这句话有一半对、一半错。

更准确的说法是：**大模型推理一直在并行，但并行发生在不同维度；有些维度可以多花钱加速，有些维度被自回归生成锁死。**

| 维度 | 是否可并行 | 对用户体验的影响 | 主要瓶颈 |
|---|---:|---|---|
| Prefill：处理输入 prompt | 高度可并行 | 影响首 token 延迟，尤其是长上下文 | FLOPS、prefill 调度、cache 命中 |
| Decode：单个会话逐 token 输出 | 时间上不可完全并行 | 直接影响输出 token/s | KV cache 读取、HBM 带宽、调度 batch |
| Batch：跨用户/跨序列并行 | 可并行 | 降低成本，但可能牺牲单请求延迟 | batch size、队列、吞吐目标 |
| Expert parallelism：MoE 专家分布 | 可并行 | 支撑大 MoE 模型低延迟运行 | all-to-all 通信、scale-up 网络 |
| Pipeline parallelism：跨层/跨 rack | 可用但有限 | 帮模型放得下，但 decode 可能增加延迟 | 跨 rack hop、流水线气泡、KV 抵消 |

因此，对用户来说，“快速模式”最可能对应的不是“模型突然沿时间并行生成答案”，而是：厂商让你的请求在跨用户 batch、硬件资源、队列优先级、可能的 speculative decoding 上占据更昂贵的位置。

相反，“慢速/批量/省钱模式”也不是模型变笨，而是让请求进入更适合吞吐最大化的调度区：等更多请求、拼更大的 batch、避开高峰、允许延迟，于是单 token 成本下降。

---

## 12. API 价格其实在泄露硬件经济学

API 定价不是纯商业随意定价。它经常透露服务端的成本结构。

- **输出 token 通常贵于输入 token**：因为输出 decode 是逐 token 串行，而且经常 memory-bandwidth-bound。输入 prefill 可并行，单位 token 成本可以更低。
- **长上下文可能加价**：因为 KV cache 随上下文长度增加，decode 每一步背着更多历史走。
- **cache read 很便宜**：因为重复上下文已经被算过或存过，读缓存比重新 prefill 更划算。
- **Fast/Priority 很贵**：因为低延迟意味着不充分拼车、更高优先级或更多硬件资源。
- **Batch/Flex 较便宜**：因为非实时任务给了服务端更多调度自由度，硬件更容易被填满。

Reiner 在访谈里甚至用公开 API 价格反推硬件约束：如果 prefill 比 decode 便宜很多，说明 decode 阶段很可能被显存带宽严重限制；如果 cache hit 便宜很多，说明缓存层级和重算成本之间存在很清晰的经济边界。[^prefill-decode][^cache-transcript]

---

## 13. 对用户和产品团队的实际启发

对普通高级用户来说，Fast mode 最适合两类场景：一是实时性真的会改变工作流，比如现场 debug、结对编程、会议中快速迭代；二是输出延迟本身会导致人类上下文切换，等待时间的机会成本高于 token 成本。

但如果任务可以异步完成，比如批量总结、离线抽取、夜间跑评测、批量生成报告，就不该用快速模式。你应该反过来利用 batch/flex/async，把时间让给服务端调度，用延迟换成本。

对 AI 产品团队来说，优化方向更清楚：

1. **把实时和非实时流量分开。** 不要把后台任务挤进用户交互队列。
2. **尽量复用 prompt prefix。** 系统提示、工具定义、长文档、仓库摘要都适合缓存。
3. **控制上下文长度。** 长上下文不是免费记忆；能摘要、能检索、能压缩，就不要每次全量塞入。
4. **减少无意义长输出。** 输出 token 是最贵的部分之一，尤其在强模型上。
5. **为 agent 设计“热缓存”。** 长时间运行的 agent 如果每轮都重读同一堆工具和历史，会把 prefill 成本和延迟反复烧掉。

这里的核心不是“永远别用 Fast mode”。相反，Fast mode 很可能值得为关键交互付费。问题是：不要把所有工作都当成实时工作。真正成熟的 AI 产品，应该有清晰的延迟分层。

---

## 14. 对模型公司和硬件公司的启发

对模型公司来说，模型结构越来越受硬件约束影响。MoE、sparse attention、multi-query/grouped-query attention、KV quantization、speculative decoding，看似是算法创新，背后很多都是在绕一个问题：如何减少每 token 需要搬动的数据，尤其是 KV cache 和权重读取。

对硬件公司来说，竞争也不只是单芯片 FLOPS。MatX 官网对自己的定位很直接：面向 LLM 的高吞吐芯片，训练、RL、inference prefill、inference decode 都是目标工作负载；其页面也特别强调 weights、KVs、scale-up interconnect、scale-out interconnect 等推理相关约束。[^matx]

Reiner 本人的背景也解释了为什么他能把访谈讲成这样：他在个人页写明，自己现在是 MatX 联合创始人和 CEO，之前在 Google 做 LLM hardware、software efficiency、compilers 和 chip architecture。[^reiner]

这类人看模型，不会只问“参数多少、benchmark 多高”，而会问：

- 权重放在哪里？
- KV cache 每 token 多大？
- 一次 decode step 要读多少 HBM？
- MoE 专家如何分布在 rack 内？
- 跨 rack 通信会不会毁掉延迟？
- batch size 到多大才摊平权重读取？
- 这个模型结构是否适合现有 scale-up domain？

这些问题正在决定 AI 产品的速度、价格和可用性。

---

## 15. 结尾：你买的不是“更聪明”，而是更贵的硬件位置

Fast mode 的真正含义可以压缩成一句话：**同一个模型，放在不同的硬件调度位置上，会呈现出不同的速度和价格。**

标准模式把你和很多人拼在一起，尽量摊薄权重读取和硬件空转成本；快速模式让你少等、更优先、可能占用更多并行带宽或更激进的解码路径；批量模式则把实时性让出来，换取硬件利用率。

这并不降低 AI 的神奇感，反而让它更真实：今天的前沿模型不是飘在云端的抽象智能，而是一套被 HBM、NVLink、rack、队列、batch size、KV cache 共同塑造的工业系统。

理解这一点之后，你再看到“2.5x faster for 6x price”就不会觉得荒诞。那不是模型突然变成奢侈品，而是你从经济舱换到了延迟优先的座位。飞机没有飞快 6 倍，但你买下了更多本来要由别人共享的空间。

---

## 资料口径

这篇写于 2026 年 5 月 20 日前后，主要面向懂一点技术但不是 GPU/TPU/ML Infra 专业人士的读者。公式是简化模型，只用于解释直觉，不代表精确工程成本模型。

## 参考资料

[^dwarkesh-transcript]: Dwarkesh Patel, “Reiner Pope - The math behind how LLMs are trained and served,” full transcript, 2026-04-29. https://www.dwarkesh.com/p/reiner-pope

[^anthropic-fast]: Anthropic Claude API Docs, “Fast mode (beta: research preview).” https://platform.claude.com/docs/en/build-with-claude/fast-mode

[^claude-code-fast]: Claude Code Docs, “Speed up responses with fast mode.” https://code.claude.com/docs/en/fast-mode

[^openai-gpt55]: OpenAI, “Introducing GPT-5.5,” availability and pricing section, 2026-04-23. https://openai.com/index/introducing-gpt-5-5/

[^anthropic-pricing]: Anthropic Claude API Docs, “Pricing,” Fast mode pricing and Batch processing sections. https://platform.claude.com/docs/en/about-claude/pricing

[^anthropic-cache]: Anthropic Claude API Docs, “Prompt caching,” pricing and TTL sections. https://platform.claude.com/docs/en/build-with-claude/prompt-caching

[^nvidia-gb200]: NVIDIA, “GB200 NVL72,” official product page and specs. https://www.nvidia.com/en-us/data-center/gb200-nvl72/

[^scaling-inference]: JAX ML, “How To Scale Your Model,” Part 7: Inference. https://jax-ml.github.io/scaling-book/inference/

[^scaling-llama]: JAX ML, “Serving LLaMA 3-70B on TPUs,” Part 8 of How To Scale Your Model. https://jax-ml.github.io/scaling-book/applied-inference/

[^arxiv-inference]: Reiner Pope et al., “Efficiently Scaling Transformer Inference,” arXiv:2211.05102, 2022. https://arxiv.org/abs/2211.05102

[^matx]: MatX official site, “High-throughput chips for LLMs.” https://matx.com/

[^reiner]: Reiner Pope personal site. https://reiner.org/

[^batch-train]: Dwarkesh/Reiner transcript, batch-size and train analogy discussion. https://www.dwarkesh.com/p/reiner-pope

[^pipeline-kv]: Dwarkesh/Reiner transcript, pipeline parallelism and KV cache discussion. https://www.dwarkesh.com/p/reiner-pope

[^moe-rack]: Dwarkesh/Reiner transcript, MoE-on-rack, expert parallelism, scale-up vs scale-out discussion. https://www.dwarkesh.com/p/reiner-pope

[^pipeline-latency]: Dwarkesh/Reiner transcript, pipeline and cross-rack latency discussion. https://www.dwarkesh.com/p/reiner-pope

[^scaleup-bandwidth]: Dwarkesh/Reiner transcript, scale-up bandwidth and memory-time discussion. https://www.dwarkesh.com/p/reiner-pope

[^prefill-decode]: Dwarkesh/Reiner transcript, API pricing, prefill, decode, and inference cost discussion. https://www.dwarkesh.com/p/reiner-pope

[^cache-transcript]: Dwarkesh/Reiner transcript, cache pricing and memory hierarchy discussion. https://www.dwarkesh.com/p/reiner-pope
