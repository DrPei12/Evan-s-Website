# Beyond the PDF: Turning Research into an Agent-Native Artifact

When I first saw the title “The Last Human-Written Paper,” I assumed I was looking at another declaration that an old medium was about to die. The title is deliberately dramatic. It can easily suggest that the authors want to remove people from scientific writing.

The argument in the paper is more specific.

This 46-page [paper](https://arxiv.org/abs/2604.24658v3) asks what form a research result should take when the next user may be an AI agent. Its authors argue that a PDF works well as a human reading surface, but preserves too little of the process and provides too little executable detail for agents. Their proposal is the Agent-Native Research Artifact, or ARA: a connected package of scientific logic, code, failed attempts, and raw evidence that an agent can query, execute, verify, and extend.

Papers would still exist in this design. They would no longer be the only canonical copy of the research. They would become one human-facing view generated from a richer underlying artifact.

## A paper is like a film with only the final cut preserved

Imagine a research project as a film production.

The audience sees the final cut: a clean beginning, a turn, and an ending. Every scene appears to advance the story. Production was nothing like that. Scenes were discarded, scripts were rewritten, promising directions failed halfway through, and the insight that saved the project may have been a small practical discovery that never appears in the behind-the-scenes material.

A paper performs a similar compression. Research may begin with several hypotheses, move through failures and reversals, then be rewritten as a straight line from problem to method to experiment to conclusion. That structure helps a reader understand the contribution. It also leaves much of the actual process in experiment logs, chat histories, researchers’ memories, and scattered commits.

![Research begins as a branching tree with many failed paths, while publication commonly preserves only the path that reached the successful result.](/images/blog/agent-native-research-artifacts-explained/figure-exploration-tax.png)

*The authors call this compression the Storytelling Tax: the published version preserves the successful path while failed experiments, rejected hypotheses, and pivots often disappear. Source: the official ARA repository.*

The paper divides the loss into two parts.

### The first loss: failed paths disappear when research becomes a story

The paper calls this the Storytelling Tax. A less formal description would be process loss caused by the final write-up. Scientific narratives need to be readable and coherent, so failed paths often look like noise. To an agent inheriting the work, knowing what was already tried and why it failed may save more time than reading the successful method again.

The authors reanalyze METR’s public RE-Bench data, covering 24,008 agent runs across 21 frontier models. Under their accounting, failed runs represent 90.2% of total dollar cost and 59.2% of tokens. This does not prove that every research project wastes the same proportion of compute. It shows that in this set of open-ended AI research-engineering tasks, much of the expense went into exploration that would not survive in a polished summary.

### The second loss: enough detail to persuade a reviewer may not be enough to run the work

The paper calls this the Engineering Tax. An article can explain an algorithm clearly and the repository can be public, while execution still depends on details such as dependency versions, preprocessing steps, hyperparameters, hardware, random seeds, or an implementation trick that must not be changed.

The authors classify PaperBench’s expert reproduction rubrics for 23 ICML 2024 papers. Across 8,921 requirements, only 45.4% were fully specified in the paper PDF. The figure falls to 37.3% for code-development requirements. Missing hyperparameters alone account for 26.2% of all identified gaps.

![Among 8,921 PaperBench reproduction requirements, paper PDFs fully specify 45.4 percent overall and 37.3 percent of code-development requirements.](/images/blog/agent-native-research-artifacts-explained/figure-information-gap.png)

*Blue means fully specified, yellow partially specified, and green absent. These values are the ARA team’s classification of PaperBench rubrics, not universal rates for all scientific disciplines. Source: the official ARA repository.*

The target of the critique is larger than the `.pdf` extension. Converting the same article to HTML or Markdown would not recover failed attempts or operational details if the research process had already been flattened into a linear account. The deeper mismatch is that we use one artifact—the human-readable final story—as if it were also a complete handoff package for a machine that must continue the work.

## Four layers for four different questions

ARA does not propose a longer paper. It separates four questions that an agent asks when it encounters research.

| ARA layer | The question it answers | What it contains |
| --- | --- | --- |
| **Scientific logic `/logic`** | Why was this done? | Problems, falsifiable claims, related work, experiment plans, and claim dependencies |
| **Executable code `/src`** | How does it run? | Core implementation, configuration, environment, dependencies, hardware, and random seeds |
| **Exploration graph `/trace`** | What has already been tried? | A branching graph of questions, decisions, experiments, dead ends, and pivots |
| **Raw evidence `/evidence`** | Where did the numbers come from? | Exact result tables, training curves, run logs, and resource usage |

Separate layers do not mean isolated folders. ARA expects a claim to point to the experiment that tests it, and the experiment to point to the code and raw output. When an agent reads “method A outperforms baseline B,” it can follow the links to the configuration, result table, and any failed branch that once supported the opposite conclusion.

The result resembles an indexed project handoff. A root `PAPER.md` first tells the agent whether the work is relevant. The agent then loads only the files needed for its task instead of placing the complete research history into its context at once.

![ARA lifecycle: live work and legacy papers enter a four-layer artifact, pass through automated checks, reach human judgment, and can then be rendered as a paper, slides, dialogue, or a new research branch.](/images/blog/agent-native-research-artifacts-explained/ara-research-lifecycle-en.svg)

*The four-layer artifact is the canonical object. Automated checks cover structure, argument support, and directional reproduction; people still judge significance, novelty, ethics, and tradeoffs.*

## Who is going to maintain such a detailed handoff?

If researchers must fill every file manually, ARA merely replaces writing a paper with filling out a larger form. The paper proposes three supporting mechanisms to avoid that outcome.

### Live Research Manager: capture the process while the work is happening

When researchers work with coding agents, hypotheses, edits, experiment output, and rejected suggestions already appear in conversations and tool logs. At the end of a session, the Live Research Manager reviews this material, identifies events such as decisions, experiments, dead ends, pivots, claims, heuristics, and unclassified observations, and routes them to the appropriate layer.

It also records provenance: whether an entry came from a user, was suggested by AI, was executed by AI, or was revised by the user. An AI suggestion does not automatically become a confirmed fact. Unsettled observations remain staged until enough evidence exists to promote them into formal claims.

The paper describes this as imposing nearly zero documentation overhead. The public evaluation does not include a longitudinal time account from laboratories using it over many projects. Automatic capture should reduce manual writing, but the cost of correcting extraction errors, removing noise, and handling sensitive information still needs deployment evidence.

### ARA Compiler: translate legacy papers as far as the sources allow

The existing literature will not disappear when a new protocol arrives. ARA Compiler accepts PDFs, repositories, datasets, expert rubrics, and historical traces. It maps whatever it can find into the four layers and checks whether cross-file references resolve.

The compiler has a hard ceiling. It cannot recover a missing configuration or undocumented failed experiment from a PDF that never contained it. With only a paper, it can reorganize existing information and leave stubs in the physical layer. A repository, expert rubric, and trajectory logs make the artifact more complete. The compiler is therefore an alignment and organization system, not a way to turn absent facts into known facts.

### ARA Seal: check the mechanical parts before asking for human attention

ARA Seal has three levels.

1. **Structural integrity:** Do the directories and fields satisfy the schema? Does every referenced experiment exist?
2. **Argumentative rigor:** Are claims falsifiable, appropriately scoped, and supported by relevant evidence?
3. **Execution reproducibility:** Under an isolated environment and fixed budget, can an agent directionally reproduce the central claims?

After those checks, people enter the final review stage to judge whether the work matters, whether the insight is novel, whether the problem is well formulated, and whether the work carries ethical costs. The division does not remove people from review. It tries to stop expert reviewers from spending their scarce time on issues such as code that does not run or a table that contradicts a claim.

The paper’s own tests show that automated review remains imperfect. The team injects 115 known defects into 23 ARAs. The Rigor Auditor detects 82.6% overall. It catches every fabricated claim, broadened claim, and leak from a rebutted branch, but only 22% of orphan experiments. The authors also observe grade inflation and cases where a serious finding does not lower the score as much as the rubric requires. Their suggested direction is sensible: let an LLM produce findings, then compute the final grade with deterministic rules.

## What do the headline results actually establish?

The paper compares ARA with conventional materials at three levels: understanding, reproduction, and extension. The numbers are tempting to combine into one story, but the control conditions differ across experiments.

### Understanding: 93.7% versus 72.4%

The researchers create 450 questions about 23 PaperBench papers and seven RE-Bench tasks. Claude Sonnet 4.6 answers them, and Claude Opus 4.6 grades the answers against references. ARA reaches 93.7% accuracy; the conventional-material baseline reaches 72.4%. For PaperBench, that baseline is the PDF plus a repository when available. RE-Bench has no formal papers, so its baseline uses a paper-style account synthesized from the official solution together with the official code.

The aggregate contains three distinct categories:

| Question type | ARA | Baseline | Decisive difference |
| --- | ---: | ---: | --- |
| Surface information available in the paper | 95.6% | 80.8% | ARA turns scattered information into targeted lookup |
| Configuration and implementation details | 92.6% | 67.8% | ARA also receives details from expert rubrics |
| Failure knowledge | 81.4% | 15.7% | ARA has historical agent trajectories; the baseline has no equivalent source |

This decomposition matters more than the overall score. It indicates two sources of advantage. One is organization: an agent can retrieve the same information more directly. The other is additional content: the ARA receives rubric details or failure trajectories that the baseline does not have. The 93.7% versus 72.4% result therefore cannot be interpreted as a 21.3-point gain caused only by putting the same PDF into a different file structure.

### Reproduction: 64.4% versus 57.4%

The reproduction evaluation covers 15 PaperBench papers with repositories, 150 tasks, and 1,743 rubric requirements. Both arms use Claude Sonnet 4.6. One receives only the ARA; the other receives the PDF and GitHub repository. Expected numerical results are masked, and Claude Opus 4.6 grades the output without knowing the condition.

After difficulty weighting, ARA reaches 64.4% success and the baseline 57.4%. Across the 15 papers, ARA wins eight, ties five, and loses two. The gap grows with task difficulty, which fits the authors’ explanation: hard reproduction depends more heavily on configuration interactions and operational details that papers often omit.

ARA does not eliminate fabrication. The conventional arm fabricates results in two runs, and the ARA arm does so in one. A structured handoff reduces some failure, but it does not turn an agent into a fully reliable automated researcher.

### Extension: faster starts do not always produce better destinations

The most interesting experiment asks agents to improve existing solutions on five open-ended RE-Bench tasks. The ARA condition can read previous failed trajectories. The paper condition receives a polished method description and the same official code. Each run has up to eight hours and a $50 API budget.

The ARA agent makes a useful first move sooner on all five tasks and finishes with the better result on three. On the other two, the paper agent later overtakes it. One agent invents an int8 kernel design that is absent from the trace. Another spends its whole budget deeply optimizing one architecture. The ARA agent follows a broader menu of historically suggested directions and becomes anchored by the record.

The authors repeat two tasks with the weaker Sonnet 4.5 and see the comparison reverse in ARA’s favor. For the weaker agent, prior failure knowledge acts as a productive map. When an agent can invent routes beyond the map, the same record may become a boundary.

This is more complicated than “preserving failures always helps.” Failure knowledge may need model provenance, conditions, and dates. Some parts may need to be hidden or contextualized so that a successor avoids redundant mistakes without mistaking an old map for the limits of the world.

## Does “the last human-written paper” mean papers disappear?

Under the architecture described by the authors, no.

The ARA network treats the structured artifact as the evolving source of truth. A paper, video, slide deck, interactive demo, or dialogue can be rendered for a particular reader. People still consume narratives. They still choose questions, correct agents, and judge significance and novelty. The proposed shift is in the handoff: the next agent should not have to reverse-engineer a complete research project from the human-facing final story.

The title is best read as a statement of direction. The current work demonstrates a protocol, open-source tools, and a suite of evaluations by the same team. It does not demonstrate that the scientific community will converge on one schema or that ARA can preserve research knowledge across disciplines and decades.

## What separates the proposal from scientific infrastructure?

The limitations section names three broad gaps, and the rest of the paper reveals several more.

- **The disciplinary scope is narrow.** Every evaluation is drawn from machine learning. Wet labs, materials synthesis, clinical research, and proof-centered theoretical fields need different execution and evidence layers.
- **The compiler is bounded by its sources.** A post-hoc process cannot reliably recreate configurations, failures, or judgments that the original project never recorded.
- **Security and privacy are not implemented.** The current system lacks sandboxed execution, content-level anomaly detection, and granular access control for the exploration graph. A failure record may contain unpublished ideas, sensitive data, or material that should not be visible to every agent.
- **Schemas age.** A durable format requires major-version migration, deprecation policies, and validators that remain usable years later. The paper has exercised only minor changes.
- **Independent reproduction remains important.** The public evidence is the authors’ integrated evaluation suite. Its question generation, compiler, agents, and auditors belong to the same project, and several scores rely on LLM judges.
- **“Zero documentation overhead” still needs operational evidence.** Long-term teams must show whether automatic capture remains low-noise and whether correction costs remain small.

These gaps do not automatically invalidate ARA. They set the evidence boundary. The authors show that a structured research package can help current agents understand and reproduce part of a machine-learning project, and that failure traces have both useful and constraining effects. A cross-disciplinary, governable, long-lived scientific infrastructure remains an open destination.

## What I will watch next

For someone who regularly asks agents to read papers, modify code, and inherit context, the most useful lesson is concrete: **a good summary for a person is not necessarily a good handoff for an agent.** Conclusions, execution specifications, raw evidence, and failed paths are different shapes of information.

I will watch three things next.

First, does an ARA captured during research materially outperform one compiled after the fact from a PDF? Second, can an independent team reproduce the understanding and reproduction gains under the same budgets? Third, can an exploration graph handle stale advice, permissions, and cognitive anchoring instead of simply exposing all history to the next agent?

If those questions receive convincing answers, scientific delivery may shift from “finish a document” to “maintain a queryable, executable, traceable research object.” For now, treating ARA as a completed blueprint for the future would go beyond the evidence. Treating it as a structured experiment in how research should be handed off is a better description of what exists today.

---

**References**

- [“The Last Human-Written Paper: Agent-Native Research Artifacts”](https://arxiv.org/abs/2604.24658v3), Jiachen Liu et al., arXiv v3, May 19, 2026.
- [Official ARA repository, version checked for this article: 9c52a3c](https://github.com/AmberLJC/Agent-Native-Research-Artifact/tree/9c52a3cf432bc6d4d30ca88e7fe2189f32470d58), including the protocol examples, agent skills, and official figures used here.
- [PaperBench: Evaluating AI's Ability to Replicate AI Research](https://arxiv.org/abs/2504.01848), the source of expert rubrics used for ARA’s information-coverage and reproduction evaluations.
- [RE-Bench: Evaluating Frontier AI R&amp;D Capabilities of Language Model Agents Against Human Experts](https://arxiv.org/abs/2411.15114), the source of agent trajectories and open-ended extension tasks used by the ARA paper.
