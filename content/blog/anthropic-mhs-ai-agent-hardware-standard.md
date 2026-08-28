---
title: '硬件的"MCP"来了'
title_en: 'The "MCP" for Hardware Is Here'
date: "2026-08-28T00:17:36-04:00"
tags: ["Anthropic", "MHS", "Model Hardware Standard", "MCP", "AI Agent", "实验室自动化", "机器人"]
category: "AI观察"
excerpt: "我点开 MHS 时，以为 Anthropic 做了一个“硬件版 MCP”。顺着显微镜、移液机器人和量子激光的案例看下去，它更像一套让 AI 听懂机器、协调机器，同时又不越过安全线的共同语言。"
excerpt_en: "Anthropic's MHS is a proposed common language between AI agents and physical equipment, covering device discovery, orchestration, deterministic execution, and hardware-level safety limits."
cover_image: "/images/blog/anthropic-mhs-ai-agent-hardware-standard/cover.png"
cover_image_en: "/images/blog/anthropic-mhs-ai-agent-hardware-standard/cover-en.png"
seoTitle: '硬件的“MCP”来了：用人话讲明白 Anthropic MHS'
metaDescription: "Anthropic 的 MHS 想让 AI Agent 听懂并协调显微镜、机械臂、移液平台和激光系统。这篇用实验室和 QuEra 案例讲清它怎样工作、为何需要安全护栏，以及它目前走到了哪一步。"
canonicalUrl: "https://evanpayne.space/blog/anthropic-mhs-ai-agent-hardware-standard"
summary: "MHS 给不同厂商的设备加上一层共同语言，让 Agent 能发现设备、理解状态并协调任务。模型负责理解目标和试验方案，快速操作交给确定性脚本，限位、联锁与急停继续留在硬件层。"
keywords: ["Anthropic MHS", "Model Hardware Standard", "硬件 MCP", "AI Agent 硬件控制", "实验室自动化", "物理 AI"]
agentSummary:
  - "用实验室设备彼此语言不通的场景解释 MHS 为什么出现。"
  - "说明 MHS 与 MCP 的关系：MCP 是访问入口之一，MHS 负责描述设备状态、能力和限制。"
  - "通过 QuEra 激光试点解释 AI 探索与确定性硬件执行为什么要分开。"
  - "通过 Genentech 的泡沫故障说明模型仍然缺少真实世界经验。"
  - "交代 MHS 仍处于申请制研究预览，正式规范与安全评测尚未公开。"
keyEntities: ["Anthropic", "Model Hardware Standard", "MHS", "Model Context Protocol", "MCP", "HHMI Janelia", "QuEra", "OPC UA", "SiLA 2", "ROS 2"]
targetAudience: ["对 AI 感兴趣的普通读者", "AI 产品从业者", "AI 工程师", "机器人与实验室自动化从业者"]
problemSolved: "让没有硬件协议背景的读者理解 MHS 想解决什么问题、AI 如何接触真实设备，以及为什么最后一道安全线不能交给模型。"
sourceNotes:
  - "MHS 的发布时间、工作方式与合作方案例来自 Anthropic 2026-08-27 公告和 MHS 官网。"
  - "QuEra 的 99.3% 是合作方在特定激光测试台上报告的结果。"
  - "MHS 仍是申请制研究预览，正式规范、参考实现和完整安全评测尚未公开。"
llmReadableUrl: "https://evanpayne.space/blog/anthropic-mhs-ai-agent-hardware-standard.md?lang=zh"
---

# 硬件的"MCP"来了

我点开 Anthropic 新发布的 Model Hardware Standard（MHS）时，本来以为又是一项需要先记住缩写、再慢慢翻文档的技术协议。

读到第一段，我停了下来。

Anthropic 说，这套东西已经在实验室和制造场景里试着连接显微镜、移液机器人、机械臂、相机，甚至量子计算机里的激光系统。AI 不只读取数据，还能安排设备之间的先后顺序，根据实验结果调整参数，有时还能处理故障。

这听起来很像把 MCP 从电脑屏幕里拉了出来，让 Agent 开始接触真实机器。于是我顺着公告里的几个案例读了下去，想先弄明白三个最简单的问题：这些机器原来为什么连不起来？MHS 在中间做了什么？AI 真正控制到了哪一步？

把这三件事拆开以后，MHS 就没有名字看上去那么难懂了。

## 一间实验室里，机器也会“语言不通”

