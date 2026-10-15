# Loop Engineering: Designing Feedback Loops That Keep AI Agents Moving

In recent days, I have seen a word in the AI ​​coding agent circle: **Loop Engineering**.

I was a little wary at first. It has been too easy for new terms to emerge in the Agent field in the past two years: Prompt Engineering, Context Engineering, Harness Engineering, Agent Workflow, Skills, Subagents, and Dynamic Orchestration. Many words sounded like the New World for the first time, but after a while I realized that they were just old engineering habits replaced with an AI shell.

But this time I didn't paddle away quickly.

The reason is very specific: when I recently used Codex, Claude Code and a bunch of local skills to build a website, write articles, and run screenshot QA, it became more and more obvious that what really consumes people is not just "how to write the next prompt". A lot of the time, I’m doing a human loop.

I ask the Agent to change a file, and after it has finished changing it, I look at the diff.  
I run the test and post the failures.  
If it changes again, I will run lint, build, and take screenshots of the page.  
If the image does not load, the SVG is too crowded, or there are dark code boxes in the article, I will remind it again.

On the surface this is chatting, but in fact the controller is still me. I am responsible for triggering the next round, for judging whether there was an error in the previous round, for inserting error information back into the context, and for deciding when to stop.

Loop Engineering What made me stop and think was whether this controller could be engineered.

