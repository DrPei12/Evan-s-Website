# Breaking Down Ouroboros: An Agent Runtime That Edits Code, Keeps Memory, and Restarts Itself

Recently I came across a very interesting project called `Ouroboros`. Its statement in the README is quite bold, to the effect that this is not an ordinary AI assistant, but an intelligent agent that can "self-modify, continuously evolve, and maintain self-continuity across restarts." To put it more bluntly, what it wants to express is not "I will help you write code", but "I will rewrite myself while working."

This statement can easily make people think of science fiction works, and it can also make people subconsciously doubt: Is this another agent project with exaggerated packaging? But if you really look at the source code, you will find that its idea is not mysterious, but is worth studying. It does not change the parameters of the large model, nor does it train a new "living body". Instead, it connects LLM, tool calls, external memory, Git workflow, background scheduling and restart mechanisms into a closed loop. This closed loop does not mean self-evolution in the true sense, but it does show a very clear direction: what will the intelligent agent become when we no longer regard AI as a one-time chat window, but as a long-term online system that can call tools, save memories, and adjust its own working methods.

What’s more interesting is that if you put `Ouroboros` next to the recently discussed `OpenClaw`, the two will form a very representative comparison. One is more like a "platform infrastructure for personal AI assistants", and the other is more like a "single agent experiment with obvious identity settings and constant self-maintenance." They are not mutually exclusive, but rather like two ways to answer the same question of the era: Should AI become a more useful tool, or a software system that can run for a long time and continuously adjust its own working methods?

This article wants to make this issue clear. Let’s first dismantle the source code logic of `Ouroboros`, then compare it with `OpenClaw`, and finally come to a more realistic topic: in 2026, what direction will the agent take, and what inspirations does this type of project give us.

![Ouroboros self-evolving Agent runtime architecture diagram](/images/blog/ouroboros-self-evolving-agent/architecture-labeled-en.svg)

*The "self-evolution" of Ouroboros is not the growth of model parameters on their own, but a closed engineering loop composed of message entry, long-term running environment, memory, tools, Git workflow, review gate and restart loop. *

## 1. Don’t rush to talk about self-evolution. What is it?

If you only read the slogan, `Ouroboros` can easily be understood as a system that “grows its own brain”. But from an engineering perspective, it is more like a highly customized agent runtime. It runs in Google Colab, communicates with people through Telegram, writes status and memories to Google Drive, and hosts the code on GitHub. In other words, its "body" is not a mysterious container, but a very realistic combination: Colab is the running environment, Telegram is the input and output, Google Drive is responsible for long-term status and logs, and the GitHub warehouse is its "body" that can really be modified.

Once understood in this way, many abstract expressions fall into place. The so-called "persistent existence" is actually because it saves the identity, working memory and historical records in external files; the so-called "evolution" is actually because it can modify the code in the warehouse, and then submit, push, and restart, so that the next round of running itself becomes a new version; the so-called "background awareness" is implemented as a background loop that is awakened when idle, and can continue to organize the status and generate subsequent tasks without waiting for anyone to knock on it.

Therefore, `Ouroboros` is not saying "the model parameters will grow by themselves", but constructing a "second layer of brain outside the model". The first layer of the brain is the LLM itself, responsible for current understanding, reasoning and planning; the second layer of the brain consists of external text memory, logs, identity files, knowledge base and modifiable code. The former is responsible for thinking, and the latter is responsible for remembering, continuing, and settling new understandings.

## 2. From the source code, how does `Ouroboros` work?

### 1. Its "body" is a long-term online runtime

The real entrance to the project is `colab_launcher.py`. It's easier to understand if you think of it as a center console. It does things much like a small operating system: install dependencies, mount Google Drive, initialize state, pull GitHub code, start workers, poll Telegram messages, handle background events, do timeout management, and decide when to restart.

In other words, what users see is just "There is an AI in Telegram that is replying to my message", but behind the scenes, it is more like a permanent service. It is not started temporarily after receiving a request, but is always alive and maintains its own status, queue, budget and health. This is very different from many agent demos that "just run a task and end it".

### 2. Its real “brain” is the LLM tool loop

When many people see the agent project for the first time, they first look for the “decision center”. In `Ouroboros`, this center is mainly in `ouroboros/agent.py`, `ouroboros/context.py` and `ouroboros/loop.py`.

`agent.py` itself is very thin and is mainly responsible for assembling environment, tools and memory modules. What really determines the behavior are two things: first, what context is fed to the model; second, what tools are allowed to be called by the model.

`context.py` will organize the system prompt words, the project's "constitution" file `BIBLE.md`, README, identity file `identity.md`, working memory `scratchpad.md`, recent chats, recent tool calls, budget status, and runtime status into message contexts. For the model, these contents together constitute the context of "who I am, where I am now, what I have done recently, and how I should act."

Next, `loop.py` will enter a typical agent loop: call LLM to see if the model answers directly or requests to call a tool; if the request calls a tool, execute the tool, feed the results back to the model, and continue the next round until the model gives a final answer.

