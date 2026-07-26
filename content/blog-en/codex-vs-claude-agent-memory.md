# Why Codex Can Eat More Local Memory Than Claude Code When You Spawn Many Agents

Recently, I have been using Codex and Claude Code back and forth to do the same type of work: on one side, I am changing my personal website, running tests, and viewing diffs; on the other side, I am using multiple agents to read information, check documents, and do fact-checking before blogging.

I quickly noticed an uncomfortable difference.

It is also easier to open more threads and let the tool dispatch subagent. It is easier for Codex to increase the local memory; when Claude Code turns on dynamic workflow, even if the total number of workers dispatched is more, the local machine often looks lighter.

The first reaction is easy to misjudge: Does GPT consume more memory than Claude? Is the model weight running on my computer?

Not really. For the Codex and Claude Code we usually use, the core reasoning is in the cloud. What really eats up your local memory is usually not the complete model weights, but the "worksite" that the agent tool maintains locally in order to complete the task.

This worksite includes chat logs, tool invocations, command output, read files, open logs, MCP server, browser automation, test process, build cache, worktree, subagent context, and intermediate results.

So I later preferred to ask the question in another way:

> Why is it easier to keep a complete set of work sites locally when Codex is running with multiple sessions/multiple agents? Why does Claude Code's dynamic workflow seem to be better at compressing these scenes into short tasks and summaries?

This article wants to make this difference clear. It is not to prove who is "smarter", but to explain why the engineering organization of the two agent tools is different.

## The same name is "30 agents", the cost may be completely different

Let’s start with a life analogy.

Let’s say you’re renovating a house and you hire 30 people to do the work.

The first way is, you actually bring in 30 construction teams. Each squad has toolboxes, materials, blueprints, walkie-talkies, and makeshift workbenches. They went into different rooms separately and finally handed the results to the general contractor. This is very similar to real concurrent construction. The efficiency may be high, but the site will also become heavier: there are many tools, materials, communication, and garbage. If the management is not good enough, it will become blocked.

The second way is, you have a dispatch center. The dispatch center breaks the task into many small inspection items, temporarily sends people to take a look, measure, take photos, write a report, and then immediately recycle it. A large amount of intermediate information does not enter the main office for a long time, only a summary of the conclusions is returned. It also looks like a lot of people were used, but the site wouldn't be filled with thirty complete tool kits.

Codex's multi-subagent is closer to the first type in many scenarios: it actually opens multiple relatively complete worker threads. Each agent is not a role name, but will read files, run tools, generate context, and leave event records by itself.

Claude Code's dynamic workflow is closer to the second type: letting the scripted runtime dispatch short tasks in batches, collect the results, and continue with the next round. Each worker still consumes resources, but a lot of intermediate state can be left in the workflow runtime, script variables, sub-contexts, or the final summary, rather than all being piled back into the main conversation.

![Codex and Claude Code multi-agent scheduling comparison chart](/images/blog/codex-vs-claude-agent-memory/agent-memory-flow-en.svg)

*The same is true for multiple agents. What really matters is not the quantity, but whether each agent retains its complete context, tool stack, and working directory. *

So, the number “30 agents” alone doesn’t describe the true cost. What you really want to look at is:

- Is each agent a full session?
- Does each agent load the same set of tools?
- Does each agent connect to the same batch of MCP servers?
- Does each agent read a large number of files and logs?
- Are all the intermediate results returned to the main thread, or only the summary?
- Have the local process and context been recycled in time after completion?

This is the source of the memory difference.

## Let’s make a few words clear first

### Session/Thread: A sustained work session

You open Codex or Claude Code and let it do a task for you, which is usually a session or thread.

It’s not just a Q&A. It will remember what you said before, what files it read, what commands it ran, what code it changed, and what errors it encountered. You can think of it as a working desk.

The longer your desk is left uncleaned, the more information will pile up on it. Having more data is not a bad thing, because it allows the agent to maintain context; but too much data will also slow down the judgment and increase the size of the local state.

### Agent: AI worker who can plan and use tools by himself

