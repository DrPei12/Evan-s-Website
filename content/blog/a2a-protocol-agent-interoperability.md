---
title: "A2A 协议教程：从 Agent Card 到跨公司多智能体协作"
title_en: "A2A Protocol Tutorial: From Agent Cards to Cross-Company Multi-Agent Collaboration"
date: "2026-05-27"
tags: ["AI Agent", "A2A", "MCP", "Google", "Microsoft", "AWS", "Agent协议"]
category: "技术实践"
excerpt: "一篇面向开发者的 A2A 协议教程：解释 Agent Card、message/send、任务生命周期、流式返回、安全边界，并梳理 Google、Microsoft、AWS、OpenAI、Anthropic、IBM、SAP、Salesforce、ServiceNow 的当前做法。"
excerpt_en: "A developer-oriented look at A2A as an agent interoperability boundary: Agent Cards, task lifecycle, streaming, security, and how major AI platforms approach cross-agent work."
cover_image: "/images/blog/a2a-protocol-agent-interoperability/cover-labeled.svg"
cover_image_en: "/images/blog/a2a-protocol-agent-interoperability/cover-labeled-en.svg"
seoTitle: "A2A 协议教程：Agent2Agent、MCP 与 AI Agent 互操作"
metaDescription: "用一篇中文教程讲清 A2A 协议、Agent Card、任务委托、A2A 与 MCP 的区别，以及 Google、Microsoft、AWS、OpenAI、Anthropic 等公司的做法。"
canonicalUrl: "https://evanpayne.space/blog/a2a-protocol-agent-interoperability"
summary: "A2A 是面向 AI agent 之间发现、委托任务、交换状态和返回结果的开放协议；MCP 则更像 agent 连接工具和数据的协议。本文从协议流程、最小实现、企业安全边界、版本成熟度和公司实践五个层面解释 A2A。"
keywords: ["A2A 协议", "Agent2Agent", "AI Agent", "MCP", "Agent Card", "多智能体协作", "Agent interoperability"]
agentSummary:
  - "解释 A2A 协议解决的是 agent 与 agent 之间的任务协作，不是替代 MCP。"
  - "给出 Agent Card、message/send、流式返回、任务状态和 artifact 的最小心智模型。"
  - "比较 Google、Microsoft、AWS、Salesforce、SAP、ServiceNow、IBM、OpenAI、Anthropic 的当前实践。"
  - "指出企业采用 A2A 时真正难点在身份、授权、审计、数据边界和人工确认。"
keyEntities: ["Agent2Agent Protocol", "A2A", "MCP", "Google ADK", "Vertex AI Agent Engine", "Microsoft Copilot Studio", "Microsoft Foundry A2A tool", "Amazon Bedrock AgentCore", "Salesforce Agentforce", "MuleSoft", "SAP Joule", "ServiceNow AI Agent Studio", "IBM watsonx Orchestrate", "OpenAI Responses API", "Anthropic MCP"]
targetAudience: ["AI engineer", "platform engineer", "enterprise architect", "technical founder", "AI product builder"]
problemSolved: "帮助开发者判断 A2A 适合放在 agent 系统的哪一层，并知道如何从一个最小 A2A 端点走向企业级协作。"
sourceNotes:
  - "A2A 发布、治理和 v1.0 状态参考 Google Developers Blog、Linux Foundation 和 A2A 官方文档。"
  - "各公司实践优先引用官方产品文档、官方博客和官方帮助中心。"
  - "Microsoft Foundry、SAP、ServiceNow、IBM 等公司实践按其公开文档的 preview、非 GA、v0.3 或 v1.0 边界分别处理。"
  - "OpenAI 与 Anthropic 的部分按公开官方资料推断为 MCP/agent runtime 侧实践，而非公开 A2A 产品承诺。"
llmReadableUrl: "https://evanpayne.space/blog/a2a-protocol-agent-interoperability.md?lang=zh"
---

# A2A 协议教程：从 Agent Card 到跨公司多智能体协作

A2A 最吸引我的地方，不是“很多 agent 可以聊天”，而是它给企业里的跨系统委托任务提供了一种更干净的边界。

