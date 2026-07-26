# A Fruit Fly Brain Simulation, and Why I Would Not Call It the Singularity Yet

> "Your mind is software. And someone just proved that it can be copied and pasted. Start your day with that thought in mind."
> — Twitter user comment, March 8, 2026

---

## Quote: A never-born fruit fly walks in a virtual world

On March 7, 2026, Dr. Alex Wissner-Gross posted a 35-second video on X (formerly Twitter). The fruit fly in the video walks in the virtual environment, combs its antennae, and looks for food.

This fruit fly was never born. It has no parents and has not gone through any of the stages of egg, larvae, and pupa. It is "born" from scanning data of an electron microscope, "lives" in simulations of a physics engine, and "thinks" between the pulses of 125,000 artificial neurons.

This is not an ordinary animation demonstration, nor is it a simple imitation of behavior. If we look at the criteria of "connectome reconstruction + neurodynamic model + embodied closed loop", this is probably the closest public demonstration to "complete biological brain upload" to date - researchers reconstructed the neural connectome from the real fruit fly brain, neuron by neuron, synapse by synapse, and then put it into the digital world for reactivation.

Eon Systems PBC, an Australian-based biotech company, used this video to send a strong signal to the world: the singularity is no longer just for artificial intelligence. At least on the scale of fruit flies, digital replication of biological intelligence has moved from concept to operational demonstration.

My first reaction after watching the video was: it felt both exciting and a little unsettling.

<video controls preload="metadata" playsinline>
  <source src="/videos/fruit-fly-brain-emulation.mp4" type="video/mp4" />
  Your browser does not currently support video playback.
</video>

*The video above shows the digital fruit fly running in the simulation engine. It is not just a static model, but an embodied system that receives sensory input and produces behavioral output. *

---

## Chapter 1: Technological Breakthrough - From Connectomes to Behaviors

### 1.1 The Connectome: The Complete Wiring Map of the Brain

To understand the significance of this breakthrough, we first need to understand what a "connectome" is.

In 2024, the FlyWire project completed a complete mapping of the adult Drosophila central brain connectome. This is an unprecedented achievement:

- **125,000 neurons**: all the nerve cells in a fruit fly brain
- **50 million synaptic connections**: the connection points between neurons
- **Electron microscopy scanning**: Using serial section electron microscopy technology to scan the Drosophila brain layer by layer
- **Several Years of Effort**: Completed in collaboration with scientists from multiple research institutions around the world

The connectome is like a "wiring map" of the fruit fly brain - it tells us where each neuron is connected to, and how strongly the connection is. But the map itself doesn't make the brain "think." Just like you have a circuit diagram for a computer, but it still needs power to run.

### 1.2 From map to model: computational model by Shiu et al.

In 2024, Philip Shiu, a senior scientist at Eon Systems, published a groundbreaking paper in Nature. The research team created a computational model based on connectome data:

- **Leaky Integrate-and-Fire (LIF) model**: A simplified neuron model that simulates the electrical activity of neurons
- **Neurotransmitter identity inference**: Determine whether each synapse is excitatory or inhibitory based on electron microscopy images
- **Behavioral Prediction**: The model is able to predict the feeding and grooming behavior of fruit flies

This model demonstrates that part of the sensorimotor transformation function can be restored based solely on structural information from the connectome. But the model back then didn't have a "body" yet - it was just an isolated brain, unable to interact with the outside world.

### 1.3 Embodiment: the integration of brain and body

Eon Systems’ latest breakthrough is to combine computational models with virtual bodies. This integration involves multiple cutting-edge technologies:

**NeuroMechFly v2 Virtual Body**:
- Created based on real Drosophila X-ray microtomography scans
- Anatomy of 87 individual joints
- Accurate 3D mesh model
- Running in the MuJoCo physics engine

**Sensory Input System**:
- **Taste**: Taste receptor neurons on the legs and beak detect sugar, water, bitter substances
- **Touch**: Antennae mechanosensory neurons detect 'virtual dust'
- **Vision**: Lappalainen vision model predicts visual system activity
- **Smell**: Olfactory receptor neurons detect odor molecules

**Motion Output System**:
- **DNa01/DNa02**: steering control neurons
- **oDN1**: forward speed control
- **MN9**: Beak extension movement (eating)
- **Descending Antennae Neurons**: Control of Grooming Behavior

**Synchronization mechanism**:
- Synchronizes brain and body states every 15 milliseconds
- Sensory events map to sensory neurons
- Brain activity updates
- The falling output is converted into a motion command
- Movement changes sensory state, forming a closed loop

