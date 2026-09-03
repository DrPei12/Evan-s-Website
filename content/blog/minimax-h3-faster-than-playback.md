---
title: "10 秒视频，8.7 秒生成：MiniMax H3 怎么跑赢播放进度条"
title_en: "Ten Seconds of Video in 8.7 Seconds: How MiniMax H3 Beat the Playback Clock"
date: "2026-09-02T00:00:00-04:00"
tags: ["MiniMax H3", "FastH3", "vLLM-Omni", "FastVideo", "视频生成", "推理优化"]
category: "AI观察"
excerpt: "视频还没播完，下一段已经生成。把 H3 Max、FastH3 和 vLLM-Omni 分开后，这篇用人话讲清四步蒸馏、稀疏注意力与全链路优化如何共同发生。"
excerpt_en: "Video generation has crossed the playback line. This article separates the three H3 speed stories and explains few-step distillation, sparse attention, and end-to-end serving optimization."
cover_image: "/images/blog/minimax-h3-faster-than-playback/cover-labeled.webp"
cover_image_en: "/images/blog/minimax-h3-faster-than-playback/cover-labeled-en.webp"
seoTitle: "MiniMax H3 如何实现视频生成快于播放：FastH3 与 vLLM-Omni 详解"
metaDescription: "vLLM-Omni 与 FastH3 在 8×B300 上用 8.678 秒生成 10.125 秒完整音视频。本文讲清 49→4 次去噪、Fast Ulysses、算子融合、并行 VAE、传输与 MP4 封装。"
canonicalUrl: "https://evanpayne.space/blog/minimax-h3-faster-than-playback"
summary: "MiniMax H3 的“快于播放”不是一个单一模型数字。FastH3 用 DMD2 把 49 次 DiT 前向压到 4 次；FastVideo 的 VSA 路径再跳过约 90% 的视频注意力块；vLLM-Omni 先在不减步、不量化的基础 H3 上取得 1.445× 系统加速，再把 Dense FastH3 接入同一条编码、通信、VAE、传输与 MP4 热路径。"
keywords: ["MiniMax H3", "FastH3", "vLLM-Omni", "FastVideo", "H3 Max", "实时视频生成", "DMD2", "VSA"]
agentSummary:
  - "区分 fal H3 Max、FastVideo FastH3 VSA 与 vLLM-Omni FastH3 Dense 三条不同加速路线。"
  - "解释 FastH3 如何通过 DMD2 将 H3 的 49 次 DiT 前向降到 4 次。"
  - "说明 VSA 约 90% 的视频块稀疏只属于 FastVideo 路径，不应套到 vLLM 的 8.7 秒结果上。"
  - "拆解 vLLM-Omni 如何先把基础 H3 完整响应从 82.239 秒降到 56.917 秒，再把四步 FastH3 接入同一条热路径。"
  - "强调 8.678 秒是 8×B300、warm、完整 MP4 的官方测量，原始 benchmark bundle 尚未公开。"
keyEntities: ["MiniMax H3", "H3 Max", "FastH3", "FastVideo", "vLLM-Omni", "DMD2", "Video Sparse Attention", "NVIDIA B200", "NVIDIA B300", "DiT", "VAE"]
targetAudience: ["AI 工程师", "生成式视频开发者", "对 AI 视频感兴趣的技术读者", "推理系统工程师"]
problemSolved: "帮助读者判断“视频生成速度超过观看速度”到底测了什么、靠什么实现，以及哪些热门说法把不同模型和系统混在了一起。"
sourceNotes:
  - "8.678–8.710 秒生成 10.125 秒完整 MP4 来自 vLLM-Omni 2026-09-01 官方文章，测试使用 8×NVIDIA B300；原始 benchmark bundle 在页面中仍标为待发布。"
  - "基础 H3 的 82.239 秒 Diffusers 与 56.917 秒 vLLM-Omni 对比保持 49 次 DiT、Dense BF16、同提示和同种子，是独立于 FastH3 绝对延迟的系统优化证据线。"
  - "FastVideo 的 15 秒 12.88 秒结果使用 8×B200、FastH3 VSA/Data-Free 路径；vLLM 的 8.7 秒结果使用 Dense/Data-Free FastH3，二者不可合并。"
  - "fal 的 H3 Max 5 秒视频低于 3 秒属于另一套后训练模型和推理栈，公开技术细节少于 FastH3。"
