# Ten Seconds of Video in 8.7 Seconds: How MiniMax H3 Beat the Playback Clock

Over the past few days, one sentence has kept appearing: AI can now generate video faster than people can watch it.

The number behind it is genuinely striking. A complete **10.125-second** MP4 with stereo audio was returned **8.678 seconds** after the request was submitted. In principle, the next clip can be ready before the current clip finishes playing.

My first question was simpler: whose 8.7 seconds are we talking about?

Following the sources backward revealed at least three stories being blended together online: fal's **H3 Max**, FastVideo's **FastH3 VSA**, and **FastH3 Dense** served through vLLM-Omni. All three build on MiniMax H3 and all three cross the faster-than-playback line, but they use different models, post-training methods, attention paths, GPUs, and timing boundaries.

Once those paths are separated, the speed jump becomes much easier to understand.

## What did the 8.7-second result actually measure?

The [vLLM-Omni test published on September 1](https://vllm.ai/blog/2026-09-01-minimax-h3-production-serving) used eight NVIDIA B300 GPUs at 1344×768 and 24 FPS. The result contained H.264 video and 32 kHz stereo AAC audio.

Timing began with synchronous request submission and ended when the client had received the complete MP4. The team measured 5-, 10-, and 15-second classes twice each. All six responses were shorter than their media playback duration.

![The official vLLM-Omni FastH3 duration table. Red underlines mark the statement that all six complete-MP4 measurements achieved a client real-time factor no greater than one.](/images/blog/minimax-h3-faster-than-playback/vllm-fasth3-realtime-table-source.png)

*The official vLLM-Omni table. The 10-second request aligned to 10.125 seconds of media, while complete-MP4 response time was 8.678 and 8.710 seconds. The page immediately notes that its presentation clips are not the 1344×768 timing artifacts.*

Here, “real time” has a narrow and useful definition:

> **The complete response takes less time to generate than the complete media takes to play.**

It does not mean the first frame appears immediately, and it does not mean the video streams out while it is being generated. The user still waits for a complete file. Think of a restaurant that puts the next course on the table before you finish the current one. This is not yet a conveyor belt producing later bites while you eat the first.

The vLLM page also includes an important caveat: its raw benchmark bundle is still pending publication. That bundle is supposed to include clean and profiler samples, logs, an environment manifest, media metadata and hashes, and topology evidence. The team has published a detailed experimental contract and results, but outsiders do not yet have the complete raw package needed for independent reproduction.

## Why are there three kinds of “fast” built from one H3?

MiniMax announced H3 on July 31 and opened the H3-Base weights on August 3. The base system can understand text, images, video, and audio together, then generate up to 15 seconds of 24 FPS video with 32 kHz stereo sound. The [official architecture description](https://www.minimax.io/news/minimax-h3-open-source) identifies a 33B-parameter, single-stream H3-Omni-Transformer as the core generator.

Three different acceleration paths later grew from that common base.

![Three MiniMax H3 acceleration paths: fal H3 Max, FastVideo FastH3 VSA, and vLLM-Omni FastH3 Dense.](/images/blog/minimax-h3-faster-than-playback/h3-three-fast-paths-en.svg)

*The conditions matter more than the three headline numbers. When a result says “faster than playback,” first ask which model or adapter it used, then which runtime, and finally which hardware, resolution, warm state, and timing boundary.*

| Path | Main method | Published result | Boundary that must stay separate |
| --- | --- | --- | --- |
| fal H3 Max | Further post-training on H3 plus co-design with fal's inference engine | fal reports a 5-second 768p clip in under 3 seconds of backend inference | Step count, attention path, and kernel details are not fully public; this is not the vLLM 8.7-second test |
| FastVideo FastH3 VSA | Four-step DMD2 distillation, about 90% sparse video attention, and the FastVideo runtime | 15 seconds of video in 12.88 seconds warm E2E on 8×B200 | This uses the dedicated VSA path and cannot be copied onto a dense-runtime result |
| vLLM-Omni FastH3 Dense | Four-step FastH3, dense attention, and complete serving-stack optimization | A 10.125-second complete MP4 in 8.678 seconds on 8×B300 | It did not use VSA, and the raw benchmark bundle is still pending |

H3 Max is particularly easy to confuse with the other two. In [fal's August 27 announcement](https://blog.fal.ai/introducing-h3-max-by-fal/), the company says it introduced substantial new data to improve prompt understanding and visual quality, while letting model development and inference-engine work inform one another. H3 Max was trained and served on GB200 NVL72 systems.

![fal's H3 Max page, with its claim that a five-second video can be generated in under three seconds underlined in red.](/images/blog/minimax-h3-faster-than-playback/fal-h3-max-under-3s-source.png)

*This is fal's public H3 Max claim. It establishes H3 Max as a separate post-trained model and hosted inference stack; its three-second figure should not be presented as a FastH3/vLLM result.*

fal discloses the post-training direction, preference evaluations, and hardware. It says an optimization survived only when quality evaluation remained strong. But it does not publish the same level of detail about step distillation, sparse attention, and serving internals that FastVideo and vLLM provide. H3 Max's speed can be cited as a company-reported result; missing implementation details should not be filled in by guesswork.

## The first big cut: compress 49 “revision rounds” into four

The expensive center of base H3 generation is its DiT, or Diffusion Transformer. It does not turn random noise into finished video in one move. It repeatedly revises the latent representation of both video and audio.

Under the base schedule used by FastH3, the Transformer runs **49 forward passes**. Imagine an animator starting from a rough sketch and revising motion, lighting, sound, and detail again and again. Forty-nine revisions can converge toward a strong result, but every revision sends a long audio-video token sequence through a 33B model.

FastH3 uses [DMD2, Improved Distribution Matching Distillation](https://arxiv.org/abs/2405.14867), to train a student model that needs only four forward passes.

This is more than deleting 45 entries from a schedule. During training, a frozen H3 acts as the teacher, while a learned critic estimates the difference between the student's generated distribution and the teacher's target. The student is exposed to the intermediate states it will actually encounter during few-step inference and learns how to make much larger corrections from them.

In the revision analogy, a normal apprentice watches a teacher change the work line by line across 49 drafts. The distilled student practices a different skill: given this kind of rough draft, which whole class of mistakes should be fixed in the next pass? It learns to skip intermediate versions rather than reproducing every stroke faster.

Mapped back to the model, each “revision” is one DiT forward pass. Reducing the number of passes changes the noise states the model sees at inference, so FastH3 simulates those few-step states during training. Aggressive step reduction can affect motion, stability, and fine detail. That is one reason FastVideo also plans an eight-step model as a possible quality setting.

Going from 49 to four is the largest single cut in this story.

## The second cut: not every video tile needs the same meeting

This layer belongs to FastVideo's own VSA path. **The vLLM 8.7-second result did not use it.**

Video attention is expensive. Once frames are compressed into tokens, each position may examine many other positions. Video also adds a time dimension, so its token count grows much faster than that of one image. Full attention is like putting everyone in a large building into the same meeting: communication cost rises rapidly as attendance grows.

The [VSA, or Video Sparse Attention, paper](https://arxiv.org/abs/2505.13389) first groups tokens into tiles. A lightweight coarse stage locates high-value regions, then fine-grained attention is calculated only within those regions. FastH3's recommended VSA/Data-Free checkpoint retains about 10% of eligible video-to-video tiles, corresponding to roughly 90% sparsity.

The analogy has a limit. VSA is not an arbitrary decision to dismiss nine out of ten attendees. The tile-selection behavior is trained, and a hardware-efficient block-sparse kernel must actually skip the work for the speedup to materialize. In FastH3, video-to-video attention becomes sparse while text and audio stay dense, avoiding the same pruning rule for prompts and sound.

In the [FastVideo team's August 27 benchmark](https://haoailab.com/blogs/fasth3-preview/), eight B200 GPUs generated a 15-second, 1344×768, 24 FPS output in 12.88 seconds warm end-to-end. The boundary includes encoding, denoising, decoding, audio, muxing, and file output, while model load and compilation are outside the measured interval.

## vLLM starts by making base H3 faster without changing the model

To understand vLLM, a list of five optimization names is not enough; the important part is how they connect to the 8.7-second response. vLLM-Omni is more than a faster launcher for FastH3. Before integrating the four-forward student, the team ran a cleaner experiment: **keep the released BF16 weights, dense attention, and all 49 DiT forwards, then change only the serving runtime.**

Both sides use eight B300 GPUs, the same prompt and seed, 50 sigma points, and the same request-to-complete-MP4 timing boundary:

| Runtime | Complete-MP4 client E2E | Peak HBM per rank |
| --- | ---: | ---: |
| Diffusers | 82.239 s | 151.699 GiB |
| vLLM-Omni | 56.917 s | 128.232 GiB |

That is a 30.8% latency reduction, or a 1.445× speedup. The official post calls these lossless system optimizations because they do not depend on fewer sampling steps, quantization, sparse attention, or cache reuse. “Lossless” does not mean bitwise identity: different kernels and floating-point reduction orders can still perturb a diffusion trajectory.

This evidence lane separates two kinds of acceleration. **FastH3 removes 45 DiT forwards. vLLM makes each remaining forward and every surrounding stage move less data, wait less, and repeat less work.** The base-H3 and FastH3 experiments use different prompts, seeds, artifacts, and source revisions, so the official post does not divide one result by the other to claim a combined speedup.

### Layer one: split 58,758 valid tokens across eight GPUs

H3 packs text, audio, and video tokens into one long sequence. In the canonical workload, 58,758 valid tokens occupy a 58,816-position aligned buffer. vLLM passes the valid lengths into TRTLLM_ATTN and removes structural suffix padding, avoiding repeated attention work on invalid positions.

Cross-GPU communication is the larger change. A wasteful design would let every GPU construct the complete embedding and RoPE position rows, then exchange a large hidden state. vLLM constructs only the rows owned by each rank. When ranks must gather information, they exchange a compact 128-channel projection instead of the 5,376-channel hidden state.

Imagine eight editors sharing a very long storyboard. The old workflow photocopies the entire book for everyone and keeps moving full stacks of paper. The new workflow gives each editor only the assigned pages and exchanges the summary required for alignment. Mapped back to the system, Ulysses sequence parallelism divides the long sequence across GPUs; all-to-all exchanges the shards attention needs. Fast Ulysses uses NCCL SymmetricMemory so those shards arrive in the layout attention expects, removing a separate relayout around the exchange.

### Layer two: fuse many small operations into fewer kernels

A DiT forward is not only matrix multiplication. Q/K RMSNorm, RoPE, FP32 modulation, normalization, residual updates, SiLU, and element-wise multiplication surround the large GEMMs. Base H3 repeats those operations through 49 forwards.

If every small operation launches a separate CUDA kernel, intermediate values repeatedly return to HBM and are read again by the next kernel. Each launch looks small, but the cost multiplies across layers, long sequences, and 49 denoising passes.

vLLM fuses Q/K RMSNorm with RoPE, combines modulation, normalization, and residual work, and replaces separate SiLU and multiply launches with fused SwiGLU. The mathematics is still there. The improvement comes from doing consecutive work in one kernel, with fewer launches and fewer HBM round trips—more like finishing several preparation steps on one work surface instead of carrying the ingredients away between each step.

### Layer three: keep eight GPUs useful after denoising

Once denoising finishes, separate video and audio VAEs decode their latents. Those two decoders can run independently. The video decoder is also split into tiles and distributed across eight GPUs with PP8 patch parallelism.

With 49 DiT forwards, VAE cost was easy to overlook. Once FastH3 shortens the main loop to four, decoding becomes a visible one-second-scale stage. vLLM also fuses normalization, RoPE, SwiGLU, and scaled residual operations inside the VAE path, while keeping eager fallbacks for layouts the fast path does not support.

### Layer four: convert hundreds of frames once before they leave the GPU

Model completion is not client completion. The decoded GPU tensor begins as FP32 BCTHW—four bytes per value in batch, channel, time, height, width order. vLLM converts it once on the GPU into contiguous uint8 BTHWC. Moving from four-byte FP32 values to one-byte uint8 values reduces the video payload by 75% before it crosses the device boundary.

Pinned D2H memory moves that compact payload to the host, and worker-to-engine IPC passes it into the encoding process. Direct-planar encoding, a persistent parallel converter, and support for transported strided RGB planes then feed H.264 without constructing another full interleaved-RGB buffer.

The key is not a smarter codec. It is refusing to copy and relayout the same hundreds of frames several times just to satisfy adjacent components. Once model inference enters the seconds range, ordinary data movement becomes as important as the model kernel.

![The five-stage vLLM-Omni hot path from request to complete MP4: encoder, four DiT forwards, parallel VAEs, transport, and MP4 construction.](/images/blog/minimax-h3-faster-than-playback/vllm-h3-serving-pipeline-en.svg)

*Stage timings come from a separate profiler request. The 8.678 / 8.710-second latency claim comes from clean requests without profiler interference. They describe the same configuration through different measurements; clean E2E must not be added to the stage values.*

### FastH3 is not an ordinary request-switchable LoRA

The FastH3 artifact contains low-rank factors, full-rank deltas, and replacement weights. A normal LoRA layer cannot represent the complete change. vLLM therefore fuses the artifact into H3 while weights stream in, then shards the resulting student across GPUs.

That makes FastH3 a dedicated four-forward service rather than a sidecar that can be toggled for each request. It also cannot accept another request-time LoRA. In production, base H3, Turbo, and FastH3 are better treated as separate services. How the student is loaded into the runtime is part of the vLLM method, not merely deployment plumbing.

### Where the 8.7 seconds go

In the instrumented ten-second path, the encoder takes 0.052 seconds; four DiT forwards take 5.532 seconds; the video and audio VAEs take 1.247 seconds together; derived transport takes about 0.881 seconds; and CPU MP4 work takes about 0.868 seconds. Profiled E2E is 8.629 seconds. The public latency claim comes from two clean requests: 8.678 and 8.710 seconds.

This is why the serving analogy matters. With only four DiT forwards, VAE decode, transport, and MP4 construction total roughly three seconds. vLLM's next proposal overlaps chunked VAE decode, D2H/IPC, and encoding so one stage can begin before the previous stage finishes completely. The cited 0.87- and 1.75-second ceilings are optimistic estimates for the B300 profile, not gains already included in the 8.678-second result.

### Other vLLM features are outside this 8.7-second profile

- Distributed Layerwise Offload keeps a bounded layer window in HBM and prefetches the rest from host memory. It solves model fit, but its current weight path is incompatible with FastH3 load-time fusion.
- A disaggregated encoder can move the roughly 51.5 GB BF16 Qwen3-VL encoder into an independent stage with separate GPUs, queues, replicas, and prefix cache. That composition is not yet qualified with FastH3.
- In a separate base-H3 experiment, Online FP8 reduces peak HBM from 87.16 to 53.27 GiB per rank and lowers stage time by 5.3%. It is not used in the 8.7-second result.
- SAGE, Skip-Softmax, and Cache-DiT further change precision, attention, or cross-step reuse. They require separate quality-speed qualification and are not mixed into this dense FastH3 profile.

The measured configuration is therefore **Dense/Data-Free FastH3 on one explicitly bounded vLLM hot path**. It does not quietly stack VSA, quantization, cache policies, layer offload, or encoder disaggregation. That boundary makes the result more useful: we can see what the four-forward student contributes and what systems engineering contributes around it.

## Watch one output, then notice what it cannot prove

Below is the 10-second presentation sample supplied in the official vLLM article. The file contains 1280×736 H.264 video at 24 FPS and 32 kHz stereo AAC audio, with a media duration of 10.144 seconds.

<video controls preload="metadata" playsinline>
  <source src="/images/blog/minimax-h3-faster-than-playback/fast-h3-10s-representative.mp4" type="video/mp4" />
  Your browser does not support video playback.
</video>

*Source: the official vLLM-Omni FastH3 article. The authors explicitly identify this as a presentation sample, not the 1344×768 artifact behind the 8.678-second timing claim. It is included to show the current four-step FastH3 output, not to prove the benchmark.*

The clip helps prevent a common mistake: treating faster file production as proof that quality is unchanged.

vLLM reports byte-identical output across repeated same-seed FastH3 runs, expected media structure and frame rate, nonzero audio-video signal, and a prompt-adherence review. It has not yet published a matched, multi-seed base-H3 versus FastH3 quality comparison, and it does not claim parity.

FastVideo also labels the four-step release Preview v1. Better motion, an eight-step option, first/last-frame conditioning, and full multimodal reference support remain future work. Crossing the playback line does not automatically solve character stability, long-shot logic, cross-clip continuity, or aesthetic selection.

## Can this really become an endless AI livestream?

The direct implication of faster-than-playback generation is that a system can play one clip while preparing the next.

If every ten seconds of content arrives in roughly 8.7 seconds, each segment creates about 1.3 seconds of theoretical buffer. Continuous delivery becomes possible as long as latency variance, queueing, network cost, and retries do not consume that margin.

A real interactive stream still has more work to do:

- The system must decide what happens next from viewer input, world state, and the previous clip.
- Characters, camera, sound, and spatial relationships must remain continuous across separate generations.
- Moderation and safety policy cannot be slower than generation.
- A failed or low-quality segment needs a fallback clip, retry, or downgrade path.
- If a viewer changes the story immediately, waiting 8.7 seconds for a complete file can still feel slow.

“Complete-response throughput faster than playback” is therefore the more accurate description today. It opens new system designs for continuous channels, automatic ad variants, game cinematics, personalized feeds, and high-volume creative selection. It is not yet a mature, zero-wait, endless video world.

For creators, the nearer-term change may be iteration rather than livestreaming. When a generation takes minutes, people wait for the model. When it takes seconds, a workflow can propose several candidates, automatically reject structurally broken shots, and reserve human attention for the few clips worth refining. Speed starts to change how the model is used, not merely the length of its progress bar.

## Five boundaries the headline tends to hide

First, the 8.7-second result uses **eight B300 GPUs**, while FastVideo's 12.88-second result uses **eight B200 GPUs**. This is not an ordinary desktop experience. FastH3 weights can move to other hardware, but every GPU, kernel, and memory strategy needs a new measurement.

Second, both test families exclude model loading, compilation, and the first full warmup. They describe warm latency, not cold start.

Third, public FastH3 Preview v1 mainly covers text-to-audio-video generation. Base H3 also supports first/last frames and multimodal references; the few-step student has not inherited every entry point yet.

Fourth, MiniMax calls H3 open source, but **open weights under the MiniMax H3 Community License** is the more precise description. H3-Context-IR and 2K regeneration remain hosted modules, so the complete official 2K system is not all downloadable. The license is also not a familiar permissive Apache- or MIT-style license.

Fifth, the quality evidence differs across the three paths. fal has internal and third-party preference boards, FastVideo has validation samples and ablations, and vLLM has media-structure and prompt-adherence checks. None replaces a large, same-prompt, same-seed, same-hardware, same-resolution quality-versus-speed study.

## What I will watch next

The useful takeaway is not a slogan about AI video outrunning human viewing.

The more concrete shift is that open weights let several teams modify the model and the serving system at once. FastVideo compresses 49 forwards into four and trains sparse attention. vLLM-Omni brings communication, VAE decode, transport, and MP4 construction into the same performance budget. fal shows that post-training and a hosted inference engine can be designed together from the start.

All three paths point toward the same engineering change: video generation is moving from a queued offline job to a real-time systems problem.

I want to see three pieces of evidence next: publication of vLLM's raw benchmark bundle, a matched multi-seed quality comparison between FastH3 and base H3, and cold-start, continuous-request, and recovery measurements on more common single-GPU or consumer hardware.

Those results will tell us whether “faster than playback” remains a beautiful curve on expensive hardware or becomes a foundational capability that changes video products.

---

**References**

- [vLLM-Omni: MiniMax H3 on vLLM-Omni: From System-Wide Optimization to Real-Time Serving with FastVideo's FastH3](https://vllm.ai/blog/2026-09-01-minimax-h3-production-serving), September 1, 2026. Eight-B300 complete-MP4 measurements, system optimization, and evidence boundaries.
- [Official vLLM demo post](https://x.com/vllm_project/status/2094849929487552663). Public entry point for the 10.1-second media generated in 8.7 seconds.
- [FastVideo: FastH3 Preview v1](https://haoailab.com/blogs/fasth3-preview/), August 27, 2026. Four-step DMD2, the VSA path, eight-B200 measurements, and published limitations.
- [FastH3 four-step adapter model card](https://huggingface.co/FastVideo/FastVideo-FastH3-4-step-Preview-v1-LoRA). Recommended and ablation adapters, VSA backend requirements, and license.
- [FastVideo on GitHub](https://github.com/hao-ai-lab/FastVideo). Training and inference framework plus current hardware coverage.
- [MiniMax: Introducing H3](https://www.minimax.io/blog/minimax-h3), July 31, 2026. H3 design, VAE, Omni Transformer, and 2K regeneration.
- [MiniMax: H3 open-weight release and architecture](https://www.minimax.io/news/minimax-h3-open-source), August 3, 2026. The 33B architecture, module availability, output specifications, and Community License.
- [MiniMax API: Video Generation](https://platform.minimax.io/docs/guides/video-generation). Official H3 and H3 Max entry points, resolutions, durations, and supported modes.
- [fal: Introducing H3 Max](https://blog.fal.ai/introducing-h3-max-by-fal/), August 27, 2026. H3 Max post-training, GB200 NVL72, speed, and preference-evaluation boundary.
- [DMD2: Improved Distribution Matching Distillation for Fast Image Synthesis](https://arxiv.org/abs/2405.14867). Method behind few-step distribution-matching distillation.
- [VSA: Faster Video Diffusion with Trainable Sparse Attention](https://arxiv.org/abs/2505.13389). Method behind trainable video sparse attention.

**Chinese and video explainers**

- [closerAI: A first look at FastVideo MiniMax FastH3](https://www.bilibili.com/video/BV12qt86qEXb/), August 31, 2026. A ComfyUI-oriented workflow for fast generation and selection.
- [AIwood: What does maximum speed cost?](https://www.bilibili.com/video/BV1GG4m69ET7/), August 29, 2026. A local VSA test focused on the quality tradeoff.
- [Benji's AI Playground: MiniMax H3 Just Got Fast](https://www.youtube.com/watch?v=Y9J-dXJhz-M), September 1, 2026. FastH3 and ComfyUI demonstration.
- [fal: H3 Max is INSANELY FAST!](https://www.youtube.com/watch?v=US3fwoWS3eo), August 27, 2026. Official H3 Max release explainer.
- [ComfyUI Wiki: FastH3 Preview v1](https://comfyui-wiki.com/zh/news/2026-08-28-fasth3-preview), August 28, 2026. Chinese parameter, version, and workflow notes.