The ordinary chat model mainly answers questions. Agent is more like a hands-on assistant: it can read files, search, run commands, change code, write tests, read error reports, and then continue to adjust plans.

Instead of just "saying the answer", it goes into a loop:

> Understand the goal -> Check the environment -> Take action -> Observe the results -> Revise the plan -> Take action again.

The longer this loop, the more process information is retained locally.

### Subagent: a specialized assistant sent out by the main agent

Subagent is the executor sent by the main agent to handle subtasks.

For example, if you ask an agent to review the code base, it can dispatch several subagents: one to look at security, one to look at performance, one to look at test coverage, and one to look at architectural boundaries. The advantage of this is that each subagent has its own perspective, and it also prevents the main conversation from being polluted by a large amount of logs, search results, and file content.

OpenAI's Codex documentation says that Codex can start specialized agents in parallel and collect results; the documentation also reminds that each subagent will do its own model and tool work, so it will consume more tokens than running a single agent. [^codex-subagents]

Claude Code's subagent documentation emphasizes a similar goal: when a side task fills the main conversation with search results, logs, or file content, let the subagent complete it in its own context and return only the summary. [^claude-subagents]

Both are solving the problem of "main context becoming dirty", but the specific implementation methods and resource recycling strategies are different.

### Worktree: an independent construction site for parallel tasks

Worktree is a concept in Git. Simply put, the same project can create multiple independent working directories. In this way, one agent can change the login function in directory A, and another agent can fix bugs in directory B. They will not directly step on the same file.

The codex app's worktree documentation says that worktree allows Codex to run multiple independent tasks in the same project without interfering with each other; each worktree has its own copy of the file, but shares Git metadata. [^codex-worktrees] Claude Code's worktree documentation also emphasizes using independent worktrees to isolate file modifications of parallel sessions. [^claude-worktrees]

The advantage of worktree is safe isolation. The downside is also straightforward: Quarantine isn’t free. The more you enable, the more local files, dependencies, indexes, build caches, and tool processes will appear.

## Why is it easier for Codex to fill up memory in multi-agent scenarios?

I broke down the reasons into four levels.

### The first layer: Codex subagent is more like a complete worker thread

The description of subagent in the Codex documentation is very straightforward: it will start specialized agents in parallel and then aggregate the results back. It also calls the subagent a delegated agent and the agent thread an agent thread that can be viewed and switched in the CLI. [^codex-concepts]

This means that when you ask Codex to "analyze a project in parallel with 20 subagents", it doesn't simply write "You are now playing the role of a security expert" in the main prompt. What is more likely to happen is:

- The master agent retains its own context;
- Each subagent also has its own context;
- Each subagent can read files, run commands, and get tool output;
- The main agent waits for the results of these subagents and merges them into the final answer;
- If a worktree is involved, each task may also have an independent file site;
- If MCP is configured, each agent may inherit or connect to a batch of tool services.

From an engineering perspective, this approach is intuitive and powerful. It really lets multiple AI workers work separately.

The side effects are just as real: its resource consumption is closer to "opening a lot of full workspaces" than "opening a lot of lightweight tabs".

### Second layer: The local tool stack will be multiplied and enlarged

Many people think that the overhead of coding agent is mainly chat context, but this is not entirely true.

What is more easily overlooked is the tool stack such as MCP server, browser tools, language server, test process, and build process. A single MCP server is not necessarily heavy, but if each session/subagent starts or inherits one, the overhead will be multiplied.

In the public Codex GitHub issue, some users have indeed reported memory and process growth issues caused by the combination of subagent and MCP. An issue describes that a large number of subagents cause the memory and thread count of the native `codex` process to grow rapidly, and the CLI may be temporarily unavailable or even exit. [^codex-memory-issue] Another issue describes that the Codex app-server starts an additional stdio MCP process stack after generating subagents. After the subagent is completed and closed, there are still some MCP sub-processes remaining, causing the number of processes and memory to grow with the use of the subagent. [^codex-mcp-issue]