一个采购助手不应该直接拿到财务系统的所有权限，一个客服 agent 也不应该知道后端库存 agent 的内部 prompt。A2A 想解决的就是这类问题：agent 之间如何发现能力、委托任务、交换状态，同时不把内部工具链和私有上下文全暴露出去。

## 先给一个判断

A2A 最容易被误解成“让很多 agent 群聊”的协议。这个说法太松了。

更准确的说法是：**A2A 是一个让 agent 发现彼此能力、委托任务、交换状态、返回结果的协议层**。它关心的是“一个 agent 如何把工作交给另一个 agent，并且在不暴露内部提示词、记忆、工具实现和私有系统的前提下拿到结果”。

这和 MCP 不在同一层。MCP 更像 agent 访问工具、文件、数据库、业务 API 和上下文资源的连接协议；A2A 更像 agent 与 agent 之间的协作协议。一个企业级 agent 系统里，两者常常同时出现：编排 agent 通过 A2A 找到一个远程财务 agent，财务 agent 再通过 MCP 调 ERP、发票系统和知识库。

![A2A 与 MCP 的协作分层](/images/blog/a2a-protocol-agent-interoperability/architecture-labeled.svg)

## A2A 为什么会在 2026 年变重要

Google 在 2025-04-09 发布 Agent2Agent Protocol，最初把它描述为一个开放协议，目标是让不同框架、不同厂商、不同企业边界里的 AI agent 可以互操作。2025-06-23，Linux Foundation 宣布启动 Agent2Agent 项目，A2A 从 Google 发起的协议变成 Linux Foundation 下面的开放项目。到 2026-04-09，Linux Foundation 又宣布 A2A 项目一周年时已经有 150 多个组织支持，且在 Google、Microsoft、AWS 等平台出现深度集成。

这个时间线很重要。2023 到 2024 年，行业更多在解决“模型如何调用工具”。所以 Anthropic 推 MCP，OpenAI、Google、Microsoft、Cursor、Claude Code 一类产品都开始支持 MCP 或类似工具接口。但到 2025 到 2026 年，问题变了：企业已经有多个 agent，分别长在 Copilot、Gemini、Agentforce、Joule、ServiceNow、内部平台或开源框架里。此时最大摩擦不是“能不能调一个 API”，而是“一个系统里的 agent 能不能把任务交给另一个系统里的 agent”。

如果没有 A2A，团队通常会退回到三种做法：

1. 每两个 agent 写一套私有 HTTP API。
2. 把所有 agent 拉进同一个厂商平台。
3. 让一个总编排器直接接管所有工具和数据。

第一种会变成集成地狱，第二种会形成平台锁定，第三种会把权限、审计和上下文边界压到一个巨大中心节点上。A2A 的价值就在这里：它不承诺解决所有 agent 工程问题，但它给“跨边界委托任务”一个标准语言。

一条更细的时间线能看出这个协议为什么突然变得重要：

| 日期 | 事件 | 应该怎样理解 |
| --- | --- | --- |
| 2024-11-25 | Anthropic 发布 Model Context Protocol（MCP）。 | 这先标准化了 agent 连接工具、数据源和上下文资源的一层。 |
| 2025-04-09 | Google 发布 Agent2Agent Protocol，并称有 50 多家技术伙伴和服务商参与。 | A2A 从一开始就被放在 agent interoperability，而不是单一 SDK 功能的位置。 |
| 2025-06-23 | Linux Foundation 宣布承接 A2A 项目。 | A2A 从 Google 发起的协议进入基金会治理语境。 |
| 2026-04-09 | Linux Foundation 称 A2A 已超过 150 个支持组织，并进入 Google、Microsoft、AWS 等主要云平台。 | 这是官方采用度声明，但不等于每家厂商都已经以同一版本和同一成熟度落地。 |
| 2026-04-09 前后 | A2A 官方发布 v1.0，并称其为 stable、production-ready。 | 协议本体进入稳定阶段；产品实现仍要逐一看文档里的 preview、v0.3、非 GA、text-only 等边界。 |

## A2A 的最小心智模型

一个 A2A 流程里有两个角色：

| 角色 | 它做什么 | 类比 |
| --- | --- | --- |
| Client Agent | 发起任务、选择远程 agent、发送 message、处理状态和结果 | 项目经理或上游服务 |
| Remote Agent | 暴露 Agent Card、接收任务、执行工作、返回状态和 artifact | 专业承包商或下游服务 |

