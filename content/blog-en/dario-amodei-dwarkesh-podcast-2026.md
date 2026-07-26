# Dario Amodei's AGI Roadmap: Scaling Laws, Compute Nations, and Diffusion Limits

> February 13, 2026| Dwarkesh Podcast
> Characters: Dario Amodei (Anthropic CEO) & Dwarkesh Patel

---

## Introduction: I am more concerned about this constraint map

In February 2026, Dwarkesh Patel once again invited Anthropic CEO Dario Amodei for a dialogue. Three years ago, they discussed the nature of Scaling Laws; three years later, the entire AI industry has undergone earth-shaking changes - GPT-4o, Claude 4.5, and o1 inference models have been released one after another, AI code assistants have changed the way software development works, and AI companies' revenue has grown from zero to billions of dollars.

I don’t want to write this interview off as “Dario’s AGI Prophecy.” It is more like a constraint map from an Anthropic perspective: the law of scaling is still advancing, but which tasks are verifiable, where the computing power comes from, how quickly enterprises and society absorb it, and how governance can keep up, all determine how model capabilities will enter the real world.

Dario mentioned in the interview that the public’s awareness of the “end of the index” is insufficient. What I care more about is the engineering meaning behind this sentence: when the publicly visible scaling curve is no longer everything, when we judge the progress of AI, we can’t just look at press conferences and lists, but also look at training methods, RL goals, context windows, data center scale and real tissue diffusion speed.

---

## Chapter 1: The Current State of Scaling Laws—Are We Really Approaching the "End of the Index"?

### 1.1 The law of expansion is still in effect, but the known path has changed

Dario made it clear in the interview that the progress of the underlying technology is "roughly in line with expectations" - with models progressing from "smart high school student" level to "college student" to "beginning to be able to handle PhD-level and professional tasks." The improvement in coding capabilities even exceeded his expectations.

**But the change is: the public Scaling Laws curve we were once familiar with is no longer complete. **

Three years ago, we could clearly see a log-linear relationship between computational effort and loss improvement across multiple orders of magnitude. Today, the situation becomes more complicated:

- **Pre-training phase**: Scaling continues, Dario said "feeling good"
- **Reinforcement Learning Phase**: RL Scaling Law is no longer public knowledge, we don’t know what the exact curve looks like
- **Task Generalization**: From mathematics competitions to code writing, to "agent" tasks, the objective function of RL becomes diverse

Dario raised a key question: **We are expanding from "verifiable tasks" to "non-verifiable tasks". ** Math and code have clear correct answers and can give clear reward signals. But when AI needs to complete "planning a mission to Mars" or "discovering basic scientific breakthroughs like CRISPR," verification becomes extremely difficult.

### 1.2 "Big Blob of Compute" hypothesis - review after seven years

Dario wrote this "Big Blob of Compute" hypothesis document about AI Scaling in 2017. Today, seven years later, he still adheres to this core view:

> "All the cleverness, all the technology, all the 'we need new ways' - none of that matters. There are only a few things that really matter."

These seven core elements are:

1. **Raw Compute**: How much computing power can you afford?
2. **Quantity of Data**: The size of the training data
3. **Data Quality & Distribution**: Data needs to cover a wide range of real-world distributions
4. **Training Duration**: training time length
5. **Scalable Objective**: Pre-training objective is one, RL objective is another
6. **Normalization/Conditioning**: Ensure numerical stability and allow the "computational fluid" to flow smoothly
7. **Architecture Engineering**: Ensure stable operation of large models

**Key Insight**: Dario believes that pre-training Scaling Law is one example, and RL Scaling Law is another example-"We see the same scaling phenomenon in RL as pre-training."

### 1.3 The mystery of sample efficiency: AI learning vs human learning

Richard Sutton's "Bitter Lesson" raises a profound question: AI that truly possesses the core capabilities of human learning should not need billions of data and calculations to learn to use Excel or browse the web.

Dario’s response was both pragmatic and profound:

> "I think RL is a red herring - how is RL any different? Pre-training also requires trillions of tokens, and humans don't see trillions of words in a lifetime."

He offers a fascinating analogy:

- **Human evolution**: "innate_prior" accumulated over millions of years
- **Human long-term learning**: years to decades
- **Human short-term learning**: hours to days
- **LLM pre-training**: between "human evolution" and "human instant learning"
- **In-Context Learning**: Between long-term learning and short-term learning

**This means**: The learning model of LLM does not exactly correspond to the human learning model, but falls at a different point on the spectrum. What matters is the result - the model is able to learn new tasks in context, which is sufficient in itself.