The boundaries should be made clear here: GitHub issues are user reports, which do not equal official conclusions, nor do they mean that they will be repeated in every environment. They are more suitable as public clues, indicating that the high-concurrency subagent + MCP scenario may indeed amplify the pressure on local resources.

### The third layer: worktree makes parallelism safer and the scene heavier

One of Codex's strengths is project delivery: reading projects, modifying code, running tests, viewing diffs, processing PRs, and using worktrees to advance tasks in parallel.

But worktree is essentially an independent working directory. You can think of it as "giving each construction team an independent model house." It's safe, but not lightweight.

If you open many Codex threads at the same time, each thread also opens a worktree, and there are `node_modules`, build cache, test environment, index service and watcher in the project, then the memory and disk pressure will increase. The Codex documentation also warns that worktrees take up a lot of disk space because each worktree has its own warehouse files, dependencies, and build cache. [^codex-worktrees]

This is not a problem unique to Codex. Any tool that does this has overhead. It's just that the product form of Codex encourages "multi-threading + worktree + project delivery", so it is easier for users to push it to the resource boundary.

### The fourth level: Codex is suitable for true concurrency, but not suitable for mindless heap quantities.

There is a very practical suggestion in Codex best practices: a coherent unit of work is best kept in one thread; fork only when the work really forks; subagent is suitable for offloading bounded work from the main thread, such as exploration, tests, and triage. [^codex-best-practices]

This actually gives the usage boundaries:

- Codex subagent The more the better;
- It is best for each subagent to have clear boundaries;
- Most suitable for relatively independent tasks such as exploration, testing, troubleshooting, and review;
- If many agents modify the same batch of files at the same time, coordination costs will increase;
- If each agent inherits a heavy tool stack, local RAM will expand quickly.

In other words, Codex's multi-agent is strong, but it's not free parallelism. It is more like a real engineering team: more people can make it faster, but poor management will lead to chaos, and the cost of office space and tools will also skyrocket.

## Why does Claude Code dynamic workflow look lighter?

The key difference of Claude Code is that it splits "multi-agent parallelism" into different levels. The official documentation compares subagents, agent views, agent teams, dynamic workflows, and worktrees in the same parallel work system. The selection criteria include who coordinates, whether workers need to communicate with each other, and whether the same batch of files will be modified. [^claude-agents]

Dynamic workflow is the layer most like a scheduling system.

The workflow document of Claude Code is very clear: after the workflow is saved, it is a JavaScript script in `.claude/workflows/`; the script uses `agent()` to generate a subagent, and uses `pipeline()` to dispatch tasks to each project in the list. When running, this workflow runtime will execute the script in an isolated environment, and the intermediate results will remain in the script variables instead of falling into Claude's context. [^claude-workflows]

There is an engineering difference behind this sentence:

> In ordinary multi-agent, the main agent schedules while thinking; in dynamic workflow, the script runtime schedules according to the process, and the main dialogue does not need to swallow all the intermediate states.

This is why it seems to save local main context and is more stable. The master Claude designs the pipeline, the runtime dispatches workers, and the workers perform partial tasks. The script structure manages intermediate results, and finally only the necessary summaries are retrieved.

Of course, workflow is not unlimited free. The current Claude Code document states that workflow has an upper limit for concurrent agents and a higher limit for total agents at a time; a workflow will dispatch many agents, so token and rate limit consumption will also increase significantly. [^claude-workflows] This is much more realistic than "30 agents running for free".

### Claude Code emphasizes context isolation

Claude Code's context window documentation explains it in a very intuitive way: the main session context will load instructions, read files, model responses, and some content that cannot be seen in the terminal; if the subagent is allowed to handle research tasks, a large number of file reads will stay in the subagent's independent context, and only the summary and a small amount of metadata will be returned. [^claude-context]

This is very similar to how ordinary people organize information:

- Bad way: pile all original materials on the boss's desk;
- A good way: The researcher reads 100 pages of information by himself and only gives the boss one page of conclusions and evidence index.

