# Agent Workflow Explained: From Fixed SOPs to Dynamic Orchestration

When I read Thariq Shihipar's dynamic workflows article, what really stuck with me was not that Claude Code added another feature, but that it made clear a long-standing problem in the agent project: complex tasks cannot always be piled in the chat context.

When an agent needs to search, split, execute, verify, and summarize at the same time, the question is no longer "how to write prompts better", but "who will save the state, who will schedule branches, and who will judge when to stop." This is where workflow really matters.

Therefore, I will not repeat this article step by step according to the original text, but use its framework to explain clearly the level of agent workflow from fixed SOP to dynamic orchestration. Readers who want to delve into the details can continue to read [Claude official blog original text](https://claude.com/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code) and [Claude Code workflow official document](https://code.claude.com/docs/en/workflows).

## Let’s make the wording clear first: workflow is not “write more prompts”

When many people hear Agent workflow for the first time, they will understand it as "giving AI a set of steps." for example:

```text
先读代码，再列计划，再修改文件，最后跑测试。
```

This is certainly the minimum form of workflow, but it is far from enough. For an Agent that really wants to perform tasks, the workflow must answer at least six things:

|components|questions it answers|
| --- | --- |
|Target|What does this job deliver?|
|enter|What data, files, logs, web pages or tool results can the Agent read?|
|Role|Which agents are responsible for exploration, execution, review, and aggregation?|
|control flow|Is it linear execution, conditional branching, parallel splitting, or looping until completion?|
|state|Where do the intermediate results exist and how are they passed to the next step?|
|verify|Who judges whether the results are credible and what are the stopping conditions?|

In other words, a workflow is not a "list of steps" but a small execution system. It puts the model's reasoning capabilities into a larger structure: when to split tasks, when to parallelize, when to stop and wait for verification, and when to admit that it is not completed.

This is why the Claude Code documentation describes the **agentic harness** as an external system that allows the model to become a coding agent. Tools, context management, execution environments, permissions, memories, and loop mechanisms all belong to the harness; the model is the core of intelligence, but not the entire system itself.

## Several levels of workflow: from human SOP to dynamic orchestration

If divided according to "who controls the process", the Agent workflow can be roughly divided into six layers.

**The first level: fixed steps in the prompt words. **
This is the most lightweight workflow. You write clearly in the prompt "First do A, then do B, and finally output C." It is suitable for short tasks, low risk tasks, one-time tasks. The problem is also very straightforward: the process status is crowded into the conversation context, and as the task grows, details are easily lost.

**Second level: reusable skills or commands. **
For example, write a certain type of task into a skill, command, runbook or SOP file. It is more stable than a single prompt because the process can be reused and shared among teams. But when executed, it still mainly relies on the Agent to understand and follow the steps in the conversation.

**Third level: Subagents. **
When a task produces a large amount of search results, logs, or code reading output, you can send a subagent to complete it in a separate context and then bring only the summary back to the main session. The Claude Code document also emphasizes that the value of subagent is not just parallelism, but more importantly, reducing main context pollution, limiting tool permissions, and allowing professional roles to be reused.

**Level 4: Agent teams. **
This type of model is more like a small team: multiple independent agents have shared task lists, can communicate with each other, and are coordinated by the lead agent. It is suitable for projects that require collaboration, but coordination costs will also increase simultaneously.

**Level 5: static orchestrator/static harness. **
At that point, the workflow is no longer "letting the model do what it does", but an external program fixes the scheduling model: first search, then crawl, then verify, and then summarize. It is stable, controllable, and easy to debug; the price is that in order to cover more boundaries, the process tends to become more and more general and not suitable for a specific task.

**Level 6: Dynamic workflow. **
This is the paradigm really discussed in the original article: Let the Agent temporarily write an executable workflow script based on the current task, and the runtime will schedule subagents, save intermediate variables, process loops, branches, and verification in the background. It does not use a fixed template to apply everywhere, but temporarily customizes a harness for the current task.

The official documentation of Claude Code makes this very clear: dynamic workflow is a JavaScript script written by Claude, which is used to orchestrate subagents on a large scale; intermediate results are stored in script variables instead of being piled into the main conversation context. This is the key difference between it and ordinary subagents, skills, and agent teams: the plan no longer exists just in the chat, but enters the runnable code structure. **

## Six common workflow patterns

The original article summarizes six common patterns. I redraw the culture in the diagram structure as follows.

![Six Agent workflow patterns](/images/blog/agent-workflow-guide/six-patterns-labeled-en.svg)

*This picture is redrawn based on the six types of patterns in the original text: only the structure is retained, and the original English text is not retained. *

### 1. Classify-and-act: Classify first, then act

When the input type is uncertain, a classifier agent first determines which category the task belongs to, and then routes it to different processing logic. for example:

- User feedback is first divided into bugs, feature requests, complaints, and spam.
- Code problems are first divided into type errors, permission issues, architecture issues, and performance issues.
- Documentation requirements are first divided into tutorials, API descriptions, migration guides, and FAQs.

The value of this model is to extract "which route to take" from the main agent's on-the-spot reaction and turn it into a clear pre-stage.

### 2. Fan-out-and-synthesize: fan-out, then synthesize

This is the most common parallel mode: split a large problem into multiple independent sub-problems, let multiple agents handle them at the same time, and finally summarize them by the synthesizer.

It is suitable for large-scale code base scanning, competitive product research, cross-document information collection, and long report data collection. The benefit is not only faster, but also comes from context isolation: each agent only processes its own piece of material and will not be biased by information from other branches.

### 3. Adversarial verification: Adversarial verification

Don’t let the same agent rate itself. Adversarial verification will hand over the output of the worker to another verifier, which will review it against the rubric.

This model is particularly suitable for high-risk conclusions such as security audits, verification of technical claims, inspection of legal/financial materials, and pre-publication fact-checking. It solves a core failure mode mentioned in the original article: models tend to favor their own answers.

### 4. Generate-and-filter: generate, then filter

First let multiple agents generate candidates, and then use rubric, deduplication, verification and manual preference screening.

It is suitable for naming, design direction, growth experiments, product solutions, and test case generation. The point is not to "generate more", but to write down the screening criteria clearly. Otherwise what you get is not more good options, just more low-quality options that need to be cleaned up.

### 5. Tournament: Tournament

Tournament is somewhat similar to generate-and-filter, but instead of simply scoring, it allows candidates to be compared in pairs and eliminated along the way through relative judgment.

This mode is suitable for tasks where "the absolute score is unstable, but the relative comparison is more reliable". For example, ranking the severity of 1,000 support tickets, or selecting the three strongest ones from dozens of candidate titles. Compared to having the model give each object a score of 1 to 10 at once, pairwise judgment is often more stable.

### 6. Loop until done：Loop until done

Some tasks don’t know in advance how many rounds they will take. For example, find the root cause of flaky test, process error logs, continue triage backlog, and repair until the test passes. A fixed run of 3 rounds may not be enough, and running 20 rounds is obviously a waste.

At this point the workflow should be driven by stopping conditions: no new findings, all tests passing, remaining issues below threshold, budget exhausted, or human judgment required. The loop can be strong, but it must have a clear exit. Otherwise the dynamic workflow will become a token funnel.

## Fourteen use cases: from the original ten categories to organizational expansion scenarios

The use cases listed in the original article are interesting because they do not limit the workflow to "writing code". To be more precise, workflow is suitable for tasks where there is a lot of material, scattered evidence, risky judgments, and the results must be reviewed. In the following part, I will expand and explain the ten types of use cases mentioned in the original article, and then add four more scenarios that are more organizational practice.

### 1. Migrations and refactors: migration and refactoring

![Migration and reconstruction workflow diagram](/images/blog/agent-workflow-guide/usecase-01-migrations-refactors-en.svg)

The most feared thing about migration and refactoring is not that "it can't be changed", but that after half of the changes, you don't know where it was accidentally destroyed. Large-scale renaming, framework migration, interface replacement, and database field adjustment all have the same difficulty: the impact is scattered in many files, and it is easy for a single Agent to only see part of it.

A better workflow is to first let the exploration agent build an impact map: which call points, which module boundaries, and which tests will be affected. Then sub-Agents are dispatched according to modules or call chains to make local modifications, and each branch only handles the scope it is responsible for. Finally, the verification agent uniformly checks behavior locking, test results, boundary compatibility and rollback risks.

In this scenario, the value of dynamic workflow lies not in "automatically changing many files", but in breaking down large changes into verifiable small changes. Stop conditions must also be written clearly: key tests pass, unprocessed call points are reset to zero, and the compatibility layer has a clear removal plan. Otherwise migration can easily turn into a long-term transformation with no exit.

### 2. Deep research: deep research

![In-depth research workflow diagram](/images/blog/agent-workflow-guide/usecase-02-deep-research-en.svg)

In-depth research is not about asking a model to read a few web pages and then write a summary. Really valuable research usually requires breaking down the problem first: what is the background, what are the key controversies, which sources are trustworthy, which data may be out of date, and which opinions conflict with each other.

A usable workflow will divide the research task into several parallel lines: the data collection agent looks for official sources and primary materials, the counter-side agent looks for counterexamples and doubts, the fact-checking agent checks dates, numbers, and citation boundaries, and finally the synthesis agent organizes the materials into conclusions. Claude Code's official `/deep-research` belongs to this category of bundled workflow.

The key to this kind of workflow is not more data, but a clearer source relationship. The best output is not a report that "looks complete" but a report that allows you to see the chain of evidence: where the conclusions come from, what remains uncertain, and what information is just inference.

### 3. Deep verification: deep verification

![Deep verification workflow diagram](/images/blog/agent-workflow-guide/usecase-03-deep-verification-en.svg)

In-depth verification is suitable for use before publishing articles, reports, investment memos, and technical solutions. The difference between it and deep research is that research starts from questions and verification starts from existing texts. You already have a piece of content, now you need to determine whether the claim in it is tenable.

A practical process usually starts with the extraction agent splitting the text into verifiable claims: facts, numbers, dates, references, causal judgments, and product claims. Each claim is then assigned to a verification agent to find the source. The source review agent then determines whether the source is authoritative enough, expired, or misread. Finally, we entered the revision stage.

The most important output here is not "pass/fail", but the claim-level evidence table. Each conclusion must be able to answer: what is its source, what is its level of credibility, and whether the original text actually supports this statement. If it cannot be answered, it should be downgraded to speculation, or deleted directly.

### 4. Sorting: Large-scale sorting

![Large-scale sorting workflow diagram](/images/blog/agent-workflow-guide/usecase-04-sorting-en.svg)

The sorting problem looks simple, but in fact it is easily distorted. For example, select the 20 most urgent work orders from thousands of work orders, or select the three strongest ones from dozens of candidate titles. If you put all the objects into the context at once, the model will forget about the past and the future; if you let it score them one by one, the scores will drift again.

The workflow can first divide the objects into buckets: obviously high priority, obviously low priority, and intermediate areas that need to be compared. Then use tournament or pairwise judgment to make a relative comparison, allowing the Agent to judge "whether A is more urgent than B" instead of forcibly giving an absolute score to each object. Finally, the merging agent calibrates the sorting between different groups.

The verification of this scenario focuses on the reasons for the ordering, not the ordering itself. A credible ranking result should be able to explain why each high-priority object is on the list, which objects are excluded, and whether the evaluation criteria are consistent.

### 5. Memory and rule adherence: Memory and rule compliance

![Memory and rule compliance workflow diagram](/images/blog/agent-workflow-guide/usecase-05-memory-rule-adherence-en.svg)

Many teams wrote rule files for Agent, only to find that it still made the same mistakes. The problem is often not that there are not enough rules, but that the rules are not translated into a checkable execution process.

A good workflow can be divided into two lines: the first line is to read the rules before execution and convert them into a checklist; the second line is to let the verifier check the list one by one after execution, such as whether the file range is out of bounds, whether the naming is consistent, whether prohibited paths are touched, and whether tests are missed. Another reverse usage is to collect multiple manual error correction records and cluster out the long-term preferences that should be solidified into the rules file.

The core here is to turn "remember the rules" into "acceptance according to the rules". The agent does not need to remember all preferences by feel in each round of dialogue, but allows the workflow to forcefully check whether the rules are followed at key nodes.

### 6. Root-cause investigation: root cause investigation

![Root cause investigation workflow diagram](/images/blog/agent-workflow-guide/usecase-06-root-cause-investigation-en.svg)

The most common failure of root cause investigation is that the agent quickly falls in love with the first hypothesis that seems reasonable. If there is an error in the log, it will tell a story around the error; if there is a recent change, it will default to the change as the culprit.

A more stable workflow will allow multiple agents to independently propose hypotheses from different evidence sources: the log agent looks at error patterns, the code agent looks at the call path, the change agent looks at recent commits, the data agent looks at anomaly distribution, and the running environment agent looks at configurations and dependencies. Then a refutation agent is sent to specifically challenge these assumptions, requiring each conclusion to explain all known phenomena.

The final deliverable should not just be “the root cause is X”. A better format would be: a list of candidate root causes, supporting evidence, counter-evidence, a path to recurrence, minimal fix recommendations, and unknowns that still require human confirmation. This allows the team to move forward even if the final conclusion is not yet fully determined.

### 7. Triaging at scale: large-scale triage

![Schematic diagram of large-scale triage workflow](/images/blog/agent-workflow-guide/usecase-07-triaging-at-scale-en.svg)

Large-scale triage is suitable for handling support tickets, defect backlogs, user feedback, community discussions, and incident chat records. Its difficulty is that the input is messy: there is a lot of repetitive content, a lot of noise, and non-standard expressions. Really important issues are often buried in a lot of ordinary feedback.

The workflow can first use a low-privilege agent to do isolation reading and preliminary classification: problem type, severity, impact scope, whether it is repeated, and whether it needs to be upgraded. The deduplication agent merges similar questions, the summary agent generates structured cards, and the high-authority agent only processes cleaned summaries.

This also has a security value: untrusted input will not directly touch high-privilege actions. Original text from users, communities or external systems first enters the quarantine area and can only be classified and summarized; Agents that can actually modify the system or create tasks only receive structured results.

### 8. Exploration and taste: Exploration and taste tasks

![Exploration and taste task workflow diagram](/images/blog/agent-workflow-guide/usecase-08-exploration-taste-en.svg)

There is no single right answer to tasks such as naming, design direction, product concept, and copywriting style. Many people will ask the model to "give 20 solutions at a time", but what they get is usually just a quantity, not a judgment.

A better workflow is to first define the taste rubric: target audience, tone boundaries, brand restrictions, unacceptable directions, and successful examples. Then let multiple creative agents generate candidates from different angles, and then the reviewer agent explains the pros and cons based on rubrics instead of just giving one score. If necessary, you can also ask the opposing agent to specifically point out solutions that "look advanced but are not suitable".

The focus of such tasks is to make aesthetic judgments explicit. The final output should not only be the "best solution", but also why it is suitable, which alternative directions are worth retaining, and which directions should be explicitly excluded.

### 9. Evals: lightweight evaluation

![Lightweight evaluation workflow diagram](/images/blog/agent-workflow-guide/usecase-09-evals-en.svg)

When you write a skill, prompt, agent, or automated process, the most dangerous illusion is "I tried it once and it worked." One demonstration does not equal stable capability, especially when the type of tasks changes slightly.

The lightweight eval workflow can first construct a set of representative tasks: simple examples, boundary examples, counterexamples, long context examples, and examples that are prone to misjudgment. The execution agent runs on each sample, the scoring agent records the results in rubrics, and the comparison agent performs difference analysis on the old and new versions.

Its value is to provide evidence for prompt and workflow iteration, rather than relying on physical sensation. The output should preferably include pass rate, failure types, typical failure cases, whether it is worth going online, and whether the rules, tools, or task splitting should be changed in the next round.

### 10. Model and intelligence routing: Model and intelligent routing

![Model and intelligent routing workflow diagram](/images/blog/agent-workflow-guide/usecase-10-model-routing-en.svg)

Not every task is worthy of using the strongest model, and not every task is suitable for cheap models. The goal of model routing is to spend the inference budget on the links that are truly difficult, risky, and contextually stressful.

The workflow can first use the classification agent to determine the task complexity: whether multi-step reasoning is required, whether code modification is involved, whether external tools are needed, whether there are high-risk conclusions, and whether long context is required. Use the fast model for low-risk tasks and the strong model for high-risk tasks. A more stringent model or different prompt strategies can be used separately in the verification process.

There is a misunderstanding to avoid here: routing is not about sacrificing quality to save money, but to allow different intelligence levels to perform their duties. Simple tasks are completed quickly, complex tasks retain deep reasoning budget, and key conclusions are handed over to the verifier for verification.

### 11. Incident review: accident review

![Accident review workflow diagram](/images/blog/agent-workflow-guide/usecase-11-incident-review-en.svg)

Incident review is not about writing a beautiful timeline, but helping the team find actionable improvement points. Real materials are usually scattered in alarms, logs, change records, chat records, duty manuals and monitoring screenshots.

The workflow can first let the timeline agent reconstruct the sequence of events, the evidence agent extracts facts from different materials, the impact assessment agent determines the user and system impact, and the mechanism analysis agent distinguishes direct causes, triggering conditions and systemic gaps. Finally, the action item Agent converts the conclusion into an improvement task with clear owner, deadline, and verification method.

The focus of validation here is to avoid "post hoc rationalizations." Each root cause must be supported by evidence, and each action item must explain the type of recurrence it prevents. Otherwise the review will become a polite but ineffective summary.

### 12. Compliance review: Compliance and privacy check

![Compliance and privacy inspection workflow diagram](/images/blog/agent-workflow-guide/usecase-12-compliance-review-en.svg)

Compliance and privacy checks are a good fit for workflow because it naturally requires permission isolation. The original materials may contain user data, contract terms, internal policies, and sensitive fields, which cannot be read by all agents.

A more secure workflow would split tasks into low-privilege reading, desensitized summarization, rule matching, risk assessment, and manual approval stages. The low-privilege agent is only responsible for identifying material types and generating structured summaries; the rule agent checks against policy terms; the high-privilege reviewer only looks at necessary fragments and risk explanations.

In this scenario, the value of workflow is not only efficiency, but also reducing the spread of sensitive information. The stop condition cannot just be "check completed", but must be written clearly: which rules have been covered, which materials have not been read, and which conclusions must be submitted to humans for approval.

### 13. Voice-of-customer mining: Customer voice mining

![Customer voice mining workflow diagram](/images/blog/agent-workflow-guide/usecase-13-customer-voice-en.svg)

The difficulty in mining customer voice is that customers do not express their problems according to your product classification system. In sales records, customer service tickets, interview minutes, and community discussions, there may be more than a dozen versions of the same pain point.

The workflow can first use the clustering agent to find duplicate topics, and then let the evidence agent extract the original words and context. The requirements agent translates the pain points into verifiable requirements. The priority agent combines frequency, willingness to pay, scope of influence and strategic direction to sort. The final output to the product team is not a bunch of "users say", but a set of opportunity topics with evidence.

The most important thing to be wary of in this scenario is overgeneralization. Agents can easily package scattered complaints into grand trends, so each conclusion should retain the sample size, representative original words, and counterexamples.

### 14. Data quality audit: Data quality audit

![Data quality audit workflow diagram](/images/blog/agent-workflow-guide/usecase-14-data-quality-audit-en.svg)

Data quality problems are usually not one point broken, but slight misalignments in multiple links on a link: upstream field changes, sampling deviations, time window inconsistencies, caliber changes, and downstream report caching. This type of problem is very suitable for using workflow to disassemble and investigate.

An available process will allow the structure agent to check data definitions, the sample agent to find abnormal records, the link agent to view upstream changes, the report agent to compare downstream indicators, and the impact agent to estimate business impact. Finally, the repair agent summarizes it into a repair plan with clear priorities.

The delivery here should preferably include four things: exception list, impact scope, possible root cause, and fix verification method. Just "finding that the data is wrong" is not enough. What the team really needs is to know where to repair it first and how to prove it has been restored after repairing it.

Looking at these scenarios together, you will get a clearer judgment: workflow is not to complicate tasks, but to retain control in complex tasks. As long as the task involves multiple sources, multiple roles, multiple rounds of judgment and verifiable delivery, it is worth carefully designing the workflow; conversely, if the task is small, the evidence is small, and the risk is low, ordinary conversations tend to be more direct.

## The real difference between static workflow and dynamic workflow

Static workflow is like a fixed pipeline. It will handle many research problems into "search, crawl, verify, and summarize." This is very stable, but also easy to produce a report that looks complete but is actually very general.

Dynamic workflow is more like a temporary project team. It first looks at the mission itself, and then decides which context to read, which roles to split into, where to set up counter-party review, and when to end.

![Comparison chart between static harness and dynamic workflow](/images/blog/agent-workflow-guide/static-vs-dynamic-labeled-en.svg)

*This picture is adapted from the static/dynamic comparison structure of the original article: The point of dynamic workflow is not that there are more steps, but that the process can adapt around the current task. *

Give an abstract example. You ask, “Should we move our billing services to a new provider?”

The static research process may include doing several web searches, reading vendor documents, verifying the information, and finally writing a "migration pros and cons report." The report may be correct, but it may not really enter the context of your business.

Dynamic workflow is more likely to first read your billing, webhooks, and taxes related codes, estimate your own transaction volume, failure retries, and tax boundaries, and then ask the opposing agent to write the strongest reason for "not migrating", and finally give a suggestion for the current system.

This is the difference: static harness pursues stable reuse, while dynamic workflow pursues task fit.

## The core logic behind Dynamic workflow

Dynamic workflow deserves a separate discussion, not because it "opens more agents at the same time", but because it changes the location of control for complex tasks.

In a normal conversation, the main agent plans, executes, and remembers all intermediate results. The longer the task, the higher the probability of failure. The original article mentioned several typical failure modes:

- **Agentic laziness:** When there are many tasks, the Agent may complete a part of it and then declare it completed.
- **Self-preferential bias:** Agent easily believes in his own conclusions and is unwilling to truly refute himself.
- **Goal drift:** After multiple rounds of dialogue and compaction, the original goals, boundaries, and “don’ts” can become diluted.

The solution to Dynamic workflow is to move plans, loops, intermediate states, and verification logic out of the main conversation.

More specifically, it generally has six principles.

**First, the plan goes into the script, not just in the context. **
Scripts hold task branches, variables, stages and merge logic. In this way, the main context does not have to carry all the intermediate materials to complete the process.

**Second, each agent has an independent context. **
The agent that searches for evidence does not contaminate the agent that writes the conclusion; the agent that performs repair does not contaminate the verifier; the agent that reads untrusted content cannot directly perform high-privilege actions.

**Third, the intermediate output is structured. **
The workflow should not only accept a piece of natural language, but should require combinable formats such as JSON, tables, claim lists, file lists, risk lists, patch summaries, etc.

**Fourth, verification becomes a process node. **
Instead of "checking by the way at the end", set barriers at critical stages: summarize all branches after they are completed, enter adversarial review after summary, and output only after passing.

**Fifth, make the stop condition explicit. **
When is it complete? No new discoveries? Test passed? All claims have origins? Top 10 candidates reviewed? Budget maxed out? These must be written clearly.

**Sixth, authority and costs are controllable. **
Workflow will amplify capabilities, as well as token consumption and risks. The more massively parallel you go, the greater the need for budget, velocity, tool permissions, working directory isolation, and human approval boundaries.

This is actually the idea of ​​​​agent harness engineering: the model is responsible for reasoning, and the workflow is responsible for organizing the reasoning into an executable, traceable, and verifiable system.

## When should you use dynamic workflow?

I will use a very simple judgment table:

|Task characteristics|normal conversation|Fixed workflow/skill| Dynamic workflow |
| --- | --- | --- | --- |
|Single file, small changes, low risk|Suitable|No need|Overdesign|
|Repeated processes and clear standards|Can|Suitable|Depends on size|
|Multiple files, multiple sources, multiple roles|reluctantly|may fit|Suitable|
|Independent hypotheses need to be verified against each other|unstable|Can do static process|Very suitable|
|The workload is unknown and needs to be looped until the conditions are met|Easy to drift|Fixed cycle possible|Very suitable|
|High privilege or untrusted input mixed|high risk|Requires permission design|Suitable but must be isolated|
|Just to "look high-end"|unnecessary|unnecessary|unnecessary|

Put simply: **When the difficulty of the task is no longer "let the model know the answer", but "let multiple judgments, multiple evidences, and multiple execution branches be completed reliably", it is worth joining the workflow. **

## How should the prompt word be written?

If you just want Agent to use the workflow, don't write "Please send more agents." That would make it think the emphasis is on quantity.

A better way to prompt is to clearly state the goals, split basis, verification method, stopping conditions and risk boundaries:

```text
请用 workflow 方式处理这个任务：

目标：找出 auth 模块里所有可能导致越权访问的路径，并给出最小修复建议。

拆分方式：
- 一个 agent 只读路由和 middleware
- 一个 agent 只读权限模型和数据库 schema
- 一个 agent 只读测试和历史 bug

验证方式：
- 每个发现必须包含文件、路径、风险描述和复现思路
- 另派 verifier 逐条反驳，删除无法证明的发现
- 最后只输出通过验证的 high-confidence findings

停止条件：
- 没有新增高置信发现，或达到 20 条候选后进入汇总

风险边界：
- 先不要改代码，只输出计划和证据
- 不要读取与 auth 无关的 secrets 或生产配置
```

The point of this prompt is not the format, but the mental model: you are not "asking the AI ​​to do more work", but asking it to build an execution system with division of labor, evidence, and exit conditions.

## Also know when not to use it

Dynamic workflow is not a panacea. The original article reminds you of the cost issue: it often uses more tokens. My addition is that it also adds three categories of complexity.

**First, coordination complexity. **
If the task can be completed by one agent in ten minutes, if you split it into five agents, it will only increase the cost of waiting, aggregation and conflict handling.

**Second, verification complexity. **
Multiple agents do not mean more trustworthy. No rubric, no source, no testing, no counter-review, multiple agents are just multiple sources of illusion.

**Third, permission complexity. **
Isolation is required when workflows read untrusted content, call external tools, modify files, or access private data. The quarantine idea mentioned in the original picture is very important: the agent that reads untrusted content is only responsible for classification and summarization, and the high-privilege actor agent can only read structured summaries and does not directly contact the original content.

Therefore, I prefer to think of dynamic workflow as an amplifier. It amplifies your task design capabilities and also amplifies your design errors. If the tasks are divided well, it will be like a temporary organization; if the tasks are divided poorly, it will be like a meeting with no one in charge.

## Conclusion: The next step for Agent is not to be better at chatting, but to be better at organizing work.

If you just look at product news, dynamic workflows look like a new feature of Claude Code. But looking at it in the long-term development of Agent, it represents a bigger shift:

**The upper limit of AI Agent's capabilities increasingly depends not only on the model itself, but also on the workflow and harness outside the model. **

Prompt determines how you propose the task. Context determines what the model can see. Workflow determines how work is split, executed, verified, and completed. Harness determines whether these processes can run stably in real tools, real code, and real organizational environments.

This is why I think the topic "Agent workflow detailed explanation" is important. The truly valuable AI users in the future are not necessarily the ones who are best at writing magical prompts, but the ones who are best able to organize tasks into executable systems: knowing when to let an agent complete it independently, when to send subagents, when to build an agent team, and when to write the process as a dynamic workflow.

When the Agent starts to really work, the role of humans will also change: from executing line by line to defining goals, designing boundaries, providing evidence, setting verification, and managing risks.

This doesn't sound like a marketing slogan, but more like software engineering returning to its simplest question: How do you constrain a powerful capability into reliable productivity?

## Reference sources

- [X Article original text by Thariq Shihipar](https://x.com/trq212/status/2061907337154367865)
- [FxTwitter API parsing source](https://api.fxtwitter.com/trq212/status/2061907337154367865)
- [Claude Blog: A harness for every task: dynamic workflows in Claude Code](https://claude.com/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code)
- [Claude Code Docs: Orchestrate subagents at scale with dynamic workflows](https://code.claude.com/docs/en/workflows)
- [Claude Code Docs: Run agents in parallel](https://code.claude.com/docs/en/agents)
- [Claude Code Docs: Create custom subagents](https://code.claude.com/docs/en/sub-agents)
- [Claude Code Docs: Glossary - Agentic harness](https://code.claude.com/docs/en/glossary#agentic-harness)
