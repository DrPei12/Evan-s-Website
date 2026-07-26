# Why Local Qwythos Can Look Like It Reasons: Distillation and CoT in Practice

When I first connected Qwythos locally to a workflow such as Claude Code, I was most likely to be biased by its long reasoning.

It will first break down the problem, list assumptions, and prompt itself to verify when encountering uncertain details. When dealing with a piece of code, a configuration error, or a piece of technical material, the rhythm is much like a person spreading out a scratch pad on the table: first write, then review, and then revise.

But "looking like reasoning" quickly leads to two more troubling problems.

First, why can this 9B model learn this way of working? Second, is that long paragraph `<think>` or the intermediate steps on the screen the calculation it really relies on, or is it a decent explanation?

These two questions cannot be dismissed with a "It distilled Claude." Separating distillation, fine-tuning, quantization and CoT can actually save me a lot of pitfalls in local models.

## Why I'm starting to doubt the phrase "it will reason"

Local models are most likely to create an illusion: the longer the output, the deeper the interior.

What I really see in long tasks is another, more engineering thing. If the model writes "read configuration first", "list constraints next" and "run verification last" into the context, subsequent tokens can re-read these intermediate states. It doesn't have to remember all the conditions in one prediction, so it's easier to break complex tasks into small pieces that can be continued to be calculated.

This explains why the long steps of some models are really helpful, and why I don’t just look at the steps for their brilliance. What is really worth looking at is: does it retain the key conditions? Did you run tests after changing the code? Can I call on the appropriate tools when faced with factual questions? Do the results stand up to independent verification?

This is very close to a human drafting, but without the need to describe the model as a miniature human being. It just externalizes part of the intermediate state into tokens that can be read in the next round.

## Distillation and fine-tuning, what do they each describe?

"Distillation" and "fine-tuning" are often said to be opposing options, but in fact they answer two different questions.

|question|more accurate word|what to care about|
|---|---|---|
|Who and what signals are students mainly learning from?|distillation|Teacher probabilities, responses, CoTs, tool trajectories or preferences|
|How are student parameters continued to be updated?|fine-tuning|SFT, DPO, RL, full parameter or parameter efficient training|
|How is the model loaded into the local machine?|Quantization/Format|GGUF, AWQ, GPTQ, memory, throughput and compatibility|

