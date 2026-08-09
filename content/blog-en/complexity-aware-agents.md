# When AI Agents Turn Tiny Edits into Audits: Knowing When to Think Less

When I work with coding agents, I keep falling into a habit that feels responsible: if a task matters, raise the thinking effort and add one more instruction—inspect everything carefully and keep running tests.

That request rarely sounds absurd. We worry that an agent will miss a dependency or break something elsewhere, so asking it to be thorough feels prudent. But the result is also familiar. A one-line copy or icon change turns into a directory survey, an architecture review, a dependency check, a full test run, and then an explanation of why more checking might still be necessary. The edit is correct. The path looks like a miniature code audit.

That is what made me stop at the paper “Do AI Agents Know When a Task Is Simple?” Its sharpest question is simple: **being able to solve hard tasks does not mean an agent can recognize that the task in front of it is easy.** The [full paper](https://arxiv.org/html/2607.13034v1) calls the resulting waste execution redundancy and asks an agent to make one judgment before spending a large context and tool budget: how much scope does this task actually need?

## This is not simply a paper saying “High thinking is useless”

There are two easy-to-confuse forms of overthinking.

One happens inside a model’s reasoning tokens. A model produces a long chain of thought for a simple question, explores many paths, and gains little or no accuracy. Other work has measured this directly in o1-like models, including [“Do NOT Think That Much for 2+3=?”](https://arxiv.org/abs/2412.21187).

The E3 paper works at a different layer: **whether the agent’s whole execution trajectory is too broad.** How many files did it read? How many tools did it call? Did it trace irrelevant dependencies? Did it begin with the heaviest acceptance check? Reasoning tokens are part of that bill, but the question has expanded from “how long did it think?” to “how much of the environment did it mobilize for this task?”

High thinking and repeated tests can be visible symptoms of an oversized execution scope. They are not the product controls this paper directly evaluates. Its real-model case study uses only gpt-4o and does not compare High or Extra High modes in ChatGPT or coding-agent products. “Research proves that high thinking makes frontier models worse” would overstate the evidence.

The claim the paper actually supports is more useful: **execution effort should not have one fixed setting. It should first follow the task, then change when verification supplies new evidence.**

## How one icon becomes a repository audit

The paper opens with an example from a personal website, which made it unusually easy for me to recognize the situation.

The page has two email links. The first uses a local `gmail-icon.svg`; the second still uses a Font Awesome icon. The request is simply to replace the second icon with the markup already used by the first. The asset exists, the location is clear, the patch is two lines, and no deployment is required.

An experienced engineer would probably locate the markup, make the change, run a check proportionate to the risk, and stop. An overcautious agent might re-inspect the icon library, directory structure, dependency configuration, and neighboring components before running the full suite. It has not lost the goal. Every step can sound defensible. It has simply treated every “maybe” at maximum strength.

That is the missing capability the paper targets: **estimate the task shape before paying a large context and tool bill.**

The authors model an agent run through latency, tokens, tool calls, and fully inspected files. They then define ACRR, the Agent Cognitive Redundancy Ratio. In plain language, ACRR asks:

> Subject to success, how much more did the agent spend than the minimum sufficient cost for this task?

If the minimum is 10 and the agent spends 50, ACRR is 4: four extra minimum-cost units were wasted. Cheap failures do not count as efficiency, because an unfinished task is not useful just because it cost less.

## E3: start with a sufficient lane and widen it only when blocked

The proposed framework is E3: Estimate, Execute, Expand.

- **Estimate:** judge difficulty, scope, risk, and confidence. Use what the instruction already reveals, plus at most a cheap probe when necessary.
- **Execute:** take the minimum viable path for that estimate. A single-file replacement stays local; clearly cross-file work gets a broader search; high-risk changes get heavier checks.
- **Expand:** when verification fails or confidence is low, widen the scope by one level. Reuse what the agent already found, trace one more dependency layer, read the missing files, and strengthen verification without restarting the job.

![E3 execution-scope flow: the agent estimates difficulty, scope, risk, and confidence, takes the minimum viable path, and expands by one level only after a failed check.](/images/blog/complexity-aware-agents/e3-scope-flow-en.svg)

*E3 is not about doing less. It is about starting with the minimum sufficient layer and using verification to decide whether more certainty is worth buying.*

Expand is the part that is easiest to miss. E3 does not tell an agent to make a guess, edit quickly, and walk away. Verification is what makes the optimistic start safe. In the paper’s ablation, removing Expand lowers cost but drops success from 100% to 85.1%. Removing Estimate preserves success, but starting minimal and expanding on every nontrivial task raises overall cost by 20%.

Estimate saves. Expand protects. Remove either one and half the idea disappears.

## The 85% cost reduction is striking—after you understand the experiment

The paper first builds MSE-Bench: 121 deterministically graded code edits across single-file, cross-file, and repository-level tiers. Every task includes an author-defined minimum-sufficient trajectory, allowing ACRR to be computed exactly.

In that controlled simulation, E3 reaches the same 100% success as the strongest baselines while reducing scalar cost by about 85%, tokens by 91%, and fully inspected files by 92% relative to Max-Context-First. Against the much stronger Adaptive Retrieval baseline, E3 still lowers scalar cost by about 16% at the same 100% success.

![Controlled MSE-Bench results: E3 remains near the minimum cost at 100% success and reduces scalar cost, tokens, and fully inspected files relative to Max-Context-First.](/images/blog/complexity-aware-agents/mse-bench-results-figure.png)

*Source: Figure 2 of the paper. The 85%/91%/92% figures describe a controlled policy simulation, not a measurement of a commercial agent.*

That qualification matters. Max-Context-First is an intentionally extreme upper-bound policy: traverse the tree, read every file, reason about the architecture, edit, then run the heavy acceptance check. The paper explicitly says that deployed frontier agents are not assumed to read an entire repository literally.

The finding that relative redundancy is greatest on the easiest tasks is also not a newly discovered law of intelligence. The authors note that it is partly mechanical: the exhaustive policy pays a roughly fixed overhead, while the minimum cost is smallest for easy tasks, making the ratio look especially large. The engineering point still holds. Fixed overhead lands on the tasks least able to justify it.

E3 does not win every tier. At the genuinely difficult Level 3, Adaptive Retrieval has a lower ACRR because E3’s optimistic start pays for an extra expansion. Its advantage is concentrated on easy and medium tasks, exactly where scope estimation is most likely to remove fixed overhead.

## With real gpt-4o, the advantage becomes much smaller

The authors knew the simulation could make the effect look too clean, so they added LLM-Case. The same gpt-4o agent receives one of three system prompts—thorough, ordinary ReAct, or E3—and edits a real vendored `toml 0.10.2` codebase. The model chooses when to grep, read, edit, and run tests. Candidate patches are graded by real hidden pytest acceptance tests. The tasks, code, and results are in the [official repository](https://github.com/eejyin/Do-AI-Agents-Know-When-a-Task-Is-Simple-Toward-Complexity-Aware-Reasoning-and-Execution).

This experiment covers five tasks, one model, and three runs per cell. The paper correctly calls it a case study rather than a powered benchmark.

The real results are much more restrained. Even when told to be thorough first, gpt-4o inspects only one to four files. It does not reproduce the simulation’s eight-plus-file over-reading. Overall, E3 uses 18% fewer tokens than the thorough policy and 4% fewer than ReAct; mean latency is 18% and 5% lower, respectively, at roughly comparable success.

![Results for gpt-4o on five real toml edit tasks: the three policies are close on simple tasks, every policy becomes much more expensive on deceptive repository-level work, and E3 is leanest overall without uniform gains.](/images/blog/complexity-aware-agents/llm-case-gpt4o-figure.png)

*Source: Figure 6 of the paper. The bars use log scales; an “x” means a policy did not solve every run in that tier.*

Two details are less useful in a promotional headline but more useful to builders.

First, on the easiest Level 1 edits, all three policies stay within the same noisy range. E3’s explicit estimate does not clearly save money. Second, the deceptive Level 3 task is expensive for every policy. The heaviest trajectories are also the ones that hit step limits, produce bad edits, or encounter a provider rate limit. Here E3’s value shifts from “always dramatically cheaper” to “does not spend itself into failure while hidden coupling grows.”

## So is frequent testing wasteful?

My answer is: it depends on whether the test is buying new certainty.

Testing is E3’s safety net. Without tests or another verifiable check, “start small” can collapse into carelessness. Waste begins when verification is disconnected from risk, evidence, and change scope: running the entire end-to-end suite for a localized copy edit; repeating a passing test without changing code or inputs; or rerunning the same command after failure without using the error to broaden the investigation. Those actions produce activity, not new information.

I find it more useful to split verification into three starting levels:

| Task shape | Initial scope | First verification | Expand when |
|---|---|---|---|
| Explicit local replacement | Target file or exact region | Syntax, local render, focused check | Location is ambiguous, focused check fails, or risk estimate changes |
| Cross-file public API change | Direct references and exports | Relevant unit tests, type check, reference search | Hidden call sites or coupling appear |
| Repository-wide or high-risk change | Dependencies, configuration, runtime path | Full suite, build, and necessary end-to-end checks | This is already an expanded task; do not pretend it is a tiny edit |

The table does not decide a team’s testing policy. It turns “check more carefully” into three verifiable questions: how large do I currently believe the change is, which check could falsify that belief, and what evidence would make me escalate?

## How I would bring E3 into my own agent workflow

The next time I ask an agent to replace an image, fix a link, or edit frontmatter on this site, I do not want to say only “be fast.” I also do not want to begin with “audit the entire project.” I want a scope contract:

1. Use one cheap localization step to classify the task as local, cross-file, or repository-level, and report confidence.
2. Name the files, tools, and stopping condition for the first pass.
3. Make the minimum viable edit and run a check matched to the current risk.
4. Expand by one level only after ambiguous localization, a failed check, a hidden dependency, or falling confidence.
5. Reuse search hits and test results instead of paying for the same context twice.

I would add one question the paper does not fully answer: **who verifies that the estimator deserves trust?** MSE-Bench relies mainly on lexical clues plus one search. Real repositories contain dynamic dispatch, configuration coupling, runtime reflection, generated code, and deployment behavior that are much harder than aliases and re-exports. An overconfident estimator can turn cost savings into missed-change risk.

That is why I do not see E3 as a universal prompt. I see it as a harness principle: make scope estimates, expansion triggers, verification levels, and stop conditions observable system state instead of hoping the model will always judge them perfectly on its own.

## The judgment I am keeping

I did not finish this paper with the answer “never turn on high thinking.” Hard tasks still deserve deep reasoning. Hidden dependencies still deserve tracing. High-risk changes still deserve full tests.

What changed is my definition of thoroughness.

A mature agent should not use the same posture for every task. It must be able to widen its search on complex work and stop when the evidence is already sufficient. Reliability comes not only from doing more, but from knowing whether the next action can add new certainty.

The next evidence I want is LLM-Case across more models, real bug fixes, and SWE-bench-style tasks. I also want to see how a learned scope estimator can save cost without becoming confidently wrong. Until those results arrive, I am taking one small rule back into my own workflows: **make the agent explain why scope must expand before allowing it to expand.**

---

**References and sources**

- [arXiv abstract: Do AI Agents Know When a Task Is Simple?](https://arxiv.org/abs/2607.13034), Junjie Yin and Xinyu Feng, submitted July 14, 2026, v1.
- Figures 2 and 6 are captured from the CC BY 4.0 paper page and attributed in place; all numbers are presented as author-reported results.
