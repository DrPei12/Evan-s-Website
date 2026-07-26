# When AI Companies Start Competing for Power, Chips, and Time

When discussing AI companies, we often focus on model names, rankings, and press conference presentations. Claude, ChatGPT, Gemini, Grok, are like a set of constantly refreshing product labels. But behind these labels, there is a network that is more basic, more expensive, and less visible to ordinary users: data centers, GPUs, TPUs, Trainium, cloud platforms, capital cooperation, power supply, network interconnection, and increasingly complex security commitments.

Anthropic’s recent series of computing power collaborations have just brought this network to the forefront.

I care about this, not because of the "who rents whose GPU" gossip per se, but because it reinforces my feeling that cutting-edge model companies are turning into a kind of infrastructure company. They have to do not only research, but also capacity planning, supply chain negotiation, power dispatching, cloud vendor gaming and security governance.

On May 6, 2026, Anthropic announced a computing power cooperation with SpaceX, saying that it would use all the computing power of SpaceX’s Colossus 1 data center. Anthropic's scale is: more than 300 megawatts of new capacity, more than 220,000 NVIDIA GPUs, and said that these capacities will be online within the month, directly improving the available capacity of products such as Claude Pro, Claude Max, and API.

At almost the same time, discussions surrounding xAI, SpaceXAI, Colossus 1 and Anthropic began to spread rapidly in the technology media and Chinese technology circles. The most eye-catching statement is: "xAI disbands and leases 220,000 GPUs to Anthropic."

Parts of this sentence are close to the truth, but parts of it need to be written more carefully.

It’s safer to say: **After xAI was acquired by SpaceX and integrated into the SpaceXAI narrative, Anthropic gained access to Colossus 1’s massive NVIDIA GPU computing power. ** This sounds less exciting than "disbandment", but closer to the facts that can be confirmed by public information.

What is really worth discussing about this matter is not whether Musk suddenly changed his mind, nor whether Grok failed, nor which company "surrendered." What is really worth discussing is that cutting-edge AI companies are moving from the stage of "whose model is smarter" to the stage of "who can continue to obtain enough computing power."

Computing power is becoming the foundation of the AI ​​competition.

![xAI Colossus data center aerial photo](/images/blog/anthropic-compute-ai-future/xai-colossus-site.webp)

*Aerial photo of Colossus data center. Image source: xAI Colossus official page. *

The main thread of this article is not "who wins and who loses", but: **The competition in cutting-edge AI is becoming infrastructure-based. Model capabilities, capital, chips, electricity, cloud platforms and security governance are beginning to be tied into a system. ** I have left the specific factual boundaries at the end of the article to avoid turning this matter into a simple drama about company winning and losing.

---

## 1. AI companies are becoming more and more like energy companies and chip companies

If you think of the large model as an expanding city, the model parameters are just the floors, and the product interface is just the facade. What really determines whether a city can continue to grow taller are its power, roads, water supply, logistics and dispatch systems.

For companies like Anthropic, GPU, TPU and cloud resources are not supporting roles in technology news, but the underlying conditions for whether it can train next-generation models, serve more users, and maintain the pace of research.

In recent years, large model companies have continued to become stronger, but they have also continued to become more expensive. Training a cutting-edge model requires large-scale cluster runs lasting weeks or even months. The inference service is more like daily operations: every time a user asks a question to Claude or ChatGPT, computing resources are consumed behind the scenes. The more users, the larger the model, the longer the answers, the longer the context, the more complex the tool calls, and the higher the cost.

Training is like building a building. Reasoning is like keeping the mall open for business every day.

Building a building requires concentrating resources, and power cannot be cut off midway; opening a shopping mall requires receiving a large number of customers stably, quickly, and cheaply every day. Cutting-edge AI companies do both, and both are getting more expensive.

That's why Anthropic's announcement isn't just about "getting an extra batch of machines." In the announcement, it explicitly linked SpaceX’s Colossus 1 computing power to increasing Claude usage limits. This shows that the shortage of computing power is no longer an abstract problem in the laboratory, but a problem that will directly affect whether ordinary users can use Claude Code, Claude API and stronger models more frequently.

In the past we asked: Is this model smart?

Now we still have to ask: Does this company have enough electricity, chips, computer rooms, networks and money to allow this model to stably serve more people?