The genius of this system is that the behavior is not pre-programmed but "emerges" from the brain model. When the virtual fruit fly's legs come into contact with sugar, taste receptor neurons are activated, the signal is transmitted to the brain, the brain calculates the movement instructions, and the body responds - the entire process is consistent with the neural pathways of the real fruit fly.

![Flowchart of Drosophila whole-brain simulation from connectome to embodied behavior](/images/blog/fruit-fly-brain-upload-singularity-dawn/architecture-labeled-en.svg)

*This technology chain is not as simple as "copying consciousness", but gradually building up from connectome, neuron dynamics, sensory input, virtual body to behavioral closed loop. *

---

## Chapter 2: Eon Systems - Pioneers on the road to the Singularity

### 2.1 Company background and vision

Eon Systems PBC is a biotechnology company focused on whole-brain simulations. The company's long-term goal is to achieve a complete digital simulation of the human brain, known as "Whole-Brain Emulation, WBE".

The company’s advisory team is star-studded:
- **Dr. Alex Wissner-Gross**: Co-founder and scientific advisor, Harvard University physicist, famous for studying the physical basis of artificial intelligence
- **Robin Hanson**: Famous economist, researcher of singularity theory, author of "The Age of Em"
- **Philip Shiu**: Senior scientist, first author of Nature paper
- **Scott Harris, Aarav Sinha, Viktor Toth, Alexis Pomares**: Core Development Team

### 2.2 Technical route: from fruit flies to humans

Eon Systems takes a progressive technology route:

**Phase 1: Drosophila (2026)**
- Goal: Demonstrate concept feasibility
- Challenge: Integrating connectomes, computational models, virtual bodies
- Result: Multi-behavioral embodied brain simulation

**Phase 2: Mice (planned)**
- Goal: Expand to mammals
- Challenge: The mouse brain has about 70 million neurons, 560 times as many as fruit flies
- Expected time: 2028-2031

**Phase 3: Humanity (long-term goal)**
- Goal: Achieve whole-brain simulation of human beings
- Challenge: The human brain has approximately 86 billion neurons and 500 trillion synapses
- Expected time: late 2030s to 2040s

### 2.3 In-depth cooperation with academia

Eon Systems’ work builds on decades of research in academia:

1. **FlyWire connectome** (Dorkenwald et al., 2024, Nature)
2. **Visual system model** (Lappalainen et al., 2024, Nature)
3. **Computational brain model** (Shiu et al., 2024, Nature)
4. **Virtual Body Framework** (Wang-Chen et al., 2024, Nature Methods)
5. **Grooming Behavior Study** (Özdil et al., 2024, bioRxiv)

This model of integrating industry, academia, and research enables Eon to quickly transform academic results into actual products.

---

## Chapter 3: Social Media Storm—The Interweaving of Hope and Fear

### 3.1 Virality

Within 48 hours after the video is posted:
- X platform: 10,600+ likes, 731+ replies
- Secondary spread on Twitter: a single retweet received 49,400+ likes and 1,000+ replies
- Reddit r/singularity: Popular discussion thread
- YouTube: 10,000+ views

### 3.2 Public reaction: polarized

**Excited Party**:
> "This is one of the most important breakthroughs in human history. We have just witnessed the first steps in the digitization of consciousness."

> "What Eon is doing is real Singularity technology, not those hyped AI companies."

**Fear Faction**:
> "Your mind is software. And someone just proved that it can be copied and pasted. Start your day with that thought in mind."

> "The scariest part is: this isn't AI, this is a complete biological simulation. It's not trained - the digital fruit fly is just 'alive'."

**Skeptic**:
> "This is just a demo video. We don't know what's going on behind the scenes."

> "A synchronization time of 15 milliseconds is too slow and many behaviors may not be real-time."

### 3.3 Ethical controversies

The video sparked widespread ethical discussion:

**Consciousness Question**: Do digital fruit flies have "consciousness"? Can it feel pain?

**Copy Question**: If you clone a fruit fly brain, which one is the "real", the original fruit fly or the digital fruit fly?

**Extended Question**: What would be the ethical consequences if this technology were extended to humans?

**Regulatory Question**: Does whole-brain simulation require supervision? How to regulate?

---

## Chapter 4: Technical Limitations and Future Challenges

### 4.1 Limitations of current systems

Eon Systems candidly lists the limitations of the current system in its official blog:

**Neuron model simplification**:
- Use LIF model instead of multicompartment neuron model
- Lack of dendritic nonlinearity and ion channel diversity
- Unable to capture the full range of neural activity

