# A2A Protocol Tutorial: From Agent Cards to Cross-Company Multi-Agent Collaboration

What attracts me most about A2A is not that “many agents can chat”, but that it provides a cleaner boundary for cross-system delegation tasks in the enterprise.

A purchasing assistant should not directly have all the permissions of the financial system, and a customer service agent should not know the internal prompts of the back-end inventory agent. A2A wants to solve this type of problem: how to discover capabilities, delegate tasks, and exchange status between agents without fully exposing the internal tool chain and private context.

## Give a judgment first

A2A is most easily misunderstood as an agreement that “allows many agents to chat in a group”. This statement is too loose.

A more accurate statement is: **A2A is a protocol layer that allows agents to discover each other's capabilities, delegate tasks, exchange status, and return results**. It is concerned with "how one agent delegates work to another agent and gets the result without exposing internal prompts, memories, tool implementations, and private systems."

This is not on the same level as MCP. MCP is more like a connection protocol for agents to access tools, files, databases, business APIs, and context resources; A2A is more like a collaboration agreement between agents. In an enterprise-level agent system, the two often appear at the same time: the orchestration agent finds a remote financial agent through A2A, and the financial agent then adjusts the ERP, invoice system and knowledge base through MCP.

![A2A and MCP collaboration layering](/images/blog/a2a-protocol-agent-interoperability/architecture-labeled-en.svg)

## Why A2A will matter in 2026

Google released the Agent2Agent Protocol on 2025-04-09. It was initially described as an open protocol with the goal of allowing AI agents in different frameworks, different vendors, and different enterprise boundaries to interoperate. On 2025-06-23, the Linux Foundation announced the launch of the Agent2Agent project. A2A has changed from a protocol initiated by Google to an open project under the Linux Foundation. As of 2026-04-09, the Linux Foundation announced that the A2A project has been supported by more than 150 organizations on its first anniversary, and has deep integration on platforms such as Google, Microsoft, and AWS.

This timeline is important. From 2023 to 2024, the industry will be more focused on solving "how models call tools." Therefore, Anthropic promotes MCP, and products such as OpenAI, Google, Microsoft, Cursor, and Claude Code have begun to support MCP or similar tool interfaces. But by 2025 to 2026, the problem has changed: enterprises already have multiple agents, growing in Copilot, Gemini, Agentforce, Joule, ServiceNow, internal platforms or open source frameworks. The biggest friction at this time is not "whether an API can be adjusted", but "whether an agent in one system can hand over tasks to an agent in another system."

Without A2A, teams typically fall back on three practices:

1. Each two agents write a private HTTP API.
2. Pull all agents into the same vendor platform.
3. Let one master orchestrator take over all tools and data directly.

The first will become integration hell, the second will create platform lock-in, and the third will push permissions, auditing, and context boundaries onto a giant central node. Herein lies the value of A2A: it does not promise to solve all agent engineering problems, but it gives a standard language for "cross-boundary delegation of tasks."

A closer timeline shows why this agreement suddenly became important:

|date|event|How should we understand|
| --- | --- | --- |
| 2024-11-25 |Anthropic releases Model Context Protocol (MCP).|This first standardizes the agent's layer of connectivity to tools, data sources, and context resources.|
| 2025-04-09 |Google released the Agent2Agent Protocol and said that more than 50 technology partners and service providers participated.|A2A has been placed from the beginning on agent interoperability, not single SDK functionality.|
| 2025-06-23 |The Linux Foundation announces acceptance of A2A project.|A2A enters the foundation governance context from a Google-initiated agreement.|
| 2026-04-09 |The Linux Foundation says A2A has surpassed 150 supporting organizations and is on major cloud platforms such as Google, Microsoft, and AWS.|This is an official adoption statement, but it does not mean that every vendor has implemented it in the same version and at the same maturity level.|
|Before and after 2026-04-09|A2A officially released v1.0, calling it stable and production-ready.|The protocol ontology has entered a stable stage; product implementation still requires looking at the preview, v0.3, non-GA, text-only and other boundaries in the document one by one.|

