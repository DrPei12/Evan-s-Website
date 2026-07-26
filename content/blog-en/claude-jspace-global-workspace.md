# Claude's J-space: An Intervenable Hidden Workspace and Its Distance from Consciousness

When I wrote about local Qwythos in my last article, I called CoT a draft of the model written in context. It allows the model to leave constraints and intermediate steps on paper and read them back in the next step.

But I have always felt that the really difficult problems are hidden behind the paper.

Before the model has written the word "spider", it can already answer "How many legs does an animal that can build a web have?"; when it has not yet output the final answer, it is making choices between different paths - where are those unwritten intermediate states? Can we not rely on models to explain it ourselves, but do experiments directly?

Anthropic's recently published [J-lens / J-space study](https://transformer-circuits.pub/2026/workspace/index.html) made me stop reading, not because it labeled the model "conscious." On the contrary, it breaks down many problems that are easily amplified by clickbait parties into mechanistic experiments that can be intervened, failed, and discussed repeatedly.

## Starting with a question left by the CoT

The benefit of CoT is intuitive: intermediate tokens are written into the context, and they can be noticed again in the next step. It's like a piece of scratch paper on the table.

However, Transformer will also continuously update the residual stream during a single forward propagation to generate a token - which can be roughly understood as a high-dimensional state channel that is read and written by each layer. The calculations that occur here do not automatically become text. The model can do a lot of automatic processing, such as parsing grammar, completing familiar patterns, and extracting local information from the context without having to speak them out one by one.

J-space research focuses on whether a small number of concepts can become reportable during processing, can be transferred into reasoning, and can be read by multiple subsequent calculations. This functional form is similar to the global workspace in cognitive science, so the "workspace" describes the role of the mechanism, not a real physical whiteboard.

![The different positions of J-space, CoT and J-lens in model reasoning](/images/blog/claude-jspace-global-workspace/jspace-workspace-en.svg)

*CoT is an external draft that is generated and returned to the context; J-space refers to a set of representations inside the forward propagation that can be reported and intervened under specific conditions. *

## J-lens is not a new layer, but a method of observation and intervention

The most misunderstood point here is: there is no layer called "J layer".

J-lens is a readout method. It uses the local change relationship from intermediate activation to subsequent output to find which directions are easiest to correspond to concepts in the vocabulary. Researchers don't get a word-for-word "model's inner caption"; they get a set of candidate conceptual directions, and then ask a more rigorous question: Will behavior change as predicted if this direction is dialed?

This step is critical. Traditional probes can easily tell us "Somewhere seems to contain some kind of information", but they don't tell us whether that information is actually involved in the calculation. The value of J-lens is that it allows researchers to read out, replace, or suppress parts of the direction and observe downstream responses.

### Why does the Jacobian go one step further than the ordinary logit lens?

Ordinary logit lens will cast the intermediate state directly to the final word list. It is intuitive, but implies a strong assumption: early and output layers use approximately the same coordinates. The deeper the model, the easier it is for this assumption to flatten the real representation transformation into noise.

J-lens changed the question. It doesn't just ask "Which word does this direction look like now?" but asks: How will a slight change in an intermediate direction near the current activation affect the subsequent word list probability? It is this local changing relationship that Jacobian describes. The researchers then averaged the Jacobian over many samples to obtain a direction that is more stable and can be explained by token labels.

There are still approximations here. Local derivatives are not a complete causal model; average Jacobian will lose contextual differences; vocabulary tags can only cover concepts that are easy to verbalize. The paper explicitly treats the top token list as a "bag of ideas" rather than as a sentence. Seeing `spider`, `web`, and `legs` all at the same time can help identify the theme, but it cannot be pieced together into the model's word-for-word internal monologue.

Because of this, later intervention is more important than pretty readings. Only if the downstream behavior changes as expected after replacing or inhibiting a direction, do we have reason to say that it played a role in this calculation.

## Why six types of experiments are more important than "what the model says it's thinking"

There are many experiments in the paper, and I put together the six categories that can best establish intuition.

