# Why Faster AI Costs So Much More

At first, I also felt that the pricing of Fast mode was a bit counter-intuitive: Why can the same model become faster if you pay more? What's even weirder is that it's only 1.5x or 2.5x faster, but can cost a lot more.

Later, when I put it back into the hardware ledger of the inference service, the matter became less mysterious. The so-called "fast" often does not mean that the model suddenly becomes smarter, but that your request gets a more expensive scheduling position: smaller batch size, higher hardware priority, tighter KV cache and video memory bandwidth.

Reiner Pope and Dwarkesh Patel's blackboard interview gave a good low-dimensional model: the main bill for large model inference is not "whether the model is thinking", but **computing power, memory bandwidth, KV cache, batch size and queue scheduling**. These words sound like infrastructure details, but they are determining the speed, price, and availability of AI products. [^dwarkesh-transcript]

Let me give the conclusion in one sentence: **Fast mode usually does not make the model suddenly smarter, nor does it make the autoregressive generation completely parallel, but allows your requests to occupy a more expensive hardware scheduling position. **

![LLM inference cost structure chart](/images/blog/ai-fast-mode-hardware-economics/inference-economics-architecture-en.svg)

*A large model request usually goes through two stages: prefill and decode. The cost difference in Fast mode mainly comes from the reallocation of decode, batch, KV cache and hardware priority. *

---

## 1. First lower the question of "the model answering you on the cloud" to the ground

We usually say "I asked Claude / ChatGPT / Gemini a question", which sounds like we are talking to an abstract agent. But from a hardware perspective, it's very specific: your request is stuffed into a GPU/TPU cluster in a data center; the cluster reads the model weights out of high-speed video memory, turns your context into a bunch of intermediate states, and then runs matrix multiplication over and over again until the next token is generated, and the next token, and the next token.

This perspective can explain many seemingly strange phenomena:

- Why output tokens are usually more expensive than input tokens.
- Why Long Contexts Are Suddenly Expensive.
- Why prompt cache hits can be much cheaper.
- Why Batch/Flex/async tasks are cheap and Fast/Priority tasks are expensive.
- Why are hardware players such as NVIDIA, Google, and MatX increasingly emphasizing rack-level interconnection, HBM bandwidth, and scale-up domain, rather than just FLOPS of a single chip.

Therefore, "faster" AI is not a simple software switch. Behind it is a set of economics of queuing, carpooling, caching, memory bandwidth and hardware usage.

---

## 2. An answer is divided into two parts: prefill and decode

To understand "quick", we must first take apart an answer. Large models usually serve a request in two parts.

**The first paragraph is called prefill. ** You insert prompts, system commands, historical conversations, tool results, and code repository snippets. The model must read all these input tokens and establish an internal representation that will be used when generating answers. The characteristic of this stage is that the input tokens are already in front of you, so many calculations can be done in parallel. You can roughly understand it as: the model is "reading the question".

**The second paragraph is called decode. ** The model starts writing answers token by token. The 101st output token depends on the previous 100 output tokens; the 102nd one depends on the 101st one. Therefore, for a single user's answer, decoding is naturally serial on the timeline. Of course, large-scale parallel matrix multiplication is still being done inside the hardware, but the constraint that "the next token must wait until the previous token is determined before starting" cannot be eliminated unless technologies such as speculative decoding and multi-token prediction are used to change the generation process.

This is why many "quick mode" documentation specifically emphasizes output tokens per second, without promising that time-to-first-token will be equivalently improved. Anthropic's Fast mode documentation describes it as a faster inference configuration of the same model, with speed gains focused on output tokens/s rather than first token latency. [^anthropic-fast]

In one sentence: **prefill is more like parallel reading; decode is more like writing word for word. When manufacturers say "fast", most of the time they are making the word-by-word writing phase faster, rather than letting the model suddenly learn to write the entire article at once. **

---

## 3. Every time the model generates a token, you have to pay two bills.

