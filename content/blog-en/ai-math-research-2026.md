# AI Enters Mathematical Research: From Erdős Problems to Formal Proof Workflows

This incident could easily be written off as “AI cracks 80-year-old math problem.” But what I really care about is not this title, but another longer-term question: when AI-generated constructs begin to enter the inspection, rewriting and assimilation process of the mathematical community, how will mathematical research itself be re-divided?

## Where OpenAI stopped me this time

On May 20, 2026, OpenAI published an article that was enough to make the mathematics and AI circles stop and take a look at the same time: an internal general reasoning model gave a new construction on the plane unit distance problem, overturning the near-linear growth direction that had long been believed in Paul Erdős's 1946 related conjecture. OpenAI also released the proof, companion remarks and a compiled summary of the model's reasoning, saying the proof had been checked by external mathematicians. [S1]

The most likely misunderstanding here is that "overturning a long-held growth direction" is written as "completely solving the unit distance problem." Nature’s title adopts a stronger news expression, and the Guardian also puts it in the “AI reasoning advance” narrative. [S9][S10] But the really important part is in the qualifier: OpenAI’s result is not to give a complete asymptotic answer to the plane unit distance problem, but to construct infinite point sets so that the logarithm of the unit distance reaches the magnitude of `n^(1+δ)`, thereby overturning Erdős’ near-linear conjecture direction. The arXiv paper released by Will Sawin on the same day further improved the non-explicit exponent in the original OpenAI proof into an explicit `n^1.014` lower bound. [S2]

In other words, this is not an “AI kills mathematicians” story. It is more like a point where AI-generated results begin to enter the zone where the research-level mathematical community must carefully examine, rewrite, assimilate, and continue to advance.

## A timeline that is getting thicker

If you only look at the OpenAI event, it is easy to misjudge it as a single-point explosion. But line up several cases from 2025 to 2026 and you see a thicker line.

|time|event|What does this mean?|
|---|---|---|
| 2025-05 |Google DeepMind releases AlphaEvolve|LLM not only writes proofs, but can also be combined with automatic evaluators and evolutionary search to find algorithms and mathematical constructs. [S6]|
| 2025-11 |AlphaEvolve Mathematics Exploration Paper Submission|The paper claims that the system reproduces the best known solutions to most of 67 analytic, combinatorial, geometric, and number theory problems and improves the results in several cases. [S7]|
| 2026-01 |Erdős Problem #728 Paper Submission|The Lean proof of GPT-5.2 Pro and Harmonic Aristotle was written as a human-oriented paper and was described as one of the earlier cases of AI autonomously and completely solving Erdős Problems. [S3]|
| 2026-03 |Erdős Problem #650 Paper Submission|The paper clearly states that the proof strategy was first proposed by ChatGPT, the details were written by humans, and formally verified by Aristotle in Lean. [S4]|
| 2026-04 |Rethlas/Archon paper release|The natural language reasoning agent is combined with the Lean 4 formal agent. The paper claims to automatically solve and formally verify an open commutative algebra problem. [S5]|
| 2026-05 |OpenAI unit distance event release|General inference models give new constructions that are checked by external mathematicians, and Sawin gives explicit exponential refinement. [S1][S2]|
| 2026-05 |Axios reports AxiomProver|Axiom Math told Axios that its algorithm-generated proofs paired with human papers have been accepted by several peer-reviewed journals; this should still be handled with caution based on "media reports + company claims." [S12]|

What these cases have in common is not that "AI has solved the Great Theorem", but that AI appears in different links: sometimes like a searcher, sometimes like a proof route suggester, sometimes like a formal completer, and sometimes like a high-throughput long-tail problem explorer.

## OpenAI’s Erdős unit distance: why it’s worth opening

The formulation of the plane unit distance problem is very simple: place `n` points on the plane, how many pairs of points can there be at most with a distance of exactly 1? The official OpenAI article states that this problem was raised by Erdős in 1946. It is one of the most well-explained and extremely difficult to solve problems in combinatorial geometry. [S1]

It has long been believed that grid-like constructions are roughly close to optimal. OpenAI's model provides a family of new structures that use tools from algebraic number theory to transform problems that originally seemed geometric into deeper structures such as number fields, class field towers, and Golod-Shafarevich. The key statements in official materials have three levels:

First, the model is not a specialized system trained or engineered for this specific problem, but a general-purpose inference model within OpenAI. Second, public proofs are not raw model output without cleansing, but mathematical text that has been supplemented by human editors, external mathematicians, and companion remarks. Third, the conclusion is to overturn the direction of the near-linear growth conjecture, rather than to completely obtain the final asymptotic formula of `u(n)`. [S1]