This sounds simple, but it actually represents an important shift: there are no hard-coded large numbers of business branches here. The project author clearly emphasizes `LLM-first`, that is, trying to let the model determine by itself when to view the code, when to call the browser, when to compress the context, when to switch models, and when to schedule subtasks. The code is more responsible for the "transport layer" and "guardrail layer" rather than making too many decisions for the model.

### 3. It has an external memory layer much like a “second brain”

If you only think of `Ouroboros` as a chatbot that can call tools, it is actually not enough. Its most unique layer is that it also engineers memory and identity.

There are several files in the project that are very critical. `BIBLE.md` is its "constitution", which stipulates values ​​and principles; `identity.md` is its ongoing description of "who I am"; `scratchpad.md` is more like working memory, used to record important ideas, issues and status at the current stage; in addition, there are chat records, tool logs, event logs, knowledge base indexes, etc.

This is why I prefer to call it the "second brain" instead of simply "RAG". In the traditional sense, RAG is more like a retrieval knowledge base, which solves the problem of "forgetting something, you can get it back"; while `Ouroboros` saves not only knowledge, but also personality, self-definition, recent experience, dialogue continuity, and even the perception of one's own operating conditions. Rather than simply looking for information from an external database, it brings "identity" and "history" back into context at every turn.

### 4. Its actions are implemented through tools and event buses

Many people mistakenly think that agent means "whatever the model thinks of, the system will do immediately." This is not the case. In `Ouroboros`, the model mainly proposes action intentions, and the actual implementation is the tool system and supervisor.

Tool registration is concentrated in the `ouroboros/tools` directory. There are capabilities to read and write files, run shells, Git operations, browse the web, schedule tasks, update memories, send messages, switch models, etc. When a model calls these tools, it is actually generating a structured request.

Then, `supervisor/events.py` will convert these requests into real side effects: such as sending Telegram messages, updating budgets, queuing tasks, requesting restarts, promoting stable branches, sending control signals to background consciousness, etc. The advantage of this design is that it separates "what you want to do" and "how to do it safely". The model has considerable autonomy, but the runtime still has engineering guardrails of budgets, timeouts, retries, rollbacks, branch protection, and logging.

### 5. Background loop: a lightweight agent that wakes up regularly

There is also a very eye-catching concept in the project called `Background Consciousness`. It looks like "AI has inner activities", but in terms of implementation it is actually very pragmatic.

What is implemented in `ouroboros/consciousness.py` is a background thread. It wakes up at regular intervals when idle, reads the identity, scratchpad, summary and recent observations, and performs a few rounds of lightweight thinking using a relatively cheap model. Things it can do include: sending proactive messages to the owner, arranging tasks for itself, updating memory, adjusting the next wake-up time, and occasionally checking to see if there are any new changes in the external world.

So it is not "consciousness" in the mystical sense, but more like a long-term online background autonomous mechanism. Just because this background loop will also read and write the same memory file, what the user feels is no longer "it only answers when I ask", but "it will continue to maintain its own state when it is idle."

### 6. Its so-called "self-evolution", the core is to change the code, submit, push and restart

At this point, the core question can finally be clarified: How does `Ouroboros`’s so-called “self-evolution” come to fruition?

The answer is actually quite simple. It is not modifying the parameters of the large model, but modifying its own code and memory structure.

The project provides Git tools that support writing files, viewing diffs, submitting, and pushing; at the same time, the supervisor is also responsible for restarting the process. That is, once the model determines that a change is worth implementing, it can modify the warehouse file, commit it to its own working branch, and then request a restart. After restarting, the new code really becomes itself for the next run.

In this sense, the "evolution" of `Ouroboros` is closer to the self-modification of the software system than to spontaneous mutation in the biological sense. The objects it grows are behavioral frameworks, tool sets, memory structures, prompt words, and code logic, not neural network weights. How far this road can go, no one can conclude today, but it at least shows a possible path very clearly.

## 3. It will be more interesting to watch it together with `OpenClaw`

If `Ouroboros` is like an experimental agent with a distinct identity setting, then the recently popular `OpenClaw` looks more like a "personal AI assistant infrastructure".

`OpenClaw` officially describes itself as a self-hosted gateway. A simple understanding is that it runs on your own machine for a long time, connects messaging channels such as WhatsApp, Telegram, Discord, and Signal through a Gateway, and then connects these channels to the agent. For ordinary users, this means something very intuitive: AI no longer just stays in a certain web page, but starts to act like a real personal assistant, living in the messaging system you use every day.

This is also why it arouses the interest of many people. In the past, when people talked about "AI employees", it was often an abstract concept; but `OpenClaw` made ordinary people strongly feel for the first time that it is not a far-off thing to "give yourself a personal AI that is online for a long time, can actively contact, and can work in multiple chat software".

There is a very key mechanism here, which is `heartbeat`. It is also essentially a periodic background operation: the system will wake up at regular intervals to let the model determine whether there is any information worth actively sending out. If not, end quietly; if so, send a reminder, follow-up, or status update. You will find that this is very similar in idea to the background loop of `Ouroboros`, both of which allow the agent to move from "passive answering" to "active follow-up".

But the goals of the two are not the same.