---

## Chapter 2: AGI Timeline—1-3 years, or 10 years?

### 2.1 Dario’s prediction: 90% confidence to be realized within 10 years

When asked when AGI will arrive, Dario gave a specific prediction that surprised the industry:

> "In terms of having a 'genius nation' in the data center - I mean, top genius level AI capabilities - I'm 90% confident that that will happen within 10 years."

A more radical prediction is:

> "**In 1-3 years**, you will be able to have a one-hour conversation with an AI that will be difficult to distinguish from an educated human being."

And for specific tasks:

> "**In 1-3 years**, an AI will be able to understand your preferences as well as a video editor who has been working for you for six months - reading all your interview transcripts, learning your Twitter replies, understanding your tastes."

### 2.2 Why 1-3 years? What is the key evidence?

Dario’s core arguments come from three aspects:

1. **Breakthrough in coding capabilities**: There are already engineers within Anthropic who no longer write any code - they only describe the requirements, and Claude completes the implementation
2. **Ongoing Validation of Scaling Law**: Regardless of pre-training or RL, scaling still produces predictable improvements
3. **Economic Diffusion Rate**: Anthropic’s revenue curve – from 0 to 100 million in 2023, from 100 million to 1 billion in 2024, and from 1 billion to 10 billion in 2025 – this growth rate itself proves the maturity of the technology

### 2.3 "Verification" is the core bottleneck

Dario emphasizes a key distinction:

- **Verifiable tasks**: mathematical proofs, code writing - with clear correct answers
- **Non-verifiable tasks**: Writing a novel, planning a mission to Mars, making basic scientific discoveries - difficult to automatically evaluate

**But he also pointed out**: We are already seeing a significant generalization from the verifiable domain to the unverifiable domain. "We are already seeing this generalization."

---

## Chapter 3: Software Engineering – What can AI already do?

### 3.1 The quantitative dilemma of productivity improvement

A key question is raised: Although internal Anthropic engineers report significant productivity gains, external studies (such as the Meter Study) show that developers using AI are actually "up to 20% less productive."

Dario’s response got to the point:

> "We're under incredible pressure in the business. We do more security-related work than other companies. We stay true to our values ​​while trying to maintain this 10x revenue curve. There's no time to waste for bullshit. These tools really make us more efficient."

He further explained:

> "The encoding model probably provides about 15-20% overall speedup now. Six months ago it might have been 5% - that didn't matter. 5% wouldn't have been noticed. But now it's starting to become significant."

### 3.2 90% code vs 100% code - a huge difference

Dario makes an important conceptual distinction:

|stage|describe|
|------|------|
|**90% of code is written by AI**|Already realized|
|**100% code written by AI**|big leap|
|**90% of end-to-end engineering tasks**|next step goal|
|**100% end-to-end engineering tasks**|Close to AGI|
|**Reduce the need for engineers by 90%**|long term effects|

**Key Insight**: The leap from 90% to 100%—including compilation, environment configuration, functional testing, and memo writing—is the true watershed in productivity.

### 3.3 The lack of "on-the-job learning"

An important observation: AI is advancing rapidly in the world of code, in part because the code base itself acts as an "external memory":

> "I have everything a human needs to learn by reading the code base into context. So this is an example - whether it's documented or not, available or not - the knowledge you need comes from the context window."

This explains why AI is advancing faster in software development than in other areas of the economy: **code is structured, searchable, and clearly documented. **

In contrast, a job like video editing requires "learning context"—understanding the user's preferences, tastes, trade-offs—which takes longer to achieve.

---

## Chapter 4: Economic Diffusion—Why AGI won’t change the world overnight?

### 4.1 The opposite of "diffusionism cope"

There is a view that AI capabilities already exist, but "diffusion" takes time - this is the "Diffusionist Cope".

Dario explicitly rejects this reductionism:

> "I think proliferation is very real, and it's not entirely related to the limitations of AI models. AI will diffuse much faster than previous technologies, but not infinitely fast."

He gave Claude Code as an example:

- **Individual Developer**: Get started in minutes
- **Series A Startups**: Adoption within weeks
- **Large Enterprise**: takes months - legal approvals, security compliance, change management, budget approvals

**Key data**: Anthropic's revenue growth curve - 0 → 100 million in 2023, 100 million → 1 billion in 2024, 1 billion → 10 billion in 2025 - itself is evidence that diffusion is happening.

### 4.2 Why is diffusion not infinite?