---

## 2. Why can competitors also sell computing power?

Intuitively, Anthropic’s partnership with SpaceXAI seems a bit counterintuitive.

Both xAI and Anthropic are doing cutting-edge AI. Grok and Claude are rivals. Why would one competitor open up a hyperscale GPU cluster to another competitor?

The answer may be less dramatic: computing power itself has become an infrastructure asset that can be sold, rented, mortgaged and financialized. **

Colossus 1 was initially seen as an important base for xAI training Grok. Now that Anthropic has access to this part of the computing power, it means at least two things.

First, the large-scale GPU capacity available in the short term is extremely valuable to Anthropic. It is not a data center that will be built in a year, nor a commitment that is still in the contract, but a resource that can be put online that month and can alleviate the pressure on user throttling and API capacity. When the demand for AI products explodes, "it can be used now" itself is a premium.

Second, for SpaceXAI, Colossus 1 can also be re-understood as a computing power asset. TechCrunch calls this model neocloud, which is to buy a large number of GPUs and then rent the computing power to other AI companies. This term is not necessarily perfect, but it captures a change: some AI companies no longer just consume computing power, but also begin to turn computing power into business.

This does not mean that xAI will no longer make models, nor does it mean that Anthropic is betting its future on Musk. A more reasonable understanding is: when the demand for AI training and reasoning becomes large enough, computing power will enter complex commercial dispatch networks like cloud services, electricity and shipping.

Today you are a competitor, tomorrow you may be a supplier.

This is not unusual in the AI ​​industry. Google has Gemini and invests in Anthropic, and also provides Google Cloud and TPU resources to Anthropic; Amazon has its own AI strategy and is deeply invested in Anthropic, and uses AWS Trainium as an important training and deployment platform for Claude; Microsoft has a close relationship with OpenAI and also introduced Claude to Azure Foundry.

Competition in cutting-edge AI is not a simple matter of life and death. It is more like a network of mutual competition, mutual supply, and mutual binding.

---

## 3. Anthropic’s computing power multilateralism

Throw together the names SpaceXAI, Google, Amazon, Microsoft, NVIDIA, Broadcom and Fluidstack, and the outlines of Anthropic's strategy are clear.

It is not betting on just one kind of chip, nor is it betting on just one cloud company.

What it is doing is "computing multilateralism."

|Partners|Key points in public information|Meaning for Anthropic|
| --- | --- | --- |
| SpaceX / SpaceXAI |Colossus 1, more than 300MW, more than 220,000 NVIDIA GPUs, launched that month|Short-term relief of capacity pressure on Claude Pro, Max, API and Claude Code|
| Amazon / AWS |Up to 5GW of new capacity, with nearly 1GW of Trainium2/Trainium3 capacity coming online by end of 2026; AWS remains primary training and cloud provider|Gain a long-term training and deployment base to enhance Bedrock enterprise distribution|
| Google / Broadcom |Multi-gigawatt next-generation TPU capacity expected to come online in 2027; Broadcom 8-K disclosed approximately 3.5GW acquired through Broadcom|Get a large-scale choice of TPU route and reduce dependence on a single hardware ecosystem|
| Microsoft / NVIDIA |Anthropic commits to purchasing $30 billion in Azure computing power and plans up to 1GW of NVIDIA system capacity|Enter the Azure enterprise ecosystem and collaborate deeply with NVIDIA on model and architecture optimization|
| Fluidstack |Anthropic announces $50 billion U.S. AI infrastructure investment, building data centers in Texas and New York|Move from renting cloud to more direct infrastructure construction and strive for long-term capacity control|

This is not "route confusion". This is more like an airline not wanting to rely on just one kind of aircraft, a multinational company not wanting to rely on just one port, and a bank not wanting to rely on just one clearing channel.

The benefits of multi-cloud, multi-chip, and multi-vendor are obvious:

- Easier to obtain scarce computing power;
- Avoid being stuck with a single supplier;
- Have more leverage in price negotiations;
- Ability to select different resources for different tasks such as training, inference, evaluation, and enterprise deployment;
- Greater business continuity in the event of a cloud or cluster failure.

But the cost is also obvious.