Classical distillation research discusses compressing the behavior of a teacher or ensemble model into a more deployable student model. [Hinton, Vinyals and Dean's paper](https://arxiv.org/abs/1503.02531) gives this framework. In the LLM scenario, what teachers give students is often not just a line of final answers, but may also include complete dialogues, explanations, tool call trajectories, and preference signals.

Thus, a model can be both a "fine-tuned model" and a "distilled model" at the same time: it updates parameters via SFT, and the main source of supervision data is the output of another teacher model.

This also means that the converse inference does not hold. Seeing `GGUF` does not mean that it has received inference training; seeing "based on Qwen" does not mean that it is the original Base model; seeing "distilled Claude" does not mean that Claude's network structure, vocabulary or internal representation has been copied as it is.

### What exactly can teachers give to students?

The word "knowledge" is too broad, and it is easy for people to mistakenly think that the teacher model packages a whole set of brains to students. In actual training, students are usually exposed to several more specific signals.

The lightest layer is the final answer. Teachers give a high-quality answer and students learn to produce similar outputs given similar inputs. This can improve phrasing, formatting, and answering habits for specific tasks, but students may only learn the results rather than a stable route to solving the problem.

The next level is the answer with reason. Teachers write problem solving, calculations, elimination options and self-checking into the CoT, so students can learn the answers and intermediate steps at the same time. The core of [Distilling Step-by-Step](https://arxiv.org/abs/2305.02301) is to use teacher reasons as additional supervision to help smaller models complete specific tasks with less data. The gains here come from richer training targets and do not mean that the reasons are naturally faithful.

The third layer is the complete trajectory. For the Agent, what is more valuable is often the series of actions "when to check information, when to call Python, how to change parameters after the tool reports an error, and how to run tests after modifying the code" rather than a beautiful explanation. If students learn on a trajectory, their transfer will be more like working habits.

Another type of signal comes from preferences. The teacher or evaluator compares the two responses, and the training system then uses methods such as DPO and RL to increase the probability of a certain type of behavior. It can also belong to generalized knowledge transfer, but it is not the same process as "copying a CoT".

These layers can be mixed in the same project.模型名只说“distilled”，并没有告诉我到底是哪一层。真正需要看的，仍然是数据组成、loss 施加在哪些 token 上，以及训练后的变化在哪些任务上被测出来。

![How teacher trajectories become local CoT workflows for student models](/images/blog/qwythos-reasoning-distillation-cot/distillation-to-cot-flow-en.svg)

*What students learn is supervision signals that make it easier for them to form certain types of behavior, rather than moving the teacher's internal coordinates into their own network. *

## How to read a local Qwythos model card

The Qwythos example is great for breaking down these layers.

[Empero AI's model card](https://huggingface.co/empero-ai/Qwythos-9B-Claude-Mythos-5-1M) describes Qwythos-9B as an inference model with full parameter post-training on Qwen3.5-9B, claiming that the training data contains Claude Mythos, Claude Fable trajectories and internally generated CoT, and gives its own evaluation settings and results. This information is valuable, but it is first and foremost the publisher's own account of his training, evaluation, and limitations, not an independent replication experiment.

The model card itself also gave me a more practical reminder: it explained details such as assistant-only loss, sampling settings, long context, and low-temperature repeat loops. Understanding them as deployment assumptions is much more reliable than treating a benchmark table as a general certificate of competency.

Assistant-only loss also deserves its own explanation. Imagine a training sample consists of three segments: System, User and Assistant. During training, you can shield the first two paragraphs and only calculate the error for the tokens generated by the Assistant. Instead of learning to paraphrase user input, students learn “how to respond after seeing this context.” This setting is common and reasonable, but it does not automatically demonstrate data quality, inference correctness, or ability to generalize.

Similarly, the benchmark in the model card can only answer the questions it actually tested. The Qwythos card reports a comparison to the parent model with the same harness, sampling and cueing settings, also clearly showing that not all items improve. This kind of comparison under the same conditions only reports an isolated score. It is meaningful, but sample limitations, evaluation pollution, off-task generalization and third-party recurrence are still other problems.

In particular, I would not directly translate "1M context" into "a single machine can handle one million tokens smoothly." The maximum position allowed by the configuration, the quality of the model in a long context, the resources required by the KV cache, the speed of inference, and the system prompts and tool records brought by a real session of Claude Code are five different things. For local machines, there is often a long gap between being able to load and being usable.

[Qwen's official model card](https://huggingface.co/Qwen/Qwen3.5-9B) clearly marks Qwen3.5-9B as a post-trained model. "Base" here is a daily term and does not have to be equated with a strict pre-training Base checkpoint. For local users, the most important thing is to know which training stage the parent model they loaded is in, and which parameters were actually changed in the downstream training.

![Six questions that should be confirmed in order when reading the inference model card](/images/blog/qwythos-reasoning-distillation-cot/model-card-reading-map-en.svg)

*Model names only provide clues; parent checkpoints, supervision signals, optimization goals, measurements, and licensing instructions determine the weight of a capability claim. *

## CoT is a draft of the model written in context

The simplest definition of CoT (Chain of Thought) is a string of intermediate reasoning tokens. It's not some mysterious new piece of hardware, or an extra layer growing on the model.

When the model first writes "this constraint cannot be violated", "boundary conditions need to be checked here", "calculate first and then answer", these tokens will be put back into subsequent inputs. When generating the next step, it can notice what it just wrote. For problems that require multi-step calculations, symbolic operations, and task decomposition, this is equivalent to an additional piece of external working memory.

[Wei et al.'s CoT paper](https://arxiv.org/abs/2201.11903) reports that providing examples with intermediate steps improves performance on arithmetic, common sense, and symbolic reasoning tasks for sufficiently large models. Later [step-by-step distillation research](https://arxiv.org/abs/2305.02301) also showed that teacher reasons can become additional supervision signals during small model training.

For local workflows, the situation is not romantic: long inferences eat up context and generation budget, and models may also be written further and further into a certain format, a certain temperature, or a certain type of loop. It does not replace testing, tooling, and human judgment.

### Hidden CoT is still a generated token

Some products hide the `<think>` area and only show the final answer to the user. This changes the interface, not the form of computing. As long as the intermediate steps are still generated by the model token by token, entered into the context, and then read by subsequent tokens, it still belongs to the CoT.

This distinction is practical when deploying on-premises. Hiding does not make that part of the token free for computation: generation latency, context occupation, and cycle risk still exist. Callers also need to parse boundaries correctly to avoid mistakenly displaying internal drafts to end users or mixing final answers with unfinished reasoning blocks.

On the contrary, just because the interface does not display the CoT, it does not mean that the model does not do any internal calculations. Transformer's activation will still carry a large number of unoutputted intermediate states in a forward propagation. CoT only describes the part that has been externalized to the token layer. This is the boundary between it and the next J-space research.

## Why long reasoning sometimes works and sometimes just goes in circles

A CoT is usually useful because it does something checkable: saving constraints, displaying calculations, raising items for verification, or passing tool results back to the next step. Whether or not they look human does not affect this judgment.

Conversely, a seemingly rigorous explanation may simply be a post hoc rationalization. [Turpin et al.'s study](https://arxiv.org/abs/2305.04388) found that a model's CoT interpretation systematically omits biasing features that affect its predictions; when the model is induced to answer incorrectly, it may still generate fluent reasons to defend the incorrect answer.

So I now prefer to think of CoT as a "usable but not self-certifying" record of work. It can help me locate what the model has missed, and it can also help me find that it has begun to repeat; it cannot independently prove why the model reaches this conclusion, nor can it be a license to skip verification.

### Performance improvements usually don’t happen evenly

Distillation makes it easiest for students to become stronger near the training distribution. If the teacher's demonstration has a lot of mathematical step-by-step, code fixes, and tool trails, students may be better at these modalities; it will not obtain the teacher's full knowledge coverage, multi-modal capabilities, robustness, and safe systems out of thin air.

This also explains a common phenomenon: small models have made great progress on several target benchmarks, but are still fragile in unfamiliar fields. It may even inherit the teacher's erroneous preferences, or learn the superficial trait of "writing a paragraph like a reasoning first". The more concentrated the training data, the more likely the gains are concentrated; model size, pre-training history, and contextual mechanisms still set boundaries for capabilities.

To me, the most alarming thing is that mistakes become more convincing. A long CoT will add a sense of process to the answer, making it easier to mistake "complete explanation" for "sufficient evidence." Therefore, I will divide the output into three objects for acceptance: whether the intermediate steps are self-consistent, whether there are sources of external facts, and whether the final result passes independent tools or tests.

|Phenomenon|Possible real profit|The cost of additional inspections|
|---|---|---|
|Longer step-by-step answer|Save constraints and add calculation steps|Latency, token cost, repetitive loops|
|More teacher-like tone and structure|Learn the target task format|Stylistic imitation may conceal factual errors|
|Tool calls are more proactive|Connect retrieval and computation to reasoning|Tool selection, parameters and results can still be wrong|
|benchmark improvement|Ability enhancement within training distribution|Sample size, contamination, regression, and generalization|

### An acceptance scenario closer to real development

Let's say I have a local model fix a configuration error. It can first read the log, propose two hypotheses, change a line of configuration, and then write "problem solved". If you only look at CoT, this answer may be very complete.

However, there are still three steps left to close the loop in the project: re-run the original failed command; confirm that the process has indeed loaded the new configuration; and check that the changes do not affect the normal path. The draft of the model helps me see what it is intended to do, and the command receipt tells me what it actually does.

This is also my basic attitude when putting the local inference model into the Agent process: CoT is responsible for saving and organizing candidate routes, the tool is responsible for contacting the external world, and the test is responsible for turning "it looks right" into "it actually passes in this environment." Without the last two layers, no matter how beautifully distilled it is, it will only express a problem-solving posture better.

## How would I now evaluate a local inference model?

Instead of asking first, "Is it as smart as the teacher model?" I first put the task into a narrower set of questions.

- Does this task really require multiple intermediate steps, or is a short answer faster and more stable?
- Does it turn to retrieval, a calculator, or a test when precise facts are needed, rather than just relying on memory?
- Will its long reasoning end up within my contextual budget?
- Does its model card score account for harness, sample size, sampling settings, and regression terms?
- Am I mistaking weight license, training data source, and redistribution rights for the same thing?

None of these questions are as gripping as "AI can already think", but they are closer to the choices I really need to make: which model to put into a controllable local process, what permissions to give it, and what verification to use to catch its output.

### After quantification, is it still “the same model”?

The local community often spreads models with names like GGUF, AWQ, GPTQ, and `Q4_K_M`. They mainly describe how weights are stored, compressed and executed. Quantization changes numerical precision, which affects memory, speed, and quality for some tasks; it does not constitute a new distillation, nor does it automatically increase inference capabilities.

When talking about "the same model", it depends on the level of discussion. In terms of genealogy, a GGUF quantized version can still come from the same Qwythos checkpoint; in terms of numerical behavior, it cannot be exactly the same as the original bf16 weight; in terms of deployment experience, different inference engines, chat templates, context parameters and sampling settings will create more differences.

Therefore, I will not use the chat results of a certain quantitative document to directly evaluate the entire model family. At a minimum, document the specific file, quantization level, runtime, template, sampling parameters, context length, and hardware. Without this information, "it can reason better than the parent model" is difficult to reproduce.

### What things did students not get directly from the teacher?

Teacher output can convey answer distribution and behavioral demonstrations, but usually does not directly hand over teacher weights, hidden dimensions, attention heads, vocabulary coordinates and pre-training corpus to students. Even if students can generate similar CoTs, the two sets of models may use completely different features to complete the task.

This affects how we interpret abilities. The student checks boundary conditions more often after training, and it can be reasonably said that it has learned this behavioral tendency; to further claim that it has formed the same internal mechanism as the teacher, it requires mechanism experiments on the student model itself, such as pre- and post-training comparison, activation patching, direction ablation, and causal mediation analysis. Just looking at the output similarity won’t get you there.

This is especially true for closed source teachers. What we see is a sample of what the teacher is willing to output, not its complete internal computation, nor all failure distributions. Distilled data naturally has a visibility boundary: students have no reliable channel to learn things that are not stated by the teacher, not covered by the data, or deleted by the filtering process.

The license cannot be replaced by the model name. A checkpoint marking Apache 2.0 usually describes the permission given by the publisher to weight users; whether training data has the right to be collected, whether redistribution is allowed, and how the teacher's terms of service restrict the use of output are another set of issues. For actual projects, I will divide "can download weights", "can deploy applications" and "can reproduce training data" into three columns for review.

This distinction will not cause ordinary users to do legal investigations every time, but it can prevent a common misunderstanding: taking the license badge on the weight page to mean that the entire data supply chain is covered by the same license. If the model card does not explain the data source and authorization, I would rather mark it as an unanswered question than deducing from the downloadable file that the training process is uncontroversial.

Finally, there is a very simple check: whether the failure situation is carefully written on the model card. Showing only the brightest improvements misses repetitive loops, long context decay, untrained visual abilities, or task-specific regressions. The more specific the restrictions are, the easier it is for me to put the model in the right place; a report card without failure conditions makes it difficult to guide deployment.

This is why I regard the model cards as experimental instructions rather than product posters. It would ideally allow me to reproduce the same setup, know when not to use it, and keep separate records of "results observed by the publisher" from "results I have verified on my own hardware and tasks."

Outside of CoT, there is a more interesting question: Can the intermediate representation that is not written out by the model, but may affect its next behavior, be observed and intervened? This is exactly what the next article [“Claude’s J-space: An invisible whiteboard that can be intervened on] is, how far away is it from “consciousness”? 》](/blog/claude-jspace-global-workspace) Where to pursue.

## References

- Geoffrey Hinton、Oriol Vinyals、Jeff Dean，[Distilling the Knowledge in a Neural Network](https://arxiv.org/abs/1503.02531)，2015。
- Jason Wei et al., [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903), 2022, revised 2023.
- Cheng-Yu Hsieh et al., [Distilling Step-by-Step!](https://arxiv.org/abs/2305.02301), 2023.
- Miles Turpin et al., [Language Models Don't Always Say What They Think](https://arxiv.org/abs/2305.04388), NeurIPS 2023.
- Empero AI, [Qwythos-9B-Claude-Mythos-5-1M model card](https://huggingface.co/empero-ai/Qwythos-9B-Claude-Mythos-5-1M). The descriptions of training data, training process and evaluation in this article are all from the publisher's self-report.
- Qwen Team, [Qwen3.5-9B model card](https://huggingface.co/Qwen/Qwen3.5-9B).
