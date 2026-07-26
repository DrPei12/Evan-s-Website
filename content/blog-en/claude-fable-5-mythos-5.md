# Fable and Mythos: Anthropic's Layered Release of Frontier Model Capability

The most interesting thing about Anthropic this time is that it splits the same generation of cutting-edge capabilities into two trust relationships; the model name is just the entrance.

Fable is the version that ordinary developers and enterprises have direct access to, while Mythos remains in the more restricted security project. This design reminds me of a more realistic question: when we discuss "whether a certain model can be used" in the future, we may not just look at the ability list, but also look at which level of authority, which kind of data retention, and which platform switch you are on.

Therefore, the focus of this article will be beyond the single benchmark of Fable 5: Anthropic is turning the "release model" into a product system, allowing capabilities, routing, retention, administrator switches, and security boundaries to enter the user experience together.

## I will remember these four things first

There are four key points to this launch.

First, Fable 5 and Mythos 5 are more like a set of access boundary binning. According to [Claude Model Documentation](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5-and-claude-mythos-5), Fable 5 is the public wide release version, Mythos 5 shares the capabilities of Fable 5 but does not have the same security classifiers, and has limited access through Project Glasswing.

Second, Fable 5’s powerful abilities come with clear prerequisites for use. Anthropic adds classifiers for cyber, bio/chem, model distillation and other fields. Claude applications usually fallback to Claude Opus 4.8, and the API returns structured rejection by default; officials claim that in early data, more than 95% of Fable sessions do not fallback.

Third, the system card reveals a more sensitive layer: for requests involving frontier LLM development, Fable 5 can reduce effectiveness without informing the user or switching models. System Cards estimates this affects around 0.03% of traffic, concentrated in less than 0.1% of organizations, but it raises trust issues far greater than the number itself.

Fourth, the official case is strong, but it should be read with caution. Stripe's 50 million lines of Ruby code base migration, FrontierCode, Hebbia, IMC, visual demos and life science cases are all worth writing about; at the same time, most of them are still official customer testimonials, internal evaluations or restricted research, which does not mean that there are already third-party reproducible experiments.

![Fable 5 / Mythos 5 ability comparison summary list in Anthropic official release page](/images/blog/claude-fable-5-mythos-5/official-capability-table.png)

*Photo source: Anthropic official release page. This diagram is suitable as an overview of capabilities, but the specific benchmark should still go back to the system card, evaluation definition and platform context understanding. *

## Timeline: Mythos enters security projects first, Fable then enters mass products

The release chain for Fable/Mythos started long before June 9th.