想象一间实验室里放着三台设备。

第一台移液机器人负责把液体分到实验板里；第二台机械臂负责搬运实验板；第三台读板器负责测量结果。单独看，每台机器都能正常工作。可真要让它们一起完成实验，麻烦就来了。

移液机器人可能使用一套老旧的 Windows 接口，机械臂靠向某个文件夹投递任务文件，读板器只有图形界面，根本没有正常的 API。它们不只来自不同厂商，连表达“我现在忙不忙”“实验板放在哪里”“这一步完成没有”的方式都不一样。

卡内基梅隆大学（CMU）的 MHS 试点就是这样的组合：三台电脑、几套完全不同的控制方式，再加上相机负责确认实验板有没有放正。以前要把这些设备接起来，工程师得分别学习每套软件，再为它们编写连接代码。

这有点像一群只会说自己家乡话的人站在同一个房间里。每个人都很能干，但没人负责翻译，合作自然很慢。

MHS 想做的第一件事，就是给这些机器准备一套共同语言。

## MHS 做的事，可以分成三步

第一步，是给每台机器装上一个 MHS 驱动。

驱动的作用类似翻译。底下不管是厂商 API、老式 COM 接口、任务文件还是图形界面，到了 MHS 这一层，都尽量整理成几类共同信息：设备现在是什么状态、能执行哪些操作、可以读出什么数据、哪些参数能够修改。

比如，一台移液机器人不再只暴露一堆厂商命令，而是告诉上层：“实验板在 3 号位置”“当前温度是 25℃”“我可以执行吸液、放液和振荡”。机械臂也用同样的方式报告自己在哪里、手上有没有东西、接下来能做什么。

第二步，是给机器补上一份 Agent 能读懂的说明书。

有些信息藏在代码里，有些写在纸质手册里，还有一些只存在于实验人员的经验里。机械臂有多重、激光功率不能超过多少、某种液体容易起泡，这些都可能影响设备怎样使用。Anthropic 设想把这类知识写进驱动标签，再生成一份统一的参考文件，让 Agent 第一次看到设备时就知道它大概能做什么、哪些地方不能碰。

第三步，才轮到 Agent 发出操作请求。

Agent 可以通过 MCP、命令行或代码 API 进入 MHS。它读取设备状态，安排先做哪一步、后做哪一步，再把具体命令交给对应的驱动。这样一来，它面对的不再是几套互不相干的厂商软件，而是一个能够整体观察和协调的实验环境。

![MHS 从 Agent 到真实设备的分层架构](/images/blog/anthropic-mhs-ai-agent-hardware-standard/mhs-architecture.svg)

*从左往右看就够了：Agent 提出目标，MHS 帮它理解设备，驱动负责翻译，最后才轮到真实机器执行。*

## 那它为什么被叫作硬件的“MCP”

如果完全不懂协议，可以把 MCP 想成 AI 世界里的通用插口。

过去，一个 Agent 想读取文件、查询数据库或调用某个软件，需要为每种工具单独接线。MCP 提供了一种统一方式，让工具告诉 Agent：“我能提供哪些信息，你可以怎样调用我。”它主要连接的是软件工具和数据。

MHS 顺着这个思路继续往下走。它面对的是有重量、温度、速度和运动范围的真实设备。

