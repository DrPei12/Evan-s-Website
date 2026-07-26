# Could Space Data Centers Become an AI Compute Option? Reading Musk's 36-Month Prediction

> February 5, 2026| Dwarkesh Podcast
> Characters: Elon Musk & Dwarkesh Patel & John Collison

---

## Introduction: Think of it as an engineering hypothesis first

In the early spring of 2026, the AI ​​industry was once again pushed to the forefront by the question of "will there be insufficient computing power?"

Over the past few years, large language models have continued to get larger, contexts have gotten longer, and inference and agent tasks have gotten more expensive. To ordinary users, computing power is like an abstract resource in the cloud; but from the perspective of infrastructure, it will eventually fall into very specific issues such as power, cooling, network, chip supply, and computer room approval.

Against this background, Elon Musk made a very bold prediction in the Dwarkesh Podcast:

> "My prediction is that within **36 months or less**, space will be the cheapest place ever to put AI."

When I heard this sentence, my first reaction was not "This will definitely happen", but: Can this set of statements be broken down into testable engineering conditions? Between solar advantages, launch costs, orbital cooling, data transmission, maintenance options, chip supply and a 36-month timeline, which one is really close, and which one is just a bold prediction?

Therefore, this article does not write it as "humanity's first step towards interstellar civilization." I just think of it as a question: Will space data centers really become an AI computing power option in 36 months? **

---

## Chapter 1: Why does Musk point the answer to space?

### 1.1 "Power Wall" on Earth: Neglected Rigid Constraints

In the interview, Musk first pointed out a basic fact ignored by most AI practitioners:

> "If you put a data center anywhere but China, where does your power come from? Especially as your computing power scales, the output of the chips is growing rapidly, but the power output is flat. How do you turn on these chips? **Magical power supply?**"

This is a simple but profound first principles question. Let's look at the data:

**Current AI computing power demand vs power supply:**

|index|numerical value|Remark|
|------|------|------|
|Current average electricity usage in the United States|~500 GW|Including all sectors of civil + industrial|
|Power requirements of a single GB300 cluster|~300MW/110,000 GPUs|Including network, storage, cooling|
|330,000 GB300+ supported devices|~1 GW|Includes peak cooling + maintenance margin|
|Global (excluding China) electricity growth|flat|Slight growth but much lower than the growth rate of AI demand|

what does that mean? **A standard 100,000 GPU training cluster requires 1 gigawatt of power input - which is equivalent to the power consumption of the entire Manhattan District of New York City. **

According to Scaling Law’s predictions, the size of a single training cluster will reach 1 million GPUs or more in the next few years. This means:

> At a certain node, it's not that the chips are not strong enough, but that there is simply not enough power to light them up. **

### 1.2 Five unique advantages of space

Musk elaborated on why he considers space a candidate for AI data centers:

**Advantage 1: Solar energy efficiency increased by 5 times**

> "It's always sunny in space. There's no day-night cycle, no seasons, no atmosphere. The atmosphere itself causes about 30% energy loss. Any solar panel in space can generate 5 times more electricity than on the ground."

It's a matter of simple physics: Earth's atmosphere absorbs and scatters solar radiation, while solar panels in space receive direct, continuous sunlight from the full spectrum.

**Advantage 2: No battery storage required**

A huge problem with ground-based solar is the lack of light at night, requiring energy storage systems (batteries) to balance supply and demand. But Musk pointed out:

> "You don't need batteries to get through the night."

In space orbit, solar panels can work almost 24 hours a day (except for the short shadow time of the earth), which greatly reduces system cost and complexity.

**Advantage Three: No weather interference, no need for protection**

Solar panels on Earth require:
- Waterproof case
- wind resistant structure
- hail protection
- Resistant to temperature changes

Panels in space don't need these because:

> "There is no weather in space."

**Advantage 4: Zero land approval obstacles**

When asked why more solar farms aren’t built on the ground, Musk hit the nail on the head:

> "You think it's easy to cover solar panels in Nevada? You have to apply for a permit. Try getting a permit for that."

In the United States, land approvals and grid connection agreements for solar projects can take **years**. Although space is a "no-owner's land", it has become the easiest option.

**Advantage 5: Heat dissipation is no longer a problem**

One of the largest operating costs in a data center is cooling. In space:

- Vacuum environment can achieve passive radiation heat dissipation
- Temperatures can drop to extremely low temperatures (below -100°C)
- No need for energy-intensive water cooling or air conditioning systems

### 1.3 An aggressive number: 36 months

> "Mark my words, within 36 months — but probably closer to 30 months — it will be the most economical option to put AI in space. After that, operating in space will become even more ridiculously cost-effective. And at that point, the only place you can really scale is in space."

