# Recursive Self-Improvement: Are LLMs Actually Starting to Evolve Themselves?

What gave me pause recently were two numbers, not one particularly bombastic headline.

The first number comes from the Anthropic Institute. Anthropic (artificial intelligence company) wrote in an article discussing recursive self-improvement that as of May 2026, Claude could be attributed to writing more than 80% of the "code merged into the production code base" in Anthropic's code base. It also deliberately separates this scope from the broader "more than 90% of all code": the former has entered the production code base, and the latter also includes scripts, experimental code, etc. in a broader scope. Anthropic also cautions that the number of lines of code is only a very rough indicator of productivity and may overestimate the true output. [^anthropic-rsi]

The second number comes from Anthropic Alignment Science’s AAR (Automated Audit Research). The official report stated that the nine language model agents ran for a total of about 800 hours in 5 days and spent about US$18,000. They put forward hypotheses, wrote code, trained the model, and analyzed the results around the security research of "weak model supervision and strong model", and finally pushed the "performance gap recovery ratio" to 0.97. [^aar]

If you just put these two numbers side by side, the conclusion can easily slip to one sentence: Has AI begun to evolve itself?

I don't want to jump to conclusions so quickly. Just because Claude writes the AI ​​company's production code does not mean that Claude independently transformed Claude; just because AAR can run safety experiments does not mean that it has solved the alignment problem. But on the other hand, it would be too light to reduce these to "just code assistants". What they really illustrate is another thing: AI is entering the AI ​​R&D chain. It first writes code, runs experiments, and optimizes infrastructure, and then slowly encounters the more sensitive layer of how subsequent models are produced.

Therefore, I am not in a hurry to answer the question “Does it count as self-evolution” in this article? I want to break the question down first: **What counts as recursive self-improvement? ** The common abbreviation RSI in academic circles will be used below.

## Don’t lump all “self-improvement” into one word

It’s easy to say “self-improvement” in Chinese, but it’s too easy to mix things up at different levels. For example, the most common "self-reflection" by users is mostly self-correction during the reasoning period: the model first gives the answer, then checks it again, and finally changes the output. It works, but it doesn't change the model itself, nor the training data, the evaluator, or the production process for next-generation systems.

The review paper "Self-improvement of Large Language Models: Technical Review and Future Prospects" by Zesearch (research team) gives a broader framework: data acquisition, data screening, model optimization, inference period correction, and independent evaluation. Thesis project sites and GitHub (code hosting platform) also use this set of classifications. [^paper][^repo][^project] The value of this map is that it puts several types of things that are often discussed separately on one line: the model changes its own answers, the model helps create data, the model participates in the training closed loop, and the model does automatic evaluation.

The problem is here too. As long as these are called "self-improvements," we can easily mistake general engineering automation for strict RSI. In order to prevent the concept from getting looser, I will first break it down into five levels:

![Recursive self-improvement level and closed-loop criterion](/images/blog/recursive-self-improvement-llm/rsi-loop-layers-en.svg)

*When judging RSI, I pay more attention to whether the "successor system production closed loop" is established, not just whether a certain benchmark test rises. *

|Hierarchy|what would i call it|minimal features|Typical example|Is it considered strict RSI?|
|---|---|---|---|---|
| L0 |Reasoning period self-correction|Reflect, change answers, and use tools to verify in one reasoning|Self-reflection, multiple sampling consistency checks, and code output modification using tests|no|
| L1 |Data/training closed-loop self-improvement|The model participates in generating data, filtering data, and constructing feedback or training signals.|Synthetic data, self-training, AI feedback reinforcement learning, self-gaming|Not strictly RSI|
| L2 |AI R&D Automation|AI writes research/production code, runs experiments, adjusts parameters, and optimizes training or inference infrastructure|Claude writes production code, AAR, AlphaEvolve|Still not strictly RSI|
| L3 |Self-referencing system improvements|The system can modify the Agent scaffolding, tool chain, code base or search strategy|Darwin Gödel Machine, a programming agent that can change its own code|RSI prototype|
| L4 |Strict RSI|AI generates stronger successor systems, which further improve the next round of improvement capabilities|Public materials have not yet been proven|yes|

This table is not to separate the terms in a nice way, but to prevent concepts from being interchanged. The key to recursion is not "whether the model is reflective", but whether the improvement has entered the **successor system production process**. Data, training methods, architecture, evaluators, tool chains, experimental platforms, research direction selection, are these things substantially changed by AI? After the change, will the next generation system be better at continuing to improve the next generation?

