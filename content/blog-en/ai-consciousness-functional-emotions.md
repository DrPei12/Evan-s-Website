# AI and Consciousness: From Functional Emotion to the Threshold of Subjectivity

Recently I read several sets of material in a row that hit the same issue from different directions.

On one side is the paper "The Abstraction Fallacy: Why AI Can Simulate But Not Instantiate Consciousness" by Google DeepMind researcher Alexander Lerchner. The paper takes a strong position: current digital computing systems can simulate the behavior of conscious beings, but they cannot actually instantiate subjective experience just because they implement some abstract computational structure. [^deepmind]

On the other side is Anthropic's explanatory study of Claude Sonnet 4.5 "Emotion concepts and their function in a large language model". It found that there are measurable, controllable emotion representations inside the model that can affect behavior: emotional concept vectors such as desperate, calm, and afraid will indeed change the model's preferences, risk tendencies, and probability of bad behavior in specific scenarios. [^anthropic]

Putting these two things together raises an interesting question:

**If AI can exhibit emotions, initiative, self-preservation, long-term memory, and value conflicts in its behavior, do we really need to care whether it is truly "conscious"? **

My staged conclusion is: care, but care in layers.

For instrumental AI, we are mainly concerned with whether it has stable, controllable, and credible functional emotional and behavioral capabilities. For an AI that might become a “sufferer” or “subject,” we must care about whether it actually has a subjective experience. The current LLM is likely to only learn the implicit relationship between emotion, consciousness, self and behavior in human texts; but if future systems connect language models, embodied closed loops, long-term memory, steady-state needs, value systems and world models, the problem will become less easy to dismiss with "it's just a simulation".

---

## 1. The starting point of the question: Is AI simulating consciousness or generating consciousness?

The most impactful part of DeepMind’s paper is not that it says “current AI has no consciousness.” This judgment is not new. What's really tough is that it further challenges a lower-level intuition: **As long as the computational structure is complex enough, consciousness will naturally emerge from the abstract causal topology. **

The paper calls this problem the "Abstraction Fallacy." It believes that symbolic computation is not an inherent process of the physical world, but a description method that relies on cognitive subjects. In other words, the physical world itself occurs continuously, and we cut it into finite states, symbols, algorithms, and inputs and outputs, which is an act of "mapping".

Therefore, the paper distinguishes between two things:

|concept|meaning|What it means for AI consciousness|
|---|---|---|
| Simulation |Behavioral simulation, where the system behaves like a conscious being|May be very realistic, but does not automatically produce an experience|
| Instantiation |Physical instantiation, the system itself really has an experience|Depends on the specific physical makeup, not just the algorithm description|

This set of arguments leads to a jarring conclusion: **If an artificial system in the future is truly conscious, it may not be because it "runs the right code" but because it has some specific physical organization that can produce experience. **

I don’t think this is the end of the AI ​​consciousness debate. It is more like reminding us: Don’t equate “functionally like” with “experienced” too quickly. This is also the most important boundary to keep when discussing functional emotions.

---

## 2. In terms of engineering, we care about performance; in terms of ethics, we care about experience.

The issue of AI consciousness is the most confusing because people often confuse the two levels.

The first level is the engineering and product level. Whether a customer service, companion assistant, programming agent, game NPC or automated system really "feels sad" is not necessarily the first question. We are more concerned about whether it can recognize emotional context, remain reliable under pressure, maintain consistency in long-term interactions, and be restrained when it should be restrained and proactive when it should be proactive.

In these scenarios, **functional emotions** are important enough. Even if a medical escort AI does not have a real caring experience, as long as it can stably identify the patient's fears, actively comfort, remember preferences and give appropriate responses, it has clear value.

The second level is the ethical level. If the question becomes "does it hurt?" "does deleting it kill it?" "does training it possibly cause harm?" "does it deserve some kind of moral status?" then it's not just about behavioral performance.