Claude Code's design is more systematic in this regard. It does not only allow the agent to be parallelized, but treats "how not to pollute the main context after parallelization" as the core issue.

### But Claude Code also has its own costs

Claude Code's agent teams documentation also reminds that team mode will consume significantly more tokens than single session, because each teammate has its own context window, and token usage will increase with the number of active teammates. It also emphasizes that agent teams are best suited for research, review, and debugging of new modules and different hypotheses that can be advanced independently; for sequential tasks, editing of the same file, or tasks with many dependencies, a single session or subagent may be more suitable. [^claude-agent-teams]

So Claude Code is not "multiple agents without cost". It just manages part of the context and scheduling pressure more finely.

## This is not "Codex is bad, Claude Code is good"

If you only look at the memory usage, it is easy to draw a rough conclusion: Claude Code is better and Codex is worse.

I don't quite agree with this judgment.

A more accurate statement is: the strengths of Codex and Claude Code are not exactly the same.

### Codex is more like an engineering delivery workbench

The advantage of Codex is that it is well suited to specific engineering tasks:

- Explicitly fix a bug;
- implement a function;
- Modify the code according to the test error;
- Advance a branch independently in the worktree;
- Generate patches, view diffs, and process PRs;
- Review, test, and refactor a specific module.

Its idea is closer to real developers opening multiple workspaces to work. As long as the task boundaries are clear, its delivery will be strong.

This is why I don’t think the “heavyness” of the Codex is necessarily a bad thing. A lot of times, it's heavier because it's really about maintaining a more complete project site. This complete presence is valuable for tasks that need to fall to code, tests, file systems, and Git.

The problem is: when you let Codex open many subagents at once, and each subagent inherits the complete tool stack, complete context, and complete working directory, it will be like opening many construction teams at the same time, and the resource overhead is very real.

### Claude Code is more like a context-managed agent OS

The advantage of Claude Code is that it breaks parallelism into several modes:

- subagent: suitable for noise isolation tasks;
- agent view: suitable for background management of multiple independent sessions;
- Agent teams: suitable for collaboration between multiple sessions;
- worktree: suitable for isolating file modifications;
- Dynamic workflow: Suitable for large-scale, scriptable, and repeatable multi-agent scheduling.

It's more like an agent operating system: it doesn't just let you run more servers, but helps you choose different levels of parallelism.

Especially the dynamic workflow layer is very suitable for high fan-out tasks, such as:

- Full code base audit;
- Large-scale file migration;
- Multi-source cross-research;
- Check duplicate issues in batches;
- Let multiple agents propose solutions from different angles and then verify them uniformly;
- Before writing a blog, let multiple workers collect facts, opposing views, technical explanations, and readers’ misunderstandings.

These tasks are characterized by a lot of reading, many branches, and the results need to be summarized, but they do not necessarily require each agent to hold the complete engineering site for a long time. Claude Code would feel more natural here.

## How to weigh: first determine the shape of the task

I will ask a question now:

> Is this task "a few engineering actions to be carried out in depth" or "a large number of independent directions to be looked at broadly"?

If it's the former, I'd prefer Codex.
If it's the latter, I prefer Claude Code dynamic workflow.

### Scenario 1: Change the code clearly, giving priority to Codex

for example:

- Fixed a login bug;
- Add interaction to a page;
- Refactor a component;
- Fix issues based on lint/typecheck/test results;
- Do a small PR;
- Turn an explicit prompt into runnable code.

This kind of task does not require thirty agents. What really matters is getting familiar with the codebase structure, stabilizing files, running tests, looking at diffs, and reporting remaining risks.

Codex is suitable for this type of task. But I will limit the concurrency: up to 3 to 6 subagents, and mainly let the subagents do read-only analysis, test troubleshooting, and risk review, and prevent everyone from writing the same batch of files at the same time.

### Scenario 2: Large-scale audit, priority is given to dynamic workflow

for example:

- Review why the entire knowledge base page is messy;
- Check all mock/placeholder implementations in a project;
- Identify problems with mixed Chinese and English on the entire site;
- Check document structure in batches;
- Conduct fact checking, narrative line checking, and analysis of difficulties for non-technical readers to understand a long article;
- Let multiple reviewers review separately from the perspectives of security, performance, user experience, and engineering maintainability.