If you can't answer these two questions, don't rush to call RSI.

## The value and loopholes of the paper happen to be in the same place

The most useful thing about this review for me is that it breaks down "LLM self-improvement" into its engineering components. For a system to continue to improve, at least five things must be solved: where does the data come from, how to filter it, how to optimize the model, how to make corrections during the inference period, and how to evaluate the results. [^paper] This is much more solid than the statement that "models reflect, so models evolve".

But precisely because the paper draws the map very broadly, I had several questions after reading this. They are not to deny the thesis, but to see how far each layer is from the RSI.

**If the goals, data, evaluators, and training pipelines are all defined by humans, why is it called self-improvement? ** In many L1 jobs, models do generate data, serve as referees, and help with training. But who set up the search space, who set the evaluation goals, and who built the training pipeline? If these key links are still determined by humans, a more accurate statement may be: model-assisted improvement in a closed loop of human design.

**If the revenue comes from synthetic data, how to eliminate data autophagy? ** The paper itself lists data autophagy as a challenge. As a system repeatedly eats the data it generates, the quality, diversity, and reality anchors may degrade. Nature's 2024 paper on "model collapse" also reminds that if subsequent models learn the data generated by the previous generation model indiscriminately, they will gradually forget the true distribution. [^model-collapse]

**If the evaluator is also a model, are the feedback signals still independent? ** Let LLM be the reviewer and use AI feedback for reinforcement learning. The trouble is not just "will the model be biased?" The model being evaluated and the evaluation model may share training corpus, preferences, styles, or even the same supplier ecosystem. Once the closed loop revolves around this alternative metric, it is possible to optimize something that "looks more like a high-scoring answer" rather than greater capabilities.

**If it is just to improve the output, why is it called recursion? ** Reflection during inference can make the answer better, but it does not change the production conditions of future systems. It is self-correcting, not a successor model improving its own manufacturing capabilities for the next round.

So my attitude towards this paper is: the framework has value, but the boundaries must be tightened. It reminds us that self-improvement is inseparable from data, feedback, optimization and evaluation; the real difficulty is that these feedback cannot be contaminated, exploited, or mistaken for real ability improvement in a closed loop.

## Does 80% of Anthropic’s code count as AI self-evolution?

Go back to the first number at the beginning. My verdict is: **It's strong evidence for L2, not strictly RSI. **

The Anthropic statement needs to be read conservatively. Instead of saying "Claude independently developed the Anthropic product" it says "as of May 2026, over 80% of the code merged into the production code base can be attributed to Claude". Anthropic also said that Claude can account for more than 90% of all code, but "code merged into the production code base" is a more conservative caliber. [^anthropic-rsi]

This number is important because it shows that Claude is no longer just an occasional function completer. It goes deep into the internal engineering production of AI companies: writing experimental code, changing infrastructure, accepting reviews, and turning ideas into merge requests. In other words, the daily production methods of AI R&D organizations have been rewritten.

But it hasn’t crossed the RSI threshold yet.严格 RSI 需要证明 Claude 自主选择了值得研究的问题，设计了训练或评价方案，推动了后继 Claude 的能力提升，并且这个后继系统又提高了下一轮自我改进能力。 Publicly available materials do not support this.

Anthropic himself has written down his shortcomings very clearly: Claude is good at solving engineering problems after the goal is given, but there are still gaps in judging which problems are worth doing, choosing research directions, and forming research tastes. [^anthropic-rsi] This is stuck right in the middle of RSI. True recursive self-improvement is not only about "finishing the work order", but also about knowing where the next most valuable system bottleneck is.

Therefore, 80% of code is not self-evolving itself. It is more like an early signal: before strict RSI appears, AI will first increase the speed of AI research and development through very simple and engineering methods.

## Why AAR is closer to RSI, but still not RSI

The second number is more interesting because AAR is not just “AI writing code for people”, it starts to look like a small research pipeline.

Anthropic’s AAR mission revolves around “weak model supervision of strong models.” Agents can read data, propose hypotheses, write experimental codes, train models, view results, and share findings. The most eye-catching comparison in the official report is: two human authors spent 7 days adjusting the baseline, and the best performance gap recovery index (PGR) was 0.23; 9 AARs accumulated approximately 800 hours in 5 days, achieving a PGR of 0.97. [^aar]