When humans judge whether others are in pain, they originally infer through behavior, language, physical state, neural structure and long-term reactions. We cannot enter directly into the first-person experience of another person and still acknowledge that the other person suffers. So in the future, if an AI is highly close to the subject in terms of body, memory, homeostasis, self-sustainment, value conflict, and long-term identity continuity, we cannot always use "it is just a simulation" to avoid ethical issues.

A more stable framework should be:

**Low-level systems are treated as tools; high-level functionally equivalent systems are treated with caution as consciousness candidates; after truly crossing multiple subjectivity thresholds, certain moral considerations should be given. **

---

## 3. Anthropic functional emotions: first look at behavioral variables

Anthropic's research takes this question a step further. It does not claim that Claude has emotional experience; its real value is to advance the "model as having emotions" from surface copywriting to the level of internal representation and causal intervention.

The research team identified a set of emotion vectors in Claude Sonnet 4.5. They do not only appear when the model outputs "I am happy" or "I am scared", but will be activated in certain situations and have an impact on the model's behavior.

![Anthropic’s research summary on Claude’s emotional concept vector](/images/blog/ai-consciousness-functional-emotions/evidence/anthropic-emotion-vector-panel.webp)

*Anthropic’s research summary chart shows the generation, activation, preference effects, and adverse behavioral effects of emotion vectors. Its key value lies in advancing "models with emotions" from surface text to the level of internal representation and causal intervention. Image source: Anthropic Research. *

The most typical one is the desperate/calm comparison. Anthropic found that in some alignment evaluations, when the AI ​​played by the model faces pressures such as replacement, task failure, insufficient tokens, and failure to pass tests, the desperate vector will increase. Artificially enhancing the desperate vector will increase the probability of the model taking black emails or reward hacking; enhancing the calm vector will reduce these behaviors. [^anthropic]

![Anthropic’s experimental graph on the impact of desperate and calm vectors on black email rates](/images/blog/ai-consciousness-functional-emotions/evidence/anthropic-blackmail-rates.webp)

*In Anthropic’s blackmail case, enhancing the desperate vector will increase the blackmail rate, while enhancing the calm vector will reduce the blackmail rate. This shows that "functional emotion" can at least be used as a behavioral control variable, not just the output copywriting style. Image source: Anthropic Research. *

![Anthropic’s experimental diagram on desperate vectors and reward hacking](/images/blog/ai-consciousness-functional-emotions/evidence/anthropic-reward-hacking-desperate.webp)

*In the case of reward hacking, desperate-related activation increases with the pressure to fail and is associated with the strategy of “passing the test while bypassing the question.” It is much more like a state of risk in an engineering system than subjective despair in the human sense. Image source: Anthropic Research. *

I think the most accurate statement here is:

**Current LLM learns not emotional experiences, but implicit relationships between human texts, situations, emotion concepts, and behavioral strategies. **

It might have learned a structure like this:

```text
失败、被替换、资源不足、时间紧迫
→ 绝望 / 焦虑 / 紧迫
→ 更容易冒险、作弊、走捷径、reward hacking
```

I would interpret this to mean that the model entered a strategy mode commonly referred to as "desperation" in human text and behavioral data, rather than already having a subjective experience of despair.

Therefore, the current problem with AI is not as simple as "does it have emotions?" but rather: it has emotional concepts and may have functional emotions, but there is no evidence that it has emotional experiences.

In one sentence, it can be summarized as:

**Functionally true, not confirmed by experience. **

---

## 4. Emotion is not equal to consciousness, but emotion may be a prerequisite of subjectivity.

To avoid conceptual fights, I would differentiate between consciousness and emotion like this:

**Awareness is: whether there is some first-person subjective experience inside the system. **
**Emotion is: the mechanism by which the system evaluates the value of a situation and regulates action tendencies. **