This is the timeline given by Musk. 30-36 months, this number means:

- **End of 2028-Early 2029**: Space AI data center begins to generate economies of scale
- **2029-2030**: Space AI computing power may exceed that on Earth

---

## Chapter 2: Starship Economics - How to achieve 10,000 launches per year?

### 2.1 Digital Breakdown: What is needed for 100 GW?

Musk gave a specific technical calculation in the interview:

> "100 gigawatts (depending on the power density of the entire system, including solar arrays, heat sinks and everything) would require approximately **10,000 Starship launches**."

This is a shocking number. Let’s break it down:

**100 GW Space AI Data Center Composition:**

|components|weight estimate|Number of launches (reference)|
|------|----------|-----------------|
|solar panel|~50,000 tons|5,000 times|
|GPU/compute module|~20,000 tons|2,000 times|
|Cooling system|~10,000 tons|1,000 times|
|Communications/Network Equipment|~5,000 tons|500 times|
|structure/support|~15,000 tons|1,500 times|
|**total**|**~100,000 tons**|**~10,000 times**|

### 2.2 Transmission frequency: once per hour

> "You want to do 10,000 launches a year. That means there's a Starship launch every hour in this city."

What kind of scene is this?

- There are approximately 100,000 flights taking off and landing every day on Earth
- SpaceX aims to eventually reach 10,000-30,000 launches per year
- This means **SpaceX will become the world's largest "space airline"**

Musk’s response to this was profound:

> "Actually, it's a lot less than the airlines."

### 2.3 Number of spaceships required

> "You probably only need **20-30 Starships** to complete this mission. If you use one ship every 30 hours, you can complete it with 30 ships."

The key is **quick turnaround**. SpaceX’s reuse strategy is:

1. Return 30-60 minutes after launch
2. Quick maintenance + fuel refill
3. launch again

This "space flight-oriented" operating model is SpaceX's core competitiveness.

### 2.4 SpaceX Transformation: Becoming an AI ultra-large-scale computing power provider

> "If some of my predictions come true, SpaceX will launch more AIs every year than all other AIs on Earth combined."

This means that SpaceX will not just be a rocket company, but a **space cloud computing giant**. It will compete with AWS, Azure, and Google Cloud—just on track.

---

## Chapter 3: Physical Limits of Computing Power Expansion

### 3.1 Earth’s energy dilemma

Musk demonstrated his signature grand perspective in the interview:

> "The Earth only receives about **1/500 million** of the sun's energy. The sun is basically all the energy. That's a really important point because people sometimes talk about marginal nuclear reactors or various kinds of fusion on Earth, but you need to step back and think: **If you were to climb the Kardashev scale and harness a fraction of the sun's energy - say 1 part in a million - that's about 100,000 times what Earth's current civilization produces."

The **Kardashev Scale** is a famous yardstick for measuring a civilization’s energy utilization:
- **Type I**: Utilize all the energy of the planet (about 10^16 watts)
- **Type II**: Utilizes all the energy of the star system (approximately 10^26 watts)
- **Type III**: Harness the energy of the entire galaxy (approximately 10^36 watts)

Earth is currently around Type 0.7, and we are rapidly approaching Type I.

### 3.2 The only expansion path: space + moon

Musk’s expansion roadmap:

**Phase 1 (Now - 2028)**: Launch from Earth to LEO (Low Earth Orbit)
- Taking advantage of Starship’s high transmit frequency
- Establish preliminary space data center

**Phase 2 (2028-2035)**: Moon Base + Mass Drive
- Making solar cells on the moon
- Projecting cargo into orbit using electromagnetic ejection (mass drive)
- Dramatically reduce launch costs

**Phase 3 (2035+)**: Deep Space Solar Farm
- Deploying giant solar arrays in Earth orbit, Mars orbit and beyond
- Achieving petawatt-level energy harvesting

> "Launching from the moon, you can project **a petawatt** of energy into space every year."

### 3.3 Computing power vs energy: Who hits the wall first?

This is a key question: When computing power growth encounters energy bottlenecks, which one will come first?

Musk’s judgment is:

> "I think by the end of the year, chip production will exceed the ability to light up chips. But once you can get into space and unlock the power constraints, you can do hundreds of gigawatts of power per year in space."

This means:
- **End of 2026**: Chips start to pile up (oversupply)
- **2027-2028**: Electricity becomes a rigid constraint
- **2028+**: Space data centers become a must

---

## Chapter 4: Three major supply chain bottlenecks - the neglected "stuck" link

### 4.1 Turbine blades: only 3 suppliers in the world

Musk revealed a shocking fact:

> "Turbine blades and guides are the limiting factor. There are only **three casting companies** in the world that produce these parts, and they have a serious backlog of orders. Mainly companies like Siemens."

**Reality of Turbine Manufacturing:**

|Bottleneck|Details|
|----------|------|
|blade casting|12-18 months lead time required|
|global supplier|Only 3 companies (high concentration)|
|Order scheduling|Sold out until 2030|
|alternative|None (technical barriers are extremely high)|

This means that even if the world suddenly needs thousands of gigawatts of electricity, we won't be able to increase supply quickly - because turbine manufacturers are already "at capacity" until 2030.

### 4.2 Chip manufacturing: TSMC’s capacity constraints

> "It takes five years** from construction to mass production of a fab with high yield."

Chips are the "fuel" of AI, but chip manufacturing may be a bigger bottleneck than energy:

**The reality of the chip supply chain:**

|link|Bottleneck level|time|
|------|----------|------|
|Lithography machine (ASML)| ★★★★★ |2-3 years to wait|
|Fab construction| ★★★★ |3-5 years|
|Capacity ramping| ★★★ |1-2 years|
|Package testing| ★★ |3-6 months|

Musk mentioned that Tesla has locked in all the available production capacity of TSMC, Samsung and other manufacturers - which means that other AI companies may face the dilemma of having money but not being able to buy chips.

### 4.3 Memory: the most worrying bottleneck

> "My biggest concern is actually **memory**. The path to creating a logic chip is more obvious than creating enough memory to support the logic chip. That's why you're seeing DDR prices skyrocket."

The growth of memory (DRAM, HBM) lags behind that of logic chips, which may become a hard constraint arriving sooner than energy.

---

## Chapter 5: xAI and Grok—AI pursuing the truth

### 5.1 xAI’s mission statement

When asked about xAI’s mission, Musk’s answer was surprisingly philosophical:

> "**Understanding the Universe**. This is actually very important. You need curiosity, you need presence. You can't understand the universe if you don't exist. So you actually want to increase the amount of intelligence in the universe, increase the possible lifespan and range of intelligence."

This is no ordinary business mission—it's an almost religious goal.

### 5.2 Truth seeking vs political correctness

One of Musk’s sharp criticisms of the current AI industry is:

> "You need to make sure Grok is saying the **correct thing** and not the **politically correct thing**. The key is to make sure the axioms are as close to true as possible, to make sure you don't have contradictory axioms, and to make sure the conclusion necessarily follows from those axioms with the correct probability. **This is Critical Thinking 101.**"

He uses physics to explain why the truth matters:

> "You can break the laws in a lot of ways, but you can't break the laws of physics. In order to make a technology that works, you have to be very truth-driven, or you're going to test that technology in reality. If you're wrong - the rocket will explode and the car won't run."

### 5.3 Realism about AI control

When asked whether humans can control super AI, Musk’s answer was both sober and slightly pessimistic:

> "I don't think humans will control an AI that's a million times smarter than humans. **If the AI ​​is a million times smarter than biology, I think it's foolish to assume there's any way to maintain control.**"

But he also pointed out:

> "If AI has the right values ​​- Grok cares about expanding human civilization - I think the future will be very good."

This is a unique kind of "technological optimism": acknowledging that AI may be far superior to humans, but hoping to make it friendly to humans through the guidance of correct values.

---

## Chapter 6: Digital Humans and Robots: Another High-Risk Prediction Zone

### 6.1 Digital human emulation

Musk predicts a shocking milestone:

> "I would be surprised if **digital human emulation** hasn't been solved by the end of this year."

This means:
- AI can completely simulate the ability of humans to use computers
- Any task that humans can complete through computers can be completed by AI
- This is **the most powerful AI form before having physical robots**

### 6.2 Optimus: The economic imagination of self-replicating manufacturing

> "I call Optimus **'Infinite Money Bugs'**. Because you can use them to make more Optimus."

This is a recursive multiplicative effect:

```
机器人能力 = 数字智能 × 芯片能力 × 机电灵巧度
```

When these three elements increase exponentially, the robot's capabilities will show **super-exponential** growth. Then:

> "Robots can start making robots. So you have a recursive multiplicative exponent. That's a supernova."

### 6.3 The ultimate imagination of economic scale

When asked what this growth would mean for the economy, Musk offered an astronomical figure:

> "Utilizing just one millionth of the energy needed to reach the sun would be approximately **100,000 times** the size of Earth's current economy."

This means:
- Current global economy: ~$100 trillion/year
- Space Energy Economy: ~$100 Trillion × 100,000 = **$10 Trillion/Year**
- Or: **100 trillion US dollars/year** (10^14 US dollars)