Sawin's paper makes this result easier to cite mathematically. It clearly writes: There exists an arbitrarily large set of `n` points that contains more than `n^1.014` pairs of unit distance points; this result improves the work of OpenAI's non-explicit exponent and overturns the Erdős conjecture. [S2] This detail is important because it shows that AI does not complete the "final version of mathematics" in isolation, but first provides breakthrough structures, and then mathematicians continue to consolidate exponents, expressions and quotable forms.

The Guardian report also captures this boundary: the broader unit distance problem has not yet been fully solved, and OpenAI’s results only indicate that the upper limit of Erdős’ expectations is too low. [S10] I prefer this formulation because it retains the excitement and does not take away from the follow-up work of the mathematical community.

## Erdős Problems Community: This is not a leaderboard, but a mirror to look at AI

Erdős Problems has been a good observation window these days, not just because there are many problems, but because they have a public community, issue numbers, discussion pages, and trackers. The "AI contributions to Erdős problems" page on GitHub divides AI contributions into primary contributions and secondary contributions, which are further subdivided into categories such as AI standalone, AI alongside literature, AI building on literature, AI collaborating with humans, literature search, formalization, rewriting, computation, etc. [S8]

This tracker also repeatedly emphasizes several disclaimers: it is not a benchmark or a definitive record; many problems lack a thorough literature review; the success rate is subject to selection bias; the solution to an Erdős problem does not automatically equal a publishable journal article; problem solving is only part of mathematical research. [S8]

I think these few disclaimers are even more valuable than "several problems solved". They remind us that advances in AI mathematics cannot be summed up in one crude number. A model may actually propose a key idea, or it may simply find old literature, or it may give a correct but trivial proof, or it may expose loopholes in the formalization stage. The contribution of mathematics not only depends on "whether the answer is correct," but also whether it brings new methods, whether it can be explained, whether it can be accumulated, and whether it changes experts' understanding of the problem.

Two cases best illustrate this difference.

The title of the arXiv paper for **Erdős Problem #728** is "a writeup of Aristotle's Lean proof". The abstract states that this problem is regarded as one of the first Erdős problems to be solved autonomously and completely by an AI system; the system is composed of OpenAI GPT-5.2 Pro and Harmonic Aristotle, and is operated by Kevin Barreto; the final result is a Lean formal proof, which the paper converts into human-readable informal mathematics. [S3]

The protagonist of this case is not "ChatGPT wrote a paper", but a conversion chain: the model and Aristotle produce Lean proof, the human author translates it into a readable proof, and also faces the issues of similarity with existing literature, problem background, and community acceptance. It's a great way to illustrate the strength of formal proofs: local logic can be checked. But it also illustrates the boundaries of formal proof: Lean proof itself does not mean that the reader understands why this result is important.

**Erdős Problem #650** is closer to the workflows I think will be prevalent in the future. The abstract of the paper directly states: The proof strategy was originally proposed by ChatGPT, and the detailed argument was subsequently completely rigorous and formally verified by Aristotle in Lean; the final exposition and proof were entirely written by humans. [S4]

The contribution of AI here is not to "solve the whole thing independently", but to propose a route first. Humans are responsible for judging whether the route is worth pursuing, completing the arguments, and writing it into a text that can be read by the mathematical community. Formal tools are responsible for checking the details again. This mode doesn’t feel like science fiction, but it is very much like real scientific research.

The primitive sets story reported by Scientific American has the same flavor: ChatGPT’s original proof output is very poor, but the key insights are identified and refined by human experts, and may be used for subsequent applications. [S11] This kind of incident reminds me that the most valuable AI contribution in the future may not be to generate the final proof with one click, but to give a strange enough and useful enough turn in the position where humans are originally stuck.

## AlphaEvolve: Not a proof machine, but a construction discovery machine

DeepMind’s AlphaEvolve is often thrown into the same “AI math” narrative, but it takes a different route. The official release describes AlphaEvolve as an evolutionary coding agent powered by Gemini: the LLM is responsible for proposing programs, the automatic evaluator is responsible for running, validating and scoring, and the evolutionary framework retains and improves the more promising candidates. [S6]

This is very different from directly writing natural language proofs for chat models. AlphaEvolve is more suitable for problems that can be scored by evaluators: algorithm speed, construction quality, whether a certain combination of objects reaches a better lower bound, and whether better samples appear in a certain limited search space. The official article lists applications such as Google data center scheduling, chip design, AI training, matrix multiplication, and open mathematical problems. [S6]

A subsequent paper made this line clearer: the author selected 67 problems across analysis, combination, geometry and number theory, saying that the system rediscovered the best known solutions in most cases and found improved solutions in several cases; in some cases, the findings on limited input values ​​can also be generalized to full input formulas. [S7]

The significance of this route is that it places AI upstream of “discovery” rather than “proof”. It is not necessarily responsible for convincing the mathematical community, but it can expand the candidate space and allow humans to see constructions that would not otherwise be prioritized. For mathematicians, this is like having an additional exploration machine that is good at trial and error, very patient, and relies heavily on evaluation functions.