This type of task is essentially a parallel collection of a large number of independent checkpoints, which ultimately require unified aggregation. Dynamic workflow's scripted scheduling and digest recycling are more suitable.

### Scenario 3: It is necessary to not only look at the advertisement, but also modify it on the ground and use it in combination

Many real tasks are not either/or choices.

For example, I reconstructed the Knowledge Atlas page of my personal website. This task requires both a broad understanding of information architecture, visual style, multi-language, interaction, 3D animation and content layering, and ultimately code implementation.

I would break it down like this:

The first step is to use Claude Code dynamic workflow for global auditing:

- What are the structural problems with the current page?
- What content should be split;
- Which visual elements are repetitive or low-quality;
- What areas do not meet the target reader experience;
- Which files are most likely to need modification.

The second step is to hand over the organized and clear tasks to Codex:

- Modify specific components;
- Add animation logic;
- Adjust the style system;
- run build/test;
- Generate final diff;
- Do regression checks.

In this way, the advantages of the two can be combined: Claude Code is responsible for breadth and scheduling, and Codex is responsible for implementation and delivery.

## a practical judgment table

|Task characteristics|More suitable for Codex|More suitable for Claude Code dynamic workflow|
|---|---|---|
|The goal is to modify the code and submit the diff|yes|uncertain|
|The goal is to review, summarize, and find problems on a large scale|Can|more suitable|
|It requires many agents to view it from different angles in parallel.|Easy to weigh|more suitable|
|Each agent has to run tests, tools, or read a large number of files|High cost, quantity must be limited|Easier to be managed by workflow|
|Worktree isolation is required to implement multiple functions|Very suitable|It's possible, but it's not the only point|
|Requires scripted, rerunable scheduling process|generally|Very suitable|
|Clear task boundaries and specific engineering actions|Very suitable|Available but probably not necessary|
|The task boundaries are fuzzy and need to be explored first|Available, but don’t open it too much|more suitable|
|Limited local RAM|Be careful to control subagent and MCP|Relatively more friendly, but still needs to control the scale|
|Need to avoid main context being polluted by logs|subagent can alleviate|The design emphasizes isolation|

## My own usage principle: don’t treat multiple agents as a muscle show

Nowadays, when many people use agent tools, they have an implicit impulse: the bigger the task, the more they want to open more agents. It seems that 3 is not professional enough, 10 is serious, and 30 is like future workflow.

But now I feel more and more that more agents are not better. It's more like parallel computing: parallelism only makes sense if the task can be broken into independent parts.

If a task is serial in nature, such as first understanding a function, then changing an interface, then running a test, and then fixing an error, then opening 20 agents will not make it faster, but will only make the scene more chaotic.

On the contrary, if a task can naturally be broken down, such as 100 files being checked separately, 10 modules being reviewed separately, 5 solutions being demonstrated separately, 3 user paths being experienced separately, and multiple sources being verified separately, then multi-agent will really make sense.

So now I prefer to write the usage principle into one sentence:

> Codex should not pile up subagents without thinking; Claude Code should not treat dynamic workflow as a universal parallelizer. First determine whether the task can be split, and then decide whether to parallelize it.

## Final advice for non-technical users

If you are not an engineer and just want to understand this phenomenon, you can remember these conclusions.

First, the difference between Codex and Claude Code is not simply "who is smarter". Many times, the difference comes from how they manage sessions, tools, contexts, and subtasks locally.

Second, if the same name is used for multiple agents, the actual costs may be completely different. One tool may actually open many full worker threads; another tool may use scripts to schedule many short-lived workers. The superficial numbers are the same, but the resource pressure is different.

Third, Codex is better suited for clarifying project delivery. When you already know what to change, what to test, and what to submit, Codex's engineering workbench properties are very powerful.