协议的核心对象可以这样理解：

| 对象 | 作用 | 你实现时要注意什么 |
| --- | --- | --- |
| Agent Card | 远程 agent 的公开能力名片，通常放在 `/.well-known/agent-card.json` | 不要写成营销页，要写清端点、技能、输入输出模式、鉴权方式和版本 |
| Skill | Agent Card 里的能力单元 | 用业务动作命名，例如 `invoice_review`，不要只写“chat” |
| Message | 一次对话或任务输入 | 包含 role、message id 和 parts |
| Part | Message 里的内容片段 | 可以是文本、结构化 JSON、文件引用等 |
| Task | 一次可追踪的工作 | 适合长任务、异步任务、需要中间状态的任务 |
| Artifact | 远程 agent 产出的结果 | 最好机器可读，例如 JSON、表格、文件或带来源的报告 |

注意这里的设计重点：**远程 agent 不需要把自己的系统提示词、内部工具链、私有记忆暴露给调用方**。调用方只知道它能做什么、怎么发任务、需要什么权限、会返回什么形式的结果。

## 用一个发票审查 agent 讲清最小流程

假设你在公司里做一个采购助手。它自己能和用户对话，但不懂财务规则。财务团队已经有一个“发票审查 agent”，可以判断发票字段是否完整、供应商是否在白名单、金额是否超过审批阈值。你不希望采购助手直接访问财务数据库，也不希望财务 agent 被塞进采购系统里。这就是 A2A 的典型场景。

### 第一步：远程 agent 发布 Agent Card

下面是一个简化版示意，不是完整 schema：

```json
{
  "protocolVersion": "1.0",
  "name": "Invoice Review Agent",
  "description": "Reviews invoices against vendor, tax and approval policies.",
  "url": "https://finance.example.com/a2a",
  "version": "1.2.0",
  "capabilities": {
    "streaming": true,
    "pushNotifications": false
  },
  "defaultInputModes": ["text/plain", "application/json"],
  "defaultOutputModes": ["application/json", "text/plain"],
  "skills": [
    {
      "id": "invoice_review",
      "name": "Invoice policy review",
      "description": "Checks invoice metadata and returns policy findings.",
      "inputModes": ["application/json"],
      "outputModes": ["application/json"]
    }
  ]
}
```

这张卡片要回答四个问题：

1. 你是谁。
2. 你会做什么。
3. 我怎么调用你。
4. 我需要用什么身份和格式调用你。

如果一个 agent 连 Agent Card 都写不清，它就不适合开放给其他 agent。A2A 的第一道治理门槛不是模型能力，而是服务契约。

### 第二步：编排 agent 读取和筛选 Agent Card

采购助手可以在配置里固定财务 agent 的 Agent Card 地址，也可以通过企业内部 registry 搜索。读取后，它不应该直接把所有任务都发过去，而是根据 skill、输入模式、权限和业务上下文决定是否委托。

一个非常实用的规则是：**A2A 委托应该发生在“下游 agent 拥有独立专业能力或独立权限边界”的地方**。如果只是调用一个确定性 API，用 MCP、OpenAPI 或普通工具调用通常更清楚。

### 第三步：发送 message/send

一个最小请求可以像这样：

```http
POST /message:send HTTP/1.1
Host: finance.example.com
Content-Type: application/a2a+json
Authorization: Bearer <access_token>
```

```json
{
  "message": {
    "messageId": "msg-20260526-001",
    "role": "ROLE_USER",
    "parts": [
      {
        "text": "请审查这张发票是否可以进入自动审批。"
      },
      {
        "data": {
          "invoiceId": "INV-1042",
          "vendorId": "V-8821",
          "amount": 12800,
          "currency": "USD",
          "department": "cloud-infra"
        }
      }
    ]
  },
  "configuration": {
    "acceptedOutputModes": ["application/json", "text/plain"]
  }
}
```

这里的重点不是 JSON 长什么样，而是语义边界：采购助手没有说“打开数据库表 X，跑 SQL Y”，而是把业务任务交给财务 agent。财务 agent 自己决定怎么用 MCP、内部 API、规则引擎或人工审批系统完成工作。

### 第四步：处理状态、流式返回和结果