Multiple hardware is not a free lunch. Different chips have different software stacks, compilers, distributed training frameworks, network topologies, and performance tuning methods. You can't simply copy a training job that runs efficiently on an NVIDIA GPU onto a TPU or Trainium and expect it to automatically be equally efficient.

Multi-cloud is not just about “opening more accounts.” Contracts, compliance, data residency, customer distribution, model deployment, billing, monitoring, security auditing, all become complex.

So Anthropic’s capabilities go beyond just “training models.” It must become a company that orchestrates computing power.

![Frontier AI Computing Power Flywheel Architecture Diagram](/images/blog/anthropic-compute-ai-future/compute-flywheel-architecture-labeled-en.svg)

*Computational multilateralism is more like a flywheel: electricity, data centers, GPU/TPU/Trainium, cloud platforms, capital and automated R&D reinforce each other and jointly amplify governance complexity. *

![AWS Project Rainier data center computer room interior](/images/blog/anthropic-compute-ai-future/aws-rainier-interior.webp)

*Interior view of Project Rainier computer room. Image source: About Amazon/AWS. *

---

## 4. GPU, TPU, and Trainium are not a matter of belief in choosing one from the other.

Many readers will have a natural question when seeing this:

Colossus 1 is an NVIDIA GPU cluster, Google provides TPU, and Amazon provides Trainium. Which one does Anthropic use? Shouldn't a model be bound to a kind of chip?

The answer is: no.

Modern AI companies don’t just have to choose one chip. More precisely, they schedule between different hardware based on the task, cloud platform, cost, availability and software stack.

GPUs are more like general-purpose high-end devices. NVIDIA's CUDA, libraries, developer ecosystem and cloud support constitute strong advantages. For many model development teams, GPU is the easiest platform to get started with, easiest to migrate, and easiest to find talent and tool support.

TPUs are more like Google’s custom-made dedicated railway for machine learning workloads. In Google's own software, compiler and data center system, TPU can provide strong efficiency and scalability for specific computing tasks. Google itself has long used TPU to support search, YouTube, DeepMind and Gemini-related work, which makes TPU not just a chip, but a complete set of cloud machine learning infrastructure.

Trainium is Amazon’s self-developed chip route that binds model training and inference to the AWS ecosystem. Its advantage extends beyond the chips themselves, to AWS’s procurement, deployment, networking, data center and enterprise customer distribution capabilities.

Anthropic clearly stated in its Google Cloud TPU expansion announcement in October 2025 that its computing power strategy is multi-platform, including Google TPUs, Amazon Trainium and NVIDIA GPUs. The Google/Broadcom announcement in April 2026 also emphasized again that Claude is trained and run using a range of AI hardware, with the purpose of matching different workloads to the most appropriate chips to improve performance and resilience.

In one sentence:

**GPU, TPU, and Trainium are not mutually exclusive beliefs, but computing power options for different clouds and different tasks. Multiple hardware is feasible, at the expense of software stack and engineering complexity. **

![Google Tensor Processing Unit 3.0 circuit board](/images/blog/anthropic-compute-ai-future/google-tpu-board.webp)

*Google TPU 3.0 circuit board. Image source: Wikimedia Commons, Zinskauf, CC BY-SA 4.0. *

![AWS Trainium2 chip close-up](/images/blog/anthropic-compute-ai-future/aws-trainium2-chip.webp)

*Trainium2 chip close-up. Image source: About Amazon/AWS. *

The real difficulty is not "whether it can run", but "whether it can run fast, stably, cheaply, and maintain efficiency on hundreds of thousands of cards, millions of chips, and gigawatt-level capacity."

This is the engineering threshold for cutting-edge AI.

---

## 5. It would be one-sided to only talk about “the more computing power, the stronger”

It’s easy for this kind of infrastructure news to slip into another simple narrative: Whoever gets more chips wins. This judgment makes some sense, but it is incomplete.

Computing power is of course important. Without sufficient computing resources, cutting-edge model training, long-context reasoning, code agents, evaluation, and security research will all be limited. But computing power is not magic. It will encounter at least three types of constraints.

First, computing power is not equal to ability.

Larger clusters can provide higher upper limits, but model capabilities also depend on data quality, training goals, post-training methods, evaluation systems, product feedback, talent density, and organizational decisions. Every round of technological expansion in history will give "those with the most resources" an advantage, but having the most resources does not automatically equal the best products.