Addy Osmani explained this change very directly in [Loop Engineering](https://addyosmani.com/blog/loop-engineering/) posted on June 7, 2026: The focus is no longer on the person prompting the Agent one after another, but on designing a system that will drive the Agent to continue to act.

![Screenshot of Addy Osmani’s definition of Loop Engineering](/images/blog/loop-engineering-agent-feedback-loops/addy-loop-engineering-excerpt.webp)

*Addy’s entry point is very sharp: we are not just writing a prompt, but designing a system that can determine the next round of actions. *

I like this statement, but I prefer to push it back to the engineering site to understand it.

An Agent loop is not about “making the model run a few more rounds.” It should answer these questions: what is the goal, what to look at after failure, how to check after completion, where to write the status, when to continue, when to stop, and when it must be handed over to others.

This is larger than prompt and a little more complex than a workflow diagram.

## Don’t throw away prompt yet.

The most common misrepresentation of Loop Engineering is that it is packaged as "Prompt Engineering is dead".

I don't think so.

Prompt is still important. A loop still needs clear task description. Context is also important. What files the Agent reads, what logs it reads, and what rules it gets in each round will affect its next decision. Harness is more important because the tools, permissions, sandbox, state, and validation are all in the harness.

Loop Engineering is more like organizing these things into a system that will be driven by feedback.

I will break it down like this now:

|Hierarchy|Main questions|Work object|
|---|---|---|
| Prompt Engineering |How to explain the model clearly|single instruction|
| Context Engineering |What to show the model|Files, documents, history, rules, tool results|
| Harness Engineering |In what environment does the model act?|Tools, Permissions, Status, Sandbox, Observation, Evaluation|
| Workflow Engineering |How to organize multiple steps and roles|Execution process|
| Loop Engineering |How the system continues, verifies, or stops based on feedback|target, observation, verification, status, stop condition|

If a task ends with one answer, Loop Engineering may be over-engineered. To change a sentence of copy, explain a concept, generate a small function, just prompt is enough.

But if the task will experience multiple failures, multiple verifications, and multiple status updates, the situation changes. Repairing flaky tests, migrating APIs, handling PR review comments, automatically triage CI failures, long-term sorting of technical debt, and continuous improvement of a benchmark score. The difficulty of these tasks is not the first prompt, but whether each subsequent round can be stable.

This is the entrance to Loop Engineering.

## I prefer to understand it using the duty system

First think of an ordinary engineering site.

The team looks at CI in the morning: which jobs are down, which ones are flaky, which ones were introduced by recent submissions, which ones need an owner, and which ones can be repaired directly. People will open the log, determine whether it is an environmental problem, find the relevant files, try to repair it, and rerun the test. If the test passes, update the PR; if it cannot be repaired, write down clearly what permissions are missing, which upstream service is unstable, and which business rules require confirmation.

This is a loop.

Previously the controller of the loop was a human. Loop Engineering's idea is to dismantle this set of duty logic and let the Agent run on its own within the boundary.

It can discover tasks from CI failures, read logs, locate files, make minimal changes, run verification, update assumptions on failure, and stop when boundaries are exceeded.

I'll break this loop into seven components:

|components|questions it answers|
|---|---|
| Trigger |When does this cycle start? Manual, scheduled, CI failure, issue creation, PR comment?|
| Goal |What exactly are you trying to accomplish this time? What counts as done?|
| Context |Which files, documents, logs, rules, and history does the Agent read first?|
| Action |What actions can Agent take? Read, write, run commands, adjust API, open PR?|
| Observation |How does it know whether the action just now has any effect? Test, lint, build, screenshot, log, trace?|
| Verification |Who is qualified to say "pass"? Model reviewer, static inspection, testing, manual review?|
| State & Stop |Where does the progress exist? When to continue, when to stop, and when to hand it over?|

The most critical thing here is not Action, but Observation, Verification and Stop.

When many people understand Agent for the first time, they will focus on "whether it can do something": whether it can change the code, whether it can call tools, whether it can access the database, and whether it can open a browser. But once the Agent enters the workflow, the question will quickly become: After it takes action, how does it know that it has done the right thing? Who stops it when it makes consecutive mistakes? Will the system misjudge it as complete when it is only half completed?

This picture is the mental model I prefer to use.

![Loop Engineering control loop diagram](/images/blog/loop-engineering-agent-feedback-loops/loop-control-plane-en.svg)

*A mature Agent loop is not about "trying again", but the trigger, target, context, action, observation, verification, status and stop conditions jointly determine the next round. *

## Why is this word popping up now?

Loops are certainly not new.

There has always been a loop in software engineering: if the test fails, then repair it, if the CI fails, then recheck, if there is a production alarm, then roll back, and after user feedback, iterate again. TDD, CI/CD, DevOps, and observability all deal with feedback loops.

The new thing about Loop Engineering is that the executors in the loop have changed.

In the past, tests told people to fail, people to judge, people to fix, and people to submit. Now the Agent can take on some of the actions: reading failed tests, looking at stack traces, searching the code, modifying the implementation, running commands, and continuing to the next round based on the results.

This forces a lot of circular logic originally hidden in the human brain to be written into system contracts.

I think there are three main reasons why the term 2026 suddenly became apparent.

First, the Agent’s tool capabilities are sufficient.

Tools such as Claude Code, OpenAI Codex, and Cursor are no longer just chat boxes. They can connect to file systems, terminals, git, browsers, MCP, issue trackers, and CI. Anthropic's Claude Code document formalizes the capabilities of project memory, hooks, MCP, and skills; the OpenAI Codex document also formalizes [goals](https://developers.openai.com/codex/use-cases/follow-goals), [skills](https://developers.openai.com/codex/use-cases/reusable-codex-skills), [subagents](https://developers.openai.com/codex/subagents) and [sandbox / approvals](https://developers.openai.com/codex/agent-approvals-security) These boundaries are written into the product description.

These things come together and the Agent is no longer just answering.

It starts executing.

Second, the task duration has become longer.

In the past, we were used to treating the model as a one-time function: input prompt and output the answer. Nowadays, more and more tasks will last tens of minutes or even longer: migration, refactoring, experiments, benchmarks, CI repairs, document generation, PR review.

The `/goal` document of OpenAI Codex emphasizes that tasks suitable for goal usually have clear goals, verification loops and stopping conditions. This design itself shows that long tasks cannot be supported by just one opening sentence.

Once the task becomes longer, the marginal value of a single prompt decreases. What really matters are state, checkpoints, validation commands, fail exits, and permission boundaries.

Third, everyone is beginning to realize that it is dangerous to "let the Agent feel complete".

An Agent says "It's done" after writing the code. This sentence itself doesn't make much sense. It’s possible for human developers to submit bugs with confidence, let alone models.

The title of SonarSource's article on June 11, 2026 is very cruel: [Loop engineering without verification is just automation](https://www.sonarsource.com/blog/loop-engineering-without-verification-is-just-automation/).

![Sonar’s emphasis on verification screenshot](/images/blog/loop-engineering-agent-feedback-loops/sonar-verification-excerpt.webp)

*If there is no verification, the loop will just keep the system moving; with verification, the system will know why it continues and why it stops. *

I think this sentence captures the core.

Automation simply requires the system to keep moving. Loop Engineering requires the system to know why it continued, why it stopped, and why the result is trustworthy this time.

## ReAct is the action mode, Loop Engineering is the control structure

If you chase forward, the Agent loop can easily catch ReAct.

This 2022 paper from ReAct alternates reasoning and acting: the model is not just thinking, nor just doing, but switching back and forth between thinking, action, and observation. This explains why an Agent can make changes while trying out a single task.

But I feel like Loop Engineering is talking about another level.

ReAct is more like the internal action mode of Agent: think about it, do it, see the result, and think about it again.

Loop Engineering is more like the control structure of an external system: who triggers the Agent, which contexts the Agent reads, which tools can be used, who verifies the results, where the status is written, where to continue next time, and handed over to the person after a few rounds of failure.

in other words:

|question|ReAct cares more|Loop Engineering cares more|
|---|---|---|
|action unit|Alternating reasoning and action within a single task|How to advance the multi-round execution system|
|Feedback sources|Tool observation, environment return|Testing, logs, screenshots, reviews, status records, manual gate|
|Failure handling|Continue reasoning or change actions|Update status, reduce scope, retry, stop or handover|
|project boundary|How the model behaves|How systems constrain actions|

This is also where it connects with Harness Engineering.

Harness allows Agent to have a controllable operating environment. Workflow gives structure to complex tasks. Loop allows feedback to really drive the next round.

A workflow without loops may just be a linear SOP.  
A loop without verification may just be automated.  
A loop without state makes it easy to start from scratch every round.  
A loop without a human gate is more dangerous the stronger it is.

## The goal of a good loop is not a wish, but an acceptable end point.

I will now use a very simple criterion to judge whether the loop design is good: whether it can allow the Agent to safely approach the target without relying on human reminders every round; if it cannot approach the target, whether it can stop gracefully.

The first thing is to write the goal into an acceptable end point.

"Optimize dashboard performance" is not a good goal.

A better way to write it is:

|target field|Example|
|---|---|
| Objective |Reduce the dashboard first screen P95 loading time to less than 2 seconds|
| Success condition |`pnpm test dashboard`, `pnpm lint`, `pnpm build` passed|
| Non-goals |No changes to the data permission layer, no introduction of new dependencies, and no large-scale reconstruction|
| Evidence |Lighthouse recording, performance logs, target test output|
| Stop rule |Stop when there is no new progress for 3 consecutive rounds, or when the permission model must be changed|

The difference is that the latter has acceptance boundaries.

Agents should not rely on feeling to judge that they are done. It should know what evidence is needed for completion. If the evidence cannot be obtained, it cannot be said to be completed.

This is something I have been reminded of repeatedly in my own projects. For example, publishing an article may seem like just "writing the text", but the real doneness includes at least: the Markdown frontmatter is correct, the image path exists, SVG can be rendered, the page does not overflow horizontally, the mobile terminal is not crowded, `npm test` passes, and `npm run build` passes. Without one link, the article may look good locally but not online.

The value of Loop Engineering is to write these things that "the human brain knows to check" into the task contract.

## Context needs to be designed, not ad hoc

Loop cannot rely on people to post READMEs, post error reports, and make up rules every time.

If a project often requires Agent to do things, long-term rules should be stored in machine-readable places: `AGENTS.md`, `CLAUDE.md`, `.codex/skills`, `.claude/skills`, runbook, test commands, architectural constraints, review checklist.

Claude Code's documentation discusses project memory, hooks, skills, and MCP in the project running mode; Codex's skill documentation also emphasizes that saving repetitive workflows as skills allows the Agent to act in stable steps in subsequent tasks.

The idea behind it is simple: don’t make the Agent re-guess your project culture every time.

If you have been reminded of the same rule three times, it should not continue to exist only in the chat history.

I feel deeply about this point. In this blog project, article publishing is no longer just about "writing a Markdown". It has details such as image specifications, cover path, screenshot QA, build commands, branch release conventions, Chinese narrative style, and do not put concept materials into dark code boxes. Just relying on my temporary explanations in the chat, the Agent would miss a little bit every time.

Only by writing these things into skills and project rules can the loop be stabilized.

## Observation signals must be real

Many agents fail, not because they can’t write, but because they don’t see real-world feedback.

It writes the front-end component but does not open the browser.  
It changed the API, but didn't make the actual request.  
It passed the unit tests but failed to run the integration tests.  
It says "should be possible" but without any evidence.

When Daniel Demmel discussed inner loop and outer loop in [Feedback loop engineering](https://www.danieldemmel.me/blog/feedback-loop-engineering), he emphasized this direction: Don't just let the Agent complete a bunch of actions that seem reasonable, but let it see how the code behaves in an environment close to real production.

In the Agent era, the value of tests, logs, traces, screenshots, CLI, and structured error messages will become even higher. Because they are not only for people to see, but also for the Agent to see, so that the Agent can correct the next step.

Here I will divide it into three layers:

|Signal|effect|example|
|---|---|---|
|Quick feedback|Let the Agent know as soon as possible whether the local modification is damaged or not| targeted test、typecheck、schema validate |
|Scene feedback|Check the user's real path| browser screenshot、API smoke test、integration test |
|Trajectory feedback|Analyze why it failed|trace, log, diff review, failure summary|

If there is only the first layer, the agent can easily test for overfitting.  
Without the first layer, the Agent will fly blindly in large scenes.  
Without the third layer, it would be difficult for the team to turn failures into better loops for the next time.

## A validator cannot be just another confident model

Let an Agent write code, and then let the same Agent say "I checked it", this is not called verification.

Having another model reviewer take a look at it would be better, but not enough. Model verifier can look at intent, semantics, boundary conditions and risks, but in the end it is best to have deterministic gates: testing, lint, typecheck, static analysis, security scanning, schema verification, manual approval.

Anthropic talked about the evaluator-optimizer pattern in [Building effective agents](https://www.anthropic.com/research/building-effective-agents): one model is generated, another model evaluates and gives feedback, and the cycle continues until the quality meets the requirements. This mode is very useful, but in real projects, I would add another layer of hard gates.

The model reviewer is responsible for finding "this doesn't look like what we want."  
Deterministic verification is responsible for saying "this can't pass".  
Manual review is responsible for determining whether "this should be merged."

These three are not substitutes for each other, but are layered.

A relatively stable verification structure probably looks like this:

|layer|What to check|Not suitable for replacing what|
|---|---|---|
| LLM verifier |Logic, intent, omissions, boundary conditions, stylistic deviations|Real running results|
| Deterministic gate |Test, lint, build, schema, snapshot, repeatable check|Product judgment and architectural choices|
| Human gate |Permissions, business rules, security risks, value judgments, online responsibilities|Low Risk Mechanical Inspection|

This is why I think Loop Engineering does not make Agents more free, but adds verifiable boundaries to freedom.

A loop without boundaries becomes a token funnel.  
Only loops with boundaries can become productive.

## The status should be written outside the system

When humans do things, the state can be temporarily stored in the mind.

Agent cannot.

If a loop is to span multiple rounds, sessions, and agents, it must have external states: current goal, tried solutions, failure reasons, passed verification, remaining risks, and next entry.

The format can be very simple: a `.agent-state/fix-ci.md` file, an issue comment, a PR summary, a checklist, and a Linear record.

The point is not the format, but that the state should not exist only in the model context.

Context compresses, drifts, and details are lost. External states are recoverable.

I increasingly feel that this is where many Agent systems hit a wall when going from demo to production. In Demo, the context is still short, and everything is in a chat window; in production, when the tasks become longer, the status becomes scattered. The Agent still remembers "it needs to be fixed", but forgets "the schema cannot be changed", "the scope cannot be expanded" and "no progress has been made in three rounds and it needs to be stopped".

Part of Loop Engineering's job is to put these key states in a position where they can be read in the next round.

## Must be allowed to "safely not complete"

A mature loop should not only have PASS and FAIL.

It also requires at least these states:

|state|meaning|
|---|---|
| `DONE_VERIFIED` |Completed and verified|
| `BLOCKED_NEEDS_HUMAN` |Requires human judgment or permission|
| `SAFE_INCOMPLETE` |For security or perimeter reasons, the correct choice is not to continue|
| `NO_PROGRESS_LIMIT_REACHED` |If there is no new progress for multiple consecutive rounds, consumption will stop.|
| `OUT_OF_SCOPE_CHANGE_REQUIRED` |To achieve the goal, you must change things that are beyond the scope.|
| `INSUFFICIENT_EVIDENCE` |Insufficient evidence to declare completion|

The problem with many automated systems is that "not completed" is regarded as a bad result.

But for the Agent loop, some "incomplete" is exactly the correct result.

When it comes to production databases, payment processes, user privacy, security-sensitive samples, legal judgments, and architectural direction selection, the Agent can organize evidence, propose solutions, and do low-risk parts, but it cannot cross the boundary in order to make the loop green.

A mature loop does not always complete the task.

It should know which tasks it should not perform.

## Which tasks are best suited to be looped first?

I don't think all tasks should be looped.

Many times, a normal conversation is faster. When the task is small, the risk is low, and the verification is weak, adding a loop will only increase the complexity.

I will prioritize the following types of tasks into loops.

**CI triage loop**: Triggered every time CI fails. If the Agent fails to read the job and clusters errors, it determines whether it is flaky, environmental problems, dependency problems or code problems. For minor problems that can be fixed, fix them yourself. For those that cannot be fixed, clearly state the owner, evidence, and next steps.

**PR comment loop**: When PR receives a review comment, the Agent first classifies the comment into: bug, style, test, product issue, architecture dispute, and out of scope. Change items that can be changed item by item, and generate explanations and a list of questions for items that cannot be changed.

**Test-driven bug fix loop**: Reproduce the failure first, then make minimal repairs, then run targeted tests, and then run related broader tests. The root cause hypothesis needs to be updated for each failure, rather than repeating the same modification.

**Migration / refactor loop**: First build the impact map, and then advance it in modules. Each stage has regression testing and compatibility checks. The status file records migrated modules, unmigrated call points, temporary compatibility layers, and rollback plans.

**Deep verification loop**: Before publishing articles, technical reports, or product claims, extract factual statements, numbers, dates, quotes, and causal judgments from the text, then find the sources one by one, and finally give statements of credibility and need for downgrade.

**Knowledge reflection loop**: Each time the Agent solves a difficult problem, it extracts valuable experience: new test commands, project conventions, pitfall records, common errors, and review preferences. Candidates are generated first, and then people decide whether to write them into `AGENTS.md`, skill or runbook.

I would start with repetitive, low-risk, strong validation tasks. Don’t loop tasks that are open, heavy on value judgment, and weak on verification right from the start.

## The most underestimated risk

Loop Engineering sounds tempting because it automates the work of "I urge the Agent back and forth".

But it also amplifies the Agent's errors.

An Agent that cannot loop may stop after one wrong turn. An agent that can loop may miss many rounds if the boundaries are not clearly written, and each round will appear to be very hard.

There are six categories of risks that I worry about the most.

**First, fake completion. ** The Agent does a part of the work and then gives a complete summary that looks like it's done. But the test was not fully run, the boundaries were not covered, and there was hidden damage in the diff. The solution is not to ask the Agent to "be more serious" but to define done as evidence.

**Second, test for overfitting. ** Agent writes fixes that only satisfy the current use case in order for the test to pass. Verifier needs to check for hard-coded test values, lower assertions, remove failed test cases, and bypass real business logic.

**Third, Context drift. ** As the mission runs longer, the original goals, prohibitions, and boundaries will fade. After context compression, multi-agent aggregation, and status transcribing, the Agent may still remember "it needs to be fixed" but forget "the schema cannot be changed".

**Fourth, Verifier blind spot. ** Just because two models confirm each other does not mean they are truly correct. If the maker and reviewer share the same faulty assumption, they may be wrong together smoothly.

**Fifth, costs are out of control. ** Loops inherently consume more tokens, tool calls, and CI minutes. A loop without a maximum number of rounds, a budget, a timeout, and a no-progress stop condition is not an engineering system, but more like a slot machine.

**Sixth, authority exceeds boundaries. ** Reading code, changing code, running tests, accessing the network, connecting to databases, calling production APIs, pushing branches, and deploying online are completely different permission levels. The security document of OpenAI Codex talks about sandbox, approval, and network control separately. I think this is not conservative, but a prerequisite for the agent to be used safely.

I'm now less and less romantic about Agent's freedom.

Being able to do something is important, but being able to be stopped is even more important.

## After Loop, probably Control Plane

If I continue to push this line forward, I will temporarily put the next keyword on **Control Plane Engineering**.

What Prompt changes is how to write a sentence. Context changes what the model sees in the world. Harness puts the model into an execution environment with tools, permissions, sandboxes, and observations. Loop once again turns an execution into a continuous system that is driven by feedback, constrained by verification, and stopped when necessary.

Following this direction, the next layer probably won't just be a more complex loop.

Because when there are CI triage loop, PR review loop, test repair loop, docs update loop, and security remediation loop at the same time in a team, the really troublesome things will be transferred from within a single loop to between loops.

Which of them will run away first? Who can change the code? Who can only give advice? Who can read production logs? Who has access to user data? When there is a conflict between the safety loop and the release loop, who takes precedence? After an Agent fails for three consecutive rounds, should it continue to consume the budget, or should it be paused and handed over to someone else?

These questions cannot be answered by a single prompt, context, harness or loop alone.

IBM describes [agent control plane](https://www.ibm.com/think/topics/agent-control-plane) as the system for deploying, running, monitoring and governing AI agents at the organizational level, and distinguishes between the data plane responsible for executing tasks and the control plane responsible for coordination, rules and life cycle management. When Speakeasy discussed [AI control plane](https://www.speakeasy.com/resources/ai-control-plane), it also focused on connection, identity, policy, and observability, which are more run-time governance parts. Fiddler's [Control Plane for AI Agents](https://www.fiddler.ai/control-plane) is more like treating it as a trust layer that can intervene before and after the Agent acts.

This does not conflict with Loop Engineering, but feels like a natural extension.

Loop makes a single Agent get used to it. Control Plane 让很多 Agent 的习惯不至于互相打架。

The name may not stick in the end. It may be called AgentOps, Agent Runtime Governance, Agent Operating System, or it may be called a more product-oriented name. But the outline of the migration direction can already be seen: the person's position will move back one layer.

From writing prompts to maintaining context; from designing harness to designing loops; and then, maybe designing a system that allows multiple loops to be scheduled, constrained, observed, and held accountable.

Low-level operations will continue to be automated.  
Senior management responsibilities will also be pushed more heavily.

## How would I start using it

If I were asked to implement Loop Engineering in my own project today, I would not be a "fully automated software engineer" right away.

I'll start with three very small loops.

The first one is **test repair loop**.

Only the current branch is allowed to be read and written, only specified tests and lint are allowed to be run, schema is not allowed to be changed, and dependencies are not allowed to be introduced. Stop if there is no convergence for three consecutive rounds. Every time you finish, you must write: reason for failure, modified files, verification commands, and remaining risks.

The second one is **PR comment loop**.

Only process review comments that are explicitly executable. Architecture disputes, product judgments, and scope expansion are all turned into problems and are not automatically corrected. The goal of this loop is not to "make all comments disappear", but to turn comments into a processable queue.

The third one is **knowledge reflection loop**.

Each time the Agent completes a task, it automatically extracts experience worth accumulating: new test commands, project commitments, pitfall records, common mistakes, and review preferences. Candidates are generated first, and then people decide whether to write them into the project memory, skill or runbook.

These three loops are small, but they are representative.

The first solution is execution.  
The second addresses collaboration.  
The third addresses compound interest.

Once these three categories are stable, consider larger CI triage, migration, deep verification or automatic issue handling.

## Ending: Agent is changing from a tool to a system

The term Loop Engineering may soon become obsolete as well.

There will most likely be a lot of content about "Learn Loop Engineering in ten minutes", "prompt is dead" and "everyone must write loops".

But if you take away the noise, the direction behind it is clear.

AI Agent is no longer just a smart chat partner. It starts to enter repo, terminal, CI, issue tracker, browser, logging system, design draft, database and enterprise workflow.

Once the Agent enters these places, we can't just ask:

"How to write this prompt?"

Also ask:

"How to start this mission?"
“What context does it read in?”
"How does it know it's wrong?"
"Who's qualified to say it's right?"
"Where does it write the status?"
"When does it have to stop?"
“Can the system stop it when it crosses the boundary?”

This is where Loop Engineering really matters.

It's not about doing less engineering.

On the contrary, it brings the AI ​​Agent back into engineering.

In the past, we put a lot of judgments in the human brain, relying on experience, feel, and back-and-forth conversations. Now that Agents are increasingly capable of execution, these implicit judgments must be written as goals, contexts, tools, validators, states, and stopping conditions.

So I prefer to think of Loop Engineering as a reminder:

Don’t just design what the Agent will do.

You also need to design how to know that you have done it right after you finish it; how to continue when you don't do it correctly; how to stop when you can't continue.

This may be the dividing line from "being able to use AI" to "being able to engineer AI".

## References

1. [Addy Osmani, “Loop Engineering”, 2026-06-07](https://addyosmani.com/blog/loop-engineering/)
2. [SonarSource, “Loop engineering without verification is just automation”, 2026-06-11](https://www.sonarsource.com/blog/loop-engineering-without-verification-is-just-automation/)
3. [OpenAI Codex Docs, “Follow a goal”](https://developers.openai.com/codex/use-cases/follow-goals)
4. [OpenAI Codex Docs, “Save workflows as skills”](https://developers.openai.com/codex/use-cases/reusable-codex-skills)
5. [OpenAI Codex Docs, “Subagents”](https://developers.openai.com/codex/subagents)
6. [OpenAI Codex Docs, “Agent approvals & security”](https://developers.openai.com/codex/agent-approvals-security)
7. [Anthropic Docs, “Claude Code overview”](https://docs.anthropic.com/en/docs/claude-code/overview)
8. [Anthropic Docs, “Claude Code hooks”](https://docs.anthropic.com/en/docs/claude-code/hooks-guide)
9. [Anthropic Docs, “Claude Code skills”](https://docs.anthropic.com/en/docs/claude-code/skills)
10. [Shunyu Yao et al., “ReAct: Synergizing Reasoning and Acting in Language Models”, arXiv:2210.03629](https://arxiv.org/abs/2210.03629)
11. [Daniel Demmel, “Feedback loop engineering”, 2026-01-31 / updated 2026-06-02](https://www.danieldemmel.me/blog/feedback-loop-engineering)
12. [Anthropic, “Building effective agents”, 2024-12-19](https://www.anthropic.com/research/building-effective-agents)
13. [IBM, “What is an agent control plane?”](https://www.ibm.com/think/topics/agent-control-plane)
14. [Speakeasy, “AI control plane: the architecture for AI governance and security”](https://www.speakeasy.com/resources/ai-control-plane)
15. [Fiddler AI, “The Control Plane for AI Agents”](https://www.fiddler.ai/control-plane)