1. **Corporate Procurement Cycle**: Large companies take months to approve new technologies
2. **Safety and Compliance**: Financial, pharmaceutical and other industries have strict regulatory requirements
3. **Change Management**: Organizations need time to retrain employees and adjust processes
4. **Bottleneck in the physical world**: For example, clinical trials in drug research and development - even if AI discovers a new drug, it will take 1-2 years to verify and mass-produce it.

Dario’s estimate:

> "Even if we have a 'genius nation of data centers' in 2027, it may take 1-2 years or more for trillions of dollars in revenue to start flowing in."

---

## Chapter 5: Computational Economics - Why doesn’t Anthropic “stud”?

### 5.1 The "Betting" Dilemma of Data Center Investment

A profound business question: If AGI is coming, why not put all your resources into buying as many GPUs as possible?

Dario's calculations reveal this dilemma:

- 2025: Computing power increases approximately 10 times
- Expected in 2026: 30-40 GW
- 2027: 100 GW possible
- 2028: 300 GW possible
- Cost per gigawatt: About $10-15 billion

**Key Constraints**:

> "If I buy $1 trillion in computing power in 2027, but the revenue is only $800 billion - no hedge in the world can prevent me from going bankrupt."

### 5.2 What does "responsible computing scaling" mean?

Dario explains Anthropic’s strategy:

1. **Invest based on revenue forecasts**: As an enterprise business, Anthropic's revenue is more stable than its consumer business
2. **Accept Moderate Risk**: Buy enough hashrate to capture a "strong upside world" but not get into financial trouble if things go south
3. **Hedging Two Risks**:
   - Risk A: Buying too little computing power → Missing growth opportunities
   - Risk B: Buying too much computing power → Financial bankruptcy

> "We're buying in amounts comparable to the biggest players in the game. But if you ask me why we haven't signed up to invest $1 trillion in computing power starting in mid-2027 - first of all, there's not that much computing power on the planet. Secondly, if the 'genius nations' come in mid-2027 instead of mid-2026, you're going to be broke."

### 5.3 When will profits come?

Dario predicts Anthropic will become profitable in 2028. His economic model is:

- Assume that 50% of the computing power is used for training and 50% for inference
- The gross profit margin of reasoning is >50%
- If demand forecasts are accurate, the company will make a profit every year
- Losses come from "forecast errors" - overestimating demand leading to excess computing power

**Key Insights**:

> "Eventually the economy will stabilize at an equilibrium state where companies spend about 50% of their revenue on R&D. This is determined by logarithmic diminishing returns. The improvement brought by an additional $20 billion in computing power is far smaller than the value of the $20 billion itself."

---

## Chapter Six: Robotics and Physical Intelligence—The Next Stop After AGI

### 6.1 Breakthrough paths for robotics technology

When asked whether a "genius nation of data centers" would lead to a rapid solution for robotics, Dario gave an insightful answer:

> "I don't think it relies on learning like humans do. It can happen in different ways. We could train models to play a lot of different video games—they're like robot controls or a lot of different simulated robot environments. Or just train them to control a computer screen, and then they learn to generalize."

**Key Points**:

- Breakthroughs in robotics don’t rely on humanoid learning
- Can be trained in a simulated environment and then generalized to the real world
- Once models master these skills, robotics will be revolutionized—including:
  - Robot design (AI will be better at it than humans)
  - Robot control (AI will be more accurate than humans)

### 6.2 Timeline estimation

> "Will robotics be revolutionized? Yes - but it may take another 1-2 years."

This means:
- 2027-2028: AGI in Software/Digital
- 2028-2030: AI breakthroughs in the physical world

---

## Chapter 7: Continuous Learning—The Last Piece of the AI ​​Puzzle?

### 7.1 Is "continuous learning" overrated?

Dario made a surprising point:

> "I think continuous learning might not be a barrier at all. Yeah - you know, I think we might get there just by pre-training generalization and RL generalization. I think basically there might not be such a barrier at all."

He used history to prove:

> "Actually, I would point to an example in the history of ML where people raised some barriers and eventually those barriers dissipated in 'chunk computing'. People talked about: How do models keep track of nouns and verbs? They can understand syntax, but not semantics - just statistical correlations. After a while, all of a sudden they do really well with code and math."

### 7.2 Practice path

Dario believes that even without real "continuous learning" capabilities, the existing technical paths are sufficient:

1. **Longer context window**: 1 million Tokens = days to weeks of human learning
2. **Pre-training generalization**: The model learns general capabilities from large-scale data
3. **RL Generalization**: Generalize from verifiable tasks to unverifiable tasks

