# Harness Engineering: Why Agent Limits in 2026 Are Set by Runtime, Not Prompting

If you have been reading content related to AI Agent recently, you should have clearly felt a change: the focus of discussion is slowly shifting from "how to write prompts better" to "how to make the agent work continuously in the real world without losing control."

This is not a small change, but a paradigm shift.

Enough has been said about Prompt Engineering over the past two years. Later, with the rise of RAG, long-term memory, tool description, and workflow orchestration, more people began to use a new word to describe the advanced stage: Context Engineering. It emphasizes not the copywriting skills of a single question, but how to accurately feed the truly useful information to the model before each step of reasoning.

But by 2026, both layers are beginning to seem insufficient.

The reason is simple: **When the model is upgraded from answering questions in one go to completing complex tasks in minutes, hours, or even across multiple days, what really determines success or failure is no longer just the prompt itself, nor is it just the context organization, but the entire operating system. **

A new word that is frequently mentioned today is used to describe this matter: **Harness Engineering**.

This word can be translated as "driving engineering", "reins engineering" or "Agent operating environment engineering". No matter how you translate it, it points to the same thing: in order to make an LLM truly a controllable, testable, recoverable, and long-term agent, we must build a complete set of constraints, states, tools, verification, and feedback systems around the model. The model is just the engine, the Harness is the entire car.

I think this is the most important concept to understand this year. Because it is not a new marketing slogan of a certain company, but a reality that different camps such as OpenAI, Anthropic, LangChain, Firecrawl, and Terminal-Bench are emphasizing almost at the same time: the bottleneck of **Agent is increasingly not "whether it can answer", but "whether it can work reliably." **

There are three things I want to do with this article.

First, make the term Harness Engineering clear to prevent it from becoming another vague buzzword.  
Second, string together first-hand materials from OpenAI, Anthropic, LangChain, Terminal-Bench and Firecrawl to explain why this concept will suddenly become important in 2026.  
Third, try to answer a more realistic question: What does Harness Engineering mean to developers and teams, and will it become the core competency of the next stage of AI engineering.

In order to understand more intuitively what it manages, you can first look at an architecture diagram. You will find that **Prompt and Context are just two of them. What truly turns the Agent into an operational system is the outer set of runtime, status, tools, guardrails, evaluation and feedback closed loops. **

![Agent Harness and Evaluation Harness Architecture Diagram](/images/blog/harness-engineering-agent-era/architecture-labeled-en.svg)

*The harness here is not a prompt task, but a set of system responsibilities around model running, tool permissions, state persistence, trace, grader, and feedback improvements. *

--- 

## 1. From Prompt to Context to Harness: Why is this evolutionary chain inevitable?

If the evolution of AI engineering in the past two or three years is drawn into a main line, it can be roughly viewed like this:

- Prompt Engineering solves the problem of "how to speak the model in a single call so that it is easier to understand"
- Context Engineering solves "what information should enter the context in multiple rounds of calls"
- Harness Engineering solves "how the entire Agent system is constrained, orchestrated, verified and maintained outside the model"

There is a very critical judgment here: **Harness Engineering is not a replacement for Prompt Engineering, nor is it a negation of Context Engineering, but rather incorporates the first two into a larger system perspective. **

