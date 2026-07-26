# Anthropic on the Eve of June: Claude Opus 4.8, Dynamic Workflows, and a Near-Trillion-Dollar Valuation

If you only look at a single piece of news, Anthropic in the past month seems to have been continuously releasing product updates, financing news and IPO signals. If you look at these news on the same timeline, it is more like completing an upgrade of the company's form: the model continues to become stronger, Claude Code continues to become a real engineering agent platform, and the capital market begins to price it as a nearly trillion-dollar infrastructure company.

In the past month, Anthropic's action density was so high that it was a bit abnormal: models, Claude Code, computing power, financing, and IPO signals appeared almost at the same time. It’s not difficult to understand each piece of news individually, but taken together, I feel like it’s a concentrated appearance of Anthropic changing from a “model company” to an “AI infrastructure company.”

When I write this, Mythos has not yet been fully released, so when it comes to unreleased capabilities, I will write separately according to "what the official has said, what the media is guessing, and what I think."

## what happened in a month

Anthropic’s action density has been very high in the past month.

**On May 6, 2026**, Anthropic announced an increase in the usage quota of Claude Code and disclosed its cooperation with SpaceX’s Colossus 1 computing power. Claude Code's 5-hour rate limits are doubled for Pro, Max, Team, and seat-based Enterprise users, the Pro/Max peak period limit reduction is cancelled, and Opus API rate limits are also increased. Anthropic also stated that the new computing power capacity exceeds 300MW and more than 220,000 NVIDIA GPUs.

**On May 22, 2026**, Anthropic released the initial update of Project Glasswing, revealing that approximately 50 partners used Claude Mythos Preview to discover more than 10,000 high- or critical-severity vulnerabilities. This update puts Mythos in a critical position: it's not a normal product warm-up, but a demonstration of Anthropic's first controlled safety studies on a high-capacity model.

**May 26, 2026**, Claude officially releases Code w/ Claude London 2026 Review. Official and verifiable information includes Managed Agents self-hosted sandboxes public beta, MCP tunnels research preview, and demonstrations around Claude Code and Claude Platform from teams such as Spotify, Base44, Legora, Amplitude, Clay, Rogo, and others. Regarding more specific cases and figures at the conference such as HSBC, Snowflake Snowpilot, Cloudflare workflows, etc., it is still recommended to review the recording or transcript before writing to confirm the facts.

**On May 28, 2026**, Anthropic released Claude Opus 4.8. It's not a single model news, as the same day also comes with multiple product layer updates: Claude Code dynamic workflows, effort control in claude.ai and Cowork, Messages API support for system entries in messages arrays, and the cheaper Opus 4.8 fast mode. In other words, models, agent orchestration, inference intensity control, developer interfaces, and cost layers are upgraded simultaneously.

**On May 28, 2026**, Anthropic announced the completion of Series H financing. The official caliber is US$65 billion in financing, with a post-money valuation of US$965 billion. This valuation is just one step away from a trillion dollars.

**June 1, 2026**, Anthropic announced that it had confidentially submitted a draft Form S-1 to the U.S. SEC in preparation for a potential IPO. The company also emphasized that the number of shares to be issued and the price range have not yet been determined, and whether the IPO proceeds still depends on SEC review, market and other conditions.

Taken together, these news are not about “another AI company releasing a stronger model.” They are more like illustrating that Anthropic is connecting cutting-edge models, development tools, enterprise customers, computing power supply chains, security governance and capital market narratives into a system.

## Claude Opus 4.8: Not only good at writing code

Claude Opus 4.8 is the new Opus class model after Opus 4.7. Officially, it offers improvements in coding, agentic skills, reasoning, and practical knowledge work tasks, and is available at the same regular price as Opus 4.7. The API model name is `claude-opus-4-8`, and the `opus` alias in Claude Code will now resolve to Opus 4.8 on the Anthropic API. The regular API price remains unchanged, while fast mode is said by Anthropic to be 2.5 times faster and three times cheaper than the previous Opus fast mode.

The Chinese community will summarize this as "Opus 4.8 dominates the list." This statement is powerful, but it would be better to be more precise.