## Minimal mental model of A2A

There are two roles in an A2A process:

|Role|what it does|analogy|
| --- | --- | --- |
| Client Agent |Initiate tasks, select remote agents, send messages, process status and results|Project manager or upstream services|
| Remote Agent |Expose Agent Card, receive tasks, perform work, return status and artifacts|Specialty contractors or downstream services|

The core object of the protocol can be understood like this:

|object|effect|What should you pay attention to when implementing|
| --- | --- | --- |
| Agent Card |The public capability business card of the remote agent, usually placed in `/.well-known/agent-card.json`|Don’t write it as a marketing page, but clearly describe the endpoints, skills, input and output modes, authentication methods and versions.|
| Skill |Ability units in Agent Card|Name it with a business action, such as `invoice_review`, don’t just write “chat”|
| Message |A conversation or task input|Contains role, message id and parts|
| Part |Content fragment in Message|Can be text, structured JSON, file reference, etc.|
| Task |A traceable job|Suitable for long tasks, asynchronous tasks, and tasks requiring intermediate states|
| Artifact |Results produced by the remote agent|Preferably machine-readable, such as JSON, table, file, or report with sources|

Note the design focus here: **Remote agents do not need to expose their own system prompt words, internal tool chains, and private memories to the caller**. The caller only knows what it can do, how to send tasks, what permissions are required, and what form of results will be returned.

## Use an invoice review agent to explain the minimum process

Suppose you work as a purchasing assistant in a company. It can talk to users on its own, but it doesn't understand financial rules. The finance team already has an "invoice review agent" that can determine whether the invoice fields are complete, whether the supplier is on the whitelist, and whether the amount exceeds the approval threshold. You don't want the purchasing assistant to have direct access to the financial database, nor do you want the financial agent to be plugged into the purchasing system. This is a typical A2A scenario.

### Step 1: Release the Agent Card to the remote agent

The following is a simplified version, not a complete schema:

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

This card answers four questions:

1. Who are you.
2. What will you do.
3. How do I call you.
4. What identity and format do I need to call you with.

If an agent cannot even write the Agent Card clearly, it is not suitable for opening to other agents. The first governance threshold of A2A is not model capability, but service contract.

### Step 2: Arrange agent to read and filter Agent Card

The Procurement Assistant can fix the Agent Card address of the financial agent in the configuration, or search it through the enterprise's internal registry. After reading, it should not send all tasks directly, but decide whether to delegate based on skill, input mode, permissions and business context.

A very practical rule is: **A2A delegation should occur where "the downstream agent has independent professional capabilities or independent authority boundaries". If you're just calling a deterministic API, it's usually clearer to call it with MCP, OpenAPI, or a normal tool.

### Step 3: Send message/send

A minimal request could look like this:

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

The focus here is not what the JSON looks like, but the semantic boundaries: the procurement assistant does not say "open database table X, run SQL Y", but hands the business tasks to the financial agent. The financial agent decides how to complete the work using MCP, internal API, rules engine or manual approval system.

### Step 4: Handling status, streaming returns and results

Short tasks can be returned synchronously. Long tasks should have task id, status and artifact. In real enterprise scenarios, you will also encounter several states:

|state|Typical meaning|What should the caller do?|
| --- | --- | --- |
| working |The remote agent is still processing|Show progress or continue waiting|
| input-required |Requires user or upstream supplementary information|Put the question back to the user, don’t guess|
| completed |Mission accomplished|Read the artifact and proceed to the next step|
| failed |Execution failed|Logging errors, demoting or transferring to manual|
| canceled |Task canceled|Release context and UI state|

For tasks that require real-time progress, A2A supports streaming returns. Its product is of great significance: the upstream agent can bring back to the user status such as "the remote agent is checking the supplier, checking the tax number, and waiting for the rule engine to return", instead of letting the user face a black box waiting box.