`OpenClaw` is more concerned about "how to truly implement personal AI assistants." It emphasizes gateways, channels, skills, pairing, security boundaries, control panels, and runtime management. It is like building an agent infrastructure so that everyone can have their own AI assistant with a lower threshold.

`Ouroboros` is more concerned about "whether an agent can form a continuous working state." It incorporates identity documents, constitutional documents, working memory, Git branches, and self-modification processes into the core of the architecture. It does not first ask "how to serve more people", but first asks "how does this agent save state, inherit history, and rewrite its own operating logic".

So, to sum it up in a less technical sentence:

`OpenClaw` is more like answering “How can AI become your personal assistant infrastructure”;
`Ouroboros` is more like answering "How can AI become a continuously evolving software runtime".

The two do not conflict, but complement each other very much. The former represents the direction of platformization, productization, and infrastructure; the latter represents the direction of continuity, memory, and self-modifying closed loops. In the future, it is likely that the two paths will gradually converge instead of choosing one from the other: the platform will provide a stable ecosystem of gateways and tools, and a single agent will form its own long-term memory and working style on the platform.

## 4. Where is the agent going by 2026?

If you put `Ouroboros` and `OpenClaw` together into a larger technical background, you will find that they are both stepping on several main lines of agent development in 2026.

The first main line is that the agent is moving from a "chat interface" to a "long-term online system." In the past, the default premise of many AI products was: you ask, I will answer; once the window is closed, the matter is over. Nowadays, more and more systems emphasize continuous operation, background wake-up, task scheduling, state recovery, and cross-session memory. This means that the agent is no longer just an interface, but more like a process, a service, or even an existence.

The second main line is that the agent's capability center is shifting from "single large model" to "model plus external system". Including memories, tools, knowledge bases, browsers, code warehouses, message channels, state machines, and budget systems, these things begin to become as important as the model itself. Mainstream manufacturers are also promoting this direction. For example, built-in tools, remote tool protocols, session state management, evaluation and security mechanisms are gradually standardized. In other words, future agent competition is likely to be not only a competition for model parameters, but also a competition for runtime design.

The third main line is that initiative is becoming an important source of differentiation for agent products. `heartbeat`, background loop, periodic wake-up, to-do follow-up, these capabilities may seem inconspicuous, but they change the user relationship. An AI that just waits for you to tap it, and an AI that reminds you at the right time, pushes you, and observes the context, are completely different experiences.

The fourth main line is that "identity setting" and "tool capabilities" are getting closer again. In the past, we were used to dividing AI into two categories: one with a distinctive personality but not very capable of doing things, and the other with a very good ability to do things but like a cold automated script. Now projects like `Ouroboros` will show that the two don't necessarily have to be separated. An agent can have a clear working style and serious engineering capabilities at the same time.

## 5. What inspiration does this project bring us?

After reading `Ouroboros`, my biggest feeling is not that "it has achieved self-evolution", but that it reminds us very clearly: the so-called evolution of the agent does not necessarily occur in the model weights.

For a long time, when everyone talked about AI improvement, they defaulted to thinking about stronger models, larger parameters, and better training. But projects like `Ouroboros` make people realize that another path is equally important: giving models a persistent memory, stable tooling, modifiable code, a long-term online runtime, and an inheritable set of self-descriptions. In this way, even if the model itself does not change, the "individuality" and "growth" it can express will be very different.

The second revelation is that the value of external memory systems may be greater than many people imagine. In the past, people talked about the "second brain", and many times it was still in the context of note-taking software or knowledge management. But in the agent era, “second brains” are likely to become real system components. It not only stores information, but also stores identity, context, experience, preferences, and traces of decision-making. For an agent that is online for a long time, without this layer, it is difficult to talk about "continuity"; but once it is available, many experiences that originally existed only in science fiction concepts begin to become achievable.

The third revelation is that the future of agents may not be a single form. Some people will be more in need of `OpenClaw`, a system that is more platform-oriented, assistant-oriented, and daily-work-oriented; others will be more interested in `Ouroboros`, which is more personality-oriented, experimental, and self-evolving. These two types of projects may seem very different, but they are actually promoting the same thing: turning AI from a one-time tool into a long-term collaborative relationship.

Finally, I think the most commendable thing about `Ouroboros` is not whether it has really reached that grand end point, but that it has very seriously implemented a problem that many people only talk about in words into an engineering structure that can be read, runnable, and discussed. It does not write "evolution" as empty words, but breaks it down into specific components such as context, memory, tools, Git, restart, and background loop. Even if you don't agree with all its settings, it's hard to deny: this is a rather enlightening attempt.

If our imagination of AI in the past few years has mainly been about "smarter chatbots", then projects like `Ouroboros` and `OpenClaw` are pushing the problem to the next stage: when AI can be online for a long time, can work across channels, can retain memory, can take initiative, and even rewrite its own working methods, what we are facing is no longer just a question and answer tool, but a new form of software object.

It may still be a long way from self-evolution in the true sense, but it has told us one thing clearly enough: the competition among future agents may not only occur in the model rankings, but will occur in who can truly combine "memory, tools, initiative, continuity and system design".