A decode step can be thought of like this: the model has written a piece of text, and now it needs to generate the next token. In order to generate this token, it does two types of work.

The first type is to read the model weights and do matrix multiplication. Model weights are the parameters of the model. A large model may have tens of billions, hundreds of billions, or even more parameters. Although each token in the MoE model only activates a part of the experts, the hardware still needs to consider how the total weight is stored, read, and distributed across GPUs. Reiner used DeepSeek V3 as an example in the interview: it has approximately 700B total parameters and 37B active parameters. When analyzing the cost of inference, what really matters is how many parameters a single token actually activates, and how those weights are read from memory. [^dwarkesh-transcript]

The second category is **Read KV cache**. When the model generates the next token, it "looks" at all previous related tokens. It does not recalculate the internal representation of all historical tokens from scratch every time, but stores the previously calculated key/value in the video memory. This is the KV cache. The advantage of KV cache is that it avoids repeated calculations. The disadvantage is that it takes up a lot of memory, and each user and each context is basically unique and cannot be shared among many users like model weights.

A simplified formula can be written as:

```text
一次 decode step 的时间 ≈ max(计算时间, 内存读取时间)

计算时间 ≈ batch size × active parameters / 芯片 FLOPS

内存读取时间 ≈ 模型总权重 / 显存带宽
             + batch size × 上下文长度 × 每 token 的 KV cache 大小 / 显存带宽
```

This is not an exact engineering model, but it is enough to explain most of the phenomena. The model is not limited only by "computing power", nor is it only limited by "video memory capacity". Many times what is really stuck is **video memory bandwidth**: not that things can't fit, but how many bytes can be read from HBM per second.

This is also the intuition of roofline analysis: if a certain calculation step requires reading a lot of data and only doing a small amount of calculations, it is memory-bound; if a large amount of calculations can be done for each piece of data read, it is more likely to be compute-bound. JAX Scaling Book also gives a similar conclusion in the reasoning chapter: the prefill phase is easier to compute-bound, while the generation/decode phase is often memory-bandwidth-bound because it needs to load a large amount of KV cache. [^scaling-inference]

---

## 4. Batch size: The advantage comes from “multiple people sharing the ride”, not from the fact that the model does less work.

Now onto the meat of Fast mode.

Assume that a model has a large weight. Every time a batch of tokens is generated, the weight must be read from the HBM into the computing unit. If only one user is served, then the cost of reading the weight this time will be borne entirely by one user. But if the same forward pass serves 2,000 users at the same time, and each user generates a token, then the cost of reading the weight this time will be diluted by 2,000 tokens.

This is the economics of batch size. Reiner said in the interview that if users are not batched together, the economics may be thousands of times worse. The reason is not that batch allows the model to do less mysterious reasoning, but that model weights, a large public good, are reused by more users at the same time. [^dwarkesh-transcript]

Imagine a subway that leaves every 20 milliseconds:

- Standard mode is like a regular subway. The bus departs at a fixed pace and contains as many passengers as possible. You may have to wait for the next one, but the cost shared by everyone is low.
- Fast mode is like a smaller, emptyer, higher-priority car. You wait less, or the service in the car is faster, but someone still has to pay for empty seats.
- Batch mode is like a freight train. It's not suitable for real-time interaction, but it fills up a car and is therefore cheaper.

Reiner's "train" metaphor is very accurate: if the system selects a batch size and a forward pass is about 20ms, then a new batch will be like a train every 20ms; the worst case scenario is that the request just missed the previous one and has to wait for the next one and then wait for this one to finish. [^batch-train]

This explains a counter-intuitive point: **Fast mode usually does not make the model do less work, but makes the hardware sacrifice some throughput efficiency for your requests. **

---

## 5. Why “slower” can’t be infinitely cheaper

Since the fast mode is expensive, is there a "super slow mode": I am willing to wait 10 minutes, can it be 100 times cheaper?