## Rethlas, Archon and Lean: Proof credibility is being engineered

Another route focuses on formal verification. Rethlas/Archon's April 2026 paper proposes a framework: Rethlas is an informal reasoning agent, responsible for natural language mathematical reasoning and search proof strategies; Archon is a formal verification agent, combined with LeanSearch, to decompose, translate and iterate informal arguments into Lean 4 projects. [S5]

The abstract of the paper states that the framework automatically solves an open problem of commutative algebra and is formally verified in Lean 4 with almost no human intervention. [S5] A follow-up paper in May reported a set of open problems in commutative algebra and related fields, saying that each problem has a self-consistent proof generated by Rethlas without human intervention and verified by human experts; the comments of the paper itself read "AI-generated, human verified". [S13]

It is most likely to be mistakenly written here as "AI automatically proves a bunch of open questions." A more accurate statement would be hierarchical:

- The first paper of Rethlas/Archon claims to solve an open problem and Lean 4 formalize it.
- The second paper reports proofs generated by Rethlas for multiple problems and verified by human experts, but it should not be assumed that each problem is fully Lean formalized.
- arXiv preprints are not journal validation, nor does formal verification equate to human understanding.

But even with these qualifications, the route is still very important. Because it changes "the AI ​​says it seems right" to "the AI ​​must be checked by the machine after it says it". Live Science reminded in the "proof by intimidation" report that one of the biggest problems with AI is that it is very good at writing arguments that appear to be rigorous; Tao also reminded that the model may appear confident both when it is wrong and when it is correct. [S14] Formal verification is an institutional tool to combat this risk.

## AxiomProver: Industrialization narrative needs to be calmer

Axios reported on May 26, 2026 that Axiom Math told Axios that proofs generated by its AxiomProver have been paired with human-authored papers, and five of them have been accepted by peer-reviewed journals. The report also said that AxiomProver generates machine-checkable proofs in Lean, which are then translated into human-readable papers by human mathematicians. [S12]

This thread is worth including in the article because it brings the mathematics of AI from research demonstrations to the industry narrative of “journals, companies, funding, products.” But be careful when writing: what Axios reports here is what the company says to the media, and cannot be directly equated to our independent verification of journal pages, DOIs, review records, and mathematical community evaluations on an article-by-article basis.

Even so, the direction of AxiomProver itself is connected to the previous lines: if the proofs generated by AI can be checked by Lean, and if human papers can translate formal certificates into community-readable mathematics, then the commercialization of mathematical AI will not only sell "chat answers", but may sell "certifiable proof workflows."

## The media tells several different stories

Several different narratives emerged in the media about this wave of events.

Nature and Guardian represent “breakthrough” narratives. They put OpenAI unit distance under the keywords of 80-year challenge, Erdős, and mathematicians shocked, which is suitable for the public to understand the impact of the event. [S9][S10]

TechCrunch and Axios represent the industrialization narrative. TechCrunch wrote the centralized changes of Erdős Problems, Harmonic Aristotle, Lean and AI formal tools into the framework of startups and model capability progress; Axios wrote AxiomProver as the story of AI-generated proof entering the journal system. [S15][S12]

The Atlantic’s interview with Tao provides what I think is the most stable balance. Tao's judgment is neither simple excitement nor simple denial. He believes that many pure AI solutions may be quick wins in the long tail, but what is more interesting is the hybrid mathematics of humans and machines, and how AI allows mathematics to move from manual case studies to some larger-scale exploration methods. [S16]

Scientific American's primitive sets story adds the layer of "key insight in rough output". It does not mean that non-experts can consistently outperform experts with ChatGPT, but it does mean that models sometimes bypass the first step of inertia that humans have formed and give ideas worthy of expert rescue. [S11]

Live Science bears a reverse reminder: AI proofs may create pressure to "look strong", and the mathematical community must develop new inspection standards to avoid being overwhelmed by confident but wrong arguments. [S14]

Added together, these narratives are closer to the real picture. The excitement is real, and so is the caution. Breakthroughs are real, and long-tail screening and human sorting are also real.

## My own judgment: Mathematics research will be redivided rather than simply replaced

From my personal perspective, I don’t really believe in the statement “AI will replace mathematicians”. It's too much of a conclusion that's suitable for communication, but not enough to explain reality. What is more likely to happen is that mathematical research is broken down into smaller parts, and AI becomes very powerful at some of them.

**Discovery** will be greatly expanded. Systems like AlphaEvolve are suitable for large-scale searches in the evaluable space, and the OpenAI unit distance event explanation model sometimes proposes cross-domain constructs. AI can scan long-tail problems that humans have not been able to solve systematically before.