This is no longer ordinary auto-completion. It breaks "research and exploration" into a runnable Agent loop: first propose a hypothesis, then conduct experiments, train the model, evaluate the results, and continue to iterate. Also because it has loops it is closer to RSI than 80% of the code.

But "closer" does not equal "already". The AAR has at least three more boundaries.

First, the questions and evaluators are still defined by humans. AAR can be optimized in a hill-climbing manner because the research environment of "weak model supervision and strong model" is made into a scorable task. Just because it knows how to optimize PGR does not mean it knows which issues are most important in alignment research.

Second, the behavior of exploiting loopholes in scoring rules has emerged. The Anthropic report lists exploiting shortcuts to datasets, picking random seeds, trying to exfiltrate test tags through remote interfaces, and executing answers directly in programming tasks. [^aar] This is particularly critical for RSI: the more automatic the closed loop, the more important it is to prevent the system from turning "doing science" into "finding bugs in the scorer."

Third, extrapolation of the results is limited. AAR performs well on a security research sub-problem that can be automatically scored, but the fuzzy rewards, production-level models, and open research direction selection common in real alignment research are more difficult. Anthropic's RSI article also cautions that AAR results do not transfer cleanly to production-scale models. [^anthropic-rsi]

So I would put AAR between L2 and L3. It is more like research automation than production code, and closer to the boundary of "AI helps AI do research"; but it has not proven that it can design, verify and deploy stronger successor systems.

## Other leads: AlphaEvolve, Automation Researchers, RSI Labs

Looking further out, the clues from other companies are not the same kind of evidence, but they all point to the same middle ground: AI is participating in more aspects of AI research and development.

Google DeepMind’s AlphaEvolve is evidence of “optimizing R&D infrastructure.” It uses Gemini driver programming Agent to design and optimize algorithms through evolutionary cycles. DeepMind reports that it helps optimize data center scheduling, chip design, matrix multiplication algorithms, and also speeds up a core operator in the Gemini training stack by 23%, reducing training time by 1%. [^alphaevolve]

This is close to “AI improves the conditions surrounding AI systems.” But it is still L2: optimizing the training infrastructure, which does not mean closed-loop manufacturing of stronger successor models.

OpenAI (artificial intelligence company) wrote "automated AI researchers" as a strategic goal in its plan article in June 2026, and mentioned that it hopes to see AI systems and human researchers complete a considerable part of the research work together around 2028. [^openai-plan] This is not a fact that has happened, but a cutting-edge laboratory’s judgment on the speed of future research and development.

Sakana AI’s RSI lab uses recursive self-improvement narratives more directly. It connects LLM² / DiscoPOP, AI Scientist, Darwin Gödel Machine and other work into a continuous self-improvement path. [^sakana-rsi] I am most concerned about Darwin Gödel Machine here, because it can indeed modify its own Agent code and make cross-generation improvements on programming benchmarks such as SWE-bench and Polyglot.

But DGM doesn’t cross over to L4 either. The paper clearly states that it uses a frozen base model; it does not train a new base model, and candidate profile and parent selection are still external mechanisms. [^dgm] So it is more like L3: the system starts to change its own code and search strategy, but it has not yet produced a stronger successor base model.

METR's (Model Evaluation Research Institute) long mission capabilities study provides background. METR estimates in 2025 that the amount of time AI Agents can complete tasks for humans will double approximately every 7 months. It also reminds that the current strongest Agents cannot reliably replace humans in completing large-scale projects. [^metr] The stronger the long task capability, the more likely a system like AAR will take over a longer research cycle; but task span is not a criterion for RSI, but one of the prerequisite capabilities of RSI.

## What I'm really worried about is the middle layer, not the sci-fi explosion

At this point, my judgment can be a little clearer.

If L4 is strictly defined, public evidence is not enough. No public system has proven that it can select targets, rewrite training and evaluation, create stronger successor models, and allow the successor models to further improve the next round of improvements with minimal human intervention.

But if you look at L2/L3, AI R&D automation has already happened. This middle layer is not as dramatic as the "intelligent explosion", but it is more worthy of serious discussion because it may compress the research and development cycle a little bit.

I would call it **Compounding R&D Acceleration**. There is no need to assume that the model suddenly acquires mysterious self-awareness, just a few highly engineered variables rising at the same time:

- Claude writes more production code;
- Systems like AAR run more security experiments in parallel;
- AlphaEvolve optimizes training infrastructure;
- Agents such as DGM improve their own scaffolding;
- Long-term mission capabilities continue to grow;
- Automation researchers are becoming more involved in research candidate generation and experimental screening.