Judging from the official system card and release page, Opus 4.8 is very strong in engineering agent-related evaluations. For example, SWE-bench Pro, SWE-bench Verified, SWE-bench Multilingual, SWE-bench Multimodal, Terminal-Bench 2.1, BrowseComp, OSWorld-Verified, etc. all show its improvement over Opus 4.7. Anthropic also emphasized that in Claude Code, Opus 4.8 is better at asking the right questions, raising objections when plans are unreliable, and building confidence before taking action in complex multi-service exploration. Early testers on the official release page also mentioned Super-Agent benchmark, CursorBench, browser-agent, legal agent, financial-document workflows and other scenarios. These cases all point to the same thing: the strength of Opus 4.8 is not "more beautiful answers to single questions", but the ability to complete long-term, tool-based work that requires citing evidence.

This is where it deserves the most attention. The real difficulty of a programming agent is not to write a certain function, but to maintain judgment in long tasks: when to change, when to ask, when to roll back, and when to admit insufficient evidence. It is this “long-term engineering collaboration capability” that the Opus 4.8 narrative focuses on.

But it is not unconditionally first in all dimensions. In the official system card, Opus 4.8 does not completely crush Opus 4.7 in academic reasoning indicators such as GPQA Diamond. Therefore, a more reliable way to write "dominating the list" is: ** In the evaluation of engineering agent, code modification, browsing agent, computer use and professional workflow, which are closer to real work, Opus 4.8 is already in the first echelon, and even leads the previous generation model in many indicators. **

## “0.00% deception”: What really matters is the boundaries of honesty

Another eye-catching aspect of Opus 4.8 is Anthropic’s emphasis on honesty.

On the release page, Anthropic writes that Opus 4.8 misses about four times less bugs in its own code than Opus 4.7 in some reviews. The system card also states that in a review of "misreporting flawed results", Opus 4.8 is Anthropic's first model to achieve a 0% bad behavior rate. On the Internet, this type of information is compressed into "0.00% deception level", which is understandable, but cannot be over-generalized.

A more accurate understanding is: Anthropic has removed many reviews in the system card related to honesty, misleading, assisting abuse, and user deception. Opus 4.8 achieved very low or even 0 bad behavior rates on some of these specific slices. This shows that it is less likely to falsely report progress, cover up failures, and package uncertainty into certain conclusions under specific evaluation settings.

It does not mean that the model will never cheat in all real-life scenarios, nor does it mean that the problems of prompt injection, evaluation awareness, and long-range agent loss have disappeared. On the contrary, Anthropic's system card is worth reading precisely because it spells out these boundaries: models are tested for honesty, tested for assessing consciousness, and tested for admitting not knowing under pressure.

For developers, this means more than a nice security slogan. What we really need is not a model that is “always right,” but a model that is more willing to expose evidence, acknowledge uncertainty, and leave traces of inspection when it makes a mistake. Opus 4.8's progress in this direction may be closer to actual productivity than some benchmark numbers.

## Claude Code dynamic workflows: from chat agent to project orchestration

The most significant recent update of Claude Code is **dynamic workflows**.

In the past, when we used Claude Code, we often let it explore, modify, test, and modify again in a conversation. This experience is already very powerful, but large tasks still have three pain points: the context will expand, tasks are easy to miss when decomposing tasks, and the process is difficult to reproduce.

The idea of ​​Dynamic workflows is to advance Claude Code from "a smart assistant in a single conversation" to "a project orchestrator that can write and execute workflow scripts." The official document defines it very directly: workflow is a JavaScript program written by Claude, which can schedule dozens to hundreds of subagents in a session. Intermediate results are saved in script variables instead of being shoved entirely into the chat context; the UI remains responsive and users can pause, resume, stop, restart, and save the workflow.

This means that Claude Code can split a large task into multiple parallel executions and then put the results back together.

The official examples are very representative. The Bun team uses dynamic workflows to handle large-scale migration from Zig to Rust. The workflow will identify the parts that need to be migrated, refactor in parallel, run tests, and then correct itself based on the failure results. Another example is backend codebase auditing: the workflow first sends subagents to search for code patterns and affected files, then assigns agents to implement modifications, and finally verifies with testing and code review.