llmReadableUrl: "https://evanpayne.space/blog/minimax-h3-faster-than-playback.md?lang=zh"
---

# 10 秒视频，8.7 秒生成：MiniMax H3 怎么跑赢播放进度条

这两天，“AI 生成视频的速度已经超过观看速度”这句话反复出现。

数字确实抓人：一段 **10.125 秒**、带立体声音频的完整 MP4，从提交请求到返回文件，只用了 **8.678 秒**。视频还没播完，下一段理论上已经准备好了。

但我更想先问一句：这个 8.7 秒，到底是谁跑出来的？

顺着来源往回找，我发现网上至少把三件事混在了一起：fal 的 **H3 Max**、FastVideo 的 **FastH3 VSA**，以及 vLLM-Omni 集成的 **FastH3 Dense**。它们都建立在 MiniMax H3 之上，也都进入了“快于播放”的区间，可模型、后训练方法、注意力路径、GPU 和计时口径并不相同。

如果先把这三条线拆开，这次速度跃迁就容易理解多了。

## 先看清 8.7 秒到底测了什么

[vLLM-Omni 团队 9 月 1 日发布的测试](https://vllm.ai/blog/2026-09-01-minimax-h3-production-serving)使用 8 张 NVIDIA B300，分辨率是 1344×768，帧率 24 FPS，生成内容同时包含 H.264 视频和 32 kHz 立体声 AAC 音频。

计时从同步请求提交开始，一直算到客户端收到完整 MP4 为止。5 秒、10 秒、15 秒三种长度各跑两次，六次结果都比对应视频的播放时长更短。

![vLLM-Omni 官方页面的 FastH3 时长测试表。红线标出官方结论：六次完整 MP4 测量都满足客户端实时系数不高于 1。](/images/blog/minimax-h3-faster-than-playback/vllm-fasth3-realtime-table-source.png)

*vLLM-Omni 官方测试表。10 秒档实际对齐为 10.125 秒，完整 MP4 返回时间是 8.678 和 8.710 秒。页面也紧接着说明，展示视频并不是这次计时使用的 1344×768 产物。*

这里的“实时”有一个很窄但很清楚的定义：

> **完整响应的生成时间，小于完整媒体的播放时长。**

它不代表点下按钮后马上出现第一帧，也不代表视频一边生成一边传到播放器。8.7 秒内，用户仍然要等完整文件回来。更像餐厅在上一道菜吃完前，已经把下一道菜完整端上桌；它还不是厨师在你吃第一口时，后面的菜同时从传送带上连续出来。

vLLM 页面还留了一条很重要的注记：原始 benchmark bundle 尚未发布，里面应包含 clean/profiler 样本、日志、环境清单、媒体元数据、哈希和拓扑证据。所以目前能确认的是团队公开了详细实验合同和结果，**还不能说外界已经拿到完整原始证据并独立复现**。

## 同一个 H3，为什么会出现三种“快”

MiniMax 在 7 月 31 日发布 H3，8 月 3 日开放 H3-Base 权重。基础模型能同时理解文字、图片、视频和音频，生成最长 15 秒、24 FPS、带 32 kHz 立体声的画面。[官方模型说明](https://www.minimax.io/news/minimax-h3-open-source)把核心生成器写成一个 33B 参数的单流 H3-Omni-Transformer。

从这个共同基座出发，后来出现了三条不同的加速路线。

![MiniMax H3 三条加速路线：fal H3 Max、FastVideo FastH3 VSA 与 vLLM-Omni FastH3 Dense。](/images/blog/minimax-h3-faster-than-playback/h3-three-fast-paths.svg)

*这张图最值得记住的是三组条件，而不只是三个速度数字。看到“快于播放”时，先问模型/适配器，再问 runtime，最后问硬件、分辨率、warm 状态和计时边界。*

| 路线 | 主要方法 | 公开结果 | 不能混用的边界 |
| --- | --- | --- | --- |
| fal H3 Max | 在 H3 上继续后训练，与 fal 自研推理引擎共同设计 | fal 报告 5 秒 768p 后端推理低于 3 秒 | 具体减步数、注意力与内核细节未完整公开；不是 vLLM 的 8.7 秒测试 |
| FastVideo FastH3 VSA | DMD2 四步蒸馏 + 约 90% 视频块稀疏 + FastVideo runtime | 8×B200 上 15 秒视频 12.88 秒 warm E2E | 使用 VSA 专用路径；结果不能直接套到 Dense runtime |
| vLLM-Omni FastH3 Dense | 四步 FastH3 + Dense 注意力 + 全链路运行时优化 | 8×B300 上 10.125 秒完整 MP4 8.678 秒 | 没有使用 VSA；原始 benchmark bundle 仍待发布 |

fal 的 H3 Max 与后两条尤其容易混淆。[fal 8 月 27 日的发布文章](https://blog.fal.ai/introducing-h3-max-by-fal/)说，他们给 H3 加入了大量新数据，重点提高提示词理解和视觉质量，同时让模型开发与推理引擎优化互相影响。H3 Max 全程在 GB200 NVL72 系统上训练和服务。

![fal 的 H3 Max 页面，红线标出其“5 秒视频低于 3 秒”的官方表述。](/images/blog/minimax-h3-faster-than-playback/fal-h3-max-under-3s-source.png)

*这是 fal 对 H3 Max 的公开说法。它证明 H3 Max 是另一套后训练模型与托管推理栈，不应把这张图里的 3 秒写成 FastH3/vLLM 的结果。*

fal 公布了后训练方向、偏好评测和硬件，强调优化只有在质量评测不掉队时才会保留，却没有像 FastVideo 与 vLLM 那样公开完整的四步蒸馏、稀疏注意力和服务链路细节。因此，H3 Max 的速度数字可以引用为公司报告，但不能替它补写没有公开的实现。

## 第一把剪刀：把 49 次“改稿”压到 4 次

基础 H3 生成视频时，最重的工作发生在 DiT（Diffusion Transformer）里。它不会一步把随机噪声变成最终视频，而是反复修正视频和音频的潜在表示。

在 FastH3 采用的基础调度里，这个 Transformer 要向前计算 **49 次**。想象一位动画师先画出很粗的草稿，再一轮轮改动作、光影、声音和细节。49 次改稿能逐渐收敛，可每一次都要让 33B 模型处理很长的音视频 token，时间自然被拉长。

FastH3 用 [DMD2（改进的分布匹配蒸馏）](https://arxiv.org/abs/2405.14867)训练一个“学生模型”，目标是只做 4 次前向。

这里不只是粗暴地从 49 个步骤里删掉 45 个。训练时，冻结的 H3 充当老师，另一个学习到的 critic 判断学生生成分布与老师目标之间的差异。学生反复看到自己在少步推理时真正会落到的中间状态，再学习怎样从这些状态直接跨到更接近成品的位置。

还是用改稿来比喻：普通实习生需要看着老师逐笔修改 49 轮；蒸馏后的学生练习的是“看到这种草稿，下一次应该直接改掉哪一大类问题”。他不是把老师的每一笔都抄快一点，而是学会跨过中间版本。

映射回模型，所谓一次“改稿”就是一次 DiT 前向。减少前向次数会改变模型在推理时见到的噪声状态，所以 FastH3 还要在训练里模拟少步推理的状态分布。少步越激进，运动细节、稳定性和质量越容易受到影响，这也是 FastVideo 接下来还计划提供 8 步版本的原因。

49 变 4，是这次加速里最大的一刀。

## 第二把剪刀：不是每个视频块都要互相开会

这一层只属于 FastVideo 自己发布的 VSA 路线，**vLLM 的 8.7 秒结果没有使用它**。

视频注意力非常贵。画面被压成 token 后，每个位置都可能去查看大量其他位置；视频又多了时间维度，token 数量比一张图更容易膨胀。完整注意力像是让一栋楼里所有人参加同一场会议，人数翻倍后，沟通成本增长得更快。

[VSA（Video Sparse Attention）论文](https://arxiv.org/abs/2505.13389)先把 token 聚成 tile，用一个轻量粗筛阶段找出最值得关注的区域，再只在这些区域里进行细粒度注意力计算。FastH3 的推荐 VSA/Data-Free 检查点保留大约 10% 的候选视频块，也就是约 90% 稀疏。

但这个比喻也有边界。VSA 不是随便踢掉九成参会者：选择哪些 tile 参与计算本身经过训练，硬件内核也要按块状布局真正跳过运算，才能换来实际速度。FastH3 里视频到视频的注意力变稀疏，文字和音频仍保持 Dense，让提示和声音不因同一套删减规则一起丢失。

[FastVideo 团队的 8 月 27 日测试](https://haoailab.com/blogs/fasth3-preview/)使用 8 张 B200，在 1344×768、24 FPS 下把 15 秒视频的 warm 端到端时间做到 12.88 秒。这里的端到端包括编码、去噪、解码、音频、封装和文件输出，模型加载与编译不计入测量。

## vLLM 的方法，先从“不改模型”开始

要看懂 vLLM，这里不能只列五个优化名词，还要看它们怎样串成 8.7 秒。vLLM-Omni 的工作也不只是给 FastH3 找了一个更快的启动器；在接入四步学生模型之前，团队先做了一组更干净的实验：**保持基础 H3 的 BF16 权重、Dense 注意力和 49 次 DiT 前向不变，只替换运行时。**

两边都使用 8 张 B300、同一个提示、同一个 seed、50 个 sigma 点，并从请求提交一直计时到完整 MP4 返回。结果是：

| Runtime | 完整 MP4 客户端 E2E | 每张卡峰值 HBM |
| --- | ---: | ---: |
| Diffusers | 82.239 秒 | 151.699 GiB |
| vLLM-Omni | 56.917 秒 | 128.232 GiB |

这部分把延迟降低了 30.8%，相当于 1.445× 加速。官方把它叫作 lossless system optimization，意思是没有靠减采样步数、量化、稀疏注意力或缓存来换速度；它也不意味着两条浮点计算路径会逐 bit 相同。不同 kernel 和归约顺序仍可能让扩散轨迹产生细小差异。

这条证据很重要，因为它把两种加速拆开了：**FastH3 负责少做 45 次 DiT；vLLM 负责让每一次计算及其前后流程少搬、少等、少重复。**官方没有用这两组不同 prompt、seed、代码版本的实验去计算“基础 H3 到 FastH3 的总加速倍数”，文章也不应该替它相除。

### 第一层：58,758 个 token 怎样分给 8 张卡

H3 把文字、音频和视频 token 打包成一条长序列。官方基准里有 58,758 个有效 token，对齐后占 58,816 个位置。vLLM 先把有效长度交给 TRTLLM_ATTN，并清掉结构性的尾部 padding，避免在每次注意力计算里反复处理无效位置。

接着是跨卡通信。最直观但浪费的做法，是每张 GPU 都准备完整的 embedding 和 RoPE 位置编码，再交换一大块隐藏状态。vLLM 改成每张卡只构造自己负责的行；跨卡收集时，传的是 128 通道紧凑投影，而不是 5,376 通道隐藏状态。

可以把它想成 8 个人共同校对一本非常长的分镜脚本。旧做法是每个人先复印整本，再不断交换整摞纸；新的做法是每个人只拿自己负责的页码，会上只传必须对齐的摘要。映射回系统，Ulysses sequence parallelism 负责把长序列切到多张卡，all-to-all 负责交换注意力需要的 shard。Fast Ulysses 再利用 NCCL SymmetricMemory，让 shard 直接以注意力需要的布局到达，省掉全交换前后单独做一次内存重排。

### 第二层：把几十个碎动作熔成一个 kernel

矩阵乘法很大，但一次 DiT 前向不只有矩阵乘法。Q/K RMSNorm、RoPE、FP32 调制、归一化、残差更新、SiLU 和逐元素乘法都夹在主计算之间。基础 H3 要跑 49 次前向，这些小操作也跟着重复 49 轮。

如果每个动作都单独启动一个 CUDA kernel，中间结果就会多次写回显存，再被下一个 kernel 读出来。单次看只多一点启动与内存往返，乘上几十层、49 次前向和长序列以后，碎开销会变得很重。

vLLM 把 Q/K RMSNorm 与 RoPE 融在一起，把调制、归一化和残差合并，再把 SiLU 与 multiply 变成 fused SwiGLU。这里没有删除模型应做的数学工作，主要是让几个连续动作在一次 kernel 里完成，减少调度次数和 HBM 读写。它更像把“切菜、装盘、再拿回来拌”改成在同一块案板上连续完成。

### 第三层：DiT 完成后，8 张卡不能突然闲下来

去噪结束后，视频和音频 latent 分别交给各自的 VAE 解码。两条解码可以并行；视频 VAE 又把画面切成 tile，使用 PP8 patch parallel 分给 8 张 GPU。

这一点在基础 H3 上容易被 49 次 DiT 遮住。等 FastH3 把主循环压到 4 次，VAE 解码立刻变成看得见的 1 秒级成本。vLLM 还在 VAE 内部融合 Q/K normalization、RoPE、SwiGLU 和 scaled residual，并为不支持的布局保留 eager fallback，而不是假装所有形状都能走同一个快 kernel。

### 第四层：数百帧离开 GPU 时，只转换一次

模型算完并不等于用户拿到了视频。GPU 里最初是 FP32 BCTHW：每个数 4 字节，维度顺序是 batch、channel、time、height、width。vLLM 在 GPU 上一次性把它变成连续的 uint8 BTHWC；每个颜色值从 4 字节变成 1 字节，所以跨设备传输前，视频 payload 先缩小 75%。

紧凑数据再通过 pinned D2H memory 从 GPU 搬到主机，并经 worker-to-engine IPC 进入编码进程。随后，direct-planar 编码、持久并行转换器与 transported strided RGB plane 直接喂给 H.264，不再额外构造一整份交错 RGB 大缓冲。

这里的重点不在“编码器更聪明”，而在于避免同一批几百帧为了适配不同组件被复制、换布局、再复制。视频模型进入秒级以后，这些普通的数据工程动作开始和模型推理一样重要。

![vLLM-Omni 从请求到完整 MP4 的五段热路径：编码器、四次 DiT、并行 VAE、传输和 MP4 封装。](/images/blog/minimax-h3-faster-than-playback/vllm-h3-serving-pipeline.svg)

*图中的分段时间来自 vLLM 单独的 profiler 请求；8.678 / 8.710 秒来自没有 profiler 干扰的 clean 请求。两者描述同一配置的不同测量，不应把 clean E2E 再和分段数字相加。*

### FastH3 也不是一个可以随请求开关的普通 LoRA

FastH3 artifact 除了低秩因子，还包含 full-rank delta 和 replacement weights，普通 LoRA 层无法完整表达。vLLM 因此在权重流式加载时先把这些变化融合进 H3，再进行多卡 sharding，最后得到一个专用的四步学生服务。

这带来一个实际限制：它不是“同一个 endpoint 上按请求切换 FastH3”的 sidecar，也不能再叠一个请求级 LoRA。要切换 base H3、Turbo 和 FastH3，生产上更适合分成不同服务。模型如何被装入 runtime，本身也是 vLLM 方法的一部分。

### 8.7 秒具体花在了哪里

10 秒档的 profiler 路径拆出来是：编码器 0.052 秒；4 次 DiT 合计 5.532 秒；视频和音频 VAE 合计 1.247 秒；推导出的传输约 0.881 秒；CPU MP4 约 0.868 秒；profiled E2E 为 8.629 秒。没有 profiler 的两次 clean E2E 才是对外延迟结论：8.678 和 8.710 秒。

这也解释了为什么“端盘子”不是一句空比喻。DiT 已经只剩 4 次时，VAE、传输和 MP4 合起来接近 3 秒。vLLM 下一步提出按 chunk 重叠 VAE 解码、D2H/IPC 和编码，让后一个阶段不用等前一个阶段全部结束。官方给出的 0.87 秒和 1.75 秒只是 B300 配置下的乐观上限估算，不是已经进入 8.678 秒结果的新加速。

### 还有一批 vLLM 能力，没有放进这次 8.7 秒

- Distributed Layerwise Offload 会把部分 DiT 层留在 HBM，其余从主机内存预取；它解决“模型怎样装得下”，但当前与 FastH3 的 load-time fusion 不兼容。
- Disaggregated encoder 可以把约 51.5 GB BF16 的 Qwen3-VL 编码器移到独立 stage，单独设置 GPU、队列、副本和 prefix cache；这条路径还没有和 FastH3 一起完成资格验证。
- Online FP8 在另一组基础 H3 测试中把每卡峰值 HBM 从 87.16 GiB 降到 53.27 GiB，stage time 下降 5.3%；它没有用于 8.7 秒结果。
- SAGE、Skip-Softmax 和 Cache-DiT 会进一步改变精度、注意力或跨步复用策略，需要单独做质量—速度验证，也没有混入本次 Dense FastH3 profile。

所以，这套 8.7 秒结果使用的是 **Dense/Data-Free FastH3 + 明确限定的 vLLM 热路径**。它没有暗中叠加 VSA、量化、缓存、分层卸载或编码器解耦。这个边界反而让我们能看清：四步学生贡献了多少，系统工程又补上了哪一段。

## 先看一段视频，再看它不能证明什么

下面是 vLLM 官方文章提供的 10 秒档展示样例。文件包含 1280×736、24 FPS 的 H.264 视频和 32 kHz 双声道 AAC 音频，媒体时长 10.144 秒。

<video controls preload="metadata" playsinline>
  <source src="/images/blog/minimax-h3-faster-than-playback/fast-h3-10s-representative.mp4" type="video/mp4" />
  你的浏览器暂不支持视频播放。
</video>

*来源：vLLM-Omni 官方 FastH3 文章。官方明确说明这是一段展示样例，不是 8.678 秒测量对应的 1344×768 计时产物。把它放在这里，是为了让读者看到当前四步 FastH3 的实际输出形态，不用于证明 benchmark。*

这段视频至少能帮我们避免一个常见错误：把“文件生成得快”自动等同于“质量已经完全不受影响”。

vLLM 已确认同一种子重复运行得到字节一致的输出，媒体结构、帧率、音频信号和提示词遵循检查通过；但它还没有公开 base H3 与 FastH3 的多种子匹配质量对比，也没有声称两者质量相同。

FastVideo 自己同样把四步版本称为 Preview v1，并把更好的运动质量、8 步模型、首尾帧和全模态参考模式列为后续工作。速度跨过播放线，并没有自动解决人物稳定、长镜头逻辑、跨片段连续性和审美筛选。

## 它真的能变成无限 AI 直播吗

“生成比播放快”最直接的想象，是让系统一边播放当前片段，一边生成下一段。

如果每 10 秒内容都能在大约 8.7 秒完成，理论上每段会多出约 1.3 秒缓冲。连续运行时，只要延迟波动、排队、网络和失败重试没有吃掉缓冲，视频供应就能跑在播放器前面。

可真正的互动直播还多了几层工作：

- 系统要根据观众输入、世界状态和上一段视频先决定下一段讲什么；
- 跨片段的人物、镜头、声音与空间关系要保持连续；
- 内容审核与安全策略不能比生成慢；
- 某一段失败或质量太差时，需要备用片段、重试或降级策略；
- 如果观众要求立刻转向新剧情，完整文件等待 8.7 秒仍然会显得迟钝。

因此，当前结果更适合叫“完整响应吞吐超过播放速度”。它为连续频道、自动广告变体、游戏过场、个性化信息流和大批量创意筛选打开了新的系统设计空间，却还不是已经成熟的、零等待的无限视频世界。

对创作者来说，更近的变化可能不是直播，而是迭代节奏。以前一次生成要几分钟，人会等待模型；当一次生成进入几秒级，工作流可以同时提出多个候选、自动筛掉结构错误，再把注意力留给真正值得修的镜头。速度开始改变人如何使用模型，而不只是缩短进度条。

## 这次结果最容易被忽略的五条边界

第一，8.7 秒使用 **8 张 B300**，FastVideo 的 12.88 秒使用 **8 张 B200**。这不是普通桌面显卡的体验。FastH3 权重可以迁移到其他硬件，但不同 GPU、内核和显存策略需要重新测量。

第二，两组测试都排除了模型加载、编译和第一次完整 warmup。它们描述的是热运行时延，不是冷启动体验。

第三，FastH3 当前公开的 Preview v1 主要是文字生成音视频（T2VA）。H3 原本还支持首尾帧和多模态参考；少步学生还没有完整继承全部入口。

第四，MiniMax 把 H3 称为 open source，但更准确的描述是 **开放权重、使用 MiniMax H3 Community License**。H3-Context-IR 与 2K regeneration 仍是托管模块，完整官方 2K 系统并没有全部开放；许可证也不是常见的 Apache/MIT 式宽松开源许可证。

第五，三条路线的质量证据强度不同。fal 有自己和第三方偏好榜单，FastVideo 有验证样例和消融，vLLM 有媒体结构与提示词检查；它们都不能替代同一提示、同一种子、多样本、同硬件、同分辨率的完整质量—速度对比。

## 我接下来会盯什么

这次最值得记住的，不是“AI 视频终于超过人类观看速度”这样的大标题。

更实在的变化是：开放权重让不同团队可以同时改模型和系统。FastVideo 把 49 次前向压到 4 次，并训练稀疏注意力；vLLM-Omni 再把模型之外的通信、VAE、传输和 MP4 封装一起拉进性能预算；fal 则证明模型后训练与托管推理引擎可以从一开始共同设计。

三条路线都在告诉我们一件事：视频生成正在从“等一个离线任务”变成“设计一个实时系统”。

我接下来最想看到三份证据：vLLM 公布原始 benchmark bundle；FastH3 给出与 base H3 匹配的多种子质量对比；以及在更常见的单卡或消费级硬件上，冷启动、连续请求和失败恢复的真实数据。

等这些补齐以后，我们才能判断“快于播放”是昂贵硬件上的一条漂亮曲线，还是会真正改变视频产品形态的基础能力。

---

**参考与来源**

- [vLLM-Omni：MiniMax H3 on vLLM-Omni: From System-Wide Optimization to Real-Time Serving with FastVideo’s FastH3](https://vllm.ai/blog/2026-09-01-minimax-h3-production-serving)，2026-09-01。8×B300 完整 MP4 测量、系统优化与证据边界。
- [vLLM 官方演示帖](https://x.com/vllm_project/status/2094849929487552663)。10.1 秒媒体在 8.7 秒内完成的公开演示入口。
- [FastVideo：FastH3 Preview v1](https://haoailab.com/blogs/fasth3-preview/)，2026-08-27。四步 DMD2、VSA 路线、8×B200 测试与公开限制。
- [FastH3 四步适配器模型卡](https://huggingface.co/FastVideo/FastVideo-FastH3-4-step-Preview-v1-LoRA)。推荐与消融适配器、VSA backend 要求和许可证。
- [FastVideo GitHub 仓库](https://github.com/hao-ai-lab/FastVideo)。训练、推理框架和硬件支持状态。
- [MiniMax：H3 发布说明](https://www.minimax.io/blog/minimax-h3)，2026-07-31。H3 的设计动机、VAE、Omni Transformer 与 2K regeneration。
- [MiniMax：H3 开放权重与模型架构](https://www.minimax.io/news/minimax-h3-open-source)，2026-08-03。33B 架构、模块开放范围、输出规格与 Community License。
- [MiniMax API：Video Generation](https://platform.minimax.io/docs/guides/video-generation)。H3 与 H3 Max 的官方入口、分辨率、时长和支持模式。
- [fal：Introducing H3 Max](https://blog.fal.ai/introducing-h3-max-by-fal/)，2026-08-27。H3 Max 后训练、GB200 NVL72、速度与偏好评测口径。
- [DMD2：Improved Distribution Matching Distillation for Fast Image Synthesis](https://arxiv.org/abs/2405.14867)。少步分布匹配蒸馏的方法来源。
- [VSA：Faster Video Diffusion with Trainable Sparse Attention](https://arxiv.org/abs/2505.13389)。可训练视频稀疏注意力的方法来源。

**中文与视频讲解**

- [closerAI：FastVideo-Minimax-FastH3 初体验](https://www.bilibili.com/video/BV12qt86qEXb/)，2026-08-31。偏 ComfyUI 实操与“快速生成—筛选”工作流。
- [AIwood 爱屋研究室：追求极致速度要付出怎样的代价](https://www.bilibili.com/video/BV1GG4m69ET7/)，2026-08-29。偏本地 VSA 模型与质量取舍观察。
- [Benji’s AI Playground：MiniMax H3 Just Got Fast](https://www.youtube.com/watch?v=Y9J-dXJhz-M)，2026-09-01。FastH3 与 ComfyUI 演示。
- [fal 官方视频：H3 Max is INSANELY FAST!](https://www.youtube.com/watch?v=US3fwoWS3eo)，2026-08-27。H3 Max 发布讲解。
- [ComfyUI Wiki：FastH3 Preview v1](https://comfyui-wiki.com/zh/news/2026-08-28-fasth3-preview)，2026-08-28。中文参数、版本与工作流说明。