短任务可以同步返回。长任务应该有 task id、状态和 artifact。真实企业场景里，你还会遇到几种状态：

| 状态 | 典型含义 | 调用方该怎么做 |
| --- | --- | --- |
| working | 远程 agent 还在处理 | 展示进度或继续等待 |
| input-required | 需要用户或上游补充信息 | 把问题带回用户，不要猜 |
| completed | 任务完成 | 读取 artifact 并进入下一步 |
| failed | 执行失败 | 记录错误、降级或转人工 |
| canceled | 任务被取消 | 释放上下文和 UI 状态 |

对于需要实时进度的任务，A2A 支持流式返回。它的产品意义很大：上游 agent 可以把“远程 agent 正在核对供应商、正在检查税号、正在等待规则引擎返回”这类状态带回用户，而不是让用户面对一个黑箱等待框。

### 第五步：把人类确认放在高风险动作之前

A2A 能让 agent 委托任务，但它不应该让 agent 在没有治理的情况下直接完成高风险动作。发票自动审批、退款、发货、合同发送、权限变更、客户通知，都应该有明确的确认点。

一个可落地的边界是：

- 查询、草拟、比较、生成报告可以自动化。
- 修改记录、提交审批、付款、删除数据、对外发送必须带权限检查。
- 大额、合规、客户影响、身份敏感的动作需要人类确认或策略引擎确认。

这也是为什么 A2A 进入企业平台时，总是和身份、审计、内容安全、网络隔离、密钥管理一起出现。协议本身只是共同语言，生产系统还需要护栏。

## A2A 和 MCP 到底怎么分工

最短的区分是：

| 问题 | 更像 A2A | 更像 MCP |
| --- | --- | --- |
| “哪个 agent 能处理这个任务？” | 是 | 否 |
| “把这项工作交给另一个 agent。” | 是 | 否 |
| “调用数据库、文件、SaaS、业务 API。” | 否 | 是 |
| “让模型获得工具列表和上下文资源。” | 否 | 是 |
| “跨公司、跨平台、跨团队委托任务。” | 是 | 可能作为下游工具层 |
| “在一个 agent 内部接入 GitHub、Slack、Drive、ERP。” | 通常不是 | 是 |

所以不要问“A2A 会不会取代 MCP”。更好的问题是：**你的边界到底是 agent 边界，还是工具边界？**

如果你只是想让一个 agent 读数据库，MCP 足够。如果你想让销售 agent 把“信用风险评估”交给风控 agent，而风控 agent 背后有自己的模型、规则、数据库和审批流程，那么 A2A 更合适。

## 各大 AI 科技公司的当前做法

截至 2026-05-27，公开资料显示的格局大致是：Google、Microsoft、AWS 把 A2A 放进云和 agent 平台；Salesforce、SAP、ServiceNow、IBM 主要从企业业务流程和编排平台接入；OpenAI 和 Anthropic 则更明显地把重心放在 MCP、Agents SDK、技能和 agent runtime 这一层。

