# Sequoia AI Ascent 2026: From AGI Framing to Agentic Work

When I first watched the public video and post-conference materials of AI Ascent 2026, the most obvious feeling was that Sequoia was not reviewing the industry, but renaming AI for 2026.

The words AGI, agent, work, robotics, and infra are put on the same stage, and the core is actually only one: when will AI no longer just answer questions, but start delivering work.

This article is not the full record of the conference. I will only grab a few lines that I think are most worth keeping: Karpathy’s naming of Software 3.0, agentic engineering represented by Claude Code, DeepMind, NVIDIA, and Waymo pushing AI into the scientific and physical world, and why Sequoia repeatedly emphasizes work instead of software.

![Sequoia AI Ascent 2026 keynote thumbnail](/images/blog/sequoia-ai-ascent-2026/this-is-agi-keynote.webp)

*Image source: Sequoia Capital official YouTube video thumbnail, [This is AGI: Sequoia AI Ascent 2026 Keynote](https://www.youtube.com/watch?v=LRo33rnv6rQ). *

On April 20, 2026, Sequoia hosted the fourth **AI Ascent** in San Francisco. The official post-meeting page was released on May 8, 2026, calling this AI Ascent "AI Ascent IV" and confirming that more than 150 AI entrepreneurs and researchers gathered on site. Guests included Google DeepMind CEO Demis Hassabis, Andrej Karpathy, OpenAI co-founder and president Greg Brockman, Anthropic's Boris Cherny, Waymo's Dmitri Dolgov, and NVIDIA Robotics' Jim Fan et al. [S1]

If you only look at the guest list, this is like a public video collection of high-end closed-door meetings in the AI ​​industry; but if you put it back into Sequoia's AI narrative over the past three years, it is more like a staged "industry definition." Sequoia began to emphasize that AI applications should move from model demonstration to customer-back in 2023 with "Generative AI's Act Two"; in 2024, "Generative AI's Act o1" put reasoning, test-time compute, cognitive architecture and "Service-as-a-Software" into the same framework; in January 2026, "2026: This is AGI" used a functional definition to declare: AGI The key is not "like a human being" in the philosophical sense, but "being able to get things done." [S4][S5][S6]

This is the importance of AI Ascent 2026: it is not a single-point conference, nor is it a company's product update, but Sequoia brings together several converging industry clues - long-horizon agents, agentic coding, Claude Code, OpenAI's agentic tools, DeepMind's scientific AI, NVIDIA's robot routes, Waymo's autonomous driving experience, space data center, AI Design chips, automation security, voice-enabled agents, data efficiency and unconventional computing - all in one venue.

I'd look along this thread: **Sequoia tries to describe 2026 as the year AI moves from "talking models" to "executing systems that deliver work." ** This is not a conclusion first, but a reading framework; I will explain the specific facts, guest opinions and materials that need to be verified in the information at the end of the article.

---

## 1. Overall background: Why Sequoia puts AI Ascent 2026 in the framework of “AGI / agents / work”

### 1.1 Event coordinates: AI Ascent IV, not just an annual gathering

The official Sequoia page calls this conference **AI Ascent IV** and states at the beginning: On April 20, 2026, Sequoia held the fourth annual AI Ascent in San Francisco. There were more than 150 AI entrepreneurs and researchers on site. Guests included Demis Hassabis, Andrej Karpathy, Greg Brockman, Boris Cherny, Dmitri Dolgov, Jim Fan, etc. [S1]

The official page also summarizes the themes across the conference: long-horizon agent revolution, robotics endgame, space data centers, data efficiency, neural network science, etc. [S1] These phrases have shown that Sequoia does not limit the conference to a "model company conference", but puts applications, robotics, autonomous driving, infrastructure, hardware and scientific research in the same narrative space.

That's why I still keep the long structure. The conference itself is a field built by Sequoia; each video, interview, and sub-event is a material in the field; the final judgment must be drawn from the mutually supporting relationship between these materials, and the conclusion cannot be drawn first and then the evidence is selected.

### 1.2 Sequoia’s three-year narrative: from Act Two to Act o1, and then to “This is AGI”

To understand AI Ascent 2026, look beyond the official summary page for May 2026. Sequoia’s AI narrative has been advancing continuously for at least three years.

**On September 20, 2023, the core judgment put forward by "Generative AI’s Act Two"** is: the first act of generative AI is technology-out, that is, showing demos based on model capabilities; the second act should be customer-back, that is, reconstructing the end-to-end workflow around customer problems. The article emphasizes that the basic model is only part of a more complete solution, and the real application layer value lies in the user interface, workflow, data, user network and actual business scenarios. [S4]

The article also has two important foreshadowings for the 2026 conference. First, Sequoia had already pushed the application form from automatic completion and first draft generation to agentic systems with a higher degree of autonomy. Second, the article mentions the autonomy grading from L0 to L5, indicating that “autonomy” has long been a key dimension for Sequoia to judge the value of AI applications. [S4]

**On October 9, 2024, "Generative AI’s Act o1"** shifted the focus to reasoning and test-time compute. Sequoia believes that the industry is moving from “thinking fast” to “thinking slow”, and models are no longer just instant completion, but use more calculations during the task through inference-time reasoning. More importantly, Sequoia systematically emphasizes **cognitive architecture** in this article: The truly valuable AI application is not a "shell UI", but a combination of multi-model routing, RAG, vector or graph database, guardrails, application logic and workflow orchestration. [S5]

This article also proposes "Service-as-a-Software": the goal of AI applications is not to just replace software seats, but to enter the larger service market and charge based on work, results, or problems solved. It mentioned that Sierra can be charged on a resolved case basis, and Harvey, Glean, Factory, Abridge, XBOW, Sierra, etc. are put into the sample pool of agentic applications. [S5]

**On January 14, 2026, "2026: This is AGI"** went even further. Sequoia uses a functional definition to deal with AGI in the article: AGI is "the ability to figure things out," that is, the ability to solve complex problems without having to first solve the definition of consciousness, personality, or philosophy. The article believes that the three functional components of AGI are: knowledge brought by pre-training, reasoning brought by inference-time compute, and iterative execution brought by long-horizon agents. [S6]

This article is particularly important because it puts **long-horizon agents** at the heart of 2026. Sequoia proposed that two paths are advancing long-horizon agents: one is reinforcement learning, and the other is the agent harness designed by the application layer. The article cites cases such as Manus, Claude Code, and Factory's Droids, and cites METR's research indicators on the increase in the time a model can complete tasks over time. [S6]

Therefore, AI Ascent 2026 is not an “AGI conference” that suddenly appeared. It is more like Sequoia concentrating the judgments of previous years on the public stage:

- 2023: Applications must start from customer problems and workflows;
- 2024: Reasoning, test-time compute and cognitive architecture become new application architectures;
- January 2026: Long-horizon agents turn AI from “talkers” to “doers”;
- April 2026 AI Ascent: Put this judgment into specific people, companies, products and technical routes.

### 1.3 Conference keynote: Sequoia defines “agents” as an industry keyword in 2026

The summary of keynote on the official page gives the framing of the three partners of Sequoia.

Pat Grady opened the show by calling AI a “computing revolution,” not “faster horses” but “cars.” His advice to entrepreneurs is summarized as **MAD**: build moats with customers in mind, design products for affordance, and exploit diffusion gaps. [S1]

Sonya Huang directly called 2026 the **year of agents**. In the summary on the official page, she divides the necessary materials for agent maturity into three categories: models, tools, and harnesses. [S1]

Konstantine Buhler's framing is more macro: he contrasts the cognitive revolution with the Industrial Revolution, believing that the flow, organization, and scheduling of intelligence will change the socioeconomic structure just like the energy and machines of the industrial age. [S1]

These three paragraphs of framing constitute the main line of the conference: the next stage of AI is not a simple model ranking competition, but a combination of models, tools, harness, organizational processes and execution environments; startups do not just sell software, but sell work, outcomes and closed-loop capabilities.

---

## 2. In-depth narration in different sessions: model laboratory, programming agent, scientific AI and AGI narrative

### 2.1 Andrej Karpathy: From vibe coding to agentic engineering, Software 3.0 is the technical centerpiece of the conference

![Andrej Karpathy AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/karpathy-agentic-engineering.webp)

*Source: Sequoia Capital official YouTube video thumbnail, [Andrej Karpathy: From Vibe Coding to Agentic Engineering](https://www.youtube.com/watch?v=96jN2OCOfLs). *

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- Karpathy’s post-meeting summary: April 30, 2026, titled “Software 3.0, Agentic Engineering, and Jagged Intelligence”. [S7]
- According to the Apple Podcasts / Training Data page, Karpathy's episode was released on April 30, 2026, and is titled "Andrej Karpathy: From Vibe Coding to Agentic Engineering." [S3]
- YouTube video link: `https://www.youtube.com/watch?v=96jN2OCOfLs`. [S2]

Karpathy’s conversation is the most suitable content as the technical centerpiece of the entire AI Ascent. It’s not a startup funding story or a model launch, but an attempt to name the AI ​​programming paradigm of 2026.

Karpathy said in his post-meeting summary that around December 2025 is an agentic inflection point. He believes that tools such as Claude Code, Codex, and Cursor-like agents have improved significantly in a short period of time, changing the basic unit of programming from "handwriting lines of code" to "delegating larger-granular actions to agents." [S7]

This leads to his definition of **Software 3.0**. According to Karpathy’s framework:

- **Software 1.0** is human handwritten code;
- **Software 2.0** is the neural network weight, that is, the software obtained through training;
- **Software 3.0** LLM uses the context window as the running medium, combines prompts, tools, documents, memory, and external execution environments to interpret and execute tasks in the context. [S7]

The key here is not the old word "prompt engineering" but **context window as program**. In Software 3.0, programs are no longer just code files on disk, but task descriptions, constraints, history, tool call records, validation results, and workflow states that go into the context of the model. LLM operates on context like an interpreter. [S7]

Another set of concepts for Karpathy is the distinction between **agentic engineering** and **vibe coding**. Vibe coding is closer to low-friction exploration: people propose intentions, models are completed and implemented, and people use feelings and results to judge. Agentic engineering is more serious and requires engineering design of task decomposition, context management, verification mechanisms and feedback loops. In other words, the former is "let the model write it for me", while the latter is "build an intelligent agent system that can be delegated, inspected, and sustainably iterated."

In his summary, he also proposed two concepts that are very useful in explaining the industry:

The first is **verifiability**. Traditional software is good at automating "things you can precisely define"; LLM and RL are better at automating "things you can verify." This explains why coding is one of the first scenarios where agents break out: Code naturally has testing, compilation, running results, CI, benchmarks and user feedback, and agents can continue to try and be verified by machines or humans. [S7]

The second is **jagged intelligence**. Karpathy believes that LLM capabilities are not smooth and continuous. It is extremely strong in some dimensions and has unexpected shortcomings in some dimensions. Peak capabilities depend on whether the task is verifiable, whether it receives enough attention in training, and whether harnesses external to the system can compensate for the model's shortcomings. [S7]

This is also the connection point between Karpathy and Sequoia keynote. Sonya Huang mentioned that agents need models, tools, and harnesses; Karpathy further explained why harnesses will become the core barriers of the new generation of AI products: the model itself is powerful but unstable, and the real engineering capability lies in organizing context, tools, verification, memory, feedback, and user judgment into a deliverable system.

**Summary**: This section of Karpathy is more like a "technical explainer" for the entire conference. The five keywords of Software 3.0, context window as program, agent engineering, verifiability, and jagged intelligence are a common language for understanding other coding, security, robotics, and science agent materials.

**Source Boundary**: Karpathy’s article was compiled by me after the meeting and is highly credible; however, it is a mixed text of summary + transcript and is not equivalent to the verbatim official transcript. [S7]

---

### 2.2 Greg Brockman/OpenAI: From computing power bottleneck to human attention bottleneck

![Greg Brockman AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/greg-brockman-attention-bottleneck.webp)

*Source: Sequoia Capital official YouTube video thumbnail, [OpenAI's Greg Brockman: Why Human Attention Is the New Bottleneck](https://www.youtube.com/watch?v=bBS93A0BeNI). *

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- According to the Apple Podcasts page, Greg Brockman's episode was released on May 1, 2026, and is titled "OpenAI's Greg Brockman: Why Human Attention Is the New Bottleneck." [S3]
- YouTube video link: `https://www.youtube.com/watch?v=bBS93A0BeNI`. [S2]
- The Next Web reported and analyzed Brockman’s claim about “80% code” on May 1, 2026. [S12]

Brockman's speech continued OpenAI's usual full-stack narrative: models, infrastructure, products, research and usage feedback are advanced together. His program notes for the Sequoia conversation emphasized three judgments: OpenAI will never have enough compute; he personally believes the industry has reached about 80% of AGI; agent coding tools have grown from writing 20% ​​of the code in December to writing 80% now; human attention is becoming a scarce resource in AI enhancement work. [S3]

This section has two levels.

The first layer is that **compute is still the bottleneck in cutting-edge laboratories**. Brockman’s narrative does not deny the importance of scaling, but instead emphasizes that frontier labs’ hunger for computing power will not disappear. This is not inconsistent with Sequoia’s agent narrative: agents do not replace basic model scaling, but transform model capabilities into long-term task execution based on stronger models and more inference-time compute.

The second level is that **human attention has become the new bottleneck**. If agentic coding tools do take on more and more implementation details, the main job of human engineers will shift from writing code to judging, accepting, setting goals, managing context, handling exceptions, and taking responsibility. This is the shift from tools to organizations: in the future, individuals may not operate an agent, but manage a group of agents; Brockman even discussed an imagined organization composed of 100,000 agents. [S3]

But “80% code” needs to be handled with caution. The Next Web pointed out that this number has at least two different meanings: one is that AI generated 80% of the lines of code that were submitted; the other is that AI participated in 80% of the coding work in some form, such as autocomplete, refactoring, post-generation human modification, etc. Brockman's statement is closer to the latter, that is, "AI is heavily involved in the work" rather than a strictly auditable proportion of lines of code. [S12]

**Leave it to my judgment**: Brockman’s speech reinforced a key theme of the conference: when the agent’s capabilities improve, the bottleneck will shift from “whether the model can do it” to “how humans allocate attention, verify results, and set governance and security boundaries.” This is in the same line as Karpathy's verifiability, Boris Cherny's Claude Code workflow, and XBOW's security agent.

**Source Boundary**: OpenAI did not release an independently verifiable new model or complete technical paper at this conference; "80% to AGI" and "80% code" belong to Brockman's on-site views or generalizations in the program description, and should be treated as guest judgments and should not be written as industry consensus or company auditable indicators.

---

### 2.3 Boris Cherny / Anthropic: Claude Code and “Programming’s Printing Press Moment”

![Boris Cherny Claude Code AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/boris-cherny-coding.webp)

*Image source: Sequoia Capital official YouTube video thumbnail, [Anthropic's Boris Cherny: Coding's Printing Press Moment](https://www.youtube.com/watch?v=SlGRN8jh2RI). *

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- According to the Apple Podcasts page, the Boris Cherny episode was released on May 5, 2026, and is titled "Anthropic's Boris Cherny: Coding's Printing Press Moment." [S3]
- The YouTube page title reads "Anthropic's Boris Cherny: Why Coding Is Solved, and What Comes Next." [S2]
- Business Insider reported on May 13, 2026, about Cherny's use of Claude Code during an interview with Sequoia. [S14]

Boris Cherny is the creator of Claude Code. Sequoia's show notes summarize the conversation in a radical way: Cherny discusses "no line of code in 2026," sending out tons of PRs every day from his phone, how coding has become "effectively solved" for his own code, and how Claude Code itself may require very little human code maintenance in the future. [S3]

Business Insider's reporting provides more specific workflow details. According to reports, Cherny showed Claude Code sessions on his mobile phone in an interview with Sequoia, usually running 5 to 10 sessions at the same time, with multiple agents in each session; he also said that there will be thousands of sub-agents doing deeper work at night. He mentioned persistent automation features like `/loops` and Routines: the former can be run locally at scheduled times, and the latter can run recurring tasks on the server. [S14]

The importance of this conversation lies not in the title "Will people never have to write code again?" but in the fact that it pushes AI coding from an interactive tool to a continuously running engineering system:

- Coding no longer just happens in the IDE, it can also happen on your phone;
- The agent no longer only responds to the prompt once, but continuously executes the loop;
- Tasks such as PR, CI repair, code review, and user feedback clustering can be broken down into a set of recurring workflows;
- The identity of the engineer changes from implementer to task scheduler, reviewer and system designer.

This is highly consistent with Karpathy’s agentic engineering. The key to Claude Code is not just that "the model can write code", but that it connects the model to the file system, version control, testing, execution environment and long-term task management, making the code scenario one of the industries where the agent is most likely to form a closed loop.

Meanwhile, this also explains why Sequoia put Claude Code into the long-horizon agents example of "2026: This is AGI". [S6] For Sequoia, the meaning of Claude Code is not a code editor, but a sample agent harness: models, tools, context, permissions, loop execution and human acceptance are organized together.

**Leave it to my judgment**: Claude Code represents an early form of reorganized “software labor”. If you want to find a specific scenario to explain "sell work, not software", Claude Code can be placed in the same group as Factory Droids, OpenAI Codex, and XBOW pentesting agent: they are not selling a button, but letting AI take over part of a verifiable workflow.

**Source Boundary**: Cherny's personal workflow cannot be directly extrapolated to average production methods across the software industry; Business Insider also noted that Anthropic did not comment on its report. [S14] When writing the text, avoid writing “thousands of sub-agents” as Anthropic’s official product promise.

---

### 2.4 Demis Hassabis/Google DeepMind: The “last leg” of AGI and the legitimacy of scientific AI

![Demis Hassabis AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/demis-hassabis-agi.webp)

*Source: Sequoia Capital official YouTube video thumbnail, [Demis Hassabis on Building DeepMind, AlphaFold, and the Final Stretch to AGI](https://www.youtube.com/watch?v=AFpeWo1GTeg). *

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- According to the Apple Podcasts page, the episode with Demis Hassabis was released on April 30, 2026, and is titled “Demis Hassabis on Building DeepMind, AlphaFold, and the Final Stretch to AGI.” [S3]
- The YouTube title reads "Demis Hassabis: We're Three Quarters of the Way to AGI." [S2]
- The official Nobel Prize page confirmed that half of the 2024 Nobel Prize in Chemistry will be awarded to David Baker, and the other half will be jointly awarded to Demis Hassabis and John Jumper. The latter two won the award for protein structure prediction. [S15]

Hassabis’ appearance provided the conference with another kind of authority: not the business optimism that comes only from startups and model labs, but from DeepMind’s milestones in scientific AI. Sequoia's show notes say Hassabis talks about the path to AGI, the likelihood of achieving AGI around 2030, the information density of drug discovery shrinking from ten years to days, and the criticality of the next one to two years. [S3]

Hassabis means more than “AGI predictions” at this conference. He represents DeepMind’s consistent line: connecting games, reinforcement learning, scientific tasks and general models. AlphaFold’s success provides one of the strongest cases that AI can produce structural breakthroughs in high-value scientific problems. The official Nobel Prize materials clearly state that Hassabis and Jumper’s AlphaFold2 solves the long-term problem of predicting the three-dimensional structure of proteins from amino acid sequences. It is said that AlphaFold2 has been able to predict almost all 200 million protein structures identified by researchers and is used by more than 2 million people in 190 countries around the world. [S15]

This makes Hassabis’ AGI narrative echo Sequoia’s “work” narrative from different angles. Sequoia focuses on how agents enter the service market and workflow; DeepMind’s scientific case illustrates that high-value tasks of AI are not only in enterprise software, but also in drug discovery, materials, life sciences, and basic research.

**Leave it to my judgment**: This section of Hassabis can serve as a bridge for "AI from software productivity to scientific productivity". If Brockman and Cherny were talking about the attention bottleneck in engineering organizations, Hassabis was talking about how the timescales of scientific discovery may be compressed.

**Source Boundary**: "Three quarters of the way to AGI" and "AGI by 2030" are Hassabis's judgments in dialogue or program description generalizations, not experimentally verifiable progress bars. This article only treats them as guest opinions and does not write them as fait accompli.

---

## 3. In-depth narration divided into links: from digital agents to the physical world

### 3.1 Jim Fan / NVIDIA Robotics: Is the robot copying the LLM’s expansion path?

![Jim Fan NVIDIA Robotics AI Ascent 2026 thumbnail](/images/blog/sequoia-ai-ascent-2026/jim-fan-robotics.webp)

*Source: Sequoia Capital official YouTube video thumbnail, [Robotics' End Game: NVIDIA's Jim Fan](https://www.youtube.com/watch?v=3Y8aq_ofEVs). *

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- YouTube video link: `https://www.youtube.com/watch?v=3Y8aq_ofEVs`. [S2]
- The public video title/search snippet reads “Robotics’ End Game: Nvidia’s Jim Fan.” [S2]
- Publicly reproduced materials show that Jim Fan used "The Great Parallel" to describe the similarities between the development paths of robots and LLM, and discussed VLA, video world models, world action models, EgoScale, DreamDojo, Physical RL and other topics; this part needs to be verified with a public video or complete transcript. [S27]

Jim Fan's speech moved the conference from software agents to robots. According to the public summary, his core point is that robots are entering the "end game", and its path has a "great parallel" with the development of LLM. If the success of LLM comes from pre-training, inference, RL and tooling, then robots may follow a similar path: replacing language models with world models, replacing plain text data with egocentric video and physical interaction data, using world action models to connect perception and action, and using simulation and physical RL to handle the last mile. [S27]

The technical keywords of this talk are worth retaining:

- **VLA / Vision-Language-Action**: Robot model route that connects vision, language and action. The public summary states that Jim Fan discusses the shortcomings of the VLA, and the full video needs to be verified to verify the specific boundaries of his criticism. [S27]
- **Video world models**: Use video as the second pre-training paradigm to allow the model to learn the spatio-temporal dynamics of the physical world.
- **World Action Models / WAM**: Not only predict how the world changes, but also learn how actions change the world.
- **EgoScale**: The public abstract states that it is related to large-scale human first-person video and robot dexterity scaling law. The specific data and paper sources need to be verified. [S27]
- **DreamDojo**: The public summary calls it an end-to-end neural physics engine for extending RL in simulations; requires secondary verification. [S27]

In my judgment, this set of concepts shows that the robot does not simply install the LLM into the machine body, but requires a new data flywheel, a new simulation environment, a new action representation and a safety verification mechanism. It complements Waymo’s autonomous driving, Flapping Airplanes’ data efficiency, and Unconventional AI’s computing efficiency in the conference: after AI enters the physical world, the bottleneck changes from “language understanding” to “world modeling, action learning, data collection, simulation authenticity, and safety responsibility.”

**Leave it to my judgment**: Jim Fan's talk can be placed in the first section of "AI moves from screen to physical world". It is more on the cutting-edge research route, while Waymo provides physical world deployment experience that has been commercially operated for many years.

**Source Boundary**: Since the accessible data are mainly video titles, public summaries, and social media paraphrases, specific terminology, time codes, and technical details must be verified by reviewing the original YouTube video during subsequent revisions. It is treated here as a "technical clue for public recitation" and not cited as a complete transcript.

---

### 3.2 Waymo/Dmitri Dolgov: Autonomous driving is one of the earliest long-horizon agent samples to enter the physical world

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- According to the Apple Podcasts page, the episode with Dmitri Dolgov was released on May 4, 2026, and is titled “Waymo’s Dmitri Dolgov: Building the World’s Most Experienced Driver.” [S3]
- YouTube video link: `https://www.youtube.com/watch?v=I_0Kuf6Aa2c`. [S2]
- Waymo released a safety analysis update for 170 million fully autonomous miles on March 19, 2026; the Waymo Safety Impact hub lists rider-only miles versus accident rates as of December 2025. [S16][S17]
- Reuters reported on May 21, 2026 that Waymo was conducting software updates, suspending some freeway operations, and recalling thousands of robotaxi vehicles due to the risk of construction zones and waterlogged roads. [S18]

This Waymo conversation provided the most mature sample of “physical world AI” at the conference. Sequoia's program description stated that Dolgov reviewed the 20-year path from DARPA Grand Challenge to fully autonomous service. Waymo service has entered 11+ cities and completed 20 million autonomous rides, 10 million of which occurred in the last 7 months. The program description also mentioned that the Waymo Foundation Model is a multimodal world action model that drives the driver, simulator and critic; it also mentioned that the Waymo system is safer than human drivers, and that LiDAR can recognize the foot return signal of pedestrians behind the bus and other details. [S3]

In order to avoid just quoting what the venue said, these judgments need to be cross-checked with Waymo’s own safety data. The Waymo Safety Impact hub shows that as of December 2025, Waymo has accumulated 170.7M rider-only miles, covering Los Angeles, the San Francisco Bay Area, Phoenix, and Austin. Waymo says it has 92% fewer serious injury or worse crashes, 83% fewer airbag deployment crashes, and 82% fewer injury-causing crashes compared to human driving benchmarks in the same region. [S17]

On March 19, 2026, Waymo released an updated analysis based on 170 million fully autonomous miles, saying that it is significantly lower than the human driving benchmark in indicators such as serious or fatal injury accidents, airbag deployment crashes, and injury-causing crashes. [S16]

But Waymo’s materials also have to be written with ongoing operational risks. Reuters reported on May 21, 2026 that Waymo was conducting software updates and suspending some freeway operations due to the risk of construction zones and flooded roadways; the report also mentioned robotaxi recall issues related to flooded roads. [S18]

This does not necessarily overturn Waymo’s narrative on AI Ascent, but rather makes it more valuable: autonomous driving is a real stress test of long-horizon physical agents. It is no longer a demo, nor is it a robot that only runs in a sandbox; it faces urban traffic, construction, weather, sensor occlusion, passenger experience, supervision, recalls, and public safety.

**Leave it to my judgment**: Waymo was one of the strongest examples at the conference of agents already delivering services in the physical world. It shows that the long-horizon agent is not just web browsing or writing code. A truly high-risk, high-value agent requires a sensor stack, world model, simulator, critic, security assessment, operating system and regulatory interface.

**Source Boundary**: Waymo’s safety data comes from the company’s own statistics and its defined human benchmark. Although there is a method description, the caliber should still be indicated. The Reuters report provides operational risk and recall bounds that would fit in the Counterexamples/Uncertainty/Realistic Constraints section. [S16][S17][S18]

---

## 4. In-depth description of each link: infrastructure, chips, energy and data efficiency

### 4.1 Starcloud / Philip Johnston: Space data center, moving AI infrastructure out of the earth?

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- YouTube video link: `https://www.youtube.com/watch?v=94b6i5jI1nE`, the public video title is “Starcloud’s Philip Johnston: Why the Cheapest Compute Will Be in Space”. [S2]
- The Y Combinator company page introduces Starcloud as "Data centers in space" and says it will launch Starcloud-1 in November 2025, equipped with Nvidia H100, becoming the first entity to train LLM in space and run the Gemini version; it also claims that it will complete a $170 million Series A in March 2026, becoming the fastest unicorn in YC history. [S19]
- Reuters reported on March 30, 2026 that Starcloud completed US$170 million in financing and was valued at US$1.1 billion. It has long-term plans to build a data center constellation of 88,000 satellites and cooperates with the cloud departments of Nvidia, Amazon, and Google on related projects. [S20]
- Sequoia Training Data An earlier Starcloud interview stated that Philip Johnston believed that space will become the main location of AI compute infrastructure within ten years, and discussed launch cost, solar power, vacuum heat dissipation and terrestrial energy / land constraints. [S21]

Starcloud was the most “crazy infrastructure bet” case of the entire conference. Its proposition is straightforward: If the long-term bottlenecks in AI computing are energy, land, cooling, and power grids, then the surface of the Earth is not necessarily the final location for data centers.

According to the Y Combinator page, Starcloud’s short-term goal is to provide GPU compute for other satellites, and long-term is to cope with the rapid energy needs of AI deployment. The YC page also stated that Starcloud-1 is equipped with Nvidia H100. The power of H100 is 100 times higher than that of GPUs previously operated in space. It also stated that the company became the first entity to train LLM in space and the first entity to run the Gemini version in space; Starcloud plans to launch a second satellite in October 2026 with a power generation capacity of 100 times that of the first one. [S19]

The Reuters report puts this matter into a larger context: AI data centers are squeezing terrestrial energy and land resources, and space infrastructure is attracting investment due to near-continuous solar energy. In the report, Starcloud plans an 88,000-satellite data center constellation, using the new financing to advance next-generation satellites, manufacturing expansion and future launch contracts. Reuters also reported that Starcloud is partnering with Nvidia, Amazon, and Google's cloud divisions, and that CEO Philip Johnston expects launch costs to be high enough by 2028 or 2029 for space data centers to compete with Earth data centers. [S20]

The Starcloud talk on AI Ascent is titled “Why the Cheapest Compute Will Be in Space”. Judging from the public introduction and earlier Sequoia interviews, Philip Johnston’s argument roughly consists of three parts:

1. **Energy**: Space solar energy is not restricted by the atmosphere, day and night, and land, and solar energy per unit area is more stable;
2. **Cooling**: Radiative cooling in vacuum is different from ground water cooling/air cooling logic, and heat dissipation design is a core engineering issue;
3. **Economy**: Only when the launch cost drops to a certain threshold can the orbital data center become a cost advantage from a concept. [S20][S21]

**Leave it to my judgment**: Starcloud represents the “infrastructure imagination” end of the spectrum at Sequoia. It illustrates that the AI ​​industry's need for computing power has pushed the entrepreneurial narrative toward energy geography: not just buying more GPUs, but re-selecting where computing happens.

**Source Boundary**: Starcloud’s long-term plans remain highly forward-looking. 88,000 constellations, 2028/2029 cost competition, nearly $1 trillion CapEx, etc. are plans in the company’s vision or media reports and are not equivalent to realized capabilities. This article treats "Starcloud-1 launched", "financed", "announced cooperation" and "major computing in the sky within ten years" separately.

---

### 4.2 Ricursive / Anna Goldie & Azalia Mirhoseini: AI designs chips, and chips retrain AI

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- YouTube video link: `https://www.youtube.com/watch?v=K05Dh-QjM8c`, titled "AI That Designs Its Own Chips: Ricursive's Anna Goldie and Azalia Mirhoseini." [S2]
- Sequoia's company page calls Ricursive builds the AI ​​stack that designs, verifies and closes silicon, and proposes a paradigm shift from fabless to "designless." [S22]
- Google DeepMind released an introduction to AlphaChip on September 26, 2024, written by Anna Goldie and Azalia Mirhoseini; the article stated that AlphaChip uses reinforcement learning to accelerate and optimize chip layout, and the method has been used in the layout design of Google's past generations of TPUs. [S23]
- Public LinkedIn reported that the two founders told the story of AlphaChip at AI Ascent and proposed a three-stage route: AI-powered design tools -> designless platform for custom silicon -> vertical integration / recursive AI; this part needs to be reviewed by watching the video for verification. [S28]

The emergence of Ricursive is a very critical "recursive" sample in AI Ascent 2026: AI not only runs on the chip, but AI also begins to participate in the design of the next generation of chips; the next generation of chips will in turn train stronger AI. This is exactly what the name Ricursive means for the industry.

The definition of Ricursive on the Sequoia company page is very straightforward: it builds an AI stack that designs, verifies, and converges silicon, allowing the model and the chip to co-evolve in a tight cycle; it attempts to achieve a paradigm shift from fabless to “designless”, that is, customers only need to select important tradeoffs, and Ricursive delivers optimized, manufacturable chip designs. [S22]

There is an important historical source behind this narrative: AlphaChip. Google DeepMind said in a 2024 article that Anna Goldie and Azalia Mirhoseini's AlphaChip method uses reinforcement learning to process chip floorplanning, treating chip layout as a game-like problem: starting from a blank grid, placing circuit components one by one, and finally obtaining rewards based on the quality of the layout; its graph neural network can learn component interconnection relationships and generalize to other chips. DeepMind claims that AlphaChip can generate superhuman or comparable chip layouts in hours, while traditional human work takes weeks or months; the article also states that this method is used in recent generations of Google's TPUs. [S23]

The novelty of Ricursive in AI Ascent is to advance AlphaChip from a single research result of "using RL for floorplanning" to a complete business route for a company. According to public reports, Ricursive’s route is not just to improve EDA tool efficiency, but to first accelerate chip design, then become a “designless” platform for custom silicon, and finally further vertically integrate its own chips and models. [S28]

This is highly consistent with the main line of the Sequoia Conference:

- Coding agent automates software production;
- Ricursive seeks to automate chip design;
- If software, models, and hardware collectively enter the agentic loop, the boundaries of the AI ​​infrastructure are reopened.

**Leave it to my judgment**: Ricursive can be placed in the "recursive flywheel of AI infrastructure" section. It is not a pure semiconductor company, nor is it a pure AI application, but attempts to organize EDA, chip architecture, model requirements and verification systems into an intelligent workflow.

**Source Boundary**: AlphaChip’s official influence is supported by Google DeepMind data; Ricursive’s three-stage business route currently mainly comes from Sequoia’s company page and public social reports, which still require further verification of the complete video transcript. It should also be noted that academic disputes and methodological discussions related to AlphaChip exist, but they are beyond the main line of this conference report. When this article involves the wording of "superhuman chip layout", it is handled according to DeepMind's official statement, rather than independent verification.

---

### 4.3 Flapping Airplanes / Ben & Asher Spector: Data efficiency as a proposition for the next round of frontier lab

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- YouTube video link: `https://www.youtube.com/watch?v=ZBpY7MEra9w`, public title/podcast aggregation page reads “Building Frontier AI With 100,000x Less Data: Flapping Airplanes’ Ben and Asher Spector.” [S2]
- Sequoia releases "Partnering With Flapping Airplanes" on January 28, 2026. [S24]
- GV released "Better Wings: Why We Invested in Flapping Airplanes" on January 28, 2026, stating that the company was betting against consensus on fundamental research and data efficiency, rather than simply expanding the cluster. [S25]
- Index Ventures' company page states that Flapping Airplanes is a foundational AI research lab devoted to solving the data-efficiency problem. The founders are Aidan Smith, Asher Spector, and Ben Spector. [S26]

Flapping Airplanes’ position in the conference, together with Starcloud, Ricursive, and Unconventional AI, constitute a set of samples for “reopening basic constraints.” Starcloud deals with energy and location, Ricursive deals with chip design, Unconventional deals with computing substrates, and Flapping Airplanes deals with **data efficiency**.

Sequoia's investment article highlights the team: Ben Spector is the founder of Prod, Asher Spector is a Stanford statistics PhD, and co-founder Aidan Smith worked at Neuralink. Sequoia said they are building a “young person’s AGI lab” and emphasized the importance of raw talent for the next stage of AI development. [S24]

GV’s article explains the investment thesis more directly: While the mainstream AI industry focuses on larger models, larger data, and larger clusters, Flapping Airplanes chooses to return to basic research, believing that the path to true intelligence requires new methods, not just feeding more data and computing power. According to GV, the industry is training models with more data than a human can perceive in a lifetime, but the models still lack the fluidity, efficiency and robustness of true human intelligence. [S25]

The “100,000x Less Data” in the title of the public video points to a key issue: if data in fields such as search and coding is relatively abundant, data in fields such as robotics, science, finance, supply chain, and professional industrial processes may be scarce. If the next generation of AI relies solely on Internet-scale data scale, it may be difficult to enter these long-tail, high-value, data-poor areas.

**Leave it to my judgment**: Flapping Airplanes isn't the most informative sub-event of the convention, but it's structurally important. It reminded me that agent and AGI narratives not only require stronger models, but also need to address sample efficiency issues. Without significant improvements in data efficiency, AI will be fundamentally limited in its ability to enter the physical world, scientific experiments, and small-scale enterprise processes.

**Source Boundary**: The specific technical route of the public video, whether it involves custom VM, rethinking loss function / gradient descent, etc. You need to watch the video or obtain the transcript; this article only uses these as follow-up verification clues. What has been confirmed is that the company is publicly defined by investors such as Sequoia, GV, and Index as a frontier/foundational AI research lab for data-efficiency problems. [S24][S25][S26]

---

### 4.4 Unconventional AI / Naveen Rao: Energy bottlenecks and “unconventional computing”

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- YouTube video link: `https://www.youtube.com/watch?v=Zw1J5pJJMGw`, public title reads “Why the Brain Computes 1,000,000x More Efficiently Than A GPU: Unconventional AI’s Naveen Rao”. [S2]
- Unconventional AI released an official introduction article on December 8, 2025, stating that its goal is to build a new physical substrate for intelligence and solve the AI ​​energy bottleneck with biology-scale energy efficiency; it also confirmed $475 million in seed funding and a $4.5 billion valuation. [S29]
- a16z published an investment article on December 8, 2025, saying that it co-led a $475 million seed round, and believed that the core observation of Unconventional is that AI workloads are probabilistic, but the chips currently running them are not; the article mentioned that analog / mixed-signal design may theoretically bring O(1,000x) lower power consumption. [S30]

Unconventional AI is the other end of the spectrum from the conference's infrastructure imagination: instead of moving existing GPU data centers into space, it's questioning whether GPU/digital computing is the optimal substrate for long-term AI computing.

The argument of Unconventional's official article can be summarized as follows: the energy bottleneck of future AI requires a huge improvement in computing efficiency; the human brain runs at about 20 watts, indicating that biological systems are extremely energy efficient in certain dimensions; neural networks are essentially analogous to biological nervous systems, while traditional digital computing forcibly discretizes probability, randomness, and physical continuity into digital abstractions, so there may be a lot of inefficiency. [S29]

The article states that Unconventional wants to build silicon circuits that can embody the nonlinear dynamics similar to biological neurons, and directly use the physical properties of silicon to run intelligence, rather than simulating these physical processes on a digital computer. It also made it clear that the company has received $475 million in seed funding and is valued at $4.5 billion. Investors include Lightspeed, a16z, Sequoia, Lux, DCVC, Future Ventures, Jeff Bezos, etc. Naveen Rao also invested $10 million personally. [S29]

A16z's explanation is better suited to supplement the technical background: AI models are probabilistic, but GPUs and number processors are not; GPUs represent probability distributions as floating point arrays and do efficient number crunching, which is very powerful, but still an expensive abstraction. Unconventional attempts to use analog and mixed-signal designs to store or express probability distributions in the underlying physical substrate instead of just using numerical approximations. [S30]

**Leave it to my judgment**: Unconventional AI, along with Starcloud, illustrate that the infrastructure discussion at AI Ascent 2026 goes well beyond “how many GPUs to buy.” One direction is to find new locations, new energy sources, and new cooling methods; the other is to redesign computing itself. Both come from the same pressure source: if agent, science AI, and physical AI are truly deployed on a large scale, energy and computing efficiency will become industry bottlenecks.

**Source Boundary**: The long-term scalability of Analog / mixed-signal / physics-based computing has not been proven by this conference. a16z itself admitted that this was an "ambitious bet" and mentioned that analog computers have faced scaling challenges in the past. [S30] Therefore, this article treats it as a high-risk and high-potential direction, rather than a determined route to replace the GPU.

---

## 5. In-depth description in each link: How AI application companies move from tools to “delivery work”

### 5.1 XBOW/Oege de Moor: Automated Hacking and AI Offensive Security

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- YouTube video link: `https://www.youtube.com/watch?v=eHsr1Fl2jNA`, the public video is titled “Inside the Rise of Autonomous AI Hackers: XBOW’s Oege de Moor”. [S2]
- XBOW officially announced the completion of Series C of US$120 million on March 18, 2026, with a valuation of more than US$1 billion. [S31]
- Sequoia's earlier Training Data interview page has an interview transcript with Oege de Moor, saying that XBOW's AI offensive security system can match or even surpass top human penetration testers and shorten security assessments from days to minutes. [S32]
- Northzone’s investment article on March 18, 2026 stated that XBOW became the number one autonomous penetration tester on the HackerOne global leaderboard in 2025, after which HackerOne separated human and machine rankings. [S33]

XBOW is the clearest security example of Sequoia’s “Service-as-a-Software” narrative. Rather than just providing copilot to security teams, it attempts to perform penetration testing directly: discover vulnerabilities, verify exploitability, generate reports, and continuously test.

In an earlier Sequoia Training Data transcript, Oege de Moor and Konstantine Buhler discussed the market logic of AI offensive security. Sequoia summarizes that as AI-generated code increases, the number of software and potential vulnerabilities will also increase; attackers will use AI to improve attack efficiency, and defenders will need to automate offensive testing. The value of XBOW lies in continuous testing: instead of pentesting once or twice a year, it can test after every code change, helping the team to fix vulnerabilities before going online. [S32]

The title of AI Ascent’s public video, “Inside the Rise of Autonomous AI Hackers,” indicates that the focus of the conference has advanced from “AI-assisted security” to “autonomous AI hackers.” According to the public video summary, de Moor explains how the XBOW bot became HackerOne's No. 1 in August 2025 using only black-box access, and discusses how autonomous hacking has begun to outperform human hackers. [S2]

The importance of XBOW is that security testing has high verifiability. Whether the vulnerability can be reproduced, whether the exploit is valid, and whether the report can be repaired can form a relatively clear verification loop. It thus becomes a typical scenario where, as Karpathy puts it, “verifiable work can be automated.”

**Leave it to my judgment**: XBOW is a strong case for “AI direct delivery of professional services” in AI Ascent 2026. It supports Sequoia’s judgment in “Generative AI’s Act o1” and “2026: This is AGI”: AI applications will enter the service market and charge based on results or work, rather than just selling software seats. [S5][S6]

**Source Boundary**: HackerOne rankings and specific vulnerability cases in XBOW should continue to be checked against the original HackerOne list or official description. Northzone and Sequoia are both investment parties and have positive narrative motivations; the specific vulnerability cases mentioned in the third-party video summary should not be used as the only evidence in this article.

---

### 5.2 ElevenLabs / Mati Staniszewski: Will voice become the AI ​​interaction interface or the entrance to the work of intelligent agents?

**Confirmation date and source**:

- Sequoia AI Ascent Live: April 20, 2026. [S1]
- According to the Apple Podcasts page, the Mati Staniszewski episode was released on May 8, 2026, and is titled “ElevenLabs’ Mati Staniszewski: How Voice Becomes the Interface for Everything.” [S3]
- YouTube video link: `https://www.youtube.com/watch?v=ZNzYN2jyVTU`. [S2]
- ElevenLabs officially announced a $500 million Series D on February 4, 2026, with a valuation of $11 billion, and claimed that the ARR in 2025 would exceed $330 million; the financing was led by Sequoia. [S34]
- The official website of ElevenLabs showcases its ElevenAgents, ElevenCreative, ElevenAPI and other product lines, saying that ElevenAgents can deploy voice / chat agents, support multi-language, low latency, testing, guardrails, workflows and integrations. [S35]

This ElevenLabs talk is different from coding agent and security agent. It focuses on interface. Sequoia's program notes state that Mati Staniszewski discusses how ElevenLabs will start with audio AI, which is undervalued in 2022, and start monetization early on, and believes that voice will become the main interface for agents, robots, and next-generation computing. The show notes also mention the company size at just over 400 people and over $400M in revenue, as well as topics such as emotional intelligence, voice agent vs voice agent, etc. [S3]

ElevenLabs’ official financing announcement in February 2026 provides a harder business background: the company completed Series D of US$500 million, valued at US$11 billion, and ARR in 2025 will exceed US$330 million; the new funds will focus on investing in ElevenAgents, a voice/conversational AI platform for customer experience, sales marketing and internal workflow. The announcement also mentioned upgrading the responsiveness and expressiveness of voice agents, and continued investment in emotional conversational models, dubbing, and audio general intelligence. [S34]

The official product page further explains that ElevenLabs is no longer a simple text-to-speech tool. Its ElevenAgents configure, deploy, and monitor voice/chat agents, support 70+ languages, and include omnichannel agents, analytics, testing, guardrails, and workflows. These functions illustrate that voice AI is moving from generating media content to agent operation interface. [S35]

**Leave it to my judgment**: ElevenLabs supports the "agent interface" line. Text interfaces are strong for engineers and knowledge workers, but if agents are to enter customer service, sales, government services, robotics, in-vehicle systems, wearables, and home scenarios, voice may become a more natural entry point. It pushes AI from an “assistant on the screen” to an “interaction layer in the environment.”

**Source Boundary**: The “over $400M in revenue” in Apple’s program description still needs to be further confirmed, whether it is revenue, run-rate revenue or ARR. ElevenLabs’ official funding announcement confirms 2025 ARR of over $330 million, but does not equal live 2026 revenue. [S34]

---

## 6. Summary: What do these events mean together?

### 6.1 What Sequoia really wants to emphasize is not the "AGI slogan", but "AI can deliver work"

If you only look at the titles, "This is AGI", "Three Quarters of the Way to AGI" and "Why Coding Is Solved" can easily be understood as Silicon Valley-style high-profile slogans. But looking at all the links together, what Sequoia really strengthens is a more specific industry judgment: **AI's commercial units are moving from software seats to work results. **

In this framework:

- OpenAI and Anthropic’s coding tools illustrate that software engineering is one of the first professional labor scenarios for agents to scale;
- Karpathy's Software 3.0 explains why context, tools, verification and harness are new engineering layers;
- XBOW pushes agentic work to cybersecurity and directly executes pentesting;
- ElevenLabs turns voice into an interface for agents to enter the human world;
- Waymo has proven that autonomous systems can deliver services in the physical world, but they still need to face security and operational tail risks;
- NVIDIA Robotics pushes this physical world agent toward more general-purpose robots;
- Starcloud, Ricursive, Flapping Airplanes, and Unconventional AI illustrate that if agents truly expand, computing, energy, chip, and data efficiency will become new industry constraints.

This is exactly the same as “talkers -> doers” in Sequoia’s “2026: This is AGI”. [S6]

### 6.2 The key in 2026 is not a single model breakthrough, but the system engineering of the agent harness

The keywords that appeared repeatedly in the conference were not the name of a certain model, but **harness**, context, tools, verification, loops, world models, simulator, critic, guardrails, and workflows.

This shows that the barriers at the application layer are shifting from "who has access to the strongest API" to "who can organize the model into a stable execution system."

- Coding agent requires repo, tests, CI, code review, version control and permission management;
- Security agent requires reconnaissance, exploit validation, false positive control and report generation;
- Voice agents require low-latency turn-taking, emotional expression, business system integration, and compliance guardrails;
- Autonomous driving requires sensor fusion, world model, simulator, critic, safety assessment and recall mechanism;
- Robotics requires video world models, motion models, simulation and physical RL;
- Chip design agent requires PPA tradeoffs, verification, EDA flow and manufacturing closure.

This is why "the harness is not a substitute for the material": every field's harness is different. When writing, you can't just say "the agent is here". You must clearly explain what tools, data, feedback and verification systems the agent needs to connect to in different scenarios.

### 6.3 Why is programming the first wave? Because it is easiest to verify

Karpathy's verifiability framework can explain the consensus of many guests at the conference: coding is one of the earliest areas where agents exploded, not because it is the easiest to write code, but because it is easiest for code to form a machine-verifiable closed loop.

Code can be compiled, tested, run, benchmarked, and reviewed; security vulnerabilities can also be reproduced and verified; chip design can be evaluated using simulation and indicators; autonomous driving can be evaluated using simulator, closed-loop evaluation, and real operating data. In contrast, tasks such as strategic consulting, management judgment, and complex negotiations have longer verification delays and more ambiguous feedback, so the pace of agent implementation will be different.

This is key to this article: don’t simply extrapolate the speed of coding agents to all industries. Although Sequoia’s narrative emphasizes “sell work,” the verifiability, risks, data density, and responsibility structures of different work are completely different.

### 6.4 The physical world is the greatest extension and the greatest constraint of the next stage

Content Notes from Jim Fan and Waymo: AI is moving from screens and code bases to the physical world. However, the difficulty of physical world agents and text agents are not in the same order of magnitude.

Waymo’s 20-year path illustrates that autonomous driving is not a task that can be accomplished “when the model suddenly becomes stronger”; it requires long-term accumulation of sensors, maps, simulations, operations, safety data, and regulatory relationships. Reuters' May 21 software update report on the suspension of freeway operations and the risk of flooded roadways also reminded readers that real-world long-tail problems will not disappear just because the model is larger. [S18]

NVIDIA Robotics’ route is more cutting-edge: if robots are to replicate the success of LLM, new data forms, world models, action models, and simulation systems are needed. This may be the next largest market for AI, and it may also be the most difficult market to cash in on.

### 6.5 The boundaries of AI infrastructure are reopened

The second half of AI Ascent 2026 materials show that Sequoia has expanded the AI ​​infrastructure issue from "GPU supply" to four directions:

1. **Where computing happens**: Starcloud moves data centers to space, betting on falling launch costs, space solar power and radiative cooling;
2. **How ​​chips are designed**: Ricursive introduces AI into silicon design, making the model and chip form a recursive flywheel;
3. **Is the data sufficient**: Flapping Airplanes takes sample efficiency as a frontier lab proposition;
4. **Whether the computing substrate needs to change**: Unconventional AI attempts to use analog / mixed-signal / physics-based computing to solve the energy efficiency bottleneck.

These directions are uncertain, but together they illustrate one point: when AI expands from chat, code, and customer service to science, robots, autonomous driving, enterprise work, and continuous operation of agents, infrastructure is no longer just a capital expenditure issue for cloud vendors, but will become a deep-water area for startups to re-enter.

### 6.6 Put it into my judgment: the investment institution version of the AI ​​industry map

AI Ascent 2026 is best understood as **Sequoia’s version of the 2026 AI Industry Map**.

This map is not a neutral encyclopedia, but a directional narrative constructed by investment institutions. Its focus is not on "which company wins" but on "which constraints are loosening, which new bottlenecks are emerging, which jobs can be delivered by agents, and which infrastructure must be rebuilt."

From this perspective, the system judgment delivered by the conference is:

- Model capabilities are still advancing, but models alone do not equal products;
- The value of an agent lies in long-term task execution rather than one-time answers;
- Harness, verification, context and tool chain are application barriers;
- Coding, security, and some enterprise services will be refactored first by agents;
- The physical world is the core extension of the next stage, but with stronger security and operational constraints;
- Computing power, energy, chips, data efficiency and computing substrate will become new entry points for entrepreneurship;
- "AGI" here is more like a functional industrial language: whether AI can complete real work.

---

## 7. Timeline

|date|event|Nature of source|illustrate|
|---|---|---|---|
| 2023-09-20 |Sequoia releases Generative AI’s Act Two|Sequoia official article|It is proposed to move from technology-out to customer-back, emphasizing end-to-end workflow, application layer barriers and agentic systems. [S4]|
| 2024-10-09 |Sequoia releases “Generative AI’s Act o1”|Sequoia official article|Put reasoning, test-time compute, cognitive architecture, service-as-a-software into the same framework. [S5]|
| 2024-10-09 |Nobel Prize officially announced the 2024 Chemistry Prize, Demis Hassabis and John Jumper jointly won half of the prize for protein structure prediction|Nobel Official|Provide context for DeepMind/AlphaFold’s place in scientific AI. [S15]|
| 2024-09-26 |Google DeepMind releases AlphaChip article|Google DeepMind Official|Introducing Anna Goldie and Azalia Mirhoseini's RL chip floorplanning method and its application to TPU. [S23]|
| 2025-12-08 |Unconventional AI releases official presentation, announcing $475 million in seed funding and $4.5 billion valuation|Company official|Proposed biology-scale energy efficiency, new computing substrate and AI energy bottleneck. [S29]|
| 2026-01-14 |Sequoia releases "2026: This is AGI"|Sequoia official article|Functional definition AGI emphasizes long-horizon agents, agent harnesses, and selling work. [S6]|
| 2026-01-28 |Sequoia releases "Partnering With Flapping Airplanes"|Sequoia official article|Introducing the Flapping Airplanes team and the “young person’s AGI lab” narrative. [S24]|
| 2026-02-04 |ElevenLabs announces $500 million Series D, valued at $11 billion|Company official|Sequoia led the round, emphasizing ElevenAgents and conversational AI. [S34]|
| 2026-03-18 |XBOW announces $120 million Series C, valued at over $1 billion|Company official|Positioned as autonomous offensive security. [S31]|
| 2026-03-19 |Waymo releases safety analysis update for 170 million fully autonomous miles|Company official|Claims to significantly reduce serious crashes, airbag deployment crashes and injury-causing crashes compared to human driving benchmarks. [S16]|
| 2026-03-30 |Reuters reports that Starcloud completed $170 million in financing, valuing it at $1.1 billion|media reports|Coverage of its 88,000-satellite data center constellation plan, partnership with Nvidia/Amazon/Google, 2028/2029 cost competitiveness judgment. [S20]|
| 2026-04-20 |Sequoia AI Ascent 2026 in San Francisco|Sequoia official|The 4th AI Ascent, 150+ founders/researchers, multiple keynote speeches and interviews. [S1]|
| 2026-04-30 |Summary after Karpathy press conference; Training Data releases Karpathy / Demis related episodes|Guest blog / Sequoia podcast|Karpathy systematically explains Software 3.0, agent engineering, and jagged intelligence; Demis interviews discuss AGI, AlphaFold, and scientific AI. [S7][S3]|
| 2026-05-01 |Training Data releases Greg Brockman related episode; TNW reports 80% code claim|Sequoia podcast / media coverage|Discuss compute, AGI progress, agent coding and human attention bottleneck; the media emphasizes the ambiguity of the "80% code" caliber. [S3][S12]|
| 2026-05-04 |Training Data releases Waymo / Dmitri Dolgov related episodes|sequoia podcast|Discuss Waymo's 20-year path, autonomous rides, Waymo Foundation Model, and safety data. [S3]|
| 2026-05-05 |Training Data releases Boris Cherny / Anthropic related episodes|sequoia podcast|Discuss Claude Code, coding printing press moment, loops and agentic workflow. [S3]|
| 2026-05-08 |Sequoia releases the official post-conference page of AI Ascent 2026; Training Data releases related episodes of ElevenLabs|Sequoia official|Official summary conference; ElevenLabs interview discussing voice as interface, voice agents, and company growth. [S1][S3]|
| 2026-05-13 |Business Insider reports on Boris Cherny's use of Claude Code in Sequoia conversation|media reports|5-10 sessions, thousands of sub-agents, /loops and routines, etc.; note that Anthropic has not commented. [S14]|
| 2026-05-21 |Reuters reports Waymo suspends some freeway operations and conducts software updates/recalls|media reports|Provide follow-up material on risk boundaries for autonomous physical world agents. [S18]|

---

## 8. Video/sub-source index

|type|Title/Event|date|Link|core content|source boundary|
|---|---|---:|---|---|---|
|Conference official page| AI Ascent 2026 |Released on 2026-05-08; Conference 2026-04-20| https://sequoiacap.com/article/ai-ascent-2026/ |The overall background of the conference, guest list, keynote framing, and theme scope|The official post-meeting page has high credibility; but it is based on Sequoia’s narrative caliber.|
|Pre-article| 2026: This is AGI | 2026-01-14 | https://sequoiacap.com/article/2026-this-is-agi/ |AGI functional definition, long-horizon agents, agent harness, selling work|Sequoia Investment Narrative; Not Industry Consensus Definition|
|Pre-article| Generative AI’s Act Two | 2023-09-20 | https://www.sequoiacap.com/article/generative-ai-act-two/ |customer-back, application layer, agentic systems|Sequoia official view|
|Pre-article| Generative AI’s Act o1 | 2024-10-09 | https://www.sequoiacap.com/article/generative-ai-act-o1/ | reasoning、test-time compute、cognitive architecture、Service-as-a-Software |Sequoia official view|
| Playlist | Sequoia AI Ascent 2026 YouTube playlist |2026-05 Publicly available before and after| https://www.youtube.com/playlist?list=PLOhHNjZItNnOkkZThzULo1Ygg7JR6T3MG |Conference public video collection|YouTube pages may require manual verification of full title, release date, duration|
|video| This is AGI: Sequoia AI Ascent 2026 Keynote |Public video; Conference 2026-04-20| https://www.youtube.com/watch?v=LRo33rnv6rQ |Framing of AI, agents, and the cognitive revolution by Pat Grady / Sonya Huang / Konstantine Buhler|Official video; it is recommended to excerpt accurately according to transcript in the future.|
|Video/Guest Blog| Andrej Karpathy: From Vibe Coding to Agentic Engineering | 2026-04-30 podcast / blog | https://www.youtube.com/watch?v=96jN2OCOfLs；https://karpathy.bearblog.dev/sequoia-ascent-2026/ | Software 3.0、agentic engineering、context window as program、verifiability、jagged intelligence |Karpathy's own summary is highly credible, but it is not verbatim transcript|
|Video/podcast| OpenAI’s Greg Brockman: Why Human Attention Is the New Bottleneck | 2026-05-01 | https://www.youtube.com/watch?v=bBS93A0BeNI |compute, AGI progress judgment, agent coding 20%->80%, human attention bottleneck, 100,000 agents organizational imagination|Sequoia program description + media reports; 80% code needs to indicate unclear caliber|
|Video/podcast| Anthropic’s Boris Cherny: Coding’s Printing Press Moment / Why Coding Is Solved | 2026-05-05 | https://www.youtube.com/watch?v=SlGRN8jh2RI | Claude Code、no line of code in 2026、phone workflow、loops / Routines |Sequoia program description + BI report; personal workflow is not equal to industry average|
|Video/podcast| Demis Hassabis on Building DeepMind, AlphaFold, and the Final Stretch to AGI | 2026-04-30 | https://www.youtube.com/watch?v=AFpeWo1GTeg |AGI by 2030 judgment, AlphaFold, scientific discovery|Guest Perspective; AGI Timeline Not Consensus|
|video| Robotics’ End Game: NVIDIA’s Jim Fan |Public video; Conference 2026-04-20| https://www.youtube.com/watch?v=3Y8aq_ofEVs | Robotics endgame、world models、world action models、physical RL |Technical details mainly come from public video descriptions/social narrations and need to be reviewed for verification.|
|Video/podcast| Waymo’s Dmitri Dolgov: Building the World’s Most Experienced Driver | 2026-05-04 | https://www.youtube.com/watch?v=I_0Kuf6Aa2c |Waymo 20-year path, autonomous rides, Waymo Foundation Model, safety|Sequoia Program Notes + Waymo Official Safety Data + Reuters Risk Boundary|
|video| Starcloud’s Philip Johnston: Why the Cheapest Compute Will Be in Space |Public video; Conference 2026-04-20| https://www.youtube.com/watch?v=94b6i5jI1nE | space data centers、solar power、launch cost、radiative cooling、inference |Part of the content comes from the company page, Reuters, and earlier Sequoia podcast; specific talks need to be verified|
|video| AI That Designs Its Own Chips: Ricursive’s Anna Goldie and Azalia Mirhoseini |Public video; Conference 2026-04-20| https://www.youtube.com/watch?v=K05Dh-QjM8c |AI chip design, AlphaChip background, designless silicon|Sequoia company page + DeepMind AlphaChip official information; roadmap requires watching the video|
|video| Inside the Rise of Autonomous AI Hackers: XBOW’s Oege de Moor |Public video; Conference 2026-04-20| https://www.youtube.com/watch?v=eHsr1Fl2jNA |autonomous AI hackers, black-box pentesting, HackerOne rankings, AI security|XBOW / Sequoia / Northzone have cross-support; specific vulnerability cases require secondary verification|
|Video/podcast| ElevenLabs’ Mati Staniszewski: How Voice Becomes the Interface for Everything | 2026-05-08 | https://www.youtube.com/watch?v=ZNzYN2jyVTU |voice AI, voice agents, emotional intelligence, company growth|Apple program description + ElevenLabs official financing and product page; income caliber needs to be verified|
|video| Building Frontier AI With 100,000x Less Data: Flapping Airplanes’ Ben and Asher Spector |Public video; Conference 2026-04-20| https://www.youtube.com/watch?v=ZBpY7MEra9w | data efficiency、frontier AI research lab、100,000x less data |Company/investor information confirms research direction; please review the video for specific technical routes|
|video| Why the Brain Computes 1,000,000x More Efficiently Than A GPU: Unconventional AI’s Naveen Rao |Public video; Conference 2026-04-20| https://www.youtube.com/watch?v=Zw1J5pJJMGw | energy bottleneck、biology-scale efficiency、analog / mixed-signal / physics-based computing |Company official + a16z investment article supports basic thesis; technical realization is still highly uncertain|

---

## Data caliber

This article is based on Sequoia’s official page, official public videos, guest articles, official company information and credible media reports. The conference date, location, number of sessions, participation scale and organizer framework are mainly from Sequoia’s official AI Ascent 2026 page. [S1]

Regarding content involving AGI, business indicators, technical roadmaps and future forecasts, I try to distinguish between conference facts, guest opinions, background outside the conference, media reports and information that remains to be verified. Statements such as "AGI has arrived" and "AGI has completed 70%-80% / 3/4" are functional definitions, investment narratives or personal judgments of Sequoia or the guests, and are not written as industry consensus.

The full transcript of some YouTube videos cannot be directly verified on the public page. Except that Karpathy has his own post-meeting summary, the Sequoia podcast page has a more complete program description, and XBOW / Starcloud early Training Data interviews have transcripts, if video introductions, search summaries, LinkedIn paraphrases, or third-party summaries are used, I will handle them according to the caliber of the corresponding source.

The pictures accompanying the text come from real source pictures or public video thumbnail clues, and AI-generated pictures are not used; all pictures retain source descriptions.

## Verify boundaries and information that remains to be confirmed

1. **Review YouTube videos one by one**: Especially short videos such as Jim Fan, Starcloud, Ricursive, XBOW, Flapping Airplanes, Unconventional AI, etc., confirm the time code, original words and technical terms.
2. **Confirm the accurate release date and duration of each YouTube video**: The Apple Podcasts page gives some show release dates, but the specific release date on the YouTube page needs to be manually checked.
3. **Greg Brockman's "80% code" caliber**: Confirm whether it is a line of code, a task, a workflow participation, or an on-site metaphor; this article continues to retain TNW's ambiguity analysis. [S12]
4. **Boris Cherny's Claude Code workflow**: Confirm whether the number of `/loops`, Routines, and sub-agents are product features, personal usage, or media reports; Business Insider reports must be cross-written with the original text of the video. [S14]
5. **Starcloud technical details**: Whether Starcloud-1 can independently confirm "first LLM in space / Gemini in space"; 88,000 constellations, AWS Outposts secondary launch, 2028/2029 cost competition, etc. should be distinguished as "occurred/planned/company forecast" respectively. [S19][S20]
6. **Ricursive product progress**: Distinguish AlphaChip’s existing research results and Ricursive’s commercial product maturity; confirm whether the three-stage route comes from the original video. [S22][S23]
7. **XBOW Ranking and Vulnerability Cases**: It is best to find the original HackerOne ranking/official description; for specific cases such as "Bing Image Search RCE", do not rely solely on third-party summaries.
8. **ElevenLabs revenue caliber**: Apple's program description said over $400M in revenue, and the official financing announcement said 2025 ARR over $330M; here still needs to distinguish between ARR, run-rate revenue and actual revenue. [S3][S34]
9. **Flapping Airplanes technical route**: Confirm whether there are public papers, recruitment pages or blogs that support "custom VM / rethink loss / gradient descent" and other statements.
10. **Unconventional AI’s 1,000,000x and 1,000x caliber**: The video title emphasizes the million-fold efficiency of brain vs GPU; the a16z investment article emphasizes that analog / mixed signal is theoretically possible with O(1,000x) lower power. The two numbers come from different contexts and cannot be mixed. [S2][S30]

---

## References

### Sequoia official and public videos

- **[S1] Sequoia Capital — AI Ascent 2026**，2026-05-08。https://sequoiacap.com/article/ai-ascent-2026/
- **[S2] Sequoia AI Ascent 2026 YouTube Playlist**。https://www.youtube.com/playlist?list=PLOhHNjZItNnOkkZThzULo1Ygg7JR6T3MG
- **[S3] Apple Podcasts — Training Data by Sequoia Capital**。https://podcasts.apple.com/us/podcast/training-data/id1750736528
- **[S4] Sequoia Capital — Generative AI’s Act Two**，2023-09-20。https://www.sequoiacap.com/article/generative-ai-act-two/
- **[S5] Sequoia Capital — Generative AI’s Act o1**，2024-10-09。https://www.sequoiacap.com/article/generative-ai-act-o1/
- **[S6] Sequoia Capital — 2026: This is AGI**，2026-01-14。https://sequoiacap.com/article/2026-this-is-agi/
- **[S7] Andrej Karpathy — Software 3.0, Agentic Engineering, and Jagged Intelligence**，2026-04-30。https://karpathy.bearblog.dev/sequoia-ascent-2026/

### Conference single video link

- **Keynote**：https://www.youtube.com/watch?v=LRo33rnv6rQ
- **Andrej Karpathy**：https://www.youtube.com/watch?v=96jN2OCOfLs
- **Greg Brockman**：https://www.youtube.com/watch?v=bBS93A0BeNI
- **Boris Cherny / Anthropic**：https://www.youtube.com/watch?v=SlGRN8jh2RI
- **Demis Hassabis**：https://www.youtube.com/watch?v=AFpeWo1GTeg
- **Jim Fan / NVIDIA Robotics**：https://www.youtube.com/watch?v=3Y8aq_ofEVs
- **Waymo / Dmitri Dolgov**：https://www.youtube.com/watch?v=I_0Kuf6Aa2c
- **Starcloud**：https://www.youtube.com/watch?v=94b6i5jI1nE
- **Ricursive**：https://www.youtube.com/watch?v=K05Dh-QjM8c
- **XBOW**：https://www.youtube.com/watch?v=eHsr1Fl2jNA
- **ElevenLabs**：https://www.youtube.com/watch?v=ZNzYN2jyVTU
- **Flapping Airplanes**：https://www.youtube.com/watch?v=ZBpY7MEra9w
- **Unconventional AI**：https://www.youtube.com/watch?v=Zw1J5pJJMGw

### Company, technology and external coverage

- **[S12] The Next Web — Greg Brockman says 80% of OpenAI’s code is now written by AI**，2026-05-01。https://thenextweb.com/news/openai-brockman-80-percent-code-ai-productivity-claim
- **[S14] Business Insider — Claude Code's creator says his setup involves thousands of AI sub-agents doing 'deeper work' overnight**，2026-05-13。https://www.businessinsider.com/anthropic-engineer-claude-boris-cherny-ai-agent-use-overnight-2026-5
- **[S15] Nobel Prize — Press release: The Nobel Prize in Chemistry 2024**，2024-10-09。https://www.nobelprize.org/prizes/chemistry/2024/press-release/
- **[S16] Waymo — New analysis: Waymo is reducing serious crashes and making roads safer**，2026-03-19。https://waymo.com/blog/2026/03/new-analysis-waymo-is-reducing-serious-crashes-and-making-roads-safer/
- **[S17] Waymo — Safety Impact hub**。https://waymo.com/safety/impact/
- **[S18] Reuters — Waymo suspends freeway operations in some US cities amid software update**，2026-05-21。https://www.reuters.com/business/autos-transportation/waymo-suspends-freeway-operations-some-us-cities-amid-software-update-2026-05-21/
- **[S19] Y Combinator — Starcloud: Data centers in space**。https://www.ycombinator.com/companies/starcloud
- **[S20] Reuters — Starcloud reaches $1.1 billion valuation as AI space race heats up**，2026-03-30。https://www.reuters.com/business/retail-consumer/starcloud-reaches-11-billion-valuation-ai-space-race-heats-up-2026-03-30/
- **[S21] Sequoia Training Data — Greetings, Earthlings: Philip Johnston of Starcloud on Data Centers in Space**。https://sequoiacap.com/podcast/greetings-earthlings-philip-johnston-of-starcloud-on-data-centers-in-space/
- **[S22] Sequoia Companies — Ricursive Intelligence**。https://sequoiacap.com/companies/ricursive-intelligence/
- **[S23] Google DeepMind — How AlphaChip transformed computer chip design**，2024-09-26。https://deepmind.google/blog/how-alphachip-transformed-computer-chip-design/
- **[S24] Sequoia Capital — Partnering With Flapping Airplanes**，2026-01-28。https://sequoiacap.com/article/partnering-with-flapping-airplanes/
- **[S25] GV — Better Wings: Why We Invested in Flapping Airplanes**，2026-01-28。https://www.gv.com/news/why-we-invested-in-flapping-airplanes
- **[S26] Index Ventures — Flapping Airplanes**。https://www.indexventures.com/companies/flapping-airplanes/
- **[S27] Jim Fan / NVIDIA Robotics AI Ascent public video and social relay clues**: https://www.youtube.com/watch?v=3Y8aq_ofEVs
- **[S28] Ricursive AI Ascent public reporting clue**: https://www.youtube.com/watch?v=K05Dh-QjM8c
- **[S29] Unconventional AI — Introducing Unconventional AI**，2025-12-08。https://unconv.ai/blog/introducing-unconventional-ai/
- **[S30] Andreessen Horowitz — Investing in Unconventional**，2025-12-08。https://a16z.com/announcement/investing-in-unconventional/
- **[S31] XBOW — XBOW Raises $120M to Scale its Autonomous Hacker**，2026-03-18。https://xbow.com/news/xbow-raises-120m-to-scale
- **[S32] Sequoia Training Data — XBOW CEO and GitHub Copilot Creator Oege de Moor: Cracking the Code on Offensive Security With AI**。https://sequoiacap.com/podcast/training-data-oege-de-moor/
- **[S33] Northzone — Partnering with XBOW to scale autonomous offensive security**，2026-03-18。https://northzone.com/insights/partnering-with-xbow-to-scale-autonomous-offensive-security
- **[S34] ElevenLabs — ElevenLabs raises $500M Series D at $11B valuation**，2026-02-04。https://elevenlabs.io/blog/series-d
- **[S35] ElevenLabs official website / ElevenAgents product information**. https://elevenlabs.io/