### Step 5: Put human validation before high-risk actions

A2A allows agents to delegate tasks, but it should not allow agents to directly complete high-risk actions without governance. There should be clear confirmation points for automatic invoice approval, refunds, shipments, contract sending, permission changes, and customer notifications.

A feasible boundary is:

- Querying, drafting, comparing, and generating reports can be automated.
- Modification of records, submission for approval, payment, deletion of data, and external sending must be done with permission checks.
- Large-scale, compliance, customer impact, and identity-sensitive actions require human confirmation or policy engine confirmation.

This is why when A2A enters enterprise platforms, it always appears together with identity, auditing, content security, network isolation, and key management. The protocol itself is just a common language, and the production system also needs guardrails.

## How do A2A and MCP divide their labor?

The shortest distinction is:

|question|More like A2A|More like MCP|
| --- | --- | --- |
|“Which agent can handle this task?”|yes|no|
|"Leave this job to another agent."|yes|no|
|“Call databases, files, SaaS, business APIs.”|no|yes|
|"Give models access to tool lists and contextual resources."|no|yes|
|“Delegate tasks across companies, platforms, and teams.”|yes|Possibly as a downstream tool layer|
|“Connect GitHub, Slack, Drive, and ERP within one agent.”|Usually not|yes|

So don’t ask “Will A2A replace MCP?” A better question is: **Is your boundary the agent boundary or the tool boundary? **

If you just want an agent to read the database, MCP is sufficient. If you want the sales agent to hand over "credit risk assessment" to the risk control agent, and the risk control agent has its own model, rules, database and approval process behind it, then A2A is more suitable.

## Current practices of major AI technology companies

As of 2026-05-27, the pattern shown by public information is roughly: Google, Microsoft, and AWS put A2A into the cloud and agent platforms; Salesforce, SAP, ServiceNow, and IBM mainly access from enterprise business processes and orchestration platforms; OpenAI and Anthropic are more obviously focused on the MCP, Agents SDK, skills, and agent runtime layers.

|company|Current practice|my judgment|
| --- | --- | --- |
| Google |Initiated A2A and later donated it to the Linux Foundation; ADK documentation provides A2A integration; Vertex AI Agent Engine / Agent Builder information puts A2A into the agent development route|Google wants to make A2A a common layer for cross-platform agent interoperability, and at the same time make cloud capabilities such as Gemini, ADK, Agentspace, and Cloud Run a path to implementation.|
| Microsoft |Copilot Studio supports connecting to external A2A agent; Foundry Agent Service also has A2A tool / endpoint path, but Foundry documentation marks this capability as preview|Microsoft's approach is very corporate: A2A is not a show-off protocol, but a connector for Copilot/Foundry to orchestrate external agents; the maturity level needs to be distinguished between Copilot Studio documents and Foundry preview documents.|
| AWS |Bedrock AgentCore Runtime supports the deployment of A2A servers, retains protocol features such as Agent Card and JSON-RPC, and adds SigV4/OAuth and expansion capabilities.|AWS packages A2A into the runtime and security proxy layer. The key point is that "any framework, any model, and any protocol can run on AWS"|
| Salesforce |The Agentforce page explains A2A as an agent interoperability standard; the AgentExchange and MuleSoft materials put MCP/A2A into the agent connection, orchestration, and governance narrative|Salesforce’s direction is to enable agents in CRM, industry processes, and MuleSoft connection layers to collaborate with external agents, but market education, ecological statements, and specific product availability must be written separately.|
| SAP |Joule's code-based / bring-your-own-agent documentation mentions sending requests according to A2A `message/send`; SAP Architecture Center explicitly puts A2A and MCP into the Joule/BTP interoperability narrative, and also states that Agent Gateway still has non-GA and transition boundaries|SAP focuses on ERP and business semantics, and A2A here is like a delegation bridge between Joule and external professional agents; the current available scope is handled according to the version and capability restrictions in the SAP documentation|
| ServiceNow |AI Agent Studio supports integrating external agents with A2A, and the documentation states A2A v0.3; the announcement with Google Cloud puts A2A, A2UI, and MCP in the same enterprise interoperability framework.|The core asset of ServiceNow is the "system of action", so it will incorporate both A2A and MCP into the governed action layer; but the differences between v0.3 and v1.0 cannot be omitted|
| IBM |IBM Think explains A2A concepts; Watsonx Orchestrate documentation and release notes external/partner A2A agents, 0.3.0 support and earlier version deprecation information have appeared|IBM is not just about concept education, it has also put A2A into the collaborative agent path of watsonx Orchestrate; it also needs to indicate the current version boundary.|
| OpenAI |The official focus is on agent runtime capabilities such as Responses API, Agents SDK, remote MCP, handoffs, tracing, etc.; public information does not list A2A as the main product layer.|OpenAI is not anti-A2A, but first thickens the layer of "how the model uses tools, how to run the agent, and how to track the process"|
| Anthropic |MCP will be launched in 2024 and donated to Agentic AI Foundation in 2025; Claude’s ecosystem will revolve around MCP connectors, Tool Search, Programmatic Tool Calling, and Agent Skills|Anthropic's standardization focus is on the tool and context layers. What it solves is how agents connect to the outside world, rather than how all agents delegate to each other.|

