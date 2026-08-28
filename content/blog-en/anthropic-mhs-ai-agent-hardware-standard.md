# The "MCP" for Hardware Is Here

When I opened Anthropic's new Model Hardware Standard (MHS), I expected another technical protocol whose acronym I would have to memorize before slowly working through the documentation.

Then I stopped at the first paragraph.

Anthropic said the system was already being tested with microscopes, liquid-handling robots, robotic arms, cameras, and even the laser systems inside quantum computers. The AI does more than read data: it can order steps across devices, adjust parameters in response to experimental results, and sometimes help handle failures.

It sounded like MCP had been pulled out of the computer screen and connected to physical machines. I followed the case studies in the announcement with three simple questions: Why could these machines not already work together? What does MHS add in the middle? How far does the AI's control actually reach?

Once those questions are separated, MHS becomes much easier to understand.

## Machines in the same laboratory can still speak different languages

Imagine three devices in one laboratory.

A liquid-handling robot dispenses fluids into a plate. A robotic arm moves that plate. A plate reader measures the result. Each machine works perfectly well on its own. The trouble starts when they need to complete one experiment together.

The liquid handler might expose an old Windows interface. The robotic arm might accept job files dropped into a watched folder. The plate reader might have only a graphical interface and no normal API at all. They come from different vendors, but the deeper problem is that they also describe "I am busy," "the plate is here," and "this step is complete" in completely different ways.

That is close to the setup in Carnegie Mellon University's MHS pilot: three computers, several incompatible control methods, and cameras checking whether the plate was present and oriented correctly. Connecting such equipment normally means learning each software package and writing custom glue code between them.

It is like putting several capable people in one room when each speaks only a local dialect. The missing piece is not skill. It is translation.

MHS starts by trying to give the machines a shared language.

## MHS can be understood in three steps

First, each machine gets an MHS driver.

The driver acts as a translator. Underneath it might be a vendor API, an old COM interface, a task file, or GUI automation. At the MHS layer, those differences are organized into a few common ideas: the device's current state, the actions it can perform, the data it can return, and the parameters that may be changed.

Instead of exposing only a pile of vendor-specific commands, a liquid handler could report: "the plate is at position 3," "the current temperature is 25°C," and "I can aspirate, dispense, and shake." A robotic arm can describe its own position, whether it is holding something, and what actions are currently available in the same general form.

Second, the device gets a reference that an Agent can understand.

Some information lives in code, some in printed manuals, and some only in the experience of laboratory staff. The weight of an arm, the maximum safe laser power, or the fact that a particular liquid foams easily can all change how a machine should be used. Anthropic's idea is to place this knowledge in driver tags and generate a consistent reference file so that an Agent encountering the device for the first time can understand what it does and where its limits are.

Only in the third step does the Agent request an action.

The Agent can enter MHS through MCP, a command line, or a code API. It reads device state, decides which step should happen next, and hands the specific instruction to the relevant driver. Instead of seeing several unrelated vendor applications, it sees one environment that can be observed and coordinated as a whole.

![Layered MHS architecture from an Agent to physical devices](/images/blog/anthropic-mhs-ai-agent-hardware-standard/mhs-architecture-en.svg)

*Read it from left to right: the Agent states the goal, MHS helps it understand the equipment, drivers translate the request, and only then do physical devices act.*

## Why call it the "MCP" for hardware?

If protocols are unfamiliar, think of MCP as a common connector for AI tools.

Without it, an Agent needs a separate integration for files, databases, and software services. MCP gives tools a common way to say, "This is the information I expose, and this is how you can call me." Its primary domain is software tools and data.

MHS follows that idea farther down the stack, into devices that have weight, temperature, speed, and physical range.

That is why MCP appears in quotation marks in the title. MHS is not a new version of MCP, and MCP is only one of its three entry points. The two are better understood as adjacent layers: MCP hands an operation to the Agent, while MHS describes the device's state, available actions, and enforced limits. The [official MCP architecture](https://modelcontextprotocol.io/specification/2025-06-18/architecture) still centers on hosts, clients, and servers; MHS turns its attention to the equipment itself.

In a simpler analogy, MCP is the common socket. MHS also needs the adapter, the instruction manual, and some of the safety rules.