Second, electricity and community are not the backdrop.

As AI data centers move from megawatts to gigawatts, they are not just technical facilities, but also energy projects, land projects, water projects and local political projects. Who will build the power grid? Who bears the fluctuations in electricity prices? Are data centers taking away electricity from residential and manufacturing industries? What jobs and tax revenue will local communities receive? These problems cannot be covered up by the phrase "the model is stronger".

Anthropic is also aware of this pressure. It mentioned in the 2026 SpaceX cooperation announcement that it is exploring covering the increase in consumer electricity prices caused by data centers, and will place part of the international expansion in countries with more controllable legal and supply chain frameworks. This statement itself shows that AI infrastructure has changed from an internal problem of technology companies to a public policy issue.

Third, security research also requires computing power, but security should not just rely on a company’s self-narration.

Anthropic has always had a brand as a “safe AI company.” It emphasizes explainability, controllability, alignment and responsible deployment. But now it's also participating in a computing power arms race: hundreds of thousands of GPUs, millions of TPUs, multi-gigawatts of capacity, tens of billions of dollars in cloud commitments, distribution across clouds.

The outside world will naturally ask: Why does a company that emphasizes security expand its computing power so aggressively?

This question cannot be answered with the sentence "security also requires computing power", but this sentence itself is not false. Stronger models require computing power, and more rigorous evaluations also require computing power. Red team testing, model interpretation, alignment studies, risk capability assessment, comparison of different versions, and long-term observation of agent behavior all require a large amount of computing resources.

The real question is: When business growth, investor expectations, cloud contracts, and model competition are simultaneously pushing companies forward, can security mechanisms really have enough weight?

This is the hardest question for Anthropic going forward.

## 6. “AI self-improvement” in 2028: Don’t write it as science fiction, write it as R&D automation

Another thread in this article is Anthropic co-founder Jack Clark’s judgment about 2028.

On May 4, 2026, Jack Clark wrote in Import AI 455 that based on public information, he believed that the probability of automated AI R&D by the end of 2028 was about 60%. The scenario he defined is roughly: a cutting-edge model that is strong enough to train its own subsequent versions autonomously to a large extent.

Be extremely cautious here.

This is not what happened.

This is not to say that AI is already conscious, or that machines will awaken soon.

A more accurate statement is: **AI’s participation in AI R&D is rapidly increasing, and a stronger automated R&D closed loop may be formed in the next few years. **

The so-called "AI self-evolution" can easily slip into metaphysics if it is not explained rigorously. But if you take it apart, it actually consists of a set of specific capabilities:

- AI writes code;
- AI writes tests;
- AI replication experiment;
- AI reads papers;
- AI cleans data;
- AI design training program;
- AI optimized model inference and training core;
- An AI evaluates the output of another AI;
- The AI ​​adjusts the next round of experiments based on the results;
- AI helps train or fine-tune smaller models.

Some of these things are already happening, some are only happening partially, and some are still far from complete automation. The key change is that AI is no longer just a product being developed, it is becoming part of the R&D process.

The Anthropic Institute’s research agenda also places AI-driven R&D and recursive self-improvement on the list of issues that require research, measurement, early warning, and governance. Rather than saying “machines can already evolve themselves,” it asks: How can humans maintain visibility and control if AI systems are used to autonomously develop and improve themselves?

This question is more specific and urgent than "Will AI destroy humanity?" Because it’s not asking about distant consciousness, but about the speed of the R&D system itself.

```mermaid
flowchart LR
  A["更多算力"] --> B["更强模型"]
  B --> C["更高研发自动化"]
  C --> D["更快实验与迭代"]
  D --> E["更高算力需求"]
  E --> A
  C --> F["更高安全评测需求"]
  F --> E
```

This flywheel does not necessarily mean that an “intelligence explosion” will happen immediately. There are many brakes in the real world: energy, power grids, chip supply, HBM memory, data quality, assessment reliability, security reviews, supervision, organizational decisions, and the simplest point: a lot of research is not produced by computing power alone.

But it does change the pace of technological progress.