The most common misreading of this table is that "support A2A" is regarded as a binary state. In reality, it has at least six meanings: it can be used as an A2A client to call a remote agent; it can expose its own agent as an A2A server; it can host the A2A server at runtime; it can use the A2A endpoint as a tool; it can discover the A2A agent in the market or registry; or it can just publish an explainer and ecological statement. When formally evaluating a supplier, you should ask questions one by one.

The industry signal behind this table is: **A2A’s competitive focus is not model capabilities, but platform boundaries**. Whoever defines discovery, identity, permissions, auditing, payments, UI and business semantics between agents will control the connectivity layer of the next generation of enterprise software.

## When should developers use A2A?

I suggest using these four questions to judge:

### 1. Is the downstream an “agent with autonomous workflow”?

If the downstream is just an API, such as "query order status", don't force A2A. Ordinary HTTP, OpenAPI, and MCP tools are all simpler.

A2A only starts to make sense if the downstream can plan, inquire, call multiple tools, and generate artifacts on its own.

### 2. Do the upstream and downstream belong to different teams, platforms or companies?

The advantages of A2A are greatest at the borders. Two functions within a team do not require A2A; only between two departments, two SaaS, two cloud platforms, and two supplier agents can the value of the A2A contract become apparent.

### 3. Does the task require status?

One-time questions and answers can directly call the model. Tasks that require queuing, progress, intermediate results, supplementary input, cancellation, and failure recovery are more suitable for A2A.

### 4. Are you willing to maintain the Agent Card?

The governance of A2A starts with Agent Card. Card is not a document decoration, but a runtime contract. It requires versions, skills, authentication, input and output schemas, and clear descriptions. If the team is unwilling to maintain this contract, A2A will become another loose API.

Also pay attention to version management. A2A v1.0 is already an official stable release, but many platform documentation, samples, and products may still retain v0.3-style `message/send`, JSON-RPC payloads, or capability limitations. When developing, don't just read the code snippets in a blog. You should refer to the remote agent's Agent Card, SDK type definition, and the current documentation of the target platform.

## The real difficulty when launching a business

Many tutorials will stop at `message/send`. But the real difficulty lies in the following places.

### Identity: who is calling whom

In the enterprise, it is not as simple as "one agent calls another agent", but "a certain user, a certain organization, a certain application, a certain agent identity, within a certain authorization scope, calls another agent." Microsoft documentation ties A2A to Entra, project roles, and managed identities; AWS documentation ties A2A to SigV4/OAuth. This is no accident.

Without identity boundaries, A2A becomes a high-privilege automation interface.

### Authorization: You can ask, but it doesn’t mean you can do it