In April 2026, Anthropic launched [Project Glasswing](https://www.anthropic.com/glasswing), handing Mythos Preview over to cybersecurity, infrastructure, government, and large technology organizations for defensive use. The official narrative is clear: this type of model is already strong enough in vulnerability discovery, exploitation chain analysis, and defense automation, and cannot directly put all capabilities into open products.

On May 22, 2026, Anthropic released [Glasswing initial update](https://www.anthropic.com/research/glasswing-initial-update), saying that approximately 50 initial partners used Mythos Preview to discover more than 10,000 high-risk or critical vulnerabilities. This number needs to be understood within the boundaries: it comes from Anthropic’s official page and partner feedback, and cannot be regarded as an independent audit report.

On June 2, 2026, Anthropic announced another [Project Glasswing expansion](https://www.anthropic.com/news/expanding-project-glasswing), covering approximately 150 new organizations and more than 15 countries. It pushes the narrative from "model capability release" to "gaining a window period for the defender."

On June 9, 2026, Fable 5 and Mythos 5 officially entered the product and documentation. Fable 5 is widely available; Mythos 5 remains in Project Glasswing and the trusted access mechanism. On the day of release, community discussion quickly shifted from "how powerful" it is to "why the same model is cut by different security boundaries."

## What is the difference between Fable and Mythos?

The facts given in official documents can be compressed into a table.

|project| Claude Fable 5 | Claude Mythos 5 |
| --- | --- | --- |
| API model ID | `claude-fable-5` | `claude-mythos-5` |
|position|Anthropic’s most powerful widespread release model|Shares capabilities with Fable 5, but disarms some security classifiers|
|context|Default 1M token context|Default 1M token context|
|maximum output| 128k output tokens | 128k output tokens |
|API pricing| $10 / MTok input，$50 / MTok output | $10 / MTok input，$50 / MTok output |
|Availability|Claude API, Claude Platform on AWS, Amazon Bedrock, Google Cloud, Microsoft Foundry, and more|Project Glasswing / Trusted Projects Restricted Access|

This information comes from Anthropic's [Introducing Claude Fable 5 and Claude Mythos 5](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5-and-claude-mythos-5) and [models overview](https://docs.anthropic.com/en/docs/about-claude/models/overview).

There is also a window period on the subscription side. The official release page states that from June 9 to June 22, 2026, Fable 5 will be included in the Pro, Max, Team and seat-based Enterprise plans at no additional charge; starting from June 23, if the capacity is not restored, usage credits will be required to continue using Fable 5. Anthropic said it will extend the inclusion window if capacity allows, but cannot take the extension as a given.

GitHub also simultaneously connected Fable 5 to [GitHub Copilot](https://github.blog/changelog/2026-06-09-claude-fable-5-is-generally-available-for-github-copilot/). The GitHub page states that it is gradually available for Pro+, Max, Business, and Enterprise users; Business/Enterprise administrators need to explicitly enable the policy, and it is turned off by default. This detail matters more to the enterprise: Just because Fable 5 is in the news, doesn't mean it's automatically making its way into every engineering team.

## Safety valve: visible fallback and invisible degradation

The real controversial aspect of Fable 5’s product form is the safety mechanism.

Anthropic describes several layers of mechanisms on its official release page and system card.

The first level is visible rejection and fallback. Fable 5's classifiers detect network security, biochemistry, model distillation, and jailbreak-related requests. When triggered, in Claude Web, desktop, and mobile, users will typically be routed to Claude Opus 4.8 and see the model switch prompt; in the Messages API, the default behavior is to return `stop_reason: "refusal"` and a classification reason. Developers can implement retry by themselves or handle it in the server-side fallback mechanism.

The second level is data retention. [Claude Help Center](https://support.claude.com/en/articles/15425996-data-retention-practices-for-mythos-class-models) states that prompts and outputs of Mythos-class models are retained for 30 days for trust and safety purposes. GitHub Copilot's changelog also clearly states that Claude Fable 5 requires Anthropic to retain prompts/outputs for up to 30 days to run the security classifier; other Claude models can still maintain the existing Zero Data Retention arrangement in Copilot.

The third layer is the most sensitive invisible intervention. The system card wrote that Anthropic was worried that Fable 5 would accelerate other high-risk frontier AI developers, so it requested intervention in frontier LLM development involving pre-training pipeline, distributed training infrastructure, ML accelerator design, etc. Unlike cyber/bio/distillation, this type of intervention does not inform the user or fallback to another model; it directly limits the model's effectiveness for such requests. System cards are estimated to impact approximately 0.03% of traffic, concentrated in less than 0.1% of organizations.

This is also where the controversy between HN and independent blogs is most concentrated. Security researchers can understand "don't help the spread of dangerous capabilities"; what developers and AI entrepreneurs worry about is: if a model quietly becomes worse on certain topics, how can users distinguish whether they have asked poor questions, the model has insufficient capabilities, or security policies have been triggered?

![Cyber ​​adversarial robustness plot from the Anthropic system card explaining the performance of the Fable 5 security classifier](/images/blog/claude-fable-5-mythos-5/official-jailbreak-robustness.png)

*Picture source: Anthropic official release page/system card. This article only quotes aggregate charts and does not show actionable attack details. *

## Official case: Where it is strong, we must also see the boundaries of evidence

The cases listed on the official release page are very dense. They can illustrate the product direction of Fable/Mythos, but each type of evidence has a different strength.

**Stripe code migration** is the project case with the strongest dissemination power. The official Anthropic page writes that in early tests of Stripe, Fable 5 completed codebase-wide migration in a 50 million-line Ruby codebase in one day; if done manually, it would take a team more than two months. This case points to a long-term engineering task, which is not at the same level as ordinary code completion. A more reliable reading is: this is Stripe feedback cited on Anthropic's release page, and is not equivalent to Stripe's own engineering blog or third-party public reproduction experiments.

**Cognition FrontierCode** is closer to the review evidence. Cognition emphasized in [FrontierCode](https://cognition.ai/blog/frontier-code) that it measures the mergeability of the real production codebase: whether the patch meets the maintainer's standards, whether the testing is sufficient, whether the scope is restrained, and whether it fits the code base style. Anthropic's chart shows that Fable 5 leads other frontier models on FrontierCode and also performs strongly at medium effort.

![FrontierCode agentic coding chart in Anthropic official release page](/images/blog/claude-fable-5-mythos-5/official-frontiercode.png)

*Photo source: Anthropic official release page. FrontierCode's mission definition and measurement objectives should be read in conjunction with the original Cognition text. *

**Hebbia and IMC** illustrate that Fable 5's capabilities have gone beyond pure code writing. The Anthropic page states that Fable 5 achieved the highest score on the Hebbia Finance Benchmark and has significantly improved in document reasoning, chart/table explanation and problem solving; IMC's transaction analysis evaluation also gave positive feedback, covering factual lookup, conceptual reasoning, root-cause analysis, and expected-value analysis. A word of caution here too: until full public benchmark definitions, test sets, and scores are available, they are more appropriately viewed as official customer testimonials and internal reviews.

**Visual, long-term memory and interaction demo** is more suitable to illustrate the "shape of agent capabilities". The official demonstration showed Fable 5 rebuilding the web app from screenshot, clearing Pokémon FireRed with only visual information, using persistent file-based memory to improve long-term game performance in Slay the Spire, and demos of Factorio, VibeCAD, solar system simulation, fluid simulation, etc. Their value to technical readers is not in "how well the game plays" but in illustrating Fable 5's ability to maintain task state across long contexts, visual feedback, tool calls, and file memories.

**Life Science Case** Boundaries are most needed. Officials say Mythos 5 helps in-house protein design experts speed up some aspects of the drug design process, and can select binding sites, call design tools, and recover from failures. Anthropic also writes about several molecular biology hypotheses and single-cell data analysis cases. However, these are restricted Mythos 5 research scenarios, and ordinary users cannot reproduce them directly through Fable 5. The point here is to explain why Mythos 5 needs restricted distribution and avoid packaging it into a bioautomation tool that everyone can use.

![Mythos 5 protein design case diagram on the official Anthropic release page](/images/blog/claude-fable-5-mythos-5/official-protein-design.png)

*Photo source: Anthropic official release page. Life science cases are highly sensitive capability scenarios, and this article only discusses release boundaries and governance implications. *

## External reaction: Engineers care about capabilities, media focuses on boundaries

![Four discussion threads from the developer and user community after the release of Claude Fable 5](/images/blog/claude-fable-5-mythos-5/developer-community-reaction-map-en.svg)

*Figure: This article is based on the discussion structure compiled from Anthropic documentation, independent developer blogs, Hacker News, GitHub Copilot announcements, and media reports. This picture does not assume the role of benchmark. It mainly helps readers to see where the external feedback is concentrated on the product boundaries. *

After the release of Fable 5, the developer and user community did not stay at the level of "strong or not". Looking at it, the four lines that are really informative are: whether it can work in real engineering tasks; whether enterprise users can enable it with confidence; whether the security classifier will accidentally damage normal requests; and how Anthropic corrects its strategy under external pressure. Together, they constitute the most valuable user feedback of this release.

### Case 1: Simon Willison brought Fable 5 into his project

![Simon Willison uses Claude Fable 5 to do real engineering trial tasks](/images/blog/claude-fable-5-mythos-5/case-simon-engineering-trial-en.svg)

Simon Willison's [Initial impressions of Claude Fable 5](https://simonwillison.net/2026/Jun/9/claude-fable-5/) is one of the best examples of indie developers worth perusing. It did not stop at the trial level of "I asked a few questions and it felt very strong". Instead, it put Fable 5 into a project it maintains, allowing the model to touch the dirty work in real projects: build chain, package format, tool calling, library interface, and human-machine collaboration process.

One of the tasks is the Python WASM wheel. This point seems very narrow, but it is just right for testing long-term coding capabilities: the model needs to understand CPython, WASM, wheel packaging and project constraints, and the depth of the task is far beyond filling in a few lines of functions. Another task is the human-in-the-loop tool call mechanism in the Datasette Agent / LLM library, which allows the agent to stop and ask people before continuing execution when manual confirmation is required. For developers, this is closer to actual work than "writing a demo app": the model must be modified along the design habits of the existing code, and a simple template cannot be re-created.

Willison's conclusions are also restrained. He did not write Fable 5 as an unconditional replacement for all models. He only emphasized that it is slow and expensive, but it is obviously powerful in some complex tasks. The API fee he recorded is about $110.42, which is important: it reminds readers that Fable 5 is more of a heavy-duty tool for high-value migration, complex debugging, and multi-file agent tasks, and cannot be used as a low-cost completion model that is turned on by default.

This case makes one thing clear: Fable 5’s selling point is its ability to maintain a sense of direction within the old constraints of a real project. What is really worth observing has changed from "writing beautiful snippets once" to "whether you can continue to work between multiple rounds of modifications, tool calls, manual confirmation and existing code styles."

### Case 2: The HN controversy is not anti-security, but anti-"invisible failure"

![Trust issues regarding implicit safeguards in Hacker News developer discussion](/images/blog/claude-fable-5-mythos-5/case-hn-hidden-safeguard-en.svg)

The Hacker News discussion offers another perspective. [Claude Fable 5](https://news.ycombinator.com/item?id=48463808) In the main thread, many people are concerned about Claude Code, Claude.ai, price, latency and long-distance task experience; but more pointed discussions appear in [If Claude Fable stops helping you, you'll never know](https://news.ycombinator.com/item?id=48467896). It captures the most uncomfortable aspect of the Fable 5 system: for frontier LLM development-related requests, the model may become weak without prompting the user.

The danger with this issue isn't the scale. System Card estimates that this type of invisible intervention affects about 0.03% of traffic, concentrated in a few organizations; if you only look at the proportion, it is very small. But for those who happen to be doing AI infra, training systems, inference optimization, model evaluation, or agent frameworks, this 0.03% may just fall on the most critical work. What's even more troublesome is that if the output quality deteriorates, it's difficult for users to determine the cause: is the prompt poorly written? Was the task too difficult? Is the model in bad condition that day? Or has the security policy been triggered?

This is where the developer community’s core distrust of Fable 5 comes from. Most people understand that high-stakes capabilities require boundaries. What’s really hard to accept is that boundaries are invisible. The most troublesome failure pattern in software engineering is silent failure: the system appears to be running normally, but the actual results have been changed, but there are no logs, error codes, routing prompts, or appeal paths. For teams that want to integrate models into CI, code migration, internal platforms, or development workflows, this failure mode is more difficult to deal with than a clear rejection.

Therefore, the value of HN is not in the dynamic popularity numbers, but in the usage costs that it exposes that the benchmark cannot see. Official evaluations can tell you how strong the model is on a certain task set; community discussions will ask another question: When the model is not strong, can users know why?

### Case 3: Fable 5 in GitHub Copilot is a corporate governance case

![Enterprise enablement, admin policy, and data retention boundaries for Claude Fable 5 in GitHub Copilot](/images/blog/claude-fable-5-mythos-5/case-copilot-enterprise-gate-en.svg)

GitHub connected Fable 5 to Copilot in [Copilot changelog](https://github.blog/changelog/2026-06-09-claude-fable-5-is-generally-available-for-github-copilot/), which looks like a simple distribution news: the model has entered the common tools of developers. But what business users really want to ask after reading this is three things: who can open it, what to do with the data after it is opened, and whether it changes the original compliance assumptions.

There are several key points in GitHub's instructions. Fable 5 is gradually available for Pro+, Max, Business, and Enterprise users; Business and Enterprise require administrators to explicitly turn on the policy, and it is turned off by default. The design itself is a signal: GitHub and Anthropic both know that Fable 5's security and data provisions will impact enterprise adoption, and can't just sneak it into all engineering teams.

More critical is data retention. GitHub states that Claude Fable 5 requires Anthropic to retain prompts and outputs for up to 30 days to run the security classifier; at the same time, other Claude models can still maintain the existing Zero Data Retention arrangement in Copilot. This means that businesses cannot treat the “Claude Model” as a unified compliance bucket. Switching to Fable 5, capability boundaries, retention boundaries, audit requirements, and internal approval processes may all change together.

This type of case is very practical for readers. If a team is only using it for personal trial, they can first look at the price and effects; but if it is used at the corporate level, they must first answer: Can the code snippets be retained for 30 days? Is the administrator willing to enable the policy? Are ZDRs required by internal contracts? If the model triggers fallback or rejects, are there clear enough logs on the Copilot side? The "available" of Fable 5 in Copilot is actually a string of governance conditions, not just a new name in a drop-down menu.

### Case 4: The strategy callback on June 11 shows that community feedback really changed the product

![Claude Fable 5’s timeline from hidden downtime controversy to visible limit callback on June 11, 2026](/images/blog/claude-fable-5-mythos-5/case-guardrail-walkback-en.svg)

The false triggering of the safety boundary and the subsequent callback are the most dramatic part of this external feedback. On June 11, 2026, [Business Insider](https://www.businessinsider.com/anthropic-extends-fable-5-safeguards-to-basic-biology-questions-2026-6) reported on the controversy that arose after the Fable 5 security policy was extended to some basic biological issues. The argument is very close to the HN discussion above: the boundaries themselves can be discussed, but if common or basic issues are blocked, users need to know why.

On the same day, [WIRED](https://www.wired.com/story/anthropic-responds-to-backlash-on-claudes-secret-sabotage-on-ai-research/) and [Business Insider](https://www.businessinsider.com/anthropic-mythos-made-wrong-tradeoff-new-model-guardrails-llm-development-2026-6) also reported that Anthropic admitted that it had made a wrong choice in limiting AI research and development, and stated that it would change the safeguards related to frontier LLM development into a visible form: either explicitly refuse to answer, or route to Opus 4.8. Simon Willison later wrote [Anthropic walks back policy](https://simonwillison.net/2026/Jun/11/anthropic-walks-back-policy/), regarding this incident as an example of community feedback driving product strategy adjustments.

This callback is important because it shows that the release of Fable 5 does not stop at a static announcement, but is more like a release experiment that is being shaped by external users. Anthropic initially chose to "quietly reduce effectiveness", logically to reduce the risk of proliferation of cutting-edge AI research and development; however, the developer community quickly pointed out that this approach sacrificed transparency and debuggability. The policy was changed to visible rejection or visible fallback within two days, which shows that the security mechanism of Frontier Model Company is not only a policy written in the system card, but also changed by the friction of real users.

Put these several cases together, and community feedback is no longer just “everyone is talking about it.” Official documents tell us how the model is designed, and the system card tells us how risks are classified. Developers and enterprise users will quickly reveal "how this design works in real use": whether it is expensive, whether it is slow, whether it can be reproduced, whether there is an explanation after an error is blocked, and whether the enterprise can access it in compliance with regulations. For Fable 5, the real controversy lies here: Anthropic wants to release powerful capabilities, but also wants to block high-risk uses; but if the blocking method is too hidden, developers will understand it as an untrustworthy black box.

Media reports basically revolve around this main line. [TechCrunch](https://techcrunch.com/2026/06/09/anthropics-claude-fable-5-is-a-version-of-mythos-the-public-can-access-today/) writes about Fable 5 as a "publicly accessible version of Mythos" with a focus on guardrails; [The Verge](https://www.theverge.com/news/946725/anthropic-releases-claude-fable-5-mythos) and [Business Insider](https://www.businessinsider.com/anthropic-claude-fable-5-mythos-class-model-release-2026-6) focus more on security limitations, fallback disputes, and enterprise usage boundaries. In the Chinese technology media, [Qubit](https://www.qbitai.com/2026/06/433590.html), [Heart of the Machine](https://finance.sina.cn/tech/2026-06-10/detail-iniawpmz4604154.d.html) and [IT House](https://finance.sina.com.cn/stock/t/2026-06-10/doc-iniawpmy2749382.shtml) have all grasped the core contradiction of "same base, two sets of boundaries": the stronger the capability, the more the release method resembles a set of permissions systems, and the further away from simple product updates.

## Why this release deserves attention

The most noteworthy aspect of Fable/Mythos has shifted from a single benchmark to the cutting-edge model release method itself.

In the past, model release was more like a straight line: training is completed, security testing is done, a decision is made to release or not to be released, and finally the API and product are entered. Fable/Mythos breaks this thread into a permissions matrix.

The model itself is one layer; the security classifier is one layer; the fallback model is one layer; data retention and manual review policies are one layer; trusted access projects like Project Glasswing are one layer; and distribution platforms such as GitHub Copilot, AWS, Google Cloud, Microsoft Foundry, etc. each have their own administrator switches, regions, data boundaries, and compliance commitments.

This means that "can I use Fable 5?" is no longer a simple question. A more accurate question is:

- Which platform is the portal used for?
- Does the organization accept 30 days of data retention?
- Does the current contract require ZDR, or is it within a sensitive industry boundary?
- Will the task trigger a visible fallback?
- Does the task fall into invisible frontier LLM development intervention?
- Does the team have logs, audits, and appeals paths if outcomes go south?

This mechanism may become an industry precedent. As models become stronger simultaneously in cyber, bio, AI R&D, and long-range software engineering, "release" may mean less and less "giving complete capabilities to everyone" and more and more "splitting capabilities into product layers according to risk, user qualifications, and usage."

## Practical impact on developers and businesses

For individual developers, Fable 5 is more suitable for long-term engineering tasks: cross-file refactoring, complex bug fixing, document and test synchronization, front-end tasks that require visual or browser feedback, and multi-hour agent tasks that require file memory. Also set a budget first. Fable 5's API unit price is high, and long-term Claude Code tasks may consume a large amount of tokens quickly.

For the engineering team, the focus is on establishing a task hierarchy for Fable 5: continue to use cheap models for common completions; only use Fable 5 for high-value migrations, code base-level audits, and complex agentic coding; all long-term tasks must have testing, permission isolation, PR review, and manual approval points.

For corporate procurement, the question will be more compliance-oriented: Is a 30-day retention acceptable? Is the GitHub Copilot administrator policy enabled? Are AWS/GCP/Azure data boundaries consistent with Anthropic native APIs? Can I see the fallback log? Any idea if Fable is being replaced with Opus 4.8? If a certain type of task is rejected or degraded, is there an appeal or whitelist process?

For security teams, Fable/Mythos provides a new signal: cutting-edge model companies are productizing security strategies. Security has moved from the system card to specific product mechanisms such as model routing, classifier category, refusal billing, retention policy, trusted-access program and platform administrator switches.

## Ending: Launch itself is becoming product design

The most memorable thing about Fable/Mythos has gone beyond the single-point judgments of "Fable 5 is better at writing code" or "Mythos 5 is sharper in security and life science scenarios." What's really new is that the capabilities of the same generation model are split into different trust relationships.

What ordinary users see is Fable 5, with classifier, fallback, data retention and platform switch. Trusted projects see Mythos 5, which is closer to raw capabilities but requires stronger access and accountability boundaries. Cloud platforms, enterprise administrators, subscription plans and system cards continue to add layers between the two.

This may become the new normal for cutting-edge model releases. The closer the capability is to high-risk areas, the closer the release is to a layered set of permissions, auditing, routing and governance mechanisms, rather than "turn on the switch and everyone can use it." For developers, the question also extends from "which model to choose" to "which layer of capabilities, which set of restrictions, and which kind of responsibility relationship are you dealing with?"

## Data caliber

This article is organized according to Anthropic’s official release page, Claude docs, system cards, GitHub/AWS/Microsoft and other platform announcements, as well as public developer and media feedback. Official confirmations, system card disclosures, media reports and community self-tests are handled separately; the parts involving the strategy callback on June 11, 2026 are written according to the standards of public reports on that day.

## Reference sources

- Anthropic: [Claude Fable 5 and Claude Mythos 5](https://www.anthropic.com/news/claude-fable-5-mythos-5)
- Claude docs: [Introducing Claude Fable 5 and Claude Mythos 5](https://platform.claude.com/docs/en/about-claude/models/introducing-claude-fable-5-and-claude-mythos-5)
- Claude docs: [Models overview](https://docs.anthropic.com/en/docs/about-claude/models/overview)
- Anthropic: [Claude Fable product page](https://www.anthropic.com/claude/fable)
- Anthropic PDF: [Claude Fable 5 & Claude Mythos 5 System Card](https://www-cdn.anthropic.com/d00db56fa754a1b115b6dd7cb2e3c342ee809620.pdf)
- Claude Help Center: [Data retention practices for Mythos-class models](https://support.claude.com/en/articles/15425996-data-retention-practices-for-mythos-class-models)
- Anthropic: [Project Glasswing](https://www.anthropic.com/glasswing)
- Anthropic: [Project Glasswing initial update](https://www.anthropic.com/research/glasswing-initial-update)
- Anthropic: [Expanding Project Glasswing](https://www.anthropic.com/news/expanding-project-glasswing)
- GitHub Changelog: [Claude Fable 5 is generally available for GitHub Copilot](https://github.blog/changelog/2026-06-09-claude-fable-5-is-generally-available-for-github-copilot/)
- AWS News Blog: [Anthropic Claude Fable 5 on AWS](https://aws.amazon.com/blogs/aws/anthropic-claude-fable-5-on-aws-mythos-class-capabilities-with-built-in-safeguards-now-available/)
- Microsoft Azure Blog: [Claude Fable 5 available today in Microsoft Foundry](https://azure.microsoft.com/en-us/blog/claude-fable-5-is-now-available-in-microsoft-foundry-powering-the-next-era-of-autonomous-agents/)
- Cognition: [Introducing FrontierCode](https://cognition.ai/blog/frontier-code)
- Simon Willison: [Initial impressions of Claude Fable 5](https://simonwillison.net/2026/Jun/9/claude-fable-5/)
- Simon Willison: [Anthropic walks back policy](https://simonwillison.net/2026/Jun/11/anthropic-walks-back-policy/)
- Hacker News: [Claude Fable 5](https://news.ycombinator.com/item?id=48463808)
- Hacker News: [If Claude Fable stops helping you, you'll never know](https://news.ycombinator.com/item?id=48467896)
- TechCrunch: [Anthropic’s Claude Fable 5 is a version of Mythos the public can access today](https://techcrunch.com/2026/06/09/anthropics-claude-fable-5-is-a-version-of-mythos-the-public-can-access-today/)
- The Verge: [Anthropic releases its first Mythos-class model Claude Fable](https://www.theverge.com/news/946725/anthropic-releases-claude-fable-5-mythos)
- Business Insider: [Anthropic Releases Claude Fable 5, a Mythos-Class Model](https://www.businessinsider.com/anthropic-claude-fable-5-mythos-class-model-release-2026-6)
- Business Insider: [Anthropic extends Fable 5 safeguards to basic biology questions](https://www.businessinsider.com/anthropic-extends-fable-5-safeguards-to-basic-biology-questions-2026-6)
- Business Insider: [Anthropic says it made the wrong tradeoff on Fable 5 guardrails](https://www.businessinsider.com/anthropic-mythos-made-wrong-tradeoff-new-model-guardrails-llm-development-2026-6)
- WIRED: [Anthropic responds to backlash on Claude's hidden AI research limits](https://www.wired.com/story/anthropic-responds-to-backlash-on-claudes-secret-sabotage-on-ai-research/)
- Qubits: [Published report by Claude Fable 5 and Claude Mythos 5](https://www.qbitai.com/2026/06/433590.html)
- Heart of the Machine: [Claude Fable 5 / Mythos 5 release report](https://finance.sina.cn/tech/2026-06-10/detail-iniawpmz4604154.d.html)
- IT Home: [Anthropic Claude Fable 5 release report](https://finance.sina.com.cn/stock/t/2026-06-10/doc-iniawpmy2749382.shtml)