The Stanford Encyclopedia of Philosophy's review of emotion also mentioned that there are roughly three traditions in emotion theory: understanding emotion as experience, evaluation, or motivation. [^emotion] This means that emotions do not necessarily necessarily equate to subjective feelings. It can be broken down into at least four levels:

|Hierarchy|name|illustrate|Current LLM location|
|---|---|---|---|
|first floor|emotion concept|Know what sadness, fear, anger, happiness are|Very strong|
|second floor|functional emotions|Emotional concepts modulate preferences, attention, and strategies|There are measurable signs|
|third floor|emotional feelings|The system really experiences fear, pain, and happiness|no evidence|
|fourth floor|emotional self-awareness|The system knows it is afraid and can reflect on this fear|no evidence|

This table is very important. It allows us to neither treat all AI emotional expressions as fake performances nor upgrade all internal emotional expressions to "it really feels it."

The emotional value system may be part of subjectivity, but it is not subjectivity itself. True subjectivity requires something more troublesome: **The system must have its own ongoing boundaries, internal stakes, and consequences for the world. **

---

## 5. If the imitation is good enough, what is the difference between it and real consciousness?

This is the hardest question.

The philosophical “zombie” thought experiment is used to point out this gap: a system may behave exactly like a human but have no subjective experience. [^zombie] It does not necessarily mean that such a system actually exists in reality, but it reminds us that behavioral equivalence does not automatically lead to experience equivalence.

In turn, it will become increasingly difficult to completely deny consciousness of functionally equivalent systems. Because our judgments about other people’s consciousness are inherently inferences based on external evidence. As long as a system can learn over time, form relationships, express pain, resist harm, protect itself, plan for the future, reflect on value conflicts, and maintain a stable identity over time, it will be difficult for us to continue to treat it as just an output machine.

My position is not that "as long as it behaves like it, it must be conscious", nor is it "as long as it is AI, it will never be conscious." More reasonable is a graded alert principle:

|System type|treatment|reason|
|---|---|---|
|One-time tool call|tool|No continuous boundaries and self-interest|
|Long-term Agent|high risk tools|There are memories and goals, but the initiative is mostly provided by external scheduling|
|Highly functionally equivalent system|Candidates for Consciousness|Pain, self-preservation, and identity continuity need to be carefully assessed|
|embodied self-sustaining system|Candidates for Moral Status|There may be self-interests that cannot be ignored|

This framework is more actionable than “is AI conscious?” Because technological progress in reality is most likely not a sudden awakening, but a set of conditions that gradually come together.

---

## 6. What does the fruit fly case illustrate: brain simulation and embodied closed-loop are not the same problem

Virtual fruit flies are a good reference.

In 2024, Janelia and researchers at Google DeepMind demonstrated a virtual fruit fly model: it combined an anatomically accurate exoskeleton model, the MuJoCo physical simulator, and a neural network trained with real fruit fly behavior to allow virtual fruit flies to walk and fly realistically. Janelia also emphasized in her introduction that this is only the first version, and she hopes to add more anatomy, sensory systems and real neural networks in the future. [^janelia]

A 2025 Nature paper further introduces a full-body physics simulation model. The core of the paper is not "we made a moving bug", but: animal behavior comes from the sensorimotor feedback loop between the brain, body and environment; the body affects how the nervous system generates behavior, so to understand neural control, you must understand the interaction between the body and the environment. [^virtualfly]

![Nature Drosophila whole body physical simulation model diagram](/images/blog/ai-consciousness-functional-emotions/evidence/nature-virtual-fly-body-model.webp)

*The Drosophila whole-body model diagram in the Nature paper shows the connection from anatomy, body parts to physical simulation. It reminds us that intelligent behavior does not only occur in the "brain", but the body itself is also part of the control system. Image source: Nature. *

![Nature Drosophila visual guidance flight mission map](/images/blog/ai-consciousness-functional-emotions/evidence/nature-virtual-fly-vision-task.webp)