The breakthrough of this kind of capability is not "whether you can write a lot of code at once", but that it makes agent development more like a reusable pipeline. Migration, auditing, reconstruction, cross-file repair, long-term research, these tasks cannot be solved steadily with one prompt. Dynamic workflows add more explicit process structure, parallelism and review mechanisms to them.

## How to use dynamic workflows

The usage path in the official documentation is roughly as follows:

First, upgrade Claude Code to v2.1.154 or newer. Dynamic workflows is currently in research preview. Max, Team, Enterprise and API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry and other channels have different availability; Pro users need to turn on the Dynamic workflows option of `/config`. Because it will start a large number of subagents in parallel, token and rate consumption will be significantly higher than ordinary dialogue tasks.

Second, you can use the word workflow directly in the prompt word, such as:

```text
Run a workflow to audit every API route for missing auth checks, then propose minimal fixes.
```

Claude will determine whether the task fits the workflow. If appropriate, it generates a plan, then generates a JavaScript workflow, runs the subagent, and aggregates the results.

Third, you can use `/workflows` to view running processes, token usage, pause/resume/stop, and save processes with reuse value. The saved workflow will enter `.claude/workflows/` or `~/.claude/workflows/` and can be called later like a command.

Fourth, the official also provides `/effort ultracode`. It will set Claude Code's reasoning effort to `xhigh` and let Claude automatically plan dynamic workflows in substantive tasks. In other words, if you don't want to judge "whether this is the workflow" every time, you can let Claude Code make this decision by itself under higher inference intensity. The tasks that are more suitable for it are cross-service migration, full warehouse security audit, large-scale refactoring, long-term asynchronous research and repairs that require repeated testing, rather than one-time small file modifications.

My judgment on this feature is: it is on the same line as Skills at the beginning of the year, but it is a big step forward. Skills allows models to obtain reusable capability packages; dynamic workflows allow models to write complex work into processes that can be run, paused, saved, and reusable. The former is like putting experience into a tool box, and the latter is like putting the tool box into a construction team.

## effort control, ultrathink and ultracode

When Opus 4.8 was released, Anthropic also pushed effort control to a more prominent position.

In the model configuration of Claude Code, `effort` controls the strength of adaptive reasoning. Opus 4.8 supports `low`, `medium`, `high`, `xhigh` and `max`. The default is `high`. A higher effort will allow the model to spend more tokens for deeper reasoning, which is suitable for complex repairs, architecture analysis, and long-term asynchronous tasks; a lower effort will respond faster and save more credit.

There are two confusing words here.

`ultrathink` is a one-time keyword. You write `ultrathink` in the prompt, and Claude will think more deeply in this round, but will not change the API effort level sent to the model.

`ultracode` is a session-level setting in Claude Code. You execute:

```text
/effort ultracode
```

Afterwards, it will set the reasoning effort to `xhigh` and let Claude automatically determine when dynamic workflow should be generated. It is suitable for highly complex tasks such as code base migration, full warehouse security audit, multi-module reconstruction, and cross-service debugging.

But higher effort is not always better. The official also reminded that `max` will consume more tokens and may cause a decrease in marginal income or overthinking. My suggestion is: use the default or medium effort for small daily changes; use `xhigh` or `ultracode` for high-risk repairs, long-distance migrations, and tasks that require multiple rounds of verification.

## Usage limit increase: This is not a welfare, it is the infrastructure of the agency era

The Claude Code quota increase looks like a subscription benefit update, but it actually has a deeper meaning.

Agency development is very demanding. A real Claude Code task is often not a question and answer, but exploring the warehouse, reading files, writing code, running tests, observing failures, and then fixing them. As effort increases, token consumption will continue to rise. Without higher rate limits, dynamic workflows and the long-range capabilities of Opus 4.8 are unlikely to become a daily experience.

Therefore, the quota increase on May 6 is critical. Anthropic is doubling Claude Code’s 5-hour rate limits for multiple subscription tiers, canceling Pro/Max peak hour limit reductions, and increasing Opus API rate limits. This is not simply "giving users more times", but laying the groundwork for longer, deeper, and more automated agent workflows.