Can a sales agent inquire about inventory? Can I check customer discounts? Can a quote be triggered? Can I send a contract? These are different permissions. The A2A message itself cannot determine the authorization policy for you. You need to make policy judgments in the remote agent and platform gateway.

### Audit: Must know how tasks flow

Collaboration between agents will create new chains of responsibility. A user request may pass through the orchestration agent, financial agent, legal agent, CRM agent, and then return to the user. Without trace and audit log, it is difficult to know which layer made the decision when something went wrong.

### Data minimization: don’t throw the entire context to the remote agent

One benefit of A2A is that the remote agent can remain internally opaque; but the caller should also maintain input restraint. Only send the data needed to complete the task; don’t cram the user’s entire session, internal documents, or irrelevant PII into the message.

### Human confirmation: let the agent be responsible for preparation and the human responsible for authorization

A good model for high-risk tasks is not "the agent does everything automatically" but "the agent prepares good enough auditable results." For example:

- agent drafts procurement approval proposals.
- agent flags risk items and sources.
- The agent generates machine-readable artifacts.
- Human or policy engine confirms before executing the action.

This is not conservative, but a prerequisite for the agent to truly enter the production system.

## A recommended landing sequence

If you're trying A2A on your system today, don't start with a "large-scale multi-agent platform." It is more stable in the following order:

1. Choose a stand-alone specialty task such as invoice review, contract summary, vendor risk, code review, customer service ticket triage.
2. Make it a remote agent, but don't open all capabilities yet.
3. Write a very clear Agent Card that exposes only one skill.
4. Use the internal orchestration agent to read the Card and send `message/send`.
5. First, only structured artifacts are returned and no external actions are directly performed.
6. Add authentication, auditing, rate limiting, input masking and manual confirmation.
7. Finally, consider registries, multi-agent routing, cross-platform connections, and streaming tasks.

This sequence can avoid a common failure: as soon as the agreement is connected, the system starts automatic payments, automatic emails, and automatic database changes. A2A should first prove that "delegation and callback are reliable" before entering "automatic execution".

## A fallible anti-pattern

Don’t think of A2A as a “universal agent bus.”

If all tasks go through a central agent, and then it is forwarded to dozens of remote agents at will, and in the end there are no clear permissions, status, artifacts, error handling, and human confirmation, then this is not protocol-based collaboration, but replacing the distributed monolith in the microservice era with an agent version.

A healthier design is:

- Each remote agent has clear boundaries.
- Each skill has clear inputs and outputs.
- Each delegation has a task id.
- Each artifact can be read by machines and reviewed by humans.
- Each high-risk action has independent confirmation.
- Each failed path is recoverable.

## Conclusion: A2A is the beginning of enterprise agents moving beyond a single platform

A2A will not make the agent automatically smart, nor will it solve prompt, evaluation, permissions, cost, latency, model selection, and security issues for you. It solves another more fundamental problem: **When agents begin to become new execution units in software systems, they need a cross-platform collaboration language**.

Google promotes A2A, Microsoft and AWS integrate it into enterprise platforms, Salesforce, SAP, and ServiceNow integrate it into business processes, and OpenAI and Anthropic thicken the agent runtime and MCP tool layers respectively. Looking at these actions together, the main line in 2026 is already clear: the infrastructure in the agent era will not only include model APIs, but will also include protocols, identities, tools, UIs, payments, audits, and governance.

For developers, the most practical judgment is:

- Connect tool with MCP.
- Delegate agents with A2A.
- Protect identities, permissions, and auditing with platform governance.
- Stop high-risk actions with manual confirmation.

If you only remember one sentence, remember this sentence: **A2A does not allow agents to chat with each other, but allows agents to deliver work to each other on discoverable, authorizable, and traceable boundaries. **

## Data caliber

This article was written on May 27, 2026, and is based on the public information at the time to understand A2A, MCP and major platform implementations. Capabilities involving preview, roadmap and version migration are only handled according to the standards of public documents and are not written as fully online.

## References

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