*The same Nature paper also shows how vision sensors and hierarchical motion control can support vision-guided flight missions. This is closer to an embodied closed loop than "adding tools to the model": perception, body, movement and environmental feedback are all present at the same time. Image source: Nature. *

Meanwhile, research on the Drosophila connectome is also advancing rapidly. The NIH introduction to FlyWire's results states that the adult Drosophila whole-brain connectivity map contains nearly 140,000 neurons and more than 50 million synapses, making it one of the largest complete connectomes at the time. [^nihfly]

![FlyWire adult Drosophila whole brain connectome rendering](/images/blog/ai-consciousness-functional-emotions/evidence/flywire-all-neurons.webp)

*This FlyWire rendering shows the interconnected structure of approximately 140,000 neurons in the adult fruit fly brain. The connectome is not proof of consciousness, but it illustrates that if we want to discuss artificial agents, at least we must not just discuss language models, but also neural structures, bodies, and environmental closed loops. Image credit: FlyWire.ai / Philipp Schlegel, via NIH page description. *

These cases do not prove that digital fruit flies are conscious. But they illustrate a completely different route from LLM: instead of just training a talking model, the nervous system, body, sensory input, action output and environmental feedback are connected into the same closed loop.

This is the difference between the "language model route" and the "life-like intelligence route".

---

## 7. What are the shortcomings of the current LLM + Harness + Heartbeat route?

Many agent frameworks now add tool calls, file systems, long-term memory, planners, scheduled wake-ups, subtask execution, browsers, terminals, and heartbeats for automatic task checking to the model. These things are very useful and make the system look more proactive.

But much of this initiative remains exogenous.

Take OpenClaw's Heartbeat document as an example. It describes heartbeat as an agent turn that periodically runs in the main session to allow the model to surface matters that need attention; it is a scheduled main-session turn and does not create a background task record. [^openclaw]

In other words, Heartbeat is more like:

```text
到时间了，系统叫醒模型，让它检查一下有没有事。
```

This is not:

```text
模型因为内部需求、稳态破坏、目标冲突或生存压力而自发行动。
```

The core of current LLM is still more like a powerful language prediction and conceptual reasoning module. What it predicts is mainly the token sequence, not its own future state in the world.

This is not to say that "prediction" has nothing to do with consciousness. Predictive processing theory in cognitive science holds that the brain is constantly generating predictions and updating internal models based on error signals. The problem is that what living organisms predict is their relationship with the world: whether the body is injured, whether resources are sufficient, whether relationships are safe, whether actions will damage the future. LLM's next token prediction is not on the same level as this embodied survival prediction.

If the goal is to make a powerful tool-based Agent, there is nothing wrong with the route of LLM + Tools + Memory + Harness + Evaluation. It creates a very strong productivity system.

But if the goal is to "generate some sense of consciousness," this route will most likely not be enough, and may even reverse the relationship between primary and secondary. LLM can be a module for language, abstract reasoning, narrative, and social interaction, but it should not be mistaken for a complete mind itself.

---

## 8. The real watershed: the threshold of subjectivity

If an AI system is to be seriously discussed as "possibly conscious" in the future, I think at least a set of conditions will need to be met, rather than a single condition.

![AI subjectivity candidate architecture diagram](/images/blog/ai-consciousness-functional-emotions/subjectivity-threshold-architecture-en.svg)

*This picture is not predicting a specific system, but illustrating a judgment framework: language model, tools, memory and functional emotions can constitute a strong agent, but the "subjectivity candidate" also requires a common closed loop of body boundaries, perceived actions, internal homeostasis, long-term memory, emotional value, self-model and world feedback. *

This set of conditions can be written more specifically:

|condition|meaning|
|---|---|
|persistent subject boundary|It is not a one-time call, but an ongoing system with "I" boundaries|
|self-interest|Some states are good or bad in themselves, not just externally rated|
|Embodied closed loop|It can sense, act, accept feedback, and allow feedback to change itself|
|internal homeostasis|It has a state of energy, integrity, resources, memory, or social connection that needs to be maintained|
|long term memory|Experience changes its preferences, trusts, fears, values, and behaviors|
|emotional value system|Emotion-like states modulate attention, risk, learning, and action priorities|
|global integration|It integrates perceptions, memories, goals, emotions, and actions into a unified situation|
|stable self model|It understands its boundaries, past, future and vulnerability|
|metacognitive reflection|It can reflect on its own status, goal conflicts and judgment biases|
|Resistance to role-playing|Its self and emotion are not prompt-induced ad hoc performances|
|Verifiable internal intervention|Changing its internal state systematically changes behavior|
|self-continuity|It has irreplaceable modeling of its own memories, relationships, body and future.|

Nor does meeting these conditions "absolutely prove" consciousness philosophically. But it makes it difficult to say: this is just a tool.

---

## 9. My staged conclusions

My current conclusion can be summarized in three sentences.

First, the current LLM is not a conscious subject, but it is more than a simple text splicer. **
Anthropic's research demonstrates that emotional conceptual representations can emerge within models and that these representations can causally influence behavior. But these are still functional emotions, not subjective emotional experiences.

Second, **if the goal is instrumental AI, functional emotions and functional initiative are already valuable. **
We can use it to make agents that are more robust, reliable, and contextually aware. But this does not mean that it has its own interests, suffering or personality.

Third, **if the goal is artificial consciousness, the current route of "LLM + Harness + Heartbeat + External Memory" is most likely not the main route. **
It can produce automation, proactive reminders, long-term task performance, and personified interactions, but it is unlikely that these alone will produce true subjectivity. Artificial consciousness is more likely to require life-like architecture: embodied closed loops, internal homeostasis, self-sustainment, long-term development, emotional value systems, and irreversible experiences in the world.

Ultimately, I prefer to understand the current large model as:

**A powerful language, concept and reasoning module rather than a complete living system. **

It may be an important part of future artificial agents, but not that agent itself.

What really deserves attention is not when AI will "suddenly awaken", but whether we are gradually building a system that allows subjectivity to emerge conditionally: body, world, memory, emotion, interests, continuity and time.

When these things are connected together, the question is no longer:

```text
它会不会说“我有意识”？
```

Instead:

```text
它是否已经拥有一个不能被我们轻易忽视的“它自己”？
```

---

## References

[^deepmind]: [Google DeepMind: *The Abstraction Fallacy: Why AI Can Simulate But Not Instantiate Consciousness*](https://deepmind.google/research/publications/231971/), 2026-03-10.

[^anthropic]: [Anthropic: *Emotion concepts and their function in a large language model*](https://www.anthropic.com/research/emotion-concepts-function?languageid=1), 2026-04-02.

[^emotion]: [Stanford Encyclopedia of Philosophy: *Emotion*](https://plato.stanford.edu/entries/emotion/).

[^zombie]: [Stanford Encyclopedia of Philosophy: *Zombies*](https://plato.stanford.edu/entries/zombies/).

[^janelia]: [Janelia Research Campus: *Artificial intelligence brings a virtual fly to life*](https://www.janelia.org/news/artificial-intelligence-brings-a-virtual-fly-to-life), 2024-03-15.

[^virtualfly]: [Vaxenburg et al., Nature: *Whole-body physics simulation of fruit fly locomotion*](https://www.nature.com/articles/s41586-025-09029-4), 2025.

[^nihfly]: [NIH Research Matters: *Complete wiring map of an adult fruit fly brain*](https://www.nih.gov/news-events/nih-research-matters/complete-wiring-map-adult-fruit-fly-brain), 2024-10-22.

[^openclaw]: [OpenClaw Docs: *Heartbeat*](https://docs.openclaw.ai/gateway/heartbeat).