The answer is usually no. The reason is that when the batch size is increased, the weight reading cost can be amortized, but there are two types of costs that cannot be amortized.

First, the calculation of each token cannot be amortized by itself. No matter how long you wait, the model will eventually do the necessary calculations for your token.

Second, **KV cache cannot be sold**. Your context is your context, and other people's context is other people's context. Model weights can be shared, but the KV cache is bound to the user sequence. Reiner repeatedly emphasized in interviews that KV cache is troublesome: it can neither be easily diluted by batch size nor completely diluted by pipeline stages. [^pipeline-kv]

Therefore, when the batch size grows large enough, the weight reading cost has been spread very thin, and if we continue to wait for more users, the marginal benefit will decrease. In reality, manufacturers can provide Batch API, Flex processing, and offline task queues because they can better fill the hardware and reduce scheduling pressure; but the price reduction is usually 50% or so, rather than infinitely close to zero. Anthropic's Batch API gives input and output tokens a 50% discount; OpenAI also mentioned in the GPT-5.5 release notes that Batch and Flex pricing are half of the standard API. [^anthropic-pricing][^openai-gpt55]

This is why "slow mode" is not a magic discount. It just gives up real-time performance to server-side scheduling and trades delay for hardware utilization.

---

## 6. Why long context is expensive: It’s not because of “more words”, but because the KV cache becomes larger

The cost of a long context is not simply "enter more tokens". The real problem is: during the decode phase, every time a new token is generated, the model must access the KV cache of the previous context. The longer the context, the more KV cache needs to be read at each step.

This makes long contexts particularly unfriendly to the output stage. You can prefill prompt all at once, but as long as many tokens are generated later, decoding will have to carry this context with each step. Scaling Book gives an intuitive example: LLaMA 3 70B under int8 KV, the KV cache of each token is about 160KB; under the 32K context, the KV cache of a single sequence is about 5.3GB. [^scaling-llama]

That's why "Context Window" is not a free feature. It consumes not only storage capacity, but also the memory bandwidth of each decoding step.

You can also understand the commercial value of prompt cache here. If a long prompt, system command or conversation history appears repeatedly, the manufacturer can cache the calculated prefix to avoid re-prefilling each time. Anthropic's prompt caching pricing shows that a 5-minute cache write is 1.25 times the base input price, a 1-hour cache write is 2 times, and cache hit/read is only billed at 0.1 times the base input price. [^anthropic-cache]

This price structure is like saying: reading something in and writing it to the cache is not cheap the first time, but as long as it hits later, it is very cost-effective to reuse it. In the interview, Reiner further explained this issue as a choice of memory hierarchy: whether to place KV in HBM, DDR, flash, or a slower storage layer depends on how long you expect to save it and how often you expect to read it again. [^cache-transcript]

---

## 7. Hardware level: Why everyone is talking about HBM, NVLink and rack

If we only look at marketing materials, we might easily think that AI hardware competition is about “who has the highest FLOPS”. But Reiner’s interview reminds us: for reasoning, HBM bandwidth, HBM capacity, and interconnection between chips often explain the experience better than the peak computing power of a single chip.

Take NVIDIA GB200 NVL72 as an example. Official information says that it connects 36 Grace CPUs and 72 Blackwell GPUs into a rack-scale, liquid-cooled system; 72 GPUs are in an NVLink domain, and the official even describes it as a huge single GPU. The system's spec sheet lists a 13.4TB HBM3E, 576TB/s GPU memory bandwidth, and 130TB/s NVLink bandwidth. [^nvidia-gb200]

Why are these numbers important? Because if we use 13.4TB / 576TB/s for rough calculation, the time to read the entire HBM is about 23ms. This magnitude is the same type of intuition as what Reiner mentioned in the interview: "On many generations of hardware, the time to read the entire HBM often falls around 20ms." [^batch-train]