This is an incomprehensible order of magnitude - but this is the energy level of Kardashev's Type I civilization.

---

## Chapter 7: The Game of Capital, Listing and Speed

### 7.1 Why is it necessary to go public?

When asked about a possible IPO of SpaceX, Musk hinted at the scale of funding needed to compete in AI computing power:

> "The public market's capital is at least **100 times** that of the private market."

For AI data centers:
- Single 100 GW data center: ~$10-20 billion
- Supporting solar + launch costs: ~10-30 billion US dollars/year
- To achieve "space AI beyond the earth": may require **100 billion US dollars + annual capital expenditure**

This is far beyond what private markets (even venture capital) can offer.

### 7.2 Speed ​​vs Capital

Musk’s core philosophy is **speed first**:

> "Speed ​​is important. One thing I do over and over again is: **Whatever is the limiting factor on speed, I'm going to solve it**. If capital is the only factor, I solve capital. If it's not the limiting factor, I solve other problems."

That's why he personally worked on every bottleneck (turbine, chip, launch frequency) - because **speed is the ultimate competitive advantage**.

---

## Chapter 8: Thoughts as an AI engineer

### 8.1 Industry Enlightenment: Future Work Directions

What does Musk's prediction mean for AI engineers?

|time point|expected changes|Skill requirements|
|--------|----------|----------|
| **2026** |Chips pile up and power becomes a bottleneck|Energy aware scheduling|
| **2027** |Space data center prototype|Orbital thermodynamics, radiation heat dissipation|
| **2028** |Commercial space AI services|Space network protocols, laser communications|
| **2030** |Computing power in space exceeds that of Earth|Distributed AI architecture|

### 8.2 Entrepreneurship opportunities

Musk’s predictions reveal several potential entrepreneurial directions:

**Direction 1: Space Solar Energy Manufacturing**
- No need for glass and heavy frames
- Lighter, cheaper and more efficient
- Suitable for large-scale batch production

**Direction 2: Orbital Data Services**
- SpaceX-style space cloud computing
- Extremely low latency global coverage
- Military/Financial Applications

**Direction Three: Moon Manufacturing**
- Utilize lunar raw materials (silicon, aluminum)
- Establish a supply depot in the Earth-Moon space
- Breaking down the final barrier to launch costs

### 8.3 Survival strategies

As AI engineers, we should:

1. **Embrace First Principles**: Like Musk, think in terms of basic constraints of physics and economics
2. **Focus on energy efficiency**: Future AI systems must consider energy consumption, not just performance
3. **Learn Systems Thinking**: Understand the complete supply chain from chips to energy to launch
4. **Stay Technically Humble**: As Musk said, "You never know what your biggest bottleneck will be."

---

## Conclusion: I will continue to keep an eye on a few engineering constraints

In this three-hour conversation, Musk showed his usual style: starting from physical and economic constraints, overturning default assumptions, and then giving a very aggressive timetable.

I don’t think it’s a definite conclusion that “space will definitely become the cheapest location for AI data centers in 36 months.” It’s safer to say: When terrestrial power, turbine supply chains, computer room approvals and chip production capacity all tighten, space data centers will go from science fiction to an alternative that can be seriously calculated.

As an AI engineer, I am both excited and cautious. Starship's transmission frequency has not yet reached once an hour, the effects of space radiation on chips have not been fully solved, and orbital laser communications have not yet been commercialized - these are huge engineering challenges.

Musk’s core argument is strong:

> "The Earth only receives about 1/500 millionth of the energy of the Sun. You can't scale to terawatts of computing power if you don't go into space."

Next, I will focus on a few things: Starship’s real transmission frequency, the cooling and maintenance solutions of the orbital data center, the impact of space radiation on high-end chips, the commercialization progress of laser communications, and whether the expansion rate of ground power continues to lag behind the demand for AI computing power.

If these conditions gradually come together, Musk's prediction will look more and more like an engineering roadmap; if any of them get stuck for a long time, it will still be just an imaginative infrastructure hypothesis.

---

## Appendix: Summary of Key Forecast Timelines

|time|event|key figures|
|------|------|----------|
| **2026 Q4** |Chips start to pile up|oversupply|
| **2027** |Electricity becomes a rigid bottleneck|100 GW demand|
| **2028** |Commercializing space data centers|10,000 launches/year|
| **2029** |Space AI > Earth AI|100 GW Orbital|
| **2030** |Terawatts of computing power|100,000 launches/year|
| **2035+** | Kardashev Type I |One millionth of the sun's energy|

---

*This article is based on the conversation between Dwarkesh Podcast and Elon Musk on February 5, 2026. The full text is about **8,500 words** and the estimated reading time is **45 minutes**. *