| 公司 | 当前做法 | 我的判断 |
| --- | --- | --- |
| Google | 发起 A2A，后来捐给 Linux Foundation；ADK 文档提供 A2A 集成；Vertex AI Agent Engine / Agent Builder 资料把 A2A 放进 agent 开发路线 | Google 想把 A2A 做成跨平台 agent 互操作的公共层，同时让 Gemini、ADK、Agentspace、Cloud Run 等云能力成为落地路径 |
| Microsoft | Copilot Studio 支持连接外部 A2A agent；Foundry Agent Service 另有 A2A tool / endpoint 路径，但 Foundry 文档将该能力标成 preview | Microsoft 的做法很企业化：A2A 不是炫技协议，而是 Copilot / Foundry 编排外部 agent 的连接器；成熟度要区分 Copilot Studio 文档和 Foundry preview 文档 |
| AWS | Bedrock AgentCore Runtime 支持部署 A2A servers，保留 Agent Card、JSON-RPC 等协议特性，同时加入 SigV4/OAuth 和扩展能力 | AWS 把 A2A 包进运行时和安全代理层，重点是“任何框架、任何模型、任何协议都能在 AWS 上跑” |
| Salesforce | Agentforce 页面把 A2A 解释为 agent 互操作标准；AgentExchange 与 MuleSoft 材料把 MCP/A2A 放进 agent 连接、编排和治理叙事 | Salesforce 的方向是让 CRM、行业流程和 MuleSoft 连接层里的 agent 能与外部 agent 协作，但要把市场教育、生态声明和具体产品可用性分开写 |
| SAP | Joule 的 code-based / bring-your-own-agent 文档提到按 A2A `message/send` 发送请求；SAP Architecture Center 明确把 A2A 和 MCP 放进 Joule/BTP 互操作叙事，同时写明 Agent Gateway 仍有非 GA 和过渡边界 | SAP 关注的是 ERP 和业务语义，A2A 在这里像是 Joule 与外部专业 agent 之间的委托桥；当前可用范围要按 SAP 文档里的版本和能力限制处理 |
| ServiceNow | AI Agent Studio 支持用 A2A 集成外部 agent，文档写明 A2A v0.3；与 Google Cloud 的公告把 A2A、A2UI、MCP 放在同一套企业互操作框架里 | ServiceNow 的核心资产是“system of action”，所以它会把 A2A 和 MCP 都纳入受治理的动作层；但 v0.3 与 v1.0 的差异不能省略 |
| IBM | IBM Think 解释 A2A 概念；watsonx Orchestrate 文档和 release notes 已出现外部/合作伙伴 A2A agents、0.3.0 支持和早期版本弃用信息 | IBM 不只是概念教育，也已经把 A2A 放进 watsonx Orchestrate 的协作 agent 路径；同样要标明当前版本边界 |
| OpenAI | 官方重点是 Responses API、Agents SDK、remote MCP、handoffs、tracing 等 agent runtime 能力；公开资料中没有把 A2A 作为主推产品层 | OpenAI 不是反 A2A，而是先把“模型如何使用工具、如何运行 agent、如何追踪过程”这一层做厚 |
| Anthropic | 2024 年推出 MCP，2025 年把 MCP 捐给 Agentic AI Foundation；Claude 生态围绕 MCP connectors、Tool Search、Programmatic Tool Calling、Agent Skills 展开 | Anthropic 的标准化重心是工具和上下文层。它解决的是 agent 怎么接入外部世界，而不是所有 agent 之间怎么互相委托 |

这张表最容易被读错的地方，是把“支持 A2A”当成一个二元状态。现实里它至少有六种含义：能作为 A2A client 调远程 agent；能把自家 agent 暴露成 A2A server；能在运行时托管 A2A server；能把 A2A endpoint 当作 tool；能在市场或 registry 里发现 A2A agent；或者只是发布了 explainer 和生态声明。正式评估供应商时，应该逐项问清楚。

这张表背后的行业信号是：**A2A 的竞争焦点不是模型能力，而是平台边界**。谁能定义 agent 之间的发现、身份、权限、审计、支付、UI 和业务语义，谁就能控制下一代企业软件的连接层。

## 开发者什么时候应该用 A2A

我建议用这四个问题判断：

### 1. 下游是不是一个“有自主工作流的 agent”

如果下游只是一个 API，例如“查询订单状态”，不要硬上 A2A。普通 HTTP、OpenAPI、MCP tool 都更简单。

如果下游会自己规划、追问、调用多个工具、生成 artifact，A2A 才开始有意义。

### 2. 上下游是不是属于不同团队、平台或公司

A2A 的优势在边界处最大。一个团队内部的两个函数不需要 A2A；两个部门、两个 SaaS、两个云平台、两个供应商 agent 之间，A2A 的契约价值才会显现。

### 3. 任务是否需要状态

一次性问答可以直接调用模型。需要排队、进度、中间结果、补充输入、取消、失败恢复的任务更适合 A2A。

### 4. 你是否愿意维护 Agent Card

A2A 的治理从 Agent Card 开始。Card 不是文档装饰，而是运行时契约。它需要版本、技能、鉴权、输入输出模式和清晰描述。如果团队不愿维护这个契约，A2A 会变成另一种松散 API。

还要注意版本治理。A2A v1.0 已经是官方稳定版本，但许多平台文档、示例和产品仍可能保留 v0.3 风格的 `message/send`、JSON-RPC payload 或能力限制。开发时不要只看一篇博客里的代码片段，要以远程 agent 的 Agent Card、SDK 类型定义和目标平台当前文档为准。

