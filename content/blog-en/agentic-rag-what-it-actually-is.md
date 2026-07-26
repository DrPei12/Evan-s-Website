# What Agentic RAG Actually Is: One Definition, a Map of Its Forms, and Where It Stands

In the past six months, the term "Agentic RAG" has been attached to almost every product related to search. Chip makers use the label, vector databases use it, , and even a recently upgraded customer-service platform uses it. I was building RAG and agents, and had just finished an article about SAG retrieval methods. The more I read, the more I wanted to pin this matter down: once you strip away each company’s packaging, what exactly does Agentic RAG mean? Why does it keep taking new forms? And where does the field stand now?

The questions sound broad, but they become manageable once you separate them.

## Traditional RAG in one sentence

To see what “agentic” changes, start with a baseline.

Traditional RAG (Retrieval Augmented Generation) is a fixed pipeline: get the question → go to the knowledge base to retrieve a batch of the most relevant fragments → insert the fragments into the prompt and let the model answer accordingly. It makes one pass through a fixed sequence and never looks back. This set of tools is easy to use, cheap, and predictable, and is more than enough to deal with straight-forward questions like "What is the upper limit of reimbursement?"

That fixed sequence is also its weakness: retrieval is a one-time reflex action. Once a question requires several twists and turns - the answer is scattered in several documents, or it did not check enough the first time - it has no ability to "check it again" and can only reluctantly answer with incomplete materials. (This is exactly the kind of multi-hop problem that SAG I wrote about in my last article wanted to solve.)

## One sentence definition: retrieval changes from reflection to decision-making

So what exactly does it change when "agentic" is added?

After reading through the material, the definition that best holds across these variants is: **The core change of Agentic RAG is to let an agent driven by a large model take over the retrieval itself. ** In traditional RAG, retrieval is the first hard-coded step; in Agentic RAG, retrieval becomes a tool in the agent’s hand, which can be called repeatedly, and each time it has to judge how to use it——

- Do you want to search (sometimes the model knows the answer itself and does not need to be searched);
- What to search for (first rewrite the question into a better retrieval form);
- Where to check (one library, or multiple systems: wiki, CRM, webpage...);
- Whether the returned information is enough (this is the most critical part);
- If it's not enough, why don't you try it again, or even overturn it and start over?

Put simply: **Retrieval has changed from a reflex action to a decision that requires judgment. ** A system is really Agentic RAG only if whether the retrieval of "do you want it, what to search, where to search, whether it is enough, and whether you want to do it again" is left to the agent to control. NVIDIA also used the same set of comparisons to talk about this - upgrading RAG from "a quick check" to "a moving tool."

## A map: three forms, see each one clearly

Once the definition is established, let’s look back at the question of “more and more forms”. The architecture diagrams provided by each company are indeed varied, but when taken apart, they fall on the same lineage, just in different positions. There is only one main axis - how much autonomy does the agent have? There are roughly three levels from low to high (this division is borrowed from an article by the vector database manufacturer Qdrant). Let’s look at each level one by one, and each level is equipped with a picture of its architectural skeleton.

### Routing type: only decide "whether to check"

In the lightest level, the agent only makes one judgment: is the knowledge at hand sufficient to answer the question? If the answer is already in context, answer it; otherwise, search the knowledge base. Search is equipped with a "switch" here for the first time, but it is only this switch - no rewriting, no multi-steps, no looking back. Qdrant calls this router agent "the simplest agent form".