Following that line helped me understand what Anthropic is trying to standardize. It is not only how to send a command. It is also how AI learns what an unfamiliar machine is.

## The most surprising example was a laser, not a robotic arm

QuEra builds quantum computers with neutral atoms. Its machines depend on lasers holding atoms in extremely precise states. Temperature, vibration, and air pressure can push a laser away from its target; when the lock is lost, the quantum computation stops.

Complex failures used to require an expert who knew the equipment to work through the controls on site. QuEra later gave Claude access to a dedicated testbed through MHS. It could read instruments, try a recovery, record what happened, and revise its method after a failure.

That description can create the wrong picture: Claude generating text while directly turning laser controls in real time. The actual setup was more careful.

Claude proposed hypotheses, changed the recovery code, and analyzed results. The live equipment was ultimately driven by a deterministic script produced through that process. The script runs predefined conditions at native speed; it does not wait for a model to generate the next token. QuEra also says the code supervises above the microsecond servo loop rather than placing an LLM inside the lowest-level real-time control. The [QuEra project write-up](https://www.quera.com/blog-posts/holding-the-light-teaching-an-ai-to-lock-and-tune-our-quantum-computers-lasers) makes this division explicit.

![QuEra laser-relock development loop: Claude proposes and analyzes while deterministic code runs the live hardware](/images/blog/anthropic-mhs-ai-agent-hardware-standard/quera-ai-deterministic-loop-en.png)

*Claude participates in the orange stages. A deterministic script handles the live hardware run and results collection in the middle.*

QuEra induced seven classes of failure and ran 100 trials for each. The final script recovered the lock in 695 of 700 trials, a partner-reported success rate of 99.3%. Simple failures took only a few seconds; the hardest took about 10 to 14 seconds, compared with roughly 5 to 10 minutes for a human expert.

The number is impressive, but the division of work matters more: **AI can explore aggressively inside a controlled test environment, then hand repeated operation to ordinary, inspectable code.**

This is still evidence from one particular laser testbed, not a universal result for robots and industrial equipment. It is a concrete piece of the puzzle showing how MHS might enter a real workflow.

## What goes wrong when the machine really moves?

Genentech's protein experiment offers another useful story.

The experiment handled both ordinary aqueous solutions and more viscous protein liquids. If a protein liquid moves too quickly, it forms bubbles. Those bubbles change the transferred volume and interfere with sensors and measurements.

When Claude first encountered the resulting error, it reacted like software debugging: change a parameter and run the operation again. A liquid is not software. More agitation produced more foam, making the problem worse. Laboratory staff eventually told it to move to a clean well and reduce the mixing cycles, and Claude carried that lesson into later steps.

That small incident explains the problem better than the phrase "models lack physical intuition."

An Agent sees error codes, camera images, and sensor readings. A laboratory specialist also sees liquid foaming, a part coming loose, or a sample beginning to degrade. No device manual can anticipate every instance of friction, obstruction, wear, and temporary misalignment in the physical world.

MHS can help AI understand machines. It cannot instantly give a model decades of hands-on experience.

## The final safety line cannot depend on the AI behaving carefully

Anthropic and its partners are trying to keep safety limits outside the model.

The speed and range of a robotic arm, the maximum laser power, and collision-avoidance rules should be enforced by drivers or hardware interfaces. QuEra says interlocks and emergency stops remain independent of the model. CMU also induced missing plates, disconnected cameras, busy devices, and an active emergency stop; the system blocked movement in each case.

Think of an elevator. A passenger can choose a floor and the control system can plan a route, but if the door sensor sees someone in the opening, the door must not close. That final decision cannot depend on the passenger being careful.

The same applies to an Agent. A model can propose an action. The hardware safety system decides whether that action is allowed to happen.

Important details still need a public specification: how devices prove their identities; what happens when two Agents issue commands at once; where the machine stops after a network failure; who approves an Agent-generated script; and how natural-language device descriptions are protected from mistakes or tampering.

Those questions may sound small, but they decide whether a machine stops in time when something goes wrong. Physical equipment moves, heats up, and can destroy a sample, so safety rules must arrive with AI control rather than being added later.

## What happens to existing industrial standards?

Hardware interoperability did not begin in 2026.

Industry already has [OPC UA](https://reference.opcfoundation.org/specs/OPC-10000-1/4), laboratory automation has [SiLA 2](https://sila-standard.com/standards/), and robotic systems commonly use [ROS 2](https://docs.ros.org/en/ros2_documentation/rolling/Concepts/Basic/Interfaces-Topics-Services-Actions.html). These technologies already handle device communication, information models, task feedback, identity, and secure connections.

I find it more useful to place MHS above those protocols. Existing standards can continue to provide reliable machine connectivity, while MHS adds a description layer designed for Agents to read and orchestrate.

Could an OPC UA device automatically become an MHS manifest? Could a long-running ROS 2 action expose progress and cancellation to an Agent? Could MHS reuse laboratory functions already described through SiLA 2? Good mappings would reduce duplicate integration. Redefining everything would merely add another translator to the laboratory.

That is the part I most want to see next.

## Where the research stands today

Anthropic opened the MHS research preview on **August 27, 2026**, initially for scientific laboratories and advanced manufacturers. The [MHS website](https://modelhardwarestandard.com/) currently provides an introduction and an application form. The [formal announcement](https://www.anthropic.com/news/model-hardware-standard-research-preview) says Anthropic will continue safety evaluations and collect practical experience with partners before open-sourcing the standard.

In other words, the public can see a direction, a working model, and several early examples. It cannot yet inspect a complete specification, public SDK, reference drivers, license, or conformance suite. Anthropic says MHS is model-agnostic, but the published stories overwhelmingly feature Claude. Equivalent operation with other models remains unproven in public.

It is best understood today as research taking shape, not infrastructure that has already spread across the industry.

## Why this matters beyond hardware specialists

MHS will not suddenly make a coffee machine and a robot vacuum form an AI team tomorrow. Its first serious uses are more likely to appear in laboratories and factories where equipment is expensive, workflows are complex, and automation has clear value.

But it reveals a clear change: AI work is beginning to leave the purely software world.

When we say an Agent can act today, we usually mean that it can search, write code, call an API, or fill out a web page. MHS explores the next step. When tools have weight, temperature, speed, and momentum, how does an Agent understand the environment, coordinate several machines, and get stopped by hardware before a mistake becomes physical?

After reading the research, I did not mainly remember how many devices Claude could operate. I remembered the division of responsibilities: the model understands the goal, observes, and experiments; deterministic software repeats fast actions; hardware interlocks say "no."

If those layers remain clear, MHS has a chance to grow from an interesting laboratory project into a standard that different vendors can actually share.

I will be watching three things: when Anthropic publishes the specification; how it reuses OPC UA, SiLA 2, and ROS 2; and whether safety limits remain consistent across different devices. Those answers will tell us whether the "MCP for hardware" remains a memorable analogy or becomes a genuine public interface to the physical world.

---

**References**

- [Anthropic: Previewing the Model Hardware Standard](https://www.anthropic.com/news/model-hardware-standard-research-preview), August 27, 2026. MHS workflow, research-preview status, and partner case studies.
- [Model Hardware Standard website](https://modelhardwarestandard.com/). Research preview and application page.
- [QuEra: Holding the Light: Teaching an AI to Lock and Tune our Quantum Computer's Lasers](https://www.quera.com/blog-posts/holding-the-light-teaching-an-ai-to-lock-and-tune-our-quantum-computers-lasers), August 27, 2026. Laser-relock trials, deterministic code, and hardware safety boundaries.
- [Model Context Protocol Architecture](https://modelcontextprotocol.io/specification/2025-06-18/architecture). Host, client, and server responsibilities in MCP.
- [OPC UA Part 1: Overview and Concepts](https://reference.opcfoundation.org/specs/OPC-10000-1/4). Industrial information models, communication, and security.
- [SiLA 2 Standards](https://sila-standard.com/standards/). Laboratory device features, communication, and discovery.
- [ROS 2 Interfaces: Topics, Services and Actions](https://docs.ros.org/en/ros2_documentation/rolling/Concepts/Basic/Interfaces-Topics-Services-Actions.html). Data, request, and long-running task interfaces between robot nodes.