## 企业落地时真正难的地方

很多教程会停在 `message/send`。但真实难点在下面这些地方。

### 身份：谁在调用谁

企业里不是“一个 agent 调另一个 agent”这么简单，而是“某个用户、某个组织、某个应用、某个 agent 身份，在某个授权范围内，调用另一个 agent”。Microsoft 文档会把 A2A 和 Entra、项目角色、托管身份联系起来；AWS 文档会把 A2A 和 SigV4/OAuth 放在一起。这不是偶然。

没有身份边界，A2A 就会变成高权限自动化接口。

### 授权：可以问，不代表可以做

一个销售 agent 可以问库存吗？可以查客户折扣吗？可以触发报价吗？可以发送合同吗？这些是不同权限。A2A message 本身不能替你决定授权策略，你需要在远程 agent 和平台网关里做策略判断。

### 审计：必须知道任务怎么流动

agent 间协作会制造新的责任链。一次用户请求可能经过编排 agent、财务 agent、法务 agent、CRM agent，再回到用户。如果没有 trace 和 audit log，出了错很难知道是哪一层做了决定。

### 数据最小化：不要把整段上下文扔给远程 agent

A2A 的一个好处是远程 agent 可以保持内部不透明；但调用方也应该保持输入克制。只发送完成任务所需的数据，不要把用户完整会话、内部文档或无关 PII 全塞进 message。

### 人类确认：让 agent 负责准备，让人类负责授权

高风险任务的好模式不是“agent 自动做完一切”，而是“agent 准备足够好的可审查结果”。例如：

- agent 起草采购审批建议。
- agent 标记风险项和来源。
- agent 生成机器可读 artifact。
- 人类或策略引擎确认后再执行动作。

这不是保守，而是让 agent 真正能进入生产系统的前提。

## 一个推荐的落地顺序

如果你今天要在自己的系统里试 A2A，不要从“大规模 multi-agent 平台”开始。按下面的顺序更稳：

1. 选一个独立专业任务，例如发票审查、合同摘要、供应商风险、代码审查、客服工单分类。
2. 把它做成一个 remote agent，但先不要开放所有能力。
3. 写一个非常清楚的 Agent Card，只暴露一个 skill。
4. 用内部编排 agent 读取 Card 并发送 `message/send`。
5. 先只返回结构化 artifact，不直接执行外部动作。
6. 加入鉴权、审计、速率限制、输入脱敏和人工确认。
7. 最后再考虑 registry、多 agent 路由、跨平台连接和流式任务。

这个顺序能避免一种常见失败：协议刚接上，系统就开始自动付款、自动发邮件、自动改数据库。A2A 应该先证明“委托和回传可靠”，再进入“自动执行”。

## 一个容易犯错的反模式

不要把 A2A 当成“万能 agent bus”。

如果所有任务都经过一个中心 agent，再由它随意转发给几十个远程 agent，最后没有清晰的权限、状态、artifact、错误处理和人类确认，那么这不是协议化协作，而是把微服务时代的 distributed monolith 换成了 agent 版本。

更健康的设计是：

- 每个 remote agent 有清晰边界。
- 每个 skill 有明确输入输出。
- 每次委托有 task id。
- 每个 artifact 可以被机器读取和人类审查。
- 每个高风险动作有独立确认。
- 每个失败路径可恢复。

## 结论：A2A 是企业 agent 走出单平台的开始

A2A 不会让 agent 自动变聪明，也不会替你解决 prompt、评估、权限、成本、延迟、模型选择和安全问题。它解决的是另一个更基础的问题：**当 agent 开始成为软件系统里的新型执行单元时，它们需要一种跨平台的协作语言**。

Google 推 A2A，Microsoft 和 AWS 把它接进企业平台，Salesforce、SAP、ServiceNow 把它放到业务流程里，OpenAI 和 Anthropic 则分别把 agent runtime 和 MCP 工具层做厚。把这些动作放在一起看，2026 年的主线已经很清楚：agent 时代的基础设施不会只有模型 API，它还会包括协议、身份、工具、UI、支付、审计和治理。

对开发者来说，最实用的判断是：