In the same official announcement, Anthropic also disclosed the SpaceX Colossus 1 computing power cooperation. Over 300MW of capacity across 220,000+ NVIDIA GPUs to improve Claude Pro, Claude Max, and API availability. Here we can see a business fact: to turn model capabilities into product experience, it will ultimately fall on power, computer rooms, GPUs, networks, cloud cooperation, and capital expenditures.

That's why Anthropic's valuation narrative increasingly resembles that of an infrastructure company rather than just a model lab.

## Mythos, Project Glasswing, and June Expectations

Another point that users are most concerned about is Claude Mythos.

As of June 2, 2026, Claude Mythos has not been publicly released to all users. The official more cautious statement is: In Project Glasswing, a small number of organizations are using Claude Mythos Preview to do cybersecurity work; this capability level model requires stronger cyber safeguards, and Anthropic expects to bring Mythos-class models to all customers "in the coming weeks".

If we understand it in terms of "coming weeks" on May 28, the outside world will naturally push the window to June. But this is still an expectation, not a confirmed release date.

Project Glasswing also deserves attention in its own right. Anthropic defines it as a controlled preview and security research program for high-capability models, inviting outside experts and organizations to test cutting-edge capabilities. The initial update on May 22 gave a more concrete picture: about 50 partners found more than 10,000 high- or critical-severity vulnerabilities using Mythos Preview; Cloudflare found 2,000 bugs in the critical path system, 400 of which were high/critical; Mozilla fixed 271 vulnerabilities in the Firefox 150 test; Anthropic itself scanned more than 1,000 open source projects and conducted an external review of a number of high-risk findings. These numbers are strong, but again, there are bounds: discovering vulnerabilities rather than fixing them, the new bottleneck is becoming verification, disclosure, patching, and maintainer capacity.

This reflects a typical approach of Anthropic: when model capabilities enter a higher risk range, security testing, external red teams, and protection mechanisms are put first instead of full release first and then remediation.

This makes the product cadence seem more restrained, but also gives a stronger explanation for Anthropic's corporate trust. For many enterprises, governments, and professional service customers, "dare to put models into critical processes" depends not only on how smart the models are, but also on whether the supplier is willing to openly evaluate, acknowledge boundaries, and design protections.

## Series H Financing and S-1: Signals from Capital Markets

On May 28, Anthropic announced a US$65 billion Series H round of financing, with a post-money valuation of US$965 billion. Lead investors include Altimeter Capital, Dragoneer, Greenoaks and Sequoia Capital, with participation from Google, Salesforce Ventures, Lightspeed, ICONIQ, Fidelity Management & Research Company, Jane Street, QIA, Bessemer, Thrive Capital, Menlo Ventures and others.

There's another number worth perusing in the same announcement: Anthropic said its run-rate revenue had surpassed $47 billion in early May 2026.

This explains why capital markets are willing to give valuations close to trillions of dollars. It is not just betting that "models will be smarter", but that Anthropic has transformed model capabilities into a product system that is chargeable, scalable, and accessible to enterprise budgets.

Another look at the June 1 confidential S-1. Anthropic has filed a draft registration statement with the SEC in preparation for its proposed IPO. The number of shares and price range have not yet been determined, and whether the IPO takes place depends on review and market conditions. But the move itself illustrates that Anthropic is moving from a private cutting-edge lab to a public market narrative.

An AI company approaching a trillion-dollar valuation, preparing for an IPO, and possessing high-growth revenue, enterprise adoption, a developer platform, and a security brand will change the financing and competitive structure of the entire industry.

## Why the business community wants to trust Anthropic

I think the business community’s recognition of Anthropic is not just because of its strong technology.

Technical barriers are of course important. The capabilities of Opus 4.8, the experience of Claude Code, and the expectations of Mythos all show that Anthropic is still leading the way in cutting-edge models and agent products. But if you only look at technology, it's easy to misjudge this company.

Anthropic really starts to become difficult to copy because it has several layers of barriers stacked on top of each other.