This is why "a bus is sent in 20ms" is not just a casual metaphor: the memory capacity and bandwidth of the hardware itself set the floor for the pace of inference services.

---

## 8. MoE is like an expert factory: whether it is fast or not depends on how the experts put it

Now look at the model structure. Many cutting-edge models are MoE, which is a mixture of experts. After a token enters the model, the router decides which experts to send it to. Each expert is typically a small piece of the MLP. The advantage is that the total parameters of the model can be very large, but each token only activates a small part of them, so the active compute is low.

But MoE brings communication problems. If 256 experts are distributed across an entire GPU rack, each token may be sent to any expert. This results in all-to-all communication between GPUs: any GPU may talk to any GPU. Reiner said this communication model matches well with the full interconnect within a Blackwell rack; but once across racks, rack-to-rack bandwidth and latency become bottlenecks. [^moe-rack]

This is why it is important to scale-up the domain to become larger. The so-called scale-up can be roughly understood as a local domain with high-speed interconnection that can be approximately used as a single large accelerator. Scale-out is the expansion across racks and data center network levels. In the interview, Reiner mentioned that scale-up networks within a rack are usually much faster than scale-out; all-to-all across racks can easily become a bottleneck. [^moe-rack]

This is not a purely software issue. Larger scale-up domains require more cables, more complex backplanes, heavier racks, stronger power supplies, and liquid cooling. AI progress is constrained by the physical world here: cable bend radii, connector density, rack weight, cooling capacity, all affect the configuration in which the model can run efficiently.

---

## 9. Pipeline parallelism: common in training, not so popular in inference

When the model is too big to fit in one rack, a natural idea is to cut the model layers, put one rack on the first few layers, another rack on the middle layers, and a third rack on the last few layers. This is called pipeline parallelism.

During training, pipeline parallelism is very important, because training requires storing activations, doing backpropagation, and splitting large batches into micro-batches to fill the pipeline.

But in reasoning, especially the decode stage, it has two problems.

First, decode is serial. A token passes through pipeline stages layer by layer, and the delays across rack hops are superimposed. Reiner estimates cross-rack hop could be on the order of milliseconds, depending on hardware and deployment; if the base cadence per token is 20ms, a few milliseconds more will be noticeable. [^pipeline-latency]

Second, **pipeline helps weight capacity but not KV essence**. Splitting layers into multiple pipeline stages allows each GPU to store fewer weights; but to keep all stages busy, you need more micro-batches on the way at the same time. You reduce the KV to save per level, but increase the number of sequences flying at the same time, and the two cancel out. Reiner's conclusion is that pipelines help weight, but KV cache will still dominate. [^pipeline-kv]

Therefore, in inference deployment, the common tendency is to use expert parallelism as much as possible to the scale-up domain size; only do a little bit of pipeline, which is enough to store model weights, and do not make decoding a serial journey across many racks. [^pipeline-kv]

---

## 10. So, what exactly is Fast mode doing?

Now we can go back to the original question: Why is there a fast mode for the same model?

Let’s look at the public facts first. Anthropic officials said that Claude Fast mode is the same model, faster inference configuration, without changing intelligence or capabilities; Claude Opus 4.6/4.7 can obtain up to 2.5 times output tokens/s, and the price is 6 times that of standard Opus. The Claude Code documentation also describes Fast mode as a different API configuration that prioritizes speed over cost efficiency. [^anthropic-fast][^claude-code-fast]

OpenAI said in the GPT-5.5 release notes that the GPT-5.5 Fast mode in Codex generates tokens 1.5 times faster and the cost is 2.5 times; at the same time, Batch/Flex on the API side is half the price, and Priority processing is 2.5 times the standard price. [^openai-gpt55]

The manufacturer has not disclosed the complete scheduler and kernel details, so a certain mechanism cannot be said to be an "official implementation". But combined with Reiner's derivation, Fast mode can be understood as a combination of several mechanisms.