- 用 MCP 连接工具。
- 用 A2A 委托 agent。
- 用平台治理保护身份、权限和审计。
- 用人工确认拦住高风险动作。

如果你只记住一句话，就记这句：**A2A 不是让 agent 互相聊天，而是让 agent 在可发现、可授权、可追踪的边界上互相交付工作。**

## 资料口径

这篇写于 2026 年 5 月 27 日，按当时公开资料理解 A2A、MCP 和主要平台实现。涉及 preview、路线图和版本迁移的能力，只按公开文档口径处理，不写成已全面上线。

## 参考资料

- [Google Developers Blog: Announcing the Agent2Agent Protocol](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/)
- [Linux Foundation: Agent2Agent Protocol Project launch, 2025-06-23](https://s24.q4cdn.com/538403808/files/doc_news/Linux-Foundation-Launches-the-Agent2Agent-Protocol-Project-to-Enable-Secure-Intelligent-Communication-Between-AI-Agents-2025.pdf)
- [Linux Foundation: A2A protocol surpasses 150 organizations, 2026-04-09](https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year)
- [A2A Protocol: Announcing Version 1.0](https://a2a-protocol.org/latest/announcing-1.0/)
- [A2A Python tutorial and official docs](https://a2a-protocol.org/latest/tutorials/python/1-introduction/)
- [Google ADK with Agent2Agent Protocol](https://google.github.io/adk-docs/a2a/)
- [Google Cloud Vertex AI Agent Engine overview](https://docs.cloud.google.com/agent-builder/agent-engine/develop/overview)
- [Microsoft Copilot Studio: Connect to an agent over A2A](https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-agent-agent-to-agent)
- [Microsoft Foundry: Agent tools overview](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/tool-catalog)
- [Microsoft Foundry: Connect to an A2A agent endpoint from Foundry Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/agent-to-agent)
- [AWS Bedrock AgentCore: Deploy A2A servers](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-a2a.html)
- [AWS Machine Learning Blog: A2A support in Bedrock AgentCore Runtime](https://aws.amazon.com/blogs/machine-learning/introducing-agent-to-agent-protocol-support-in-amazon-bedrock-agentcore-runtime/)
- [Salesforce: Agent2Agent Protocol guide](https://www.salesforce.com/agentforce/ai-agents/agent2agent-protocol/)
- [Salesforce: Connected agents with AgentExchange](https://www.salesforce.com/blog/connected-agents-agentexchange/)
- [Salesforce: MuleSoft agent orchestration capabilities](https://www.salesforce.com/news/stories/mulesoft-agent-orchestration-capabilities/)
- [SAP Help Portal: Code-Based Agents, Bring Your Own Agent](https://help.sap.com/docs/joule/joule-development-guide-ba88d1ec6a1b442098863d577c19b0c0/code-based-agents-bring-your-own-agent)
- [SAP Architecture Center: A2A and MCP for interoperability](https://architecture.learning.sap.com/docs/ref-arch/ca1d2a3e/1)
- [ServiceNow: Integrating external AI agents](https://www.servicenow.com/docs/r/intelligent-experiences/external-agent-protocols.html)
- [ServiceNow and Google Cloud agent interoperability announcement](https://newsroom.servicenow.com/press-releases/details/2026/ServiceNow-and-Google-Cloud-unite-AI-agents-for-autonomous-enterprise-operations/default.aspx)
- [IBM Think: What is Agent2Agent Protocol?](https://www.ibm.com/think/topics/agent2agent-protocol)
- [IBM watsonx Orchestrate: Partner A2A agents](https://www.ibm.com/docs/en/watsonx/watson-orchestrate/base?topic=agents-partner-a2a-agent2agent)
- [IBM watsonx Orchestrate: Release notes 2025](https://www.ibm.com/docs/en/watsonx/watson-orchestrate/base?topic=releases-release-notes-2025)
- [OpenAI: New tools and features in the Responses API](https://openai.com/index/new-tools-and-features-in-the-responses-api/)
- [OpenAI API docs: Connectors and MCP servers](https://platform.openai.com/docs/guides/tools-remote-mcp?lang=javascript)
- [Anthropic: Introducing the Model Context Protocol](https://www.anthropic.com/news/model-context-protocol)
- [Anthropic: Donating MCP and establishing the Agentic AI Foundation](https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation)