The first category is unspoken intermediate concepts. The prompt asked "How many legs does an animal that can build a web have?", and "spider" did not appear in the input or target output. Spider appears in the J-lens reading of the middle layer; changing the corresponding direction to ant, the top output of the model changes from 8 to 6. Researchers varied candidate internal variables and observed predictable changes in answers.

Type II test broadcast. The same France representation is used by different downstream calculations: capital, common language, continent. The researcher changed the direction of France's J-lens to China. There was no need to design an intervention separately for each question. Multiple downstream answers would be directed to the corresponding information about China together. The paper conducted more systematic tests on countries, months, animals and number words, but the results were not successful every time; the stronger the loading of the original concept in the workspace, the more reliable the replacement is usually. This imperfection is important because it shows that the method has applicable conditions.

The third category is planning rhymes in advance. As the model prepares to write a short rhyming poem, the second line has just begun, and J-lens has shown plans to use `fight` at the end of the line. After changing it to `light`, the model not only changed the last word, but the previous choice also changed from `coming` to `morning`. The future target in turn constrains the current token before the end of the line appears.

The fourth category separates automatic processing from flexible reasoning. The Spanish passages do not explicitly speak their own language. After replacing Spanish in the workspace with French, the model followed the replacement on tasks such as "Please speak the language", "Please give hello in this language" and "Please name a famous writer"; it can be allowed to naturally continue paragraphs or detect mixed French sentences, and the automatic processing is basically unaffected. The same information can exist and be used, but not necessarily pass through J-space in all tasks.

The fifth category is directed transfer. When the model was asked to think about citrus fruits while transcribing irrelevant sentences, the J-lens read orange, lemon, and imagine in positions unrelated to the surface text; while it was asked to mentally calculate `3² - 2`, the readings would go from arithmetic to nine to seven. The output still copies the original sentence, but the bypass task leaves an observable intermediate state.

The sixth category is overall ablation. The researcher suppresses the currently most active J-lens direction within a layer range. Simple parsing, classification, and local extraction can often continue, but multi-hop reasoning, abstract context judgment, and tasks that rely on flexible combinations are more obviously impaired. Heavy ablation reduces near-perfect performance to near zero on the controlled multi-hop task, but has much less impact on many next token predictions on common pre-trained text.

The six categories of results, taken together, support a narrower and stronger judgment: that partially verbalizable intermediate representations are tuned in, broadcast, and play a causal role in reporting and flexible computation. It's not "all the information internally squeezed onto a whiteboard."

![Causal intervention logic from readout to replacement to downstream output changes](/images/blog/claude-jspace-global-workspace/causal-interventions-en.svg)

* "Reading a certain concept" is only the beginning; after replacement or suppression, whether the behavior changes as predicted is a step beyond pure correlation for mechanism explanation. *

However, experimentation also leaves boundaries. J-space only covers a part of the verbalizable content; it is not equal to the entire residual stream, let alone all internal calculations of the model. The paper found that strong ablation will significantly damage the model on multi-hop reasoning and tasks that rely on abstract context, but many automatic processing can still continue. This is consistent with the explanation that "shared workspaces are limited resources" rather than "all the intelligence of the model is housed in one place".

### Why is it called space, but it is not a neat physical module?

J-space can be defined at each layer, but the paper found that what truly presents the nature of the workspace is a range of intermediate layers: earlier, the content has not yet been formed, and the last few layers close to the output gradually turn to the token that is about to be generated. It is more like a calculation stage, not an independent organ that can be circled on the network structure diagram.

These directions are still too complete. There can be more candidate token directions than hidden dimensions, and the same activation may also have different decompositions. The paper describes the current J-space content with a small number of sparse combinations in non-negative directions; geometrically, it does not have to be the fixed and unique linear subspace in the textbook.

Capacity is also limited. The list switching experiment in the study shows that when the model switches from a string of animal words to color words, the animal concept will be quickly squeezed out of the workspace by the color; it is acceptable to do two simple "thinking about a certain concept" task at the same time, but it is obviously more difficult to maintain another concept and complete multi-step arithmetic at the same time. The analogy between these phenomena and attention focus and cognitive load is tempting, but the analogy is still only to help understanding, not to prove brain equivalence.

## CoT and J-space keep what outside and what inside respectively

I will now use a very practical division of labor to distinguish between the two.

