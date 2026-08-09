# Let the Machine Design How It Learns: Understanding DiscoRL

The title made me pause when I first opened the paper: **Discovering state-of-the-art reinforcement learning algorithms**.

“Discovering algorithms” invites a dramatic picture—a machine at a whiteboard, writing down a formula no human has seen before. The actual result is less magical and much more expensive, but still important. The researchers turned something normally designed by people—the rule that tells an agent how to learn—into a neural network that can itself be trained from experience.

The discovered rule is called **DiscoRL**. The Google DeepMind team published the [online paper on October 22, 2025](https://www.nature.com/articles/s41586-025-09761-x), and it later appeared in volume 648 of *Nature*. They compared DiscoRL with human-designed reinforcement-learning methods across Atari, ProcGen, DMLab, Crafter, NetHack, and Sokoban.

Three questions matter here. How did AI systems learn before this work? Which additional layer did DiscoRL learn? And does winning these experiments mean that machines can now improve themselves without limit?

## Start with an arcade cabinet that has no manual

Imagine sitting down at an unfamiliar arcade machine. The screen shows a character, enemies, and a score. You have a few buttons, but nobody tells you the correct move. You can only press one, watch what happens, and adjust your next action based on the result.

That is the simplest picture of reinforcement learning: **the machine learns through actions and consequences, rather than from a sheet of correct answers.**

The common terms map onto that picture like this:

| Paper term | A useful mental picture | What it actually does |
| --- | --- | --- |
| Environment | The game and its levels | Receives an action and returns a new state, a reward, and an end signal |
| Agent | The player at the controls | Observes the current situation and chooses an action |
| Policy | The player’s preference over buttons | Determines how likely each action is to be selected |
| Value | An estimate of the position | Predicts how much reward may still be available |
| Learning rule | The coach’s notes after reviewing a replay | Decides how the policy, value, and other predictions should change |

The final row is the important one.

When we say that a neural network “learns by itself,” we often skip a layer. Its parameters do change, but researchers normally decide **which direction they should move, and which signals should guide that movement**. Methods such as DQN, PPO, and MuZero are not merely networks of different sizes. They also contain human-designed objectives, losses, and update procedures.

The player practices, but a human wrote the coaching manual.

## Most previous automation stopped short of rewriting the manual

Machine learning has handed many crafted components over to data. Early systems relied on large sets of human-written rules. Later systems let models combine hand-selected features. Deep learning pushed further by learning many of the features as well.

Reinforcement learning still leaves researchers with difficult questions. Which earlier action actually caused a later reward? How should credit travel back to an action that scored nothing immediately but mattered ten seconds later? Should an update be aggressive or conservative? Beyond estimating future score, what else should an agent predict in order to learn faster?

Much of the field’s progress has come from better human answers to those questions.

Previous work did try to automate part of the process, but the search was often narrow: tune a few hyperparameters, choose among existing losses, or discover a rule inside a simple grid world. That is closer to adjusting the intensity of a coach’s routine than rewriting what the coach teaches.

DiscoRL moves the automation one layer higher.

## DiscoRL adds a coach that can also learn

The paper places another neural network outside the ordinary agent. It calls this a **meta-network**. The name sounds abstract; it is easier to begin by thinking of it as one coach shared by all the players.

Each player still enters a game, acts, and receives rewards. The coach reviews a recent sequence of experience: which actions the player preferred, which predictions it made, which rewards arrived, and whether the episode ended. The coach then produces a set of targets—the directions in which the player’s policy and predictions should move next.

![DiscoRL discovers a learning rule in Atari, ProcGen, and DMLab training environments, then evaluates that fixed rule in different unseen environments.](/images/blog/discorl-learning-rule-explained/discovery-to-unseen.webp)

*The team discovers a rule in complex, varied game environments, freezes it, and gives it to new agents to test whether it transfers. Image source: [Google DeepMind DiscoRL project page](https://google-deepmind.github.io/disco_rl/), CC BY 4.0.*

That is only the first layer: the agent updates itself toward the coach’s targets.

The second layer operates over a longer horizon. Many agents run in parallel and use the same coach. After a period of training, the system looks at their accumulated rewards and traces backward: **Which coaching targets eventually made the players stronger or weaker?** The coach network is then updated using that result.

The method therefore contains two nested loops:

<div align="center">
  <img src="/images/blog/discorl-learning-rule-explained/discorl-two-loop.svg" alt="DiscoRL has two learning loops: agents learn in environments from targets produced by the meta-network, while the system updates the meta-network using the agents' accumulated returns. The fixed rule later trains a new agent." />
</div>

*The blue loop trains the players. The orange loop trains the method used to train them. The animation reveals the causal order; reduced-motion settings show the complete static diagram.*

The paper calls the feedback in the second loop a **meta-gradient**. The label is less important than the idea. Ordinary backpropagation asks which parameter caused a prediction error. Here the system follows one more layer of cause and effect: how did a coaching target, after many successive agent updates, change the final reward? The team differentiates through a window of 20 agent updates to estimate that influence.

The agents are periodically reset as well. A rule cannot survive by helping only one mature player. It must help a fresh agent learn quickly within a limited lifetime.

## The bolder move: two notebooks with no titles

If DiscoRL merely learned whether a policy update should be faster or slower, the result would be much less interesting. The design that made me stop was different: the researchers added two groups of predictions, written as `y` and `z`, whose meanings were **not defined in advance**.

Think of them as two blank notebooks:

- `y` can record something worth predicting when the agent sees a state;
- `z` can record something worth predicting when the agent considers an action in that state.

No human labels them “future score,” “enemy position,” or “remaining lives.” The shared coach learns what the notebooks should contain and how those contents should affect the policy update.

That creates a much larger search space. In conventional reinforcement learning, people explicitly ask an agent to learn a value function, a model of the environment, or successor features. DiscoRL keeps known anchors such as a value function, but allows `y` and `z` to develop new purposes. It searches not only for better numbers inside a familiar formula, but also for useful intermediate judgments the agent should form.

Another engineering choice matters: the coach does not consume the raw game pixels. It sees the agent’s policy and predictions, along with actions, rewards, and episode boundaries. It therefore does not have to understand whether the screen shows a spaceship or a maze, and it does not depend on the exact neural architecture inside the agent. A new agent can use the rule as long as it exposes the required forms of output.

## Why the experimental results deserve attention

The researchers first used 57 Atari games to discover **Disco57**. They then combined Atari, 16 ProcGen games, and 30 DMLab tasks—a total of 103 environments—to discover **Disco103**.

To summarize performance across many games, the paper mainly reports the interquartile mean, or IQM. It sorts the task scores and averages the middle half, reducing the chance that a few extremely easy or disastrous games dominate the result. The Atari scores are also normalized against human performance, so the most useful reading is the relative position of the methods rather than a literal arcade score.

![Disco57 and Disco103 compared on Atari, ProcGen, and DMLab-30.](/images/blog/discorl-learning-rule-explained/training-environments-results.webp)

*Blue is Disco57, discovered only on Atari. Orange is Disco103, discovered after ProcGen and DMLab-30 were added. Gray dashed lines are human-designed methods. Image source: [Google DeepMind DiscoRL project page](https://google-deepmind.github.io/disco_rl/), CC BY 4.0.*

Several results stand out:

- **Atari:** Disco57 reached a human-normalized IQM of 13.86 across the 57 games. Under the paper’s comparison conditions, it surpassed rules used by MuZero, Dreamer, MEME, STACX, IMPALA, and DQN.
- **ProcGen:** Disco57 had never encountered ProcGen during discovery, yet it outperformed the published comparison methods. This is some of the paper’s strongest evidence that a learned rule can transfer.
- **DMLab-30:** Disco57 did not beat IMPALA. Performance improved sharply only after DMLab and ProcGen were included in the discovery set for Disco103. This curve is important because it shows that **generality is closely tied to the diversity of the environments used for discovery.**
- **More distant held-out tasks:** Disco103 was also strong on Crafter, NetHack, and Sokoban. The paper reports roughly human-level Crafter performance and near-MuZero performance on Sokoban. Disco57 reached the equivalent of third place in the 2021 NetHack challenge comparison without using the domain-specific subtasks or reward shaping used by leading entries.

The team also ran a useful counterexample. They replaced the complex Atari games with 57 simple grid-world tasks while keeping much of the discovery setup the same. The resulting rule performed far worse when brought back to Atari. This is not a universal algorithm appearing out of nowhere. Rich, difficult environments are the curriculum from which the rule is discovered.

## Did it actually invent something new? We have half an answer

Higher scores alone do not prove that the rule formed a new learning concept. The team therefore studied what the untitled `y` and `z` predictions contained.

![DiscoRL's learned predictions carry more information about future policy certainty and large-reward events than its policy or value signal.](/images/blog/discorl-learning-rule-explained/discovered-predictions.webp)

*The red line represents DiscoRL’s learned prediction. It carries more information about future policy certainty and upcoming large rewards than the policy or value signal. Image source: [Google DeepMind DiscoRL project page](https://google-deepmind.github.io/disco_rl/), CC BY 4.0.*

In Ms Pacman and Breakout, those predictions often spiked before a large reward or a sharp change in action preference. In a Beam Rider analysis, the value signal focused more on the scoreboard, the policy focused on nearby enemies, and the learned prediction attended to enemies farther away that might become important later.

The researchers also trained small probe models to predict future large rewards and future policy uncertainty from different internal signals. The information was easier to recover from `y`. Performance fell substantially when the learned predictions were removed or prevented from using future predictions to construct current targets.

These experiments support a careful conclusion: DiscoRL formed useful signals that differ from an ordinary policy or value function, and it actively uses them to guide behavior.

But “new signal” does not mean “new algorithm that humans now understand.” DiscoRL remains a neural network, not a compact equation that fits on a textbook page. The researchers can see what it attends to, what information probes can extract, and what breaks when a component is removed. That still does not translate the complete internal rule into something a person can inspect line by line.

## The compute figures force us to split “efficiency” in two

The paper says the best Disco57 was discovered after roughly 600 million environment steps per Atari game. The authors describe this as three 200-million-step agent lifetimes per game, and argue that automated discovery may require fewer experimental iterations than manual algorithm research.

That can sound inexpensive until the methods section supplies the rest of the picture:

- Disco57 ran 128 agents and used **1,024 TPUv3 cores for 64 hours**—about 65,536 TPU core-hours by simple multiplication.
- Disco103 ran 206 agents and used **2,048 TPUv3 cores for 60 hours**—about 122,880 TPU core-hours.

There are therefore at least two meanings of efficiency.

One is the efficiency of training a new agent **after the rule has already been discovered**. A Nature extended-data comparison reports that DiscoRL reached MuZero’s final Atari performance with roughly 40% less evaluation compute. That is a concrete advantage.

The other is the total cost of **discovering the rule in the first place**. That cost remains very high. It relies on large-scale TPU infrastructure, parallel agents, mixed precision, gradient checkpointing, and specialized distributed systems. The work converts some of the researchers’ manual trial and error into a vast automated experiment.

I would therefore separate “automatic discovery,” which this paper demonstrates seriously, from “cheap discovery,” which it does not.

## Four boundaries that keep the paper from turning into science fiction

### 1. It did not invent an entire AI system from a blank page

People still chose what kinds of outputs the agent must expose, what the coach can observe, what counts as reward, which environments to use, and how to stabilize the training. They also retained human-defined anchors such as the value function. DiscoRL searches inside a broad room that people built.

### 2. It does not decide which goals are worth pursuing

The system optimizes accumulated reward, and the environment and researchers define that reward. If the reward points in the wrong direction, a stronger learned update rule can make the agent pursue the wrong objective more efficiently. The paper improves “how to learn.” It does not solve “what should be wanted.”

### 3. The evidence comes mainly from games with discrete actions

Atari, ProcGen, DMLab, Crafter, NetHack, and Sokoban differ enough to test transfer across observations, action spaces, network sizes, and task structure. They are still digital environments that can be copied cheaply, run quickly, and scored clearly. The paper does not show the same result in robotics, real software engineering, medicine, or open-ended internet agents.

### 4. Open code makes reproduction possible; it is not itself an independent reproduction

The team released a [minimal JAX harness, evaluation code, and Disco103 parameters](https://github.com/google-deepmind/disco_rl) under Apache 2.0 and CC BY licenses. The repository also says it will not be actively maintained. Public code lowers the barrier to inspection and reproduction, but it is not the same as another team reproducing the full result on independent infrastructure.

The paper includes confidence intervals and runs two random seeds per environment for Atari, ProcGen, and DMLab, with three or five seeds for Crafter, NetHack, and Sokoban. That is stronger than showing one attractive curve, but independent reproduction would still be valuable for a method that is computationally expensive and internally opaque.

## My reading: the change is about who gets to write the learning method

The easiest headline is “AI begins to evolve itself.” I find a narrower engineering frame more useful. Machine learning first optimized model parameters. Automation then expanded into architecture search, hyperparameters, and partial objectives. DiscoRL shows that a fairly complete reinforcement-learning update rule can also be discovered from experience and compute.

There is an echo here with today’s agent systems. We spend a great deal of time writing task instructions, scoring rules, retries, tool permissions, and acceptance conditions. DiscoRL does not design those systems for us. It does suggest that some future rules for how a workflow should update itself from experience may be learned from long-run outcomes rather than fully hard-coded by people.

The engineering lesson I will keep is simple: **richer environments produced more general rules.** That means more than collecting more samples. If every task looks alike, the system can discover a clever trick for one familiar pattern. Different difficulty levels, horizons, reward structures, and kinds of missing information force the rule to learn something that can actually transfer.

The same flexibility creates a new problem. A handwritten rule can often be explained. A neural learning rule resembles a coach who gets results but cannot articulate the method. When something fails, it becomes harder to locate the cause: the environments, the rewards, the coach, or the agent itself. Better performance makes interpretability and control more important, not less.

## What I will watch next

DiscoRL moves automatic discovery of reinforcement-learning rules from an attractive idea to a serious experimental result. It has not automated reinforcement-learning research, and it has not switched on unlimited self-improvement.

Four developments would change my judgment: an outside team reproducing the result with fewer resources; successful transfer to continuous control, robots, or real software tasks; discovery costs falling below large-lab scale; and methods that translate the neural rule back into a structure people can understand, audit, and constrain.

If several of those arrive, DiscoRL may grow from a strong paper into a more general way of producing algorithms. For now, I see it as a threshold that has genuinely been crossed: **machines can do more than learn by methods we wrote; they can begin to participate in designing the method of learning itself.**

## References

- Junhyuk Oh et al., [Discovering state-of-the-art reinforcement learning algorithms](https://www.nature.com/articles/s41586-025-09761-x), *Nature* 648, 312–319 (2025), DOI: 10.1038/s41586-025-09761-x.
- Google DeepMind, [DiscoRL project page](https://google-deepmind.github.io/disco_rl/): method, result figures, and code entry points.
- Google DeepMind, [disco_rl repository](https://github.com/google-deepmind/disco_rl): JAX harness, evaluation notebook, meta-training notebook, and Disco103 parameters.