---

## Chapter 8: AI Pricing and Business Model—API Persistence

### 8.1 Why is the API pattern durable?

Dario believes the API pattern is more durable than many people think:

> "If technology is advancing rapidly—if it's advancing exponentially—that means there's always surface area for new use cases that have been developed over the past three months. Any product surface you put out there is always at risk of becoming irrelevant. Any particular product surface might make sense for a range of capabilities of the model."

**Core logic**:
- Technology advances rapidly → there are always new use cases emerging
- APIs provide close to "bare metal" opportunities to build the latest capabilities
- There are always thousands of people trying to experiment with models in different ways
- 100 of them became startups and 10 became successful startups

### 8.2 Possibility of payment based on results

Dario raised an interesting future possibility:

> "Not every token the model outputs is worth the same amount of money. Think about how much the tokens the model outputs are worth when someone calls and says, 'My Mac isn't working'—the model says, 'Restart it.' Someone hasn't heard this before, but the model has said it 10 million times. It might only be worth a few dollars or pennies."

> "However, if the model went to a pharmaceutical company and said, 'This molecule you're developing, you should move the aromatic ring of this molecule from one end to the other. If you do that, wonderful things will happen.' — those tokens could be worth tens of millions of dollars."

**This indicates**: A "pay-by-results" business model may emerge in the future.

---

## Chapter 9: AI for Good and Governance—How to ensure that AI benefits everyone?

### 9.1 Core challenges

Dario believes that the growth and economic benefits brought by AI will be "very easy" to obtain, but the **distribution problem** is the real difficulty:

> "What is really not easy is the distribution of benefits, wealth distribution, and political freedom. These are what are really difficult to achieve."

### 9.2 Unequal risks of proliferation

Dario particularly emphasized the geographical dimension of inequality:

> "I'm a little worried about the geographic disparity. The worry is, being close to AI, hearing about AI - that could be a differentiator. Growth could be 50% in Silicon Valley and parts of the world that are very connected to the world community, and not much faster elsewhere than it is now. It's going to be a pretty chaotic world."

### 9.3 Democracy vs Authoritarianism

Dario delved into a sensitive topic in the interview:

> "My concern is that if the world is divided into two parts, one of them may be authoritarian or totalitarian - in a way that is difficult to replace."

But he also expressed cautious optimism:

> "Actually, I have a hope - that as new technologies are invented, forms of government become obsolete. I mentioned that feudalism was basically a form of government. And then when we invented industrialization, feudalism was no longer sustainable and no longer made sense."

---

## Chapter 10: Export Control and Sino-US AI Competition

### 10.1 Why restrict China?

Dario explicitly supports export controls on China:

> "We decided not to sell chip and data center production capacity to China."

His reasons are:

1. **Security considerations**: If both sides have "genius countries", a deterrent balance similar to nuclear weapons may be formed.
2. **Risk of Uncertainty**: Conflict is more likely to occur if both sides have different assessments of who can win
3. **Authoritarian Risk**: AI may be used by authoritarian governments to oppress people

### 10.2 Alternative: Help developing countries

Dario proposed:

> "We shouldn't build data centers in China, but there's no reason why we shouldn't build them in Africa. In fact, I think it would be great to build data centers in Africa — as long as they're not owned by China."

---

## Chapter 11: Constitutional AI—How to determine the value of AI?

### 11.1 Three-layer iteration mechanism

Dario proposes a unique approach to determining an AI’s values:

1. **Internal iteration of the company**: Anthropic internal training model → not satisfied → amend the constitution
2. **Inter-company competition**: Different companies have different constitutions → learn from each other → learn from each other’s strengths and offset their weaknesses
3. **Social participation**: Such as the previous "Collective Intelligence Project" - allowing the public to participate in the formulation of the AI ​​Constitution

### 11.2 "Islands" Vision

Dario came up with an interesting analogy:

> "You actually have a vision of an 'archipelago' - different types of different governments. And then where they can operate most effectively and people are happiest. It's a very interesting but in some ways compelling vision."

This means: different AI companies can have different "constitutions", and users can choose AI that conforms to their own values.

---

## Chapter 12: Anthropic’s company culture—how to build an AI team of 2,500 people?

### 12.1 Dario's "Vision Quest" (DVQ)

Dario delivers a speech every two weeks at a company all-hands meeting called the "Dario Vision Quest" (DVQ):

> "I stand up in front of the entire staff every two weeks. I have a three- to four-page document where I just talk about three to four different topics — what's going on internally, the models we're producing, products, external industries, the world as a whole as it relates to AI and geopolitics."