### 10.1 Smaller effective batches: less waiting for buses, less carpooling

The standard mode pursues throughput efficiency and tends to combine more requests so that the weight reading cost is diluted by more tokens. In order to reduce the output delay of a single request, fast mode may use a smaller effective batch, a higher priority queue, or start the batch earlier.

This improves the single-user experience but reduces hardware utilization. So 2.5 times the speed may require 6 times the price, which is not a contradiction: what you buy is not "the model is 6 times more expensive", but "less sharing of hardware efficiency dividends with others".

### 10.2 More scale-up resources: trading more parallel bandwidth for per-step latency

If a model can run in a larger scale-up domain, multiple GPUs can read weights in parallel, memory bandwidth adds up, and single-step latency decreases. Reiner pointed out in the interview that scale-up size is very helpful for the memory time of reading weights, because the bandwidth of multiple GPUs in the scale-up domain can be used to load weights in parallel; pipeline stages cannot be similarly parallel because they do not run the same layer at the same time. [^scaleup-bandwidth]

The cost of this type of optimization is obvious: within the same period of time, more expensive hardware is occupied, or the throughput that could otherwise serve other users is sacrificed.

### 10.3 Speculative decoding / multi-token prediction: Guess more than one, and the verification will be accelerated if the verification is passed.

Reiner mentioned at the beginning that in addition to batch size, another mechanism that may affect speed is speculative decoding or multi-token prediction, but that interview mainly focused on batch size. [^dwarkesh-transcript]

The idea of ​​this type of method is to first predict multiple candidate tokens in some way, and then verify them with the main model. If you guess correctly, you can advance multiple tokens at once; if you guess wrong, you will go back. It improves output speed, but it's not free: it requires additional models, additional computing power, additional engineering complexity, and the effect depends on the task, model, and sampling settings.

---

## 11. “Parallel mode” and “non-parallel mode” should be understood in this way

When many people hear "fast mode", they will naturally imagine that the manufacturer has turned on a certain "parallel switch" behind the scenes. This sentence is half right and half wrong.

A more accurate statement is: **Large model inference is always parallel, but the parallelism occurs in different dimensions; some dimensions can be accelerated by spending more money, and some dimensions are locked by autoregressive generation. **

|Dimensions|Can it be parallelized?|Impact on user experience|main bottleneck|
|---|---:|---|---|
|Prefill: handle input prompt|Highly parallelizable|Affects first token latency, especially for long contexts|FLOPS, prefill scheduling, cache hits|
|Decode: Single session output token by token|Not completely parallel in time|Directly affects the output token/s|KV cache reading, HBM bandwidth, scheduling batch|
|Batch: cross-user/cross-sequence parallelism|Can be parallelized|Reduce costs, but may sacrifice single-request latency|batch size, queue, throughput target|
|Expert parallelism: MoE expert distribution|Can be parallelized|Support low-latency operation of large MoE models|all-to-all communications, scale-up networking|
|Pipeline parallelism: cross-layer/cross-rack|Available but limited|Helps the model fit, but decoding may increase latency|Cross-rack hop, pipeline bubble, KV offset|

Therefore, for users, what "fast mode" most likely corresponds to is not "the model suddenly generates answers in parallel along time", but: the vendor allows your request to occupy a more expensive position across user batches, hardware resources, queue priorities, and possibly speculative decoding.

On the contrary, the "slow/batch/saving mode" does not mean that the model becomes dumber, but that the request enters a scheduling area more suitable for maximizing throughput: waiting for more requests, making larger batches, avoiding peak times, and allowing delays, so the cost of a single token decreases.

---

## 12. API prices actually reveal hardware economics

API pricing is not purely commercial arbitrary pricing. It often reveals the cost structure on the server side.