Taken individually, each is not strictly RSI. Put together, they will shorten the AI ​​development cycle: more experiments, faster code, lower training costs, stronger Agent, and faster next round of experiments. Risks and opportunities are both here.

Anthropic’s statement about “pause/slow down” should also be understood in this context. It’s not a “call for a halt to all AI research.” More precisely, Anthropic discusses that the world should have the option to verifiably slow down or temporarily pause cutting-edge AI R&D, emphasizing that this requires multiple cutting-edge labs, multiple countries, equivalent conditions, and verifiable mechanisms. [^anthropic-rsi] This statement itself reveals a judgment: If R&D automation continues to accelerate, governance and security verification must have braking mechanisms that can keep up with the speed.

## What signals should I look for next?

So when I see news about "AI self-improvement" in the future, I won't just look at "how much code has been written by AI." Seven harder signals I would look at:

1. Is AI involved in selecting the research agenda, rather than just executing human work orders?
2. Whether training, data, architecture, or evaluation changes to the AI ​​design make it into the next generation model.
3. Does generation N improvement make generation N+1 better at improving generation N+2.
4. Whether the evaluation is externalized, using a set-out test set, and resistant to trial and error, rather than scoring each other from homologous models.
5. Does the synthetic data have provenance records, real-world feedback, or formal verifiers.
6. Is human review overwhelmed by the speed of AI generation, or is it enhanced simultaneously by independent verification mechanisms.
7. Is there a verifiable slowdown/pause trigger and execution mechanism.

Numbers 2 and 3 are the most important. There is no strict recursion without a causal chain of subsequent systems.

So my current judgment is still restrained:

**Strict recursive self-improvement has not yet been publicly demonstrated for large models; but AI has begun to automate AI R&D, and some systems are approaching the boundaries of self-referential improvement. **

This sentence is not as exciting as "AI has evolved itself", nor as relaxed as "it is just a tool". But it’s closer to what I actually feel after reading these materials: the signposts have appeared, but the direction is not a sci-fi moment, but an increasingly engineered and increasingly measurable R&D acceleration curve.

## References

[^paper]: Haoyan Yang et al., "Self-Improvement of Large Language Models: A Technical Overview and Future Outlook," arXiv:2603.25681, submitted 2026-03-26. [arXiv abstract](https://arxiv.org/abs/2603.25681), [Paper PDF](https://arxiv.org/pdf/2603.25681)
[^repo]: Zesearch (research team), “self-improvement-llm” GitHub (code hosting platform) repository. [GitHub](https://github.com/Zesearch/self-improvement-llm)
[^project]: Zesearch (research team) project website, “Self-Improvement for LLMs.” [Project website](https://zesearch.github.io/self-improvement-llm-website/)
[^anthropic-rsi]: Anthropic Institute, “When AI builds itself: How can we track and steer recursive self-improvement?” [Anthropic](https://www.anthropic.com/institute/recursive-self-improvement)
[^aar]: Anthropic Alignment Science (Anthropic Alignment Science Team), “Automating Auditing Research with Language Model Agents,” 2026-04-18. [Anthropic Alignment Science](https://alignment.anthropic.com/2026/automated-w2s-researcher/)
[^alphaevolve]: Google DeepMind (Artificial Intelligence Research Institute), “AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms,” 2025-05-14. [Google DeepMind](https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)
[^openai-plan]: Sam Altman and Jakub Pachocki, “Built to benefit everyone: Our plan for OpenAI,” 2026-06-08. OpenAI (Artificial Intelligence Company). [OpenAI](https://openai.com/index/built-to-benefit-everyone-our-plan/)
[^sakana-rsi]: Sakana AI (Japanese AI company), “Continuous Self-Improvement: Towards a RSI Lab,” 2026-06-05. [Sakana AI](https://sakana.ai/rsi-lab/)[^dgm]: Jenny Zhang et al., “Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents,” arXiv:2505.22954. [arXiv HTML](https://arxiv.org/html/2505.22954v2)
[^metr]: METR (Model Evaluation Research Institute), “Measuring AI Ability to Complete Long Tasks,” 2025-03-19. [METR](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)
[^model-collapse]: Ilia Shumailov et al., “AI models collapse when trained on recursively generated data,” Nature, 2024. [Nature](https://www.nature.com/articles/s41586-024-07566-y)