**Proof strategies** will become more and more like collaborative sketches. The model of #650 is very representative: AI proposes a route, humans judge, complete, and rewrite, and formal tools provide the complete answer. The true contributions of many future papers are likely to be mixed like this, and author declarations and contribution attributions will become important.

**Formal verification** will move from a niche tool to core infrastructure. Lean, Aristotle, Archon, and AxiomProver do not represent the romantic statement of "let the machine understand mathematics", but let the proof enter the machine-checkable engineering process. It won't eliminate bugs, but it will change where they are exposed.

**Human understanding** will be more precious. A Lean proof can be correct, but it does not automatically tell us why it is important, which theories it is connected to, whether it reveals new methods, and whether it can be told to another mathematician. AI can parachute us to our destinations, but humans still have to draw the maps.

**Topic selection judgment** is still a human job. Mathematics is not about listing all true propositions. Which problems are worth solving, which structures are worth generalizing, which proofs are worth writing into theories, and which results are just quick wins in the long tail? These judgments still rely on the human community.

So my outlook for this wave of progress is optimistic but not mythical: AI will make the boundaries of mathematical research busier, noisier, and faster, and will also create a large number of candidate proofs and candidate constructions that need to be screened. Really good mathematicians will not just be "better at calculating than AI", but will be more like designers, reviewers, theory compressors and meaning judges of research workflows.

After AI enters mathematics, the most precious thing may not be the answer itself, but how we turn the answer into knowledge.

## Sources

### Official / Primary

- [S1] OpenAI, [An OpenAI model has disproved a central conjecture in discrete geometry](https://openai.com/index/model-disproves-discrete-geometry-conjecture/), 2026-05-20.
- [S6] Google DeepMind, [AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/), 2025-05-14.

### Papers / Preprints

- [S2] Will Sawin, [An explicit lower bound for the unit distance problem](https://arxiv.org/abs/2605.20579), arXiv:2605.20579, 2026-05-20.
- [S3] Nat Sothanaphan, [Resolution of Erdős Problem #728: a writeup of Aristotle's Lean proof](https://arxiv.org/abs/2601.07421), arXiv:2601.07421, submitted 2026-01-12, revised 2026-01-26.
- [S4] Wouter van Doorn, Yanyang Li, Quanyu Tang, [Optimal bounds for an Erdős problem on matching integers to distinct multiples](https://arxiv.org/abs/2603.28636), arXiv:2603.28636, 2026-03-30.
- [S5] Haocheng Ju et al., [Automated Conjecture Resolution with Formal Verification](https://arxiv.org/abs/2604.03789), arXiv:2604.03789, 2026-04-04.
- [S7] Bogdan Georgiev, Javier Gómez-Serrano, Terence Tao, Adam Zsolt Wagner, [Mathematical exploration and discovery at scale](https://arxiv.org/abs/2511.02864), arXiv:2511.02864, submitted 2025-11-03, revised 2025-12-22.
- [S13] Jiedong Jiang et al., [On some open problems in commutative algebra resolved by Rethlas](https://arxiv.org/abs/2605.25259), arXiv:2605.25259, 2026-05-24.

### Community Tracker

- [S8] teorth/erdosproblems Wiki, [AI contributions to Erdős problems](https://github.com/teorth/erdosproblems/wiki/AI-contributions-to-Erd%C5%91s-problems), edited 2026-05-25.

### Media / Commentary

- [S9] Nature, [AI cracks 80-year-old mathematics challenge - researchers are astonished](https://www.nature.com/articles/d41586-026-01651-0), 2026-05-22.
- [S10] The Guardian, [OpenAI makes breakthrough on 80-year-old maths problem](https://www.theguardian.com/technology/2026/may/21/openai-paul-erdos-maths-problem-breakthrough), 2026-05-21.
- [S11] Scientific American, [An amateur just solved a 60-year-old math problem - by asking AI](https://www.scientificamerican.com/article/amateur-armed-with-chatgpt-vibe-maths-a-60-year-old-problem/), 2026-04-24.
- [S12] Axios, [Exclusive: AI math startup's proofs land in peer-reviewed journals](https://www.axios.com/2026/05/26/axiom-ai-math-journal), 2026-05-26.
- [S14] Live Science, [Proof by intimidation](https://www.livescience.com/physics-mathematics/mathematics/proof-by-intimidation-ai-is-confidently-solving-impossible-math-problems-but-can-it-convince-the-worlds-top-mathematicians), 2026-02-20.
- [S15] TechCrunch, [AI models are starting to crack high-level math problems](https://techcrunch.com/2026/01/14/ai-models-are-starting-to-crack-high-level-math-problems/), 2026-01-14.
- [S16] The Atlantic, [The Edge of Mathematics](https://www.theatlantic.com/technology/2026/02/ai-math-terrance-tao/686107/), 2026-02-24.