Prompt is still important. System prompts, tool descriptions, few-shot examples, character boundaries, these things are still valid today. Anthropic clearly stated in its article about Context Engineering that Prompt Engineering is still an important part of building an Agent, but it is no longer the whole story. [Anthropic《Effective context engineering for AI agents》](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

Context is also still important. Especially when the Agent enters the stage of loop execution, long-term operation and multi-tool collaboration, context management almost determines whether the model will be "distracted" at every step. Anthropic also particularly emphasizes that the more context of LLM, the better, but a limited attention budget; when the context continues to expand, the model will experience obvious "context rot". [Anthropic《Effective context engineering for AI agents》](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

![Anthropic’s dismantling of Prompt Engineering and Context Engineering](/images/blog/harness-engineering-agent-era/evidence/anthropic-prompt-vs-context-engineering.webp)

*Anthropic explains context engineering by splitting the context system required for a single prompt and agent into two layers: the latter includes not only instructions, but also documents, tool results, memory, system status, and message history. Image source: Anthropic Engineering. *

But the problem is that even if you write the prompt well and manage the context carefully, the Agent will still overturn in the real environment.

It may:

- Repeatedly retry on an incorrect branch, forming an infinite loop
- Misusing tools or even calling commands that shouldn't be called at all
- Produce results that appear correct but are actually unverified
- Losing critical state in cross-session tasks
- Forget core constraints after context grows long
- Completing a task in a "reasonable but wrong" way, with the final result being completely unusable

That’s why Harness Engineering is here. Because once the task changes from "answering a question" to "continuously working and delivering results", engineers have to face a very realistic fact:

**LLM is not a complete system, it is just a high-dimensional reasoning capability. What really turns it into a product is the operating mechanism wrapped around it. **

Firecrawl is very straightforward when explaining Agent Harness: Prompt Engineering is just optimizing a model call; Context Engineering designs the information that should enter the context at each step; and Harness is further responsible for tool execution, state storage, session management and error recovery, that is, those parts that "happen outside the context window, but determine whether the system can work." [Firecrawl《What Is an Agent Harness?》](https://www.firecrawl.dev/blog/what-is-an-agent-harness)

I think this is the best way to understand the whole concept.

If Prompt is what you say to the driver, and Context is the map and information along the way, then Harness is the entire highway itself: lane lines, guardrails, toll booths, emergency lanes, monitoring, speed limit signs, navigation linkage, and breakdown rescue. Without this infrastructure, no matter how good a driver is, it will be difficult for him to run long distances stably.

---

## 2. What is Harness Engineering talking about: It is not a framework, but a layer of system responsibilities.

At this point, a common misunderstanding needs to be dispelled: Harness Engineering is not the name of a specific open source framework.

It's not LangGraph, it's not Deep Agents, it's not Claude Agent SDK, and it's not Harbor. It is more like a layer of engineering responsibilities, a set of design goals, and a system approach.

Anthropic makes a very clear distinction when discussing Agent evals:
**agent harness (or scaffold)** is a system that allows the model to "act as an agent";
**evaluation harness** is a system that allows you to "evaluate whether this agent works or not."  
The two concepts are related, but not identical. [Anthropic《Demystifying evals for AI agents》](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

This distinction is very important, because many teams now confuse "can run" and "can be verified" into the same thing when making Agents. In fact, they are at least two layers:

### 1. Agent Harness: Give the model the ability to act in the long term

This layer includes but is not limited to:

- Tool registration and execution
- state persistence
- session resume
- Subagent Orchestration
- Permission control
- Contextual compression and cropping
- Retry and rollback on failure
- Task dismantling and scheduling

This is very typical in the documentation of Claude Agent SDK. It emphasizes that the SDK does not just send requests, but directly provides you with a complete set of capabilities such as file reading, command execution, Web search, MCP, permissions, sessions, Subagents, Hooks, etc., which is equivalent to programmatically exposing "the layer of Claude Code that actually makes the model work." [Claude Agent SDK Documentation](https://platform.claude.com/docs/en/agent-sdk/overview)

### 2. Evaluation Harness: Let you know whether it is reliable or not

The definition given by Anthropic in the evals article is worth copying and reading again and again: the evaluation harness is responsible for running tasks, concurrent execution, recording transcripts, calling grader, and summarizing results. In other words, you don't just feel that the agent has gotten better, but you systematically know where it has gotten better and where it has failed through tasks, trials, result status, graders, and track records. **

![Anthropic’s Agent evaluation component diagram](/images/blog/harness-engineering-agent-era/evidence/anthropic-evaluation-components.webp)

*Anthropic's eval diagram puts the evaluation harness, task, trial, outcome, grader and agent harness in the same diagram. What it emphasizes is not "seeing the final answer", but recording the complete trajectory, and then using scorers and manual review to turn behavior into comparable data. Image source: Anthropic Engineering. *

This layer often includes:

- benchmark test set
- task environment
- Scorer/Validator
- Result aggregation
- Failure track record
- Controlled experiment

Because of this, I prefer to understand Harness Engineering as an umbrella term: it covers the system design that allows the agent to run, and it also covers the feedback loop that allows it to be evaluated and iterated.

If the focus of Prompt Engineering is "writing a good instruction", the focus of Harness Engineering is:
**How to package the model into a system that is operable, debuggable, verifiable, and long-term maintainable. **

---

## 3. Why is everyone suddenly talking about Harness in 2026: Because the real world has already reached this point.

The popularity of many concepts is often not because the definitions are more beautiful, but because the old methods are no longer sufficient.

Harness Engineering is suddenly heating up in 2026. I think there are at least four practical reasons.

### 1. Agent’s task duration has changed

In the past, we defaulted to an interaction lasting more than ten seconds. It's different now.

OpenAI mentioned in its article about its internal use of Codex to build products that they have agents that can run for more than six hours at a time; and they deliberately adopted the constraint of "0 lines of manual code" to force the team to build an environment that allows the agents to truly continue to work. [OpenAI《Harness engineering: leveraging Codex in an agent-first world》](https://openai.com/index/harness-engineering/)

When the running time changes from seconds to hours, many problems that did not exist before will appear:

- How context is compressed
- How to expose log and observation data to the agent
- How to create multiple isolated instances in worktree
- How PR is self-reviewed, self-study, and self-iterated by agents
- How can technical debt be cleaned up continuously instead of manually "sweeping the shit" every week?

This goes far beyond prompt.

### 2. Agent’s failure methods are becoming more and more “engineered”

The failure of the traditional chat model usually manifests itself in wrong answers, incomplete answers, and vague answers. But Agent's failure is more complicated.

It might not say the wrong thing directly, but:

- Taking the wrong path seriously
- Used tools that seemed reasonable but were actually not allowed
- Build next steps on untested assumptions
- Because a local misjudgment caused the entire long chain task to collapse

This is why Andrej Karpathy’s assessment of the current Agent is so scathing. There is a lot of publicity around his sentence “They just don’t work”, but what is really worth remembering is not the emotion, but the mathematical intuition behind it: multi-step systems will exponentially amplify the single-step error rate. Even if each step seems okay, as long as the chain is long enough, the final mission success rate will quickly collapse.

This type of problem cannot be naturally solved by "making the model smarter". They require engineering layer capabilities such as guardrails, verification, status management, and trajectory analysis.

### 3. Everyone finally started to have a more unified measurement method

For a concept to really come to fruition, it often has to wait until it can be measured.

This is where Terminal-Bench 2.0 is important. It is not doing "chat quality evaluation", but testing the agent's ability to complete long tasks in a real terminal environment. The paper clearly states: Terminal-Bench 2.0 contains 89 difficult tasks inspired by real workflows, each task comes with an independent environment, manually written solutions and complete verification tests; the score of cutting-edge models and agents on this benchmark is still less than 65%. [Terminal-Bench paper](https://arxiv.org/abs/2601.11868)

The reason why this set of data is important is that it directly debunks many superficial claims that "the agent is very strong." If a system is good at demoing in public videos, but still often fails on a set of high-quality, verifiable, long-chain real tasks, then you must face it: the problem may not be "how to write the copy", but the harness design.

### 4. Frameworks and products begin to explicitly expose the “runtime”

In the past, many teams secretly wrote a set of agent runtimes, but they rarely regarded it as an independent concept. By 2026, this layer of things began to be publicly named and publicly documented.

Anthropic directly extracts the agent harness capabilities behind Claude Code to create an SDK.  
LangChain no longer only talks about agent abstraction, but begins to explicitly talk about “Deep Agents” and harness capabilities.  
OpenAI publicly talks about how its internal harness runs a product.  
Firecrawl is also explaining: The so-called agent harness solves specific problems such as stateless LLM, finite context, tool hallucination and multi-session continuity. [Anthropic SDK Documentation](https://platform.claude.com/docs/en/agent-sdk/overview) [LangChain Deep Agents](https://www.langchain.com/deep-agents) [Firecrawl《What Is an Agent Harness?》](https://www.firecrawl.dev/blog/what-is-an-agent-harness)

In other words, this is no longer just a "new word for the community to enjoy", but a common structure that mainstream players began to explicitly describe at the same time.

---

## 4. What are the core components of Harness: If you take it apart, it is actually very engineering.

If we look at the practices of various companies together, I think a relatively safe way to dismantle them is probably the lower six floors.

### 1. State and persistence

Once the Agent wants to work across multiple rounds, cross-tools, and cross-sessions, the state must change from "model memory" to "system assets."

This includes:

- Current task status
- Completed and unfinished subtasks
- key intermediates
- Session summary
- Recoverable checkpoint
- Long-term preferences and item memory

Anthropic mentioned in the Agent SDK related article that long-running agents require compaction to maintain context; the file system structure itself will also become a kind of context engineering; and subagents can reduce the burden on the main thread through context isolation. [Anthropic《Building agents with the Claude Agent SDK》](https://claude.com/blog/building-agents-with-the-claude-agent-sdk)

This means that the state is not as simple as "multiple storage points of historical messages", but must be able to be streamlined, restored, selectively read and managed across threads.

### 2. Tool layer and permission boundaries

Many agents are dangerous not because they say something wrong, but because they do something wrong.

Once the model has access to bash, file editing, browser, database, API, email, payment, etc., the system must answer several questions:

- What tools can it use
- In what context is the call allowed?
- How to verify tool parameters
- Are the results returned by the tool trustworthy?
- What to do after the call fails

Anthropic SDK explicitly makes allowed tools, permission boundaries, MCP, and Hooks into first-class capabilities. This in itself is a signal: the availability of the Agent no longer only depends on whether the model can call the tool, but also depends on whether the entire tool permission system has been engineered. [Claude Agent SDK Documentation](https://platform.claude.com/docs/en/agent-sdk/overview)

### 3. Restraints and guardrails

There is a sentence in OpenAI's article about Codex harness that I think is very critical: they do not micro-stipulate how the agent should do each step, but **enforce boundaries and allow autonomy within the boundaries**. [OpenAI《Harness engineering》](https://openai.com/index/harness-engineering/)

![OpenAI’s diagram of Agent knowledge boundaries](/images/blog/harness-engineering-agent-era/evidence/openai-agent-knowledge.webp)

*OpenAI uses this picture to illustrate a problem that is easily underestimated: Codex does not naturally know the tacit knowledge in team documents, Slack conventions, and code libraries; this knowledge needs to be encoded into a readable environment in order to become an effective context for the agent. Image source: OpenAI. *

This sounds like platform engineering, but it happens to be one of the most important organizational ideas in the agent era.

Guardrails can be:

- Custom lint
- Architecture dependency direction check
- schema validation
- Permission whitelist
- Structural testing
- Runtime policy engine

Some teams will misunderstand such things as "limiting model creativity", but from the perspective of the agent system, they are exactly amplifying creativity. Because once the constraints are written into the system, there is no need for people to focus on the same problem again.

### 4. Verification and evaluation

Harness does not end when the model is wrapped, it must also be continuously measured.

Anthropic's definition of eval is worth copying: task, trial, grader, transcript, outcome, evaluation harness. The value of this set of definitions is not in the nouns, but in that it forces the engineering team to transform "changes in the AI ​​system" from subjective impressions into repeatable experiments. [Anthropic《Demystifying evals for AI agents》](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

Without this layer, it’s easy to fall into an illusion: you seem to be smarter one week and dumber the next, but no one can tell what’s going on.

### 5. Observability and trajectory analysis

In the case of improving Deep Agents, LangChain emphasized that they use traces to understand the agent's failure mode in the text space, and then convert these failures into input for harness optimization. [LangChain《Improving Deep Agents with harness engineering》](https://blog.langchain.com/improving-deep-agents-with-harness-engineering/)

![LangChain Trace Analyzer Skill diagram](/images/blog/harness-engineering-agent-era/evidence/langchain-trace-analyzer-skill.webp)

*LangChain's trace analyzer skill shows another debugging method: first capture the complete call trace, then analyze the failure mode in batches, and finally let humans review the next round of harness modifications. Image source: LangChain Blog. *

This is particularly important. Because the internal weights of the model are basically a black box, but the external behavior of the agent is not. We can at least see:

- What context was entered
- What tool calls were made?
- Why does each step yaw?
- At what stage was critical information lost?
- Is it because the model is not capable enough or the harness provides error induction?

Without traces, teams can only guess. If there is a trajectory, a lot of "model failure" problems will actually be reallocated to system design.

### 6. Entropy control and continuous cleaning

This is the layer that I think is most easily overlooked, but best reflects the new reality of agent engineering in 2026.

OpenAI mentioned in internal Codex experiments that they first spent one day a week cleaning up "AI slop". Later, they encoded the "golden principles" and background cleaning tasks into the warehouse, allowing the agent to continuously scan for deviations and initiate small PRs, controlling entropy like garbage collection. [OpenAI《Harness engineering》](https://openai.com/index/harness-engineering/)

This detail is so important.

Because once a large number of codebases are generated by agents, the question is no longer just "can it be generated?" but "how to prevent it from getting messy." Part of the responsibility of Harness is to give the system the ability to continuously fight against its own entropy.

---

## 5. The most convincing case: the performance of the same model can be significantly improved by just changing the harness.

If the above is just a conceptual explanation, then the LangChain example is the most direct evidence.

In an article in February 2026, LangChain publicly wrote that they improved their coding agent `deepagents-cli` from **52.8%** to **66.5%** on Terminal-Bench 2.0, an increase of **13.7 percentage points**, and one thing they emphasized is: **The model has not been changed, but the harness has been changed. **[LangChain《Improving Deep Agents with harness engineering》](https://blog.langchain.com/improving-deep-agents-with-harness-engineering/)

![Screenshot of deepagents-cli ranking displayed by LangChain on Terminal-Bench 2.0](/images/blog/harness-engineering-agent-era/evidence/langchain-terminal-bench-improvement.webp)

*This screenshot of the list is one of the most direct evidences of "same model, changed harness" in this article: Deep Agents uses GPT-5.2-Codex, which is shown as 66.5% in the Terminal-Bench 2.0 list. Image source: LangChain Blog. *

what does that mean?

This means that at the current stage, the upper limit of many agents is not completely restricted by the basic model, but is deeply affected by the design of the external system.

Among the practices summarized by LangChain, I think the most worth remembering are:

- Use traces to understand failure patterns instead of guessing based on gut feelings
- Add a self-verification process to the model
- Reduce common model mistakes through tools and constraints
- Customize the harness according to the specific model, rather than assuming that all models will perform the same under the same harness

This last point is especially important.

LangChain clearly mentioned in the article that different models require different prompting and harness designs. Claude and Codex may not necessarily use the same set of optimal scaffolds on the same agent task. In other words, model competition and harness competition will become increasingly coupled in the future. **

This also explains why LangChain emphasized in another article "The Anatomy of an Agent Harness" that model training and harness design are forming a feedback loop: useful harness primitives are discovered, systematized, and then "habituated" by the next generation model in training. [LangChain《The Anatomy of an Agent Harness》](https://blog.langchain.com/the-anatomy-of-an-agent-harness/)

So what we see today is not just "framework layer tricks", but we are looking at a new co-evolution cycle: models and harnesses are co-evolving. **

---

## 6. The common signal of OpenAI and Anthropic: the work of human engineers is shifting from writing code to designing environment

If you only look at LangChain, you can also say that this is the narrative of the framework company; but when OpenAI and Anthropic also give similar signals from different angles, things are worth taking seriously.

### OpenAI’s signal: Humans “design the environment”, agents “perform the work”

There is a sentence in the OpenAI article that I think is most worth remembering: **Humans steer. Agents execute.**

They do not regard agents as "faster autocomplete", but instead shift the main focus of human engineers to designing environments, providing capabilities, coding feedback loops, and improving system readability and verifiability in the internal real product environment. Practices mentioned in the article include:

- Allow the application to be started by git worktree to facilitate parallel agent work
- Turn UI, logs, indicators, and traces into agent-readable context
- Use custom lints to turn architectural boundaries into hard constraints
- Use the background agent to perform "garbage collection" to continuously correct model drift.

This approach essentially says: **When the main executor is no longer a person, but an agent, the value of engineers is increasingly reflected in "building a platform" and "setting rules." **

![OpenAI’s hierarchical domain architecture and cross-layer boundary diagram](/images/blog/harness-engineering-agent-era/evidence/openai-layered-domain-architecture.webp)

*OpenAI's layered architecture diagram makes "environment design" very specific: the boundaries between business logic, provider, service, runtime, UI, repo, config, and types need to be explicitly expressed so that the agent can act stably within the boundaries. Image source: OpenAI. *

### Anthropic’s signal: Truly usable agents must be designed around long-term operation

The signal here at Anthropic is slightly different. They put less emphasis on the experimental nature of "zero handwritten code" and focused more on the real engineering problems of long-term running agents:

- context will expand and must be compacted
- The value of subagents is not only parallelization, but also context isolation
- The file system structure itself becomes part of context engineering
- eval can't just look at the last sentence of the answer, but the complete transcript, outcome and grader results.

These details all tell us: **Once the agent truly enters a complex task scenario, system engineering will quickly overwhelm prompt techniques and become the main battlefield that determines usability. **

I think what OpenAI and Anthropic are giving here is actually the same signal, but with different starting points:

- OpenAI is more like showing "how to incorporate agents into real engineering production lines"
- Anthropic is more like dismantling "why long-running agents get out of control and how to control them."

Putting the two together is the most complete map for our understanding of Harness Engineering today.

---

## 7. Harness Engineering is not a panacea: it solves system problems, not magic problems

Having said that, some cold water must be poured on.

I don't think Harness Engineering represents a magical era where "any model can be that much stronger if you just put the rack up". It solves a very specific and realistic problem, but it does not automatically solve other more essential limitations.

It cannot create reasoning capabilities out of thin air that the model does not have.  
It cannot allow a weak model to suddenly learn complex domain knowledge.  
It also cannot completely avoid non-determinism in long-link tasks.

More precisely, Harness Engineering does three things:

1. Reduce low-level mistakes that should not occur
2. Improve system stability and recovery capabilities during long tasks
3. Allows teams to discover and correct agent failure modes faster

That's important enough, but it's not magic.

If a team regards Harness as a "universal pot filler", it will easily fall into another trap: the system will become more and more complex, and the Agent will become more and more difficult to adjust.

So I think the most mature attitude should be: **Harness is not used to cover up the lack of model capabilities, but to reliably release the existing model capabilities. **

This is why both Anthropic and LangChain repeatedly emphasize eval, trace, tool design and just-enough constraints. Instead of adding more complexity, put the necessary complexity where it is most valuable.

---

## 8. What are the real changes for developers and teams?

If Harness Engineering really becomes the core theme of AI engineering in the next few years, the changes it will bring are far more than just "learning a new term."

I think there are at least three levels of change.

### 1. Developers’ core competencies will be reordered

High-value developers in the future may not be the ones who write business code the fastest, but are more likely to be the ones who are best at doing the following things:

- Design the agent's working boundaries
- Cut tasks into units suitable for agent processing
- Codify team experience into rules, tools, and validators
- Build a context system instead of manually patching context
- Locate systemic failures from traces instead of just blaming the model for "having convulsions again"

This is actually a very obvious role upgrade: from "executor" to "environment designer".

### 2. The team will increasingly look like building an AI platform rather than AI functionality

Many companies doing AI today still stay at the functional level: creating a chat portal, connecting a model, and sealing a layer of interfaces.

But Harness Engineering’s perspective will force the team to look at a lower level:

- How to define tasks
- How to save status
- How to authorize tools
- How to verify the results
- How to recover from failure
- How to monitor costs
- How to track behavior
- How to control drift

Once you start answering these questions seriously, what you are doing is not just an AI feature, but an AI operating platform.

### 3. The moat of Agent products will gradually shift to system design

There is little doubt that the model will continue to improve in the future. But as more teams receive strong enough basic models, differentiated competition will increasingly occur at the harness layer.

Who can make the agent:

- Complete tasks more reliably across multiple rounds
- Run long tasks more cheaply
- Expose the cause of the error more clearly
- Iterate over failed samples faster
- Call high-risk tools more safely
- Integrate more naturally into the team’s existing workflow

Whoever has a better chance of forming an advantage at the product level.

This is why I think Harness Engineering is likely not to be a gust of wind, but will become one of the most solid AI engineering capabilities in the next two to three years.

---

## Conclusion: The most alarming misunderstanding in 2026 is to continue to regard Agent problems as Prompt problems.

If I had to sum up my understanding of Harness Engineering in one sentence, it would probably be:

**When Agent starts to really work, what determines the upper limit is no longer what you say to the model, but what kind of world you arrange for the model. **

In this sentence, "world" includes:

- what can it see
- what can it remember
- what it can do
- Who will stop it after it makes a mistake?
- Who will inspect it after it is completed?
- How to recover after it fails
- How to combat entropy increase after long-term operation

Prompt is of course still important, and Context is of course still critical. But when bringing Agent into production, the real problems that need to be solved are becoming more and more like those hard problems in traditional software engineering: status, interfaces, permissions, verification, monitoring, maintenance, architectural boundaries, and technical debt management.

This is also the most interesting part of Harness Engineering. It looks like a new word on the surface, but it actually brings us back to a very old and very serious engineering problem:

**Ability is never available in a vacuum. Any powerful intelligence ultimately requires a system that can constrain it into productivity. **

I think the most noteworthy thing in 2026 is not "the emergence of a new agent framework", but that more and more teams are finally beginning to admit this: **AI Agent competition is shifting from model calling skills to runtime environment design. **

If this judgment holds true, then the truly outstanding AI engineers in the future may no longer be the "people who are best at writing prompts", but will become more and more like "the people who are best at designing agent infrastructure."

And this is why the term Harness Engineering really deserves to be taken seriously.

---

## References

1. [OpenAI《Harness engineering: leveraging Codex in an agent-first world》](https://openai.com/index/harness-engineering/)
2. [Martin Fowler《Harness Engineering》](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
3. [LangChain《Improving Deep Agents with harness engineering》](https://blog.langchain.com/improving-deep-agents-with-harness-engineering/)
4. [LangChain《The Anatomy of an Agent Harness》](https://blog.langchain.com/the-anatomy-of-an-agent-harness/)
5. [Anthropic《Demystifying evals for AI agents》](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
6. [Anthropic《Building agents with the Claude Agent SDK》](https://claude.com/blog/building-agents-with-the-claude-agent-sdk)
7. [Anthropic《Effective context engineering for AI agents》](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
8. [Claude Agent SDK Documentation](https://platform.claude.com/docs/en/agent-sdk/overview)
9. [Firecrawl《What Is an Agent Harness?》](https://www.firecrawl.dev/blog/what-is-an-agent-harness)
10. [Terminal-Bench 2.0 paper](https://arxiv.org/abs/2601.11868)
11. [Terminal-Bench《Introducing Terminal-Bench 2.0 and Harbor》](https://www.tbench.ai/news/announcement-2-0)