### 12.2 The importance of direct communication

> "There's a lot of value in that direct connection - something that's hard to achieve when you're passing information down a chain six levels deep. A large portion of the company will be attending in person or virtually. It really means you can communicate a lot."

### 12.3 Integrity culture

Dario emphasized:

> "The goal is to build a reputation - to speak the truth to the company about what's going on - to say what's going on, to acknowledge the problem, to avoid that kind of corporate speak - a defensive communication that's often necessary in the public sphere because the world is a big place and full of people who interpret things with bad intentions. But if you have a company that you trust - and we work hard to hire people that we trust - then you really can be completely unfiltered."

---

## Chapter 13: Survival Guide for AI Engineers - Career Thoughts in the Next 5 Years

### 13.1 Reconstruction of skill spectrum

From Dario’s interview, I saw a clear path for the career development of AI engineers:

|period|core skills|value proposition|
|------|----------|----------|
|**Now**|AI tool usage, prompt project|efficiency amplifier|
|**1-2 years**|AI collaboration, AI system design|Human-machine collaboration architect|
|**3-5 years**|What AI can’t do: cross-border reasoning, value judgment|strategic thinker|
|**5 years later**|Ability to coexist with AGI|continuous learner|

### 13.2 The real source of "irreplaceability"

Dario points out a key truth:

> "In most economic activities, people would say 'I hired a person, they were not that useful for the first few months, and then over time they built contextual understanding... If AI didn't develop this ability to learn on the fly, I'm a little skeptical that we would see a huge change in the world."

**But his prediction is optimistic**:

1. **Contextual learning is already very strong**: 1 million Token contexts are equivalent to several days to weeks of human learning
2. **Continuous Learning Under Development**: May be solved within the next 1-2 years
3. **Even without "instant learning"**: Just relying on the generalization ability of pre-training + RL, it is possible to reach the level of "genius country"

### 13.3 Practical suggestions

As an AI engineer, my advice is:

1. **Embrace the tools, but understand their boundaries**: AI is currently best suited for structured, verifiable tasks
2. **Develop "meta-skills"**: learn how to learn, how to design AI workflows, and how to evaluate AI output
3. **Focus on AI in the physical world**: Robotics, AI + science (drug discovery, material science) may be the next explosion point
4. **Build "external memory" habits**: Systematize and structure your knowledge like a code library
5. **Understand business and governance**: AI engineers should not only understand technology, but also understand business models and policies

---

## Conclusion: Don’t just look at the countdown, but also look at the diffusion speed

This interview with Dario Amodei outlines for us a picture of the future of AI that is both exciting and requires calmness.

**The exciting part**:

- Within 1-3 years, AI may reach the level of "data center genius country"
- Within 10 years, trillion-dollar AI revenue is almost a certainty
- AI will dramatically accelerate scientific research—from drug discovery to fundamental physics
- Robotics will achieve breakthroughs within 1-2 years after AGI

**The part where you need to calm down**:

- Economic diffusion is not instant—even if the technology is ready, adoption still takes time
- "Just-in-time learning" capabilities may take 1-2 years to mature
- There are real financial risks in computing power investment - not "stud" The more the better
- AI governance and global distribution are the most difficult challenges

**As an AI engineer and independent developer, I think the most valuable insights are**:

> **AI progress is a "soft takeoff" - a smooth exponential rather than a dramatic singularity. **

This means we don’t have to worry about “AI will surpass humans tomorrow,” but we need to continue to adapt, learn, and find the sweet spot for humans and AI to collaborate.

Dario said at the end of the interview:

> "I think we should be thinking about a middle world - things are extremely fast but not instantaneous. Economic diffusion takes time, and loops need to be closed, because the real world is complex."

This may be the best mentality for us to treat the future of AI: **Remain enthusiastic, but remain patient. **

---

## Appendix: Summary of Key Forecast Timelines

|time|predict|
|------|------|
|**1-2 years**|AI can pass Turing test-level conversations|
|**1-3 years**|Creative work such as video editing can be done by AI|
|**1-3 years**|Reaching the "Genius Nation of Data Centers"|
|**2027**|May reach 100 gigawatts of computing power|
|**2028**|Anthropic expects profit; trillion-level AI revenue possible|
|**2028-2030**|Robotics breakthrough|
|**within 10 years**|Trillions of dollars in AI revenue (90% confidence)|

---

*This article is based on the conversation between Dwarkesh Podcast and Anthropic CEO Dario Amodei on February 13, 2026. *