| | CoT | J-space |
|---|---|---|
|location|Generated token, part of the context|Activation representation inside a forward propagation|
|Who can see it directly|The user or caller can choose to show, hide, or truncate|Special mechanism interpretation tools are required to indirectly read out|
|How to participate in subsequent calculations|Subsequent tokens can take note of drafts written|Propagates between layers to serve current reporting and flexible reasoning|
|Main risks|Long, circular, rationalized, leaking intermediate text that should not be displayed|Incomplete readout, limited intervention, difficult to deploy directly|

The two will also influence each other. The ablation results in the paper suggest that when the model can write intermediate steps as CoT, its dependence on the internal workspace may decrease because part of the state has been externalized into the context. For those who work as Agents, this is like a reminder: Don’t just focus on the final answer; context, tool receipts, internal states, and verification mechanisms perform different tasks at different links.

This gives me a more concrete picture than "explicit reasoning" and "implicit reasoning". The model can briefly save a concept in the internal workspace and then write it as a CoT; after writing it, the information changes from volatile activation to a continuously read context. The next round of calculation may reconstruct the workspace content from these tokens.

The two are therefore not competing explanations. J-space is more like a register and a shared whiteboard, and CoT is more like a draft saved on paper. The former is fast, has small capacity, and is difficult to observe; the latter is slower, takes up tokens, but can retain state across generation steps. Real reasoning is likely to be carried back and forth between the two.

## A shared whiteboard is not the same as a subject experiencing the world.

J-space will naturally push the discussion into consciousness, but there are at least three levels of issues here that cannot be lumped into one sentence.

The first level is functional access: whether a piece of information can be reported, used for reasoning, combined with other goals, and influence action. J-space provides quite specific mechanistic evidence for this layer.

The second level is the self-model: whether the system attributes these states to a "me" that is stable across time. Some of the observations made in the paper about the Assistant's perspective and language of experience are worthy of continued study, but are far from sufficient to demonstrate a stable, unified self.

The third level is phenomenal consciousness: whether the system really has a subjective experience of "what it feels like." An emergency center can broadcast fire alarms to roads, hospitals, and fire departments, and can also report what is happening; these coordination functions alone cannot push the city into fear.

The paper also conducted an experiment that can easily be misinterpreted: after J-space is eliminated, when the model describes its own "experience", the sensory and experiential language is reduced, and the expression becomes more mechanical, but the answer is still coherent. Similar changes occurred in prompts that asked the model to imagine the experiences of others. It shows that J-space will affect "how experience reports are organized", but there is no way to infer the existence of subjective experience from the reporting style.

This distinction is especially important because the model is trained on a large amount of human text and Assistant. It speaks well of thinking, feeling, and self, and may represent these concepts in its internal workspace. Representing "pain" does not mean being in pain, and generating "I am aware" does not mean having a self that lasts across time. The workspace mechanism solves how information obtains global availability; why or whether subjective feelings arise is still another unanswered question.