- **Output tokens are usually more expensive than input tokens**: because output decode is token-by-token serial and often memory-bandwidth-bound. Input prefill can be parallelized and the unit token cost can be lower.
- **Long context may increase the price**: Because the KV cache increases with the context length, each decoding step carries more history.
- **cache read is cheap**: Because the duplicate context has already been calculated or stored, reading the cache is more cost-effective than re-prefilling.
- **Fast/Priority is expensive**: because low latency means under-pooling, higher priority, or more hardware resources.
- **Batch/Flex is cheaper**: Because non-real-time tasks give the server more scheduling freedom, the hardware is easier to fill up.

In the interview, Reiner even used public API prices to infer hardware constraints: If prefill is much cheaper than decode, it means that the decode stage is likely to be severely limited by the memory bandwidth; if cache hit is much cheaper, it means that there is a clear economic boundary between cache level and recalculation cost. [^prefill-decode][^cache-transcript]

---

## 13. Practical inspiration for users and product teams

For ordinary advanced users, Fast mode is most suitable for two types of scenarios: first, real-time will really change the workflow, such as on-site debugging, pair programming, and rapid iteration in meetings; second, the output delay itself will cause human context switching, and the opportunity cost of waiting time is higher than the token cost.

But if tasks can be completed asynchronously, such as batch summarization, offline extraction, nightly running evaluation, and batch report generation, fast mode should not be used. You should instead use batch/flex/async to give time to server-side scheduling and trade delay for cost.

For the AI ​​product team, the optimization direction is clearer:

1. **Separate real-time and non-real-time traffic. ** Don't squeeze background tasks into the user interaction queue.
2. **Reuse prompt prefix as much as possible. ** System prompts, tool definitions, long documents, and warehouse summaries are all suitable for caching.
3. **Control context length. ** Long context is not free memory; if it can be summarized, retrieved, and compressed, don’t stuff it in full every time.
4. **Reduce meaningless long output. ** Output token is one of the most expensive parts, especially on strong models.
5. **Design "hot cache" for agents. ** If a long-running agent rereads the same set of tools and history every round, the prefill cost and latency will be repeatedly burned.

The key here is not "never use Fast mode". Instead, Fast mode is probably worth paying for key interactions. Here’s the thing: don’t think of everything as real-time work. A truly mature AI product should have clear latency layering.

---

## 14. Inspiration for model companies and hardware companies

For model companies, model structures are increasingly subject to hardware constraints. MoE, sparse attention, multi-query/grouped-query attention, KV quantization, and speculative decoding seem to be algorithm innovations, but many of them revolve around one issue: how to reduce the data that needs to be moved for each token, especially KV cache and weight reading.

For hardware companies, the competition isn't just about single-chip FLOPS, either. The MatX official website is very direct about its positioning: a high-throughput chip for LLM, training, RL, inference prefill, and inference decode are all target workloads; its page also places special emphasis on weights, KVs, scale-up interconnect, scale-out interconnect and other inference-related constraints. [^matx]

Reiner's own background also explains why he can tell the interview like this: He stated on his personal page that he is now the co-founder and CEO of MatX, and previously worked at Google doing LLM hardware, software efficiency, compilers and chip architecture. [^reiner]

When these people look at the model, they will not just ask "how many parameters and how high is the benchmark", but will ask:

- Where is the weight placed?
- How big is the KV cache per token?
- How many HBMs should be read in one decode step?
- How are MoE experts distributed within the rack?
- Will cross-rack communication ruin latency?
- How big should the batch size be before the weighted reads are evenly distributed?
- Does this model structure fit into the existing scale-up domain?

These questions are determining the speed, price, and availability of AI products.

---

## 15. Ending: What you buy is not “smarter”, but more expensive hardware location

The true meaning of Fast mode can be compressed into one sentence: **The same model, placed in different hardware scheduling positions, will show different speeds and prices. **

The standard mode puts you together with many people, trying to spread the cost of weight reading and hardware idling; the fast mode allows you to wait less, give more priority, and may occupy more parallel bandwidth or more aggressive decoding paths; the batch mode gives up real-time performance in exchange for hardware utilization.