In the past, AI R&D was mainly done by human researchers who came up with ideas, wrote code, conducted experiments, looked at the results, and then improved. Now, AI is beginning to participate in more and more aspects of this. The most critical question in the future may not be "does AI have a soul?" but "can AI compress the human research and development cycle into a shorter time?"

If the answer is yes, then society is not faced with a single chatbot, but an infrastructure that will accelerate invention.

---

## 7. What should ordinary people be concerned about?

These news sounds like deals between giants: SpaceXAI, Google, Broadcom, AWS, Microsoft, NVIDIA, hundreds of thousands of chips, gigawatts of capacity, and billions to tens of billions of dollars in commitments. Ordinary people seem far away from these.

But they will eventually fall into the work and lives of ordinary people.

The short-term impact is that AI tools will become more available. Higher computing power means higher call frequency, lower peak limit, faster response, longer context, and stronger code agent. A programmer, designer, lawyer, researcher or student may put AI into their daily workflow more frequently.

The medium-term impact is that the "entry tasks" of many jobs will be rewritten. In the past, junior engineers wrote sample code, junior analysts compiled data, interns made forms, and research assistants reproduced experiments. These tasks are now increasingly easier to accomplish with AI assistance. The problem is not that everyone will be unemployed immediately, but that the training paths for many professions will change.

If AI eats up a lot of entry-level tasks, how can humans accumulate experience?

If AI allowed a team of three to do the job that a team of thirty used to do, would organizations get smaller, or would they get bigger?

If the most advanced AI requires massive computing power, and that massive computing power is in the hands of a few companies and cloud vendors, will innovation be more open or concentrated?

These questions are more realistic than "will AI replace humans?"

The long-term impact is the upward movement of human roles. Perhaps in the future many specific implementations will be handed over to AI, but humans still need to set goals, define boundaries, audit results, distribute benefits, and assume responsibilities. The question is whether we are really ready for these systems.

Today’s AI discussions often oscillate between two extremes: either writing about AI as an all-powerful oracle, or writing about AI as a monster about to spiral out of control. A more sober view might be: AI is becoming an infrastructure, a cognitive and R&D infrastructure. It is less like a single machine adversary than a set of increasingly automated, expensive, and centralized technological systems.

What humans have to face is not just "competing with AI to see who is smarter."

What humans have to face is: how to retain the ability to understand, choose, and correct errors as this system becomes stronger.

---

## Ending: The future does not arrive automatically, but is shaped by infrastructure and systems.

Back to the computing power transaction at the beginning.

Anthropic’s use of SpaceXAI’s Colossus 1 is more than a commercial collaboration. Google provides TPU and cloud resources to Anthropic, which is not just a cloud service purchase. Jack Clark’s talk about AI R&D automation in 2028 is not just a science fiction prediction.

They all point to the same fact: **AI competition has entered the infrastructure era. **

Model capabilities are still important, but the things behind the models have become equally important: who can get the chips, who can get the power, who can build the data center, who can orchestrate multi-cloud platforms, who can coordinate GPUs, TPUs, Trainium and software stacks, and who can build credible enough evaluation and security mechanisms while expanding capabilities.

The future of AI won’t be determined by just one model release. It will be shaped by computing power, capital, energy, engineering, regulation and social choices.

I don’t really want to write it as a doomsday prophecy, nor do I want to write it as a technological gospel. The more realistic problem is: this system is becoming more expensive, more powerful, and more difficult for ordinary people to understand. It may make scientific research faster, make small teams stronger, and make knowledge work more efficient; it may also make power more concentrated, make job transitions more drastic, and make society more dependent on a small number of invisible technical infrastructures.

Whether 2028 will actually see the highly automated AI R&D that Jack Clark calls it, no one is sure right now.

But one thing is already clear: AI companies have begun to openly discuss "AI helping to develop the next generation of AI" as a serious issue, not a distant fantasy. Meanwhile, they are locking in computing power at an unprecedented rate.

Once these two lines converge, the problem of AI is no longer just a model problem.

It becomes a civilized question about how humans manage acceleration.

---

## Data caliber

This type of news is most easily told as a simple drama: One company fails, another company takes over its machines, and the AI ​​race mutates. But the reality is more like the superposition of a set of commercial, capital and engineering arrangements.