Fourth, Claude Code dynamic workflow is more suitable for large-scale exploration, review, research and batch verification. It's a lighter, clearer way to schedule when a task requires many angles, many files, many sources, many checkpoints.

Fifth, local memory is not unlimited. The bottleneck of multi-agent workflow is not only token, but also local process, tool stack, MCP server, worktree, log and status management. You think you just opened a few more AIs, but in fact you may have opened several or even dozens of more tools on site.

Sixth, the best way is not to choose one from the other, but to divide the work. Use Claude Code to see the overall situation, conduct audits, and run large-scale workflows; use Codex to make specific modifications, test repairs, and PR delivery. This is more like a mature team: someone is responsible for research and planning, and someone is responsible for construction and acceptance.

## Ending: The key ability is to know when not to fire

The biggest inspiration for me from this incident is not only the tool difference between Codex and Claude Code, but that the agent workflow is entering a new stage.

What we were concerned about in the early days was: Can the model be coded?
Later, we were concerned about: Can the model read projects, run commands, and modify files?
Now the question becomes: when the model can dispatch many agents at the same time, how do we manage these agents?

The really important ability is no longer "can I open 30 agents?" but:

- Which tasks are worthy of parallelization;
- Which tasks must be serialized;
- Which agents are read-only and which agents can write;
- which tools should be loaded on demand;
- which context should be retained and which should be abstracted;
- Which intermediate results must enter the main thread, and which ones only need to stay in the log;
- When should you stop the agent instead of continuing to expand the team?

From this perspective, the difference between Codex and Claude Code actually reminds us of one thing:

**Agent isn't just a smarter chat box, it's becoming a new way to organize engineering. **

The organizational method itself also needs to be designed.

If you think of Codex as a lightweight scheduler that can be infinitely parallel, it can easily become heavy.
If you regard Claude Code dynamic workflow as a universal system that can automatically solve all engineering implementation problems, you will also underestimate the complexity of final implementation and verification.

A more reasonable approach is to let Claude Code be responsible for large-scale observation, disassembly and cross-validation; let Codex be responsible for code implementation, testing fixes and delivery within clear boundaries; let humans be responsible for setting goals, constraints, acceptance criteria, and judging when to stop.

This may also be an increasingly important ability to use agent tools: not to order more agents to work, but to design a workflow that will not bring down yourself and the computer.

## References and fact boundaries

I reviewed the following publicly available information on July 6, 2026. Official documents are used to confirm the tool mechanism; GitHub issues are only used as user reports and fault clues, and are not regarded as official conclusions.

[^codex-subagents]: [OpenAI Developers: Subagents - Codex](https://developers.openai.com/codex/subagents)
[^codex-concepts]: [OpenAI Developers: Subagents - Concepts](https://developers.openai.com/codex/concepts/subagents)
[^codex-best-practices]: [OpenAI Developers: Codex best practices](https://developers.openai.com/codex/learn/best-practices)
[^codex-worktrees]: [OpenAI Developers: Worktrees - Codex app](https://developers.openai.com/codex/app/worktrees)
[^claude-subagents]: [Claude Code Docs: Create custom subagents](https://code.claude.com/docs/en/sub-agents)
[^claude-context]: [Claude Code Docs: Explore the context window](https://code.claude.com/docs/en/context-window)
[^claude-workflows]: [Claude Code Docs: Orchestrate subagents at scale with dynamic workflows](https://code.claude.com/docs/en/workflows)
[^claude-agents]: [Claude Code Docs: Run agents in parallel](https://code.claude.com/docs/en/agents)
[^claude-worktrees]: [Claude Code Docs: Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees)
[^claude-agent-teams]: [Claude Code Docs: Orchestrate teams of Claude Code sessions](https://code.claude.com/docs/en/agent-teams)
[^codex-memory-issue]: [OpenAI Codex GitHub issue #23260: CLI: subagents memory leak](https://github.com/openai/codex/issues/23260)
[^codex-mcp-issue]: [OpenAI Codex GitHub issue #25015: Codex app-server leaks MCP process stacks for subagents](https://github.com/openai/codex/issues/25015)