[Review by Butlin et al.](https://arxiv.org/abs/2308.08708) suggests extracting computable metrics from multiple theories of consciousness rather than declaring conclusions upon seeing a global workspace-like structure. This restraint is very important. J-space makes it more experimental whether the model possesses some functionality related to access to consciousness; it does not prove that Claude already has subjective feelings.

### Nothing is currently visible in this set of tools

The vocabulary constraints of J-lens are both advantages and blind spots. It maps high-dimensional activations into tokens that are familiar to readers and therefore easy to interpret; if an internal concept does not have a word-level name, a dependency structure, or is scattered in a large number of directions, the reading can be ambiguous. The paper also clearly reports that the top tokens in some positions cannot form a reliable explanation.

Intervention is also not surgery with arbitrary precision. Changing one direction may affect adjacent representations; different concepts have different loadings in different contexts; the layer range that is valid on a certain model and task may not be moved to another checkpoint. Between J-space and the "motor" representation close to the output, the paper also admits that there is still a lack of completely principled boundary definition.

There is also a fundamental limitation: these experiments mostly tell us about functional dependencies. They can show whether a certain direction affects reporting, reasoning, or behavior, but cannot alone answer why this function does or does not accompany experience. By layering mechanistic evidence, behavioral evidence, and philosophical conclusions, explainability research will not let explainability research assume for itself the burden of proof that it does not claim.

### Why workspace, personality and self need to be separated

The paper also observes the workspace-like nature in the base model, while the Assistant perspective, self-monitoring and value-related content are more affected by post-training. This sequence is instructive: Shared workspaces can exist first and then be trained into more stable roles and behavioral tendencies.

In other words, just because a system can broadcast key information to multiple downstream modules does not mean that it has attributed this information to a persistent "I". Personality can be a behavioral interface shaped by post-training; self-models can be representations that are tuned into certain tasks; phenomenal experiences can be stronger propositions. The three are easily confused together in daily language, but mechanism research requires us to separate them.

Global workspace theories of the human brain also typically involve recurrent connections, interactions across brain regions, and dynamic firing. The broadcast in Transformer mainly unfolds along the depth of the network, and a forward propagation does not have a loop structure that completely corresponds to the brain. The model can form longer loop calculations with subsequent tokens and CoT, but this is still another implementation.

The value of functional analogies is to allow researchers to ask measurable questions: whether capacity is limited, whether content can be called in, whether the same representation is shared downstream, and which abilities are impaired after ablation. The danger is that "implementing several similar functions" is quietly replaced by "having the same experience." I would like to retain the former comparison and also stop at the latter.

## For high-privilege agents, this research is really worth pursuing.

The short-term implications I'm more concerned with are not in philosophical debates but in engineering.

In the future, high-privilege agents may read code, call databases, send emails, and operate production systems. It is often too late to only look at the last sentence written. If certain internal workspace-style signals related to "check authorization", "find conflict", and "prepare to bypass rules" could be read and intervened more reliably, model security might have an additional layer of evidence earlier than the final text.

But this is still far from productization. Research prototypes face false positives, false negatives, cross-model migration, adversarial avoidance, computational costs, and permission boundaries; not to mention that we don’t yet know which internal readings reliably map to real risks. Writing "can do mechanism experiments" as "already able to understand Agent's intentions" would be more dangerous than just looking at CoT in the past.

### Move from “teach it what to say” to “let what enter the workspace at critical moments”

The counterfactual reflection training in the paper gives another clue to engineering. The researcher added reflection questions after some Agent trajectories and asked the model to write a reflection based on the principles, but the training loss only acted on this reflection. It is no longer required to reflect during the evaluation, nor is it required to output that principle.

After training, concepts such as honesty and integrity are more likely to appear in the J-space in related tasks, and the model's behavior in the two types of honesty evaluations is also improved; if these embedded workspace directions are removed, some improvements will be rolled back. This result connects "representations that can be reported" and "representations used in silent inference" more closely.

I would not derive a production training program directly from a single study. It uses specific models, specific tasks, and specific intervention tools, and requires independent replication. But it raises a very real question: future alignment training may not only deduct points for final wrong actions, but also study how to make "authorization", "honesty", "verification" and "irreversible operations" more likely to become internal significant variables before high-risk decisions.

For Agent projects, this is still only a supplementary layer. The real security boundary still falls on least privileges, approvals, rollback operations, external validators and audit logs. Internal readings, if they become reliable in the future, could provide earlier warning; it should not gain the power to bypass these external controls.

So I will continue to look at two things: whether these interventions can maintain causal explanatory power in more models and real tool tasks; and whether they can be a supplement to validators, permission systems and external evidence, rather than a substitute.

This will change practical work more than rushing to answer "Is AI conscious?" Internal processes that could previously only be debated metaphorically now at least begin to have experiments that can be designed, interventions that can be imposed, and hypotheses that can be disproven.

## References

- Wes Gurnee, Nicholas Sofroniew, et al., [Verbalizable Representations Form a Global Workspace in Language Models](https://transformer-circuits.pub/2026/workspace/index.html), Anthropic Transformer Circuits, 2026-07-06.
- Patrick Butlin et al., [Consciousness in Artificial Intelligence: Insights from the Science of Consciousness](https://arxiv.org/abs/2308.08708), 2023.
- Jason Wei et al., [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903), for background notes on CoT.