|Statements that are easily biased|A more secure way of writing|
| --- | --- |
|xAI has been "disbanded", so all computing power is handed over to Anthropic|The official xAI page stated that SpaceX acquired xAI in February 2026; the May announcement was made by SpaceXAI and said it provided Anthropic with access to Colossus 1. Whether to stop Grok research and development cannot be directly determined by this transaction.|
|Anthropic will use Colossus 1 to train the next generation of Claude|Anthropic specifically says this capacity will improve Claude Pro, Max, and API availability. Whether it is used for next-generation model training, unless there is subsequent disclosure, it is best to write it as "increasing training and inference flexibility" and do not assert specific uses.|
|Google and Amazon invest in Anthropic to control Anthropic|It is a common structure in the current industry for cloud vendors to invest in AI companies and at the same time let AI companies use their own clouds and chips. It does pose risks of tie-ins and conflicts of interest, but cannot be reduced to one-way control.|
|AI self-evolution is already certain to happen in 2028|What Jack Clark gave is a probability judgment and research warning, not a fact that has already happened, nor is it Anthropic’s official product roadmap. A more accurate statement is that the degree of AI participation in AI R&D is increasing, which may form a stronger automated R&D closed loop.|

## References and further reading

- Anthropic, [Higher usage limits for Claude and a compute deal with SpaceX](https://www.anthropic.com/news/higher-limits-spacex), 2026-05-06
- xAI, [New Compute Partnership with Anthropic](https://x.ai/news/anthropic-compute-partnership), 2026-05-06
- xAI, [xAI joins SpaceX](https://x.ai/news/xai-joins-spacex), 2026-02-02
- xAI, [Colossus: The World's Largest AI Supercomputer](https://x.ai/colossus)
- Anthropic, [Anthropic Partners with Google Cloud](https://www.anthropic.com/news/anthropic-partners-with-google-cloud), 2023-02-03
- Anthropic, [Anthropic Raises $450 Million in Series C Funding](https://www.anthropic.com/news/anthropic-series-c), 2023-05-23
- Axios, [Google is investing $2 billion into Anthropic](https://www.axios.com/2023/10/30/google-invests-2-billion-anthropic-openai), 2023-10-30
- Anthropic, [Expanding our use of Google Cloud TPUs and Services](https://www.anthropic.com/news/expanding-our-use-of-google-cloud-tpus-and-services), 2025-10-23
- Anthropic, [Anthropic expands partnership with Google and Broadcom for multiple gigawatts of next-generation compute](https://www.anthropic.com/news/google-broadcom-partnership-compute), 2026-04-06
- Broadcom SEC 8-K, [Current Report](https://www.sec.gov/Archives/edgar/data/1730168/000119312526144028/d87999d8k.htm), 2026-04-06
- Anthropic, [Anthropic and Amazon expand collaboration for up to 5 gigawatts of new compute](https://www.anthropic.com/news/anthropic-amazon-compute), 2026-04-20
- About Amazon, [AWS activates Project Rainier: One of the world’s largest AI compute clusters comes online](https://www.aboutamazon.com/news/aws/aws-project-rainier-ai-trainium-chips-compute-cluster)
- Wikimedia Commons, [Tensor Processing Unit 3.0](https://commons.wikimedia.org/wiki/File:Tensor_Processing_Unit_3.0.jpg)
- Anthropic, [Microsoft, NVIDIA, and Anthropic announce strategic partnerships](https://www.anthropic.com/news/microsoft-nvidia-anthropic-announce-strategic-partnerships), 2025-11-18
- Anthropic, [Anthropic invests $50 billion in American AI infrastructure](https://www.anthropic.com/news/anthropic-invests-50-billion-in-american-ai-infrastructure), 2025-11-12
- Anthropic, [Covering electricity price increases from our data centers](https://www.anthropic.com/news/covering-electricity-price-increases), 2026-02
- Jack Clark, [Import AI 455: Automating AI Research](https://jack-clark.net/2026/05/04/import-ai-455-automating-ai-research/), 2026-05-04
- Anthropic, [Focus areas for The Anthropic Institute](https://www.anthropic.com/research/anthropic-institute-agenda), 2026-05-07
- TechCrunch, [Is xAI a neocloud now?](https://techcrunch.com/2026/05/06/is-xai-a-neocloud-now/), 2026-05-06