This does not reduce the magic of AI, but makes it more real: today's cutting-edge models are not abstract intelligence floating in the cloud, but an industrial system jointly shaped by HBM, NVLink, rack, queue, batch size, and KV cache.

After understanding this, you won’t feel ridiculous when you see “2.5x faster for 6x price”. It’s not that the model suddenly becomes luxury, it’s that you move from economy to delayed priority seats. The plane doesn't fly 6 times faster, but you buy more space that would otherwise be shared by others.

---

## Data caliber

This article was written around May 20, 2026, and is mainly intended for readers who know a little bit about technology but are not GPU/TPU/ML Infra professionals. The formulas are simplified models used only to explain intuition and do not represent an accurate engineering cost model.

## References

[^dwarkesh-transcript]: Dwarkesh Patel, “Reiner Pope - The math behind how LLMs are trained and served,” full transcript, 2026-04-29. https://www.dwarkesh.com/p/reiner-pope

[^anthropic-fast]: Anthropic Claude API Docs, “Fast mode (beta: research preview).” https://platform.claude.com/docs/en/build-with-claude/fast-mode

[^claude-code-fast]: Claude Code Docs, “Speed up responses with fast mode.” https://code.claude.com/docs/en/fast-mode

[^openai-gpt55]: OpenAI, “Introducing GPT-5.5,” availability and pricing section, 2026-04-23. https://openai.com/index/introducing-gpt-5-5/

[^anthropic-pricing]: Anthropic Claude API Docs, “Pricing,” Fast mode pricing and Batch processing sections. https://platform.claude.com/docs/en/about-claude/pricing

[^anthropic-cache]: Anthropic Claude API Docs, “Prompt caching,” pricing and TTL sections. https://platform.claude.com/docs/en/build-with-claude/prompt-caching

[^nvidia-gb200]: NVIDIA, “GB200 NVL72,” official product page and specs. https://www.nvidia.com/en-us/data-center/gb200-nvl72/

[^scaling-inference]: JAX ML, “How To Scale Your Model,” Part 7: Inference. https://jax-ml.github.io/scaling-book/inference/

[^scaling-llama]: JAX ML, “Serving LLaMA 3-70B on TPUs,” Part 8 of How To Scale Your Model. https://jax-ml.github.io/scaling-book/applied-inference/

[^arxiv-inference]: Reiner Pope et al., “Efficiently Scaling Transformer Inference,” arXiv:2211.05102, 2022. https://arxiv.org/abs/2211.05102

[^matx]: MatX official site, “High-throughput chips for LLMs.” https://matx.com/

[^reiner]: Reiner Pope personal site. https://reiner.org/

[^batch-train]: Dwarkesh/Reiner transcript, batch-size and train analogy discussion. https://www.dwarkesh.com/p/reiner-pope

[^pipeline-kv]: Dwarkesh/Reiner transcript, pipeline parallelism and KV cache discussion. https://www.dwarkesh.com/p/reiner-pope

[^moe-rack]: Dwarkesh/Reiner transcript, MoE-on-rack, expert parallelism, scale-up vs scale-out discussion. https://www.dwarkesh.com/p/reiner-pope

[^pipeline-latency]: Dwarkesh/Reiner transcript, pipeline and cross-rack latency discussion. https://www.dwarkesh.com/p/reiner-pope

[^scaleup-bandwidth]: Dwarkesh/Reiner transcript, scale-up bandwidth and memory-time discussion. https://www.dwarkesh.com/p/reiner-pope

[^prefill-decode]: Dwarkesh/Reiner transcript, API pricing, prefill, decode, and inference cost discussion. https://www.dwarkesh.com/p/reiner-pope

[^cache-transcript]: Dwarkesh/Reiner transcript, cache pricing and memory hierarchy discussion. https://www.dwarkesh.com/p/reiner-pope