The first level is product iteration. Claude Code has grown from a programming assistant into an agent platform for real engineering tasks. Skills, subagents, effort control, dynamic workflows, Managed Agents, MCP ecosystem, these updates are pushing the "chatting model" to the "system that performs work".

The second layer is corporate trust. Legal, financial, software, infrastructure, and government-related workflows are all slowly accepting Claude. In the official review of Code w/ Claude London, the most certain releases are Managed Agents self-hosted sandboxes and MCP tunnels: the former allows the tool execution environment to run on enterprise-controlled infrastructure or hosting providers, and the latter allows agents to access MCP servers in private networks without exposing internal services to the public network. The official page also mentions that teams such as Spotify, Base44, Legora, Amplitude, Clay, Rogo, etc. are building around Claude Code and Claude Platform. As for more detailed venue materials such as HSBC Java / Cobol workflow, Snowflake Snowpilot, 2,000 engineers, 30% early productivity gains, and Cloudflare workflows, the public webpage text also needs to be recorded or transcript reviewed; treating them as "enterprise cases to be reviewed" is more stable than directly writing them as verified official facts.

The third layer is the computing power supply chain. Anthropic can get SpaceX Colossus 1, and can also form complex cooperation with Google, Amazon, Microsoft, NVIDIA, Broadcom, Fluidstack, etc. The future competition among cutting-edge AI companies will not only be about whose models are smarter, but also about who can continue to get power, chips, cloud capacity and data centers.

The fourth layer is the security governance brand. Anthropic has always made safety part of the company narrative. System cards, Responsible Scaling Policy, Project Glasswing, and public statements around the boundaries of Department of War cooperation have given it a certain "credible but not blindly aggressive" image among enterprise customers and regulatory contexts.

Together, these four tiers are more valuable than a single model release. They explain why Anthropic, even after the Claude Code source code leak controversy, the market did not simply think that its moat had been wiped out.

## Personal opinion: Anthropic’s moat is not just a few pieces of source code

Anthropic is a company that never ceases to amaze me.

Compared with other AI technology companies, its products change very frequently, and many updates are not simply chasing the model list, but promoting changes in development paradigms. From Skills at the beginning of the year to dynamic workflows now, Anthropic engineers have been working in the same direction: making development more and more convenient, making individuals more productive, and allowing AI to change from "answering questions" to "taking over a real job."

When the Claude Code source code was leaked in early April, many people felt that the company's most important technical barrier had been broken. Looking back now, this judgment was too light. Claude Code is still the leader among programming agents today, which made me understand Anthropic again.

It did not reach this position by relying on some mysterious source code, some hidden prompt, or some repo that others cannot see. The real moat is the concept of continuous innovation, rigorous and scientific evaluation habits, and the repeated polishing of product details to the level of execution that developers are willing to use every day. The leak of Claude Code did not make it lose its position, but showed that its advantage is not in a single point of secret, but in organizational capabilities.

I also admire its insistence on safety responsibility. Mythos has not yet been released on a large scale, and Anthropic first put Project Glasswing out to allow high-capability models to enter controlled testing; during the Department of War controversy, Dario Amodei publicly stated that Anthropic could not accept the requirement to remove the two safeguards of mass domestic surveillance and fully autonomous weapons. No matter how you view the relationship between AI and national security, this sense of boundaries deserves respect.

Of course, Dario also often talks about employment anxiety, AI replacement, and the reconstruction of human jobs in front of the media. These words should not be taken literally by us. They are based on reality and have commercial rationality: emphasizing risks will push enterprises to purchase earlier, deploy earlier, and transform earlier. As readers and users, we must distinguish for ourselves which ones are risk reminders and which ones are business narratives.

But overall, I'm still looking forward to more surprises from Anthropic. Not because it is always correct, but because it has been advancing AI from model capabilities to development paradigms, from tools to organizational capabilities, and from personal efficiency to enterprise infrastructure.

That's why I think it makes sense that Anthropic is one of the fastest-growing companies by market cap.

## Data caliber

This was written on or about June 2, 2026. I will treat the parts involving Mythos, financing, IPO and security evaluation separately according to official announcements, media reports and system card calibers; undisclosed capabilities will not be written as published facts.

## Reference sources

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