**Internal state missing**:
- No internal states such as hunger, fullness, arousal, etc.
- Lack of plasticity, learning, hormonal changes
- No neuromodulator modulation

**Brain-Body Coupling Challenge**:
- The mapping of descending neurons to motor commands is manually selected
- Not a true movement hierarchy
- 15 ms time step may be too slow for some behaviors

**Sparse descending neuron interface**:
- Use only a small number of descending neurons as a control interface
- Biological Drosophila has more than 1,000 descending neurons
- The current controller is a low-dimensional reading layer

### 4.2 Scientific challenges

**Is the structure sufficient? **
The current results should not be interpreted as proof that structure alone can restore full behavior. Pure structure to behavior mapping may require:
- additional learning mechanisms
- more prior knowledge
- More detailed motion interface
- More functional data

**Technical bottleneck**:
- **Data Acquisition**: Complete connectome scan of human brain requires unprecedented resolution and storage
- **Computing Power**: Simulating the human brain requires exascale-level computing resources
- **Verification Method**: How to verify the "equivalence" of the digital brain and the original brain?

### 4.3 Timeline prediction

Based on current progress, we can make the following predictions:

|milestone|Optimistic estimate|conservative estimate|key challenges|
|--------|----------|----------|----------|
|Drosophila complete behavior| 2026-2027 | 2027-2028 |sensorimotor integration|
|C. elegans whole brain simulation| 2027-2028 | 2028-2030 |Chemical synapse modeling|
|Mouse whole brain simulation| 2028-2031 | 2031-2035 |Computational scale|
|Human cortical column simulation| 2030-2035 | 2035-2040 |Data collection|
|Human whole brain simulation| 2035-2045 | 2045-2060 |Fully integrated|

---

## Chapter 5: The significance of whole-brain simulation—beyond the technology itself

### 5.1 Scientific significance

**The Revolution in Neuroscience**:
- Able to "run" complete brain model for first time
- Can perform experiments that cannot be performed on living organisms
- The ultimate platform to test neuroscience theories

**New approaches to consciousness research**:
- If a digital brain exhibits the same behavior as a biological brain, is it conscious?
- Providing an experimental platform for theories of consciousness
- May solve "hard problems"

### 5.2 Medical applications

**Disease Modeling**:
- Digital models of Alzheimer's and Parkinson's diseases
- Research on the neural mechanisms of mental illness
- Personalized drug testing

**Brain Computer Interface**:
- Understanding the coding mechanisms of the brain
- Developing more efficient brain-computer interfaces
- Help paralyzed patients regain motor function

### 5.3 Philosophical influence

**Identity and Continuity**:
- If your brain was copied, which one would be "you"?
- Can consciousness be "uploaded"?
- Is digital immortality possible?

**Reconstruction of human definition**:
- When biological brains can be digitized, what is the definition of "human"?
- Should digital awareness be a right?
- What is the social structure of the post-human era?

### 5.4 Economic impact

**The birth of a new industry**:
- Whole brain simulation service
- digital consciousness storage
- virtual world economy

**Labor Market Changes**:
- Digital workers may emerge
- Redefining human work
- The need for basic income

---

## Chapter Six: Opportunities and Challenges from a Personal and Corporate Perspective

### 6.1 What it means for individuals

For ordinary individuals, the most direct significance of such breakthroughs is not that "you can upload yourself tomorrow", but that we need to re-understand the relationship between memory, identity and intelligent tools.

First, **the "second brain" will gradually transform from a knowledge management concept into a real digital infrastructure**. In the past, we looked at note-taking software, knowledge bases, and AI assistants separately; in the future, an agent that is online for a long time, can remember context, can call tools, and can continuously collaborate will likely become the core of a personal work system.

Secondly, the focus of **professional abilities will change**. If future intelligent systems become better and better at memory, retrieval, planning, and execution, then personal competitiveness may no longer be just "can you do it?" but will shift more to "can you define problems, design processes, manage context, and build your own digital workflow."

Finally, **we need to build sensitivity to identity and data boundaries earlier**. When memories, preferences, and behavioral patterns are increasingly stored for long periods of time by external systems, the so-called "personal data" will no longer be just a matter of privacy settings, but will gradually become a matter of "how the digital self is shaped and inherited."

### 6.2 What it means for businesses

For enterprises, the short-term value of this technology may not lie in the grand narrative of "digital immortality", but is more likely to be reflected in simulation, research and tool chain upgrades.