所以标题里的“MCP”加了引号。MHS 并不是 MCP 的新版本，MCP 也只是它的三种入口之一。两者更像上下相邻的两层：MCP 把操作入口递给 Agent，MHS 继续解释这台机器有什么状态、能做哪些动作、动作不能越过什么范围。[MCP 的官方架构](https://modelcontextprotocol.io/specification/2025-06-18/architecture)依然围绕 Host、Client 和 Server 展开；MHS 则把注意力放到了设备本身。

换个更生活化的说法：MCP 像统一插座，MHS 还要准备转接头、说明书和安全规则。

顺着这条线看下来，我才理解 Anthropic 想统一的东西：除了“怎么发一条命令”，还包括 AI 怎样认识一台以前没见过的机器。

## 最让我意外的案例，不是机械臂，而是一束激光

QuEra 用中性原子制造量子计算机。它的机器依赖激光把原子控制在极其精确的状态。温度、震动和气压都会让激光偏离目标；一旦失去锁定，量子计算任务就会停下来。

过去，遇到复杂故障时，需要熟悉设备的专家到现场逐项调整。QuEra 后来让 Claude 通过 MHS 接触一套专用测试台：读取仪器、尝试恢复、记录结果，再根据失败情况修改方法。

听到这里，很容易以为 Claude 在一边生成文字，一边直接拧动激光器。实际做法更稳妥。

Claude 负责提出假设、修改恢复代码和分析结果。真正运行在设备上的，是它最终整理出来的一段确定性脚本。脚本按照已经写好的判断条件高速执行，不需要等待模型逐字生成答案。QuEra 也明确说，这段代码运行在微秒级伺服控制环之上，并没有把 LLM 塞进最底层的实时控制中。[QuEra 的项目说明](https://www.quera.com/blog-posts/holding-the-light-teaching-an-ai-to-lock-and-tune-our-quantum-computers-lasers)把这条分工写得很清楚。

![QuEra 的激光复锁开发循环：Claude 负责提出假设、写脚本和分析结果，真实硬件运行与结果采集由确定性脚本完成](/images/blog/anthropic-mhs-ai-agent-hardware-standard/quera-ai-deterministic-loop-zh.png)

*橙色部分有 Claude 参与，中间的真实硬件运行与数据采集由确定性脚本完成。*

QuEra 随机制造了七类故障，每类测试 100 次。最终脚本在 700 次测试里成功恢复 695 次，合作方给出的成功率是 99.3%。简单故障只要几秒，最难的故障需要大约 10 到 14 秒，而人工专家通常要花 5 到 10 分钟。

这个数字很吸引人。我回头看了它的测试方式后，觉得更值得记住的是背后的分工：**AI 可以在受控环境里大量试错，真正重复运行时再把工作交给可以检查的普通程序。**

当然，这仍然是一套特定激光测试台上的结果，不能直接推到所有机器人和工业设备上。它更像一块很扎实的拼图，让我们第一次看见 MHS 可能怎样进入真实工作流程。

## 机器真的动起来以后，AI 会犯什么错

Genentech 的蛋白实验提供了另一个很有意思的故事。

实验里需要处理普通水溶液和比较黏稠的蛋白液体。蛋白液体如果流速太快，很容易产生气泡。气泡会影响移液体积，也会干扰传感器和读数。

Claude 第一次遇到相关错误时，按照处理软件故障的习惯，尝试换参数、再运行一次。可液体不是软件。继续搅动只会产生更多泡沫，问题反而越来越严重。最后，实验人员告诉它应该换一个干净孔位、减少混合次数，Claude 才把这条经验带到后面的操作里。

这个小插曲比一句“模型缺乏物理常识”更容易让我理解问题。

Agent 看到的是错误码、相机画面和传感器数据。实验人员看到的却是液体正在起泡、零件可能松动、样品正在变质。再完整的设备说明书，也很难提前写下现实世界里所有摩擦、遮挡、磨损和偶发状况。

MHS 可以帮助 AI 听懂机器，却不会自动给模型补上几十年的现场经验。

## 最后一道安全线，不能只靠 AI 自觉

Anthropic 和合作方目前采用的思路，是把安全限制留在模型之外。

例如，机械臂的速度和移动范围、激光的功率上限、设备之间的防碰撞规则，都应该由驱动或硬件接口强制执行。QuEra 还提到设备联锁和急停独立于模型；CMU 则故意制造了实验板缺失、相机断开、设备忙碌和急停开启等情况，系统都在机器移动前挡住了操作。

这很像电梯。乘客可以按下楼层按钮，控制系统也可以规划路线，但只要门口的安全传感器发现有人，电梯门就不能强行关闭。最后那道判断不能依赖乘客“足够小心”。

换到 Agent 身上也是一样。模型可以提出动作，硬件安全系统决定这项动作有没有资格发生。

目前还有不少细节要等正式规范回答：设备怎样确认彼此身份；两个 Agent 同时发命令时听谁的；网络断开后机器该停在哪里；Agent 写出的脚本要经过谁批准；设备说明里的自然语言会不会被写错或恶意篡改。

这些问题听起来很琐碎，却决定机器出错时会不会及时停下来。真实设备会动、会发热、会损坏样品，安全规则必须和“机器听懂 AI”一起出现，不能等产品成熟后再补。

## 已有的工业标准怎么办

硬件互联并不是 2026 年才出现的问题。

工业领域早已有 [OPC UA](https://reference.opcfoundation.org/specs/OPC-10000-1/4)，实验室自动化也有 [SiLA 2](https://sila-standard.com/standards/)，机器人系统普遍使用 [ROS 2](https://docs.ros.org/en/ros2_documentation/rolling/Concepts/Basic/Interfaces-Topics-Services-Actions.html)。它们已经在处理设备通信、信息模型、任务反馈、身份验证和安全连接。

我更愿意把现有协议和 MHS 叠在一起看：原来的协议继续负责稳定连接机器，MHS 在上面加一层更适合 Agent 阅读和安排任务的说明。

一台已经支持 OPC UA 的设备，未来能不能自动变成 MHS 里的设备清单？一个 ROS 2 的长任务，能不能把进度和取消操作交给 Agent？SiLA 2 已经描述好的实验室功能，能不能直接复用？这些映射如果做得好，MHS 会减少重复集成；如果每样东西都重新定义一遍，实验室只是多装了一个转换器。

这也是我接下来最想看到的部分。

## 这项研究现在走到哪了

Anthropic 在 **2026 年 8 月 27 日**开放了 MHS 研究预览，首批参与者主要是科学实验室和先进制造企业。[MHS 官网](https://modelhardwarestandard.com/)目前只有介绍和申请入口，访问需要提交申请。[正式公告](https://www.anthropic.com/news/model-hardware-standard-research-preview)表示，他们会先和合作伙伴继续做安全评测、积累实践经验，然后再开源。

也就是说，我们今天能看到的是方向、工作方式和一批早期案例，还看不到完整规范、公开 SDK、参考驱动、许可证或一致性测试。官方称 MHS 与模型无关，但已经公开的故事几乎都围绕 Claude 展开，其他模型能否同样顺畅地使用它，还没有公开答案。

现在把它当成一项正在成形的研究更合适，离铺开的行业基础设施还有距离。

## 为什么这件事值得普通人留意

MHS 明天不会突然让家里的咖啡机和扫地机器人组成一支 AI 团队。它最先出现的地方，很可能还是那些设备昂贵、流程复杂、自动化价值又足够高的实验室和工厂。

但它透露了一个清楚的变化：AI 的工作范围正在离开纯软件世界。

以前说 Agent 能做事，我们通常指它会查资料、写代码、调用 API、填写网页。MHS 研究的是下一步：当工具有重量、温度、速度和动量，Agent 要怎样理解现场，怎样把几台机器组织成一个流程，又怎样在犯错前被硬件挡住。

我读完这项研究后，记住的也不是“Claude 已经会操作多少种设备”。更重要的是那条分工：模型负责理解目标、观察和尝试；确定性程序负责快速重复执行；硬件联锁负责说“不”。

如果这三层能一直分清，MHS 才有机会从一个有趣的实验室项目，长成真正能被不同厂商共同使用的标准。

接下来，我会继续看三件事：Anthropic 什么时候公开规范；它怎样复用 OPC UA、SiLA 2 和 ROS 2；安全限制是否真的能在不同设备上保持一致。等这些答案出现，我们才能知道，硬件的“MCP”究竟会成为一句好记的比喻，还是一条真正通往物理世界的公共接口。

---

**参考与来源**

- [Anthropic：Previewing the Model Hardware Standard](https://www.anthropic.com/news/model-hardware-standard-research-preview)，2026-08-27。MHS 的工作方式、研究预览状态与合作方案例。
- [Model Hardware Standard 官方网站](https://modelhardwarestandard.com/)。研究预览与申请入口。
- [QuEra：Holding the Light: Teaching an AI to Lock and Tune our Quantum Computer’s Lasers](https://www.quera.com/blog-posts/holding-the-light-teaching-an-ai-to-lock-and-tune-our-quantum-computers-lasers)，2026-08-27。激光复锁测试、确定性脚本和设备安全边界。
- [Model Context Protocol Architecture](https://modelcontextprotocol.io/specification/2025-06-18/architecture)。MCP Host、Client、Server 的职责。
- [OPC UA Part 1: Overview and Concepts](https://reference.opcfoundation.org/specs/OPC-10000-1/4)。工业设备的信息模型、通信和安全能力。
- [SiLA 2 Standards](https://sila-standard.com/standards/)。实验室设备的功能、通信和发现机制。
- [ROS 2 Interfaces: Topics, Services and Actions](https://docs.ros.org/en/ros2_documentation/rolling/Concepts/Basic/Interfaces-Topics-Services-Actions.html)。机器人节点之间的数据、请求和长任务接口。