![Routing architecture: The question first passes through the agent's judgment of "whether the answer is enough". If it is enough, it will answer directly. If it is not enough, it will check the vector library, splice the context and then generate it; there is only one decision-making, no loop. ](/images/blog/agentic-rag-what-it-actually-is/form-router-en.svg)

### Multi-step: split the search into several fixed steps

At the next level, the agent not only decides whether to search, but also makes the search into an assembly line with several links. The five steps given by NVIDIA are typical: first identify what information is needed, generate a query based on it, search the dynamic knowledge base, add the results to the context, and finally give an answer. Compared with routing, there are more actions such as "query rewriting" and "retrieval across multiple sources and multiple modalities", but the pipeline still runs in one direction and never looks back.

![Multi-step architecture: NVIDIA five-step one-way pipeline - identify requirements → generate queries → dynamic retrieval → supplement context → give answers, connected in sequence, without looking back. ](/images/blog/agentic-rag-what-it-actually-is/form-multistep-en.svg)

### Self-correcting loop: ask “Is that enough?”

The heaviest level is what most people imagine as "agentic": the agent will not hand over the work directly after checking it, but will stop and judge first - are these materials enough? If it's not enough, just check it again with "what's missing" and overturn it if necessary. This level is often stacked with multiple agents (one planning, one search, one verification) and multiple sources.

Google's latest article makes the core action of this file the most explicit, naming it "Full Context Check": It looks at three things at the same time - the retrieved fragments, the draft written by the model, and what is still missing. The feedback is also very specific, not only saying "not enough", but also specifying "You found the medication and dietary restrictions, but missing the allergic reaction part", and then use this to fill the gap. This is also the form of multi-agent collaboration discussed by the enterprise search company Glean. (Of course, Google makes this explicit, and it also sets rules for its own corporate platform, so let’s discount its position first.)

![Autonomous loop architecture: root agent planning → rewrite query → parallel retrieval (multiple search sub-agents, multiple data sources) → "Is it enough?" Full context check; if it is enough, the answer will be synthesized; if it is not enough, return to the rewrite query with specific feedback and try again. With loopback, multiple agents, and multiple sources. ](/images/blog/agentic-rag-what-it-actually-is/form-autonomous-loop-en.svg)

### A compact comparison

In addition to the three levels, there are two orthogonal dimensions - **single agent or multiple agents**, **single source or multiple sources** (whether to jump with permissions between documents, CRM, and web pages). Stack these two dimensions, and the families mentioned at the beginning will fall into place:

|who is|the architecture it gives|autonomy|also involves|
| --- | --- | --- | --- |
|**Qdrant** (vector database vendor)|Simply divide Agentic RAG into three levels: routing / multi-step / autonomous agent|The three-level classification itself comes from it| — |
|**NVIDIA** (AI chip and infrastructure manufacturer)|A set of five-step process: identify requirements → generate queries → dynamic search → supplement context → give answers|multi-step|Multi-source, multi-modal|
|**Glean** (Enterprise Search/Job Assistant Company)|Routing agent + multi-agent collaboration + planning/reasoning agent|Multi-step upward|Multiple agents, multiple sources, with permissions|
|**Google Research** (Google Research Division, Gemini Enterprise)|Five-stage orchestration: root agent planning → rewriting → parallel retrieval → sufficient context checking → iterative synthesis|self-circulating|Multiple agents, multiple sources|

The four companies and four architectures become clear when placed on the same map: they are not four definitions fighting each other, but different coordinates on the same lineage - from the lightest routing of Qdrant to the heaviest independent orchestration of Google.

## No matter which gear it is, the soul is the one that "judges back"

After setting the third gear, a hidden line emerges: what truly makes a system worthy of being "agentic" is the same action - that "look back and judge". Even the lightest routing method is based on "do I have enough, do I need to check again?"; the number of detours and how many agents used are secondary. Traditional RAG lacks this step and can answer directly after checking. This judgment of “is it enough?” is the real dividing line between agentic and non-agentic.

![Traditional RAG straight-line process vs. Agentic RAG loop: Traditional RAG is a straight line of "question → search once → generate"; Agentic RAG has an additional judgment of "is it enough?" after retrieval. If it is not enough, rewrite the query and check again, and then generate it if it is enough. ](/images/blog/agentic-rag-what-it-actually-is/agentic-rag-loop-en.svg)

*The difference is only in one action: Traditional RAG answers directly after checking; Agentic RAG looks back and asks "Is it enough?", and then comes back if it is not enough. *

That step separates "being able to check" and "checking credible": the system knows when it has not checked enough, so it continues to check, neither relying on guessing nor simply saying "cannot be found" and settling the matter.

## Where does it stand now?

This is the part I most want to be clear about and where I also need to be candid.

**First, it has moved from "can it be done" to "what is it and can it be trusted?" ** A few years ago, everyone was still proving whether the agent could drive the retrieval loop by itself; now this is no longer a problem, and the focus of the debate has become two things - how to define this term, and whether this autonomous loop is reliable.

**Second, it is in the early stages of commercialization and is divided among manufacturers. ** This is precisely the root of "more and more forms": each company defines Agentic RAG according to the shape of its own product. Chip manufacturers rely on their own reasoning models and retrieval components, enterprise search relies on multiple sources and permissions, CRM platforms rely on "ability to take action", and Google relies on its own enterprise agent platform. No one is wrong, but no one is neutral either - this word is now more like an open space where everyone is rushing to plant their flags, and it is far from a set standard. Google's own version is still in the "public preview" stage. It works, but it is far from stable. The underlying open source frameworks used to build this agent also have varying degrees of maturity (this is Qdrant’s observation): LangGraph and CrewAI are relatively mature, while AutoGen and OpenAI Swarm are still experimental.

**Third, the forefront of attention has shifted from "more autonomy" to "more trustworthiness". ** In the early days, everyone was competing to see whose agent could make more detours on its own; now the real work moving forward is how to make this cycle trustworthy and auditable. The focus of Google's article is almost entirely on reliability: every step of retrieval, rewriting, and verification leaves traces, and the source chain of the answer can be traced back; the answer must be based on the actual retrieved content, blocking the model's brainstorming; before generating, it must be checked step by step to see if it is fully covered. When a field shifts from comparing "showing off skills" to comparing "can it deliver", it is often a sign that it is beginning to mature.

**Fourth, it is far from being the default option, and the cost is there. ** This look-back loop is not free: for every additional circle, there are several more large model calls, which is expensive and slow. I added this look-back loop to a process myself. The most direct experience is that the delay and the number of calls every time are visibly increasing; Qdrant also directly points out that it is not suitable for delay-sensitive scenarios such as e-commerce searches. Multi-agent collaboration also brings a lot of engineering burdens: orchestration, logging, performance monitoring, and how to recover if something goes wrong. The core "reliability" is precisely the problem that Google is still working on and is far from solved.

As for the effect, you can give a reference: Google reported about 90% accuracy (90.1% across corpus) on an 824-way multi-hop problem data set (FRAMES); in addition, on some fact-based data sets, it is up to about 30% higher than traditional RAG. The numbers are good, but these two are results on a clean evaluation set. You still have to verify by yourself how much they can be compared to real business data.

## my judgment

After looking at this circle, I have three judgments for myself.

First, don’t be led away by the label “Agentic RAG”. It doesn’t matter how each company packages it, just focus on one thing: whether the retrieval is controlled by the agent as a decision that requires judgment. With control, even the lightest routing, it has entered the door of agentic; without control, no matter how loud it is, the old assembly line has just changed its name.

The second is that the most worthy direction to pursue at present is not who is more "autonomous", but who can make this autonomous cycle credible and verifiable. It’s no longer unusual to go around a few more twists and turns; it’s really good to have you audit every step of it and know when you haven’t checked enough.

Third, it and the specific search method are two different things. The "temporary splicing during query" like the SAG I wrote in the last article solves the problem of "how to make a single search smarter"; Agentic RAG solves the problem of "whether to search, when to search, and how many times to search." Instead of fighting, the two should be stacked together - a smart loop to invoke a smart search.

This thing is still deforming rapidly, and this map will probably have to be redrawn in half a year. But I think the main line of "retrieval changes from reflection to decision-making" will not change - it will change, but how good and credible the decision-making can be.

---

**References and Sources**

- NVIDIA, Traditional RAG vs. Agentic RAG: Why AI Agents Need Dynamic Knowledge, 2025.
- Qdrant, "What is Agentic RAG?" - The "three levels of autonomy" classification method in this article is referenced here.
- Glean，《Agentic RAG, Explained》。
- Google Research, "Unlocking dependable responses with Gemini Enterprise platforms agent' agentic RAG" - represents the current stage, still in public preview; numbers such as FRAMES report results.

The above sources are all from the perspective of manufacturers or laboratories, and their positions have different emphases. This article is based on this synthesis and tries to mark their sources.