**The first type of opportunity is scientific research and drug development. ** If the nervous system can be simulated with higher fidelity in the future, the cost of trial and error for companies in drug screening, neurodegenerative disease research, brain-computer interface development, etc. may be significantly reduced.

**The second type of opportunity is embodied intelligence and digital twins. ** The key to Eon this time is not just "brain uploading", but the closed-loop simulation of "brain + body + environment". For robotics companies, autonomous driving companies, and medical device companies, this idea will promote stronger simulation platforms and training environments.

**The third type of opportunity is the new generation of agent infrastructure. ** Drosophila whole-brain simulation itself is still far from commercialization, but the architectural ideas behind it—long-term memory, state continuity, external tools, self-modifying systems—will directly impact enterprise-level AI products. Whoever can turn these capabilities into a stable, controllable, and auditable system will be more likely to have a competitive advantage in the next stage.

### 6.3 What are the real challenges?

Whether for individuals or companies, the real challenge is not "whether to believe that the singularity will come", but rather how to establish a stable enough judgment framework as technology becomes faster**.

Personally, the challenge is not to get wrapped up in concepts. On the one hand, we need to see trends; on the other hand, we need to distinguish between "scientific research milestones", "demonstration videos" and "commercial promotions". For enterprises, the challenges are more realistic: data governance, ethical compliance, model evaluation, security audits, and organizational collaboration, all of which determine whether you can truly transform cutting-edge breakthroughs into product capabilities.

In other words, the leading individuals in the future are not necessarily the ones who are best at chasing hot topics, but are more likely to be the ones who are best at building their own digital workflows; the leading companies in the future are not necessarily the ones that are best at shouting slogans, but are more likely to be the first ones to integrate memory, tools, governance and long-term operating mechanisms.

---

## Conclusion: I don’t dare to call it a singularity yet

On March 7, 2026, a digital fruit fly walked in the virtual world. This seemingly simple behavior is more like a reminder that closed-loop simulation of the brain, body and environment has moved from paper diagrams to runnable demonstrations.

Dr. Alex Wissner-Gross said at the time of the video's release: "The Singularity has always been reserved for artificial intelligence, until now."

This sentence is worth pondering. Over the past decade, the rapid development of artificial intelligence has made us accustomed that "intelligence" can come from silicon-based chips. But Eon Systems' breakthrough reminds us that biological intelligence itself can also be digitized, simulated, and "uploaded."

The road is still long. There is still a huge technological gap to cross from fruit flies to humans. The distance between fruit flies and humans is too great, and there is no equivalence between connectomes, bodies, internal states, learning mechanisms, and subjective experiences.

I still dare not call this matter "the singularity has arrived." But it did change my judgment on one issue: If future intelligent systems increasingly put the brain, body, environment and long-term state into the same closed loop, when we discuss "whether AI is just software", we can no longer just focus on the language model.

For me, the most noteworthy thing about this article is not "human beings will soon be able to upload consciousness", but a smaller and more realistic question: When will digital simulation transform from a scientific research tool to an infrastructure for our understanding of life, memory and subjectivity?

---

## References

1. Wissner-Gross, A. D. (2026). "The First Multi-Behavior Brain Upload." X. https://x.com/alexwg/status/2030217301929132323

2. Eon Systems. (2026). "How the Eon Team Produced a Virtual Embodied Fly." https://eon.systems/updates/embodied-brain-emulation

3. Shiu, P. K., et al. (2024). "A Drosophila computational brain model reveals sensorimotor processing." Nature, 634(8032), 210-219.

4. Dorkenwald, S., et al. (2024). "Neuronal wiring diagram of an adult brain." Nature, 634(8032), 124-138.

5. Wang-Chen, S., et al. (2024). "NeuroMechFly v2: Simulating embodied sensorimotor control in adult Drosophila." Nature Methods, 21(12), 2353-2362.

6. Lappalainen, J. K., et al. (2024). "Connectome-constrained networks predict neural activity across the fly visual system." Nature, 634(8036), 1132-1140.

7. Tabarrok, A. (2026). "A Fly Has Been Uploaded." Marginal Revolution. https://marginalrevolution.com/marginalrevolution/2026/03/a-fly-has-been-uploaded.html

8. Al Bawaba. (2026). "'Humans are next': Scientists upload a fruit fly's brain into a computer." https://www.albawaba.com/business/humans-are-next-scientists-upload-fruit-fly-brain-computer-1623545

---

*Author: Evan*
*Published: March 11, 2026*
*Word count: approximately 5,200 words*
