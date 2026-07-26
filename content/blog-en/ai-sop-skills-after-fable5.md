# The More Models Push Themselves, the More Humans Must Define the Endpoint

After reading material on Fable 5 and Mythos 5, the first question that came to my mind was not "How strong is this model?", but another more awkward question: Will the Prompt, SOP, and Skills that I am still practicing seriously now soon become the skills of the old era?

This is a practical question.

In the past, the instructions I wrote for AI were often like leading an assistant that executed quickly but had an unstable sense of direction. Let it change the code, I will write: first look at `package.json`, then look at the directory structure, find the relevant components, make minimal modifications, run lint and test, and finally explain what has been changed. Let it write an article, and I will write: first organize the information, then refine the opinions, then write an outline, then expand the text, and do not make up facts. When I ask it to make a product plan, I will ask it to ask questions first, then write user stories, and then list boundaries and acceptance criteria.

This approach has been useful in the past. When models are more likely to drift, people have to break down the process and write down the path. An SOP gives the model rails and makes it less likely to go off track.

But after models like Fable 5 emerged, this default assumption began to loosen. They no longer just make people feel that "the model can answer better", but also feel that another way of collaboration is emerging: given a goal, the model will find information, open tools, construct experiments, schedule subtasks, verify results, and even change its own path after failure.

At that point, is there any point in continuing to learn Prompts, SOPs and Skills?

My answer is: yes, and it makes more sense. It's just that their role has changed.

What is truly outdated is not Prompt Engineering or SOP, but the low-level usage that understands SOP as "arranging every step of the model's actions." The more the model can advance by itself, the more people need to shift their attention from "what to do next" to "what is completion, what cannot be touched, what results are unacceptable, and what risks must be returned to others."

In other words, the more the model can walk on its own, the less the SOP can be just a road map. It must turn into endpoint definitions, boundary conditions, and review protocols.

## What struck me about Fable 5 was not the score, but the sense of collaboration.

Let’s first clarify the factual boundaries.

Anthropic released Claude Fable 5 and Claude Mythos 5 on June 9, 2026. Anthropic describes Fable 5 as a Mythos-class model open to general usage scenarios, and says that it has significant capabilities improvements in long-term tasks, software engineering, knowledge work, vision, scientific research, etc.; Mythos 5 is a version of the same underlying model, with different security restrictions, and for more restricted access scenarios. A few days later, on June 12, Anthropic issued another statement stating that it was suspending customer access to Fable 5 and Mythos 5 due to directives issued by the U.S. government based on national security authorities (see Anthropic's [Release Announcement](https://www.anthropic.com/news/claude-fable-5-mythos-5) and [Access Suspension Statement](https://www.anthropic.com/news/fable-mythos-access)).

So Fable 5 cannot just be written as "another stronger model has been released." Once capabilities reach this level, access rights, security boundaries, data retention, compliance and control mechanisms will become part of the product. The model is not a single smart brain, but an entire system that can perform tasks autonomously.

The part that stayed with me was this "autonomous execution" part.

Simon Willison wrote an experience using Fable 5. The task he gave the model was very small: based on a screenshot, analyze why a `textarea` had an unexpected horizontal scroll bar. Switching to the old collaboration expectations, the model will probably read the code, guess the CSS, and give a few modification suggestions. But that's not what Simon observed. Fable 5 started the local service, opened the browser, tried to reproduce the problem, then switched to the real Safari, wrote a temporary HTML page, intercepted the system window, injected the measurement script, and even wrote a local Python CORS server to return the page measurement data to the file system, and finally located and verified the repair solution (see Simon Willison's [Usage Experience](https://simonwillison.net/2026/Jun/11/fable-is-relentlessly-proactive/)).

This example is not a benchmark and cannot prove that Fable 5 is so powerful in all tasks. But it illustrates a kind of collaboration pressure: if the model is already able to set up the debugging environment, design experiments, and collect evidence by itself, and you write the prompt as "Do A in the first step, do B in the second step, and output C in the third step," you may be under-managing it.

Ethan Mollick's experience tells the same story from another perspective. He asked the model to make an isochrone map based on real traffic data to show where you can reach from different cities within a specific time. The model delegates parts of the long-running task to other agents, collects data on flights, railways, road speeds, etc., while continuing to code, and using tests to cross-check the results with other agents. Mollick's feeling is not "I directed it step by step to complete the project", but "I described a goal and it advanced most of the process on its own" (see Ethan Mollick's [Experience Article](https://www.oneusefulthing.org/p/what-it-feels-like-to-work-with-mythos)).

Looking at the tool design of Claude Code, we can see the same direction. `/goal` allows users to set completion conditions. Claude will check whether the conditions are met after each round; if not, continue working instead of returning control to the user at each step. The official documentation also recommends that target conditions include measurable final states, verification methods, and key constraints. Dynamic workflows writes multi-agent orchestration into scripts for tasks such as large-scale code auditing, migration, and multi-source cross-research (see Claude Code’s [`/goal` document](https://code.claude.com/docs/en/goal) and [dynamic workflows document](https://code.claude.com/docs/en/workflows)).

Taken together, these materials do not mean "no need to write prompt in the future", but to another thing: AI tools are changing from answerers in dialog boxes to execution environments that continue to advance around goals.

When the thing we collaborate with changes, our control surface has to change too.

## Low-level SOPs are like crutches, high-level SOPs are like contracts

When I wrote SOPs before, I had a natural impulse: to write down the process clearly.

There are lessons behind this. The model starts making changes without looking at key documents, and ends up changing a bunch of fake interfaces; the model is marked complete without running tests; the model turns articles into piles of news-summary facts when writing articles; the model expands a small requirement into a grand roadmap when making product plans. After experiencing this, people will instinctively write down instructions in detail.

There is nothing wrong with that. Low-level SOPs are useful when the model is unstable. It acts like a crutch, helping the model walk along a path where it would otherwise easily fall.

The problem is that as the model becomes more capable of walking on its own, the crutches should no longer serve as a steering wheel. When you tell a strong model to "read the file first, then search, then run the test," you're often just repeating what it would have done anyway. Worse, your hard-coded process may lock up its search space.

What really should be moved up are the control points.

Previous SOPs focused on the sequence of actions: what to do in the first step, what to do in the second step, and what to output at the end.

More valuable SOPs in the future should focus on the task contract: why it should be done, to what extent it is considered completed, which boundaries cannot be crossed, what evidence can prove completion, which uncertainties must be exposed, and which risks cannot be swallowed by the model itself.

It's not about making the prompt longer, it's about writing the prompt into a higher leverage position.

A strong model doesn't necessarily require you to tell it "open a file". It needs you to tell it more: what is good code in this project; what modifications are over-engineering; which modules are historical minefields; which tests are truly meaningful; which behaviors must be verified with real browsers; which places would rather be slower than destroy compatibility.

A strong model doesn't necessarily require you to tell it to "write an outline first." It needs you to tell it more: this article is not a news report, so don’t pile up information; it is a personal technical reflection, and you must retain awareness of issues; which facts come from official materials, and which ones are just first-hand experiences; which conclusions can only be written as observations, not industry laws.

The new position of SOP is not to walk for the model, but to define what arrival means.

![Moving the lever position of SOP upward: from step control to judgment system](/images/blog/ai-sop-skills-after-fable5/sop-leverage-map-en.svg)

## The value of Skill is not to eliminate thinking, but to externalize judgment.

This is how I now re-understand Skills.

Anthropic's Agent Skills documentation describes Skills as reusable file system resources used to provide domain knowledge, workflow, context, and best practices to agents. Anthropic's engineering article also uses a very accurate analogy: Skill is like an onboarding guide for new employees (see [Agent Skills Documentation](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) and Anthropic Engineering's [Agent Skills Engineering Article](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)).

This analogy is closer to the essence than "automated scripts".

You wouldn't write a "check your keyboard before every line of code" instruction for a senior engineer. You will tell him the project background, team preferences, coding specifications, launch risks, historical pitfalls, quality red lines, and what situations must be discussed with someone.

If the model is becoming more and more like an engineer who can advance tasks autonomously, then Skill should not be written as a child safety seat. It should be more like onboarding, review rubric and operating principle.

`/office-hours` in gstack illustrates this change very well. It doesn't come up and help you write code, but first uses a set of questions to force you to think clearly: Who are the real users? What are the existing alternatives? What is the smallest wedge? Which needs are just made up by your own imagination? Are you validating requirements, or do you just want to implement the functionality? It finally generates the design doc, and then enters the subsequent plan, implement, review, QA, ship, and retro processes (see gstack's [skills document](https://github.com/garrytan/gstack/blob/main/docs/skills.md)).

The value of this skill is not to "get things done for me." What is really valuable about it is that it pulls me out of vague requirements before starting work.

The most common problem I have when writing prompt myself is: I thought I made it clear, but actually I didn’t.

I said "make a simple page", but did not specify whether this page is for temporary verification or for long-term maintenance.

I said "write a technical blog", but I didn't explain that it can't be like a media release, it can't be like an industry report, and it can't turn a few demos into a big trend.

I said "organize a PRD", but I didn't explain which users are core users, which are just edge cases, and which features are just for fun in my head.

After the model was handed back, I started to add: "That's not what I meant", "This is too much like a public account", "Don't write industry conclusions here", "The first person should be retained here", "It doesn't need to be so complete here". On the surface, this kind of rework is because the model doesn't understand me. In fact, it's often because I don't express my judgment structure.

Skill can help me fix problems, remind me to expose assumptions, and solidify a set of useful working methods. But it cannot judge for me.

If I didn't practice my ability to express my needs at all, it would be difficult for me to judge whether Skill asked well or not. If I don’t know how to define acceptance criteria, it’s hard for me to judge whether a professional-looking solution is hollow. If I don’t have my own working paradigm, the better I can write the model, the easier it is for me to be carried away by it.

Tools can help me explain things clearly, but they can’t think them through for me.

## Strong models amplify judgment gaps

"The model can be made by oneself, all one needs to do is give it a goal." This sentence sounds very tempting, because it is like a kind of liberation.

But I feel more and more that the opposite is true. The stronger the model, the more it will amplify the judgment gap on the demand side.

Weak models often get stuck at the execution level. It writes bad code, misses boundaries, and fails tests. At that point, people's advantages are mainly reflected in their ability to tear down tasks, add context, and fix low-level errors. Everyone is busy pulling the model out of the pit, and the real demand judgment is not so conspicuous.

Strong models reduce these low-level frictions. It can check files, run tests, reproduce problems, fix errors, and write reports by itself. After the resistance of the execution layer becomes smaller, the real bottleneck moves to the demand layer.

At that point, the gap will become cruel.

A person with vague goals will get a result that seems complete but has no clear direction.

A person who can only mention functions will get a result that realizes the functions but has no product judgment.

A person without risk awareness will make the agent push very hard within the error boundary.

A person without acceptance criteria will be convinced by the appearance of "mission accomplished."

A person without a sense of style will end up with an article that is well-formed but soulless.

In turn, a person with a clear working paradigm turns strong models into real leverage. He does not need to control every step, but he knows the physical boundaries, product boundaries, aesthetic boundaries and risk boundaries of the goal. He knows when to let the model explore and when to require convergence; when multiple solutions are needed and when a single path is necessary; when the model can continue to be modified and when it must be stopped and left to human judgment.

This is not a capability that a certain prompt template can provide. It comes from doing things for a long time, failing, reviewing, writing, debugging, and making choices.

## Prompt writing and blog writing are the same kind of training

This is also the reason why I will not give up practicing prompt just because the model becomes stronger.

What Prompt writing really trains is not a few mantras, but the ability to write the implicit judgments in your mind into executable text.

Paul Graham made a very important observation in "Putting Ideas into Words": Many ideas will appear to be already formed in your mind, but once you try to write them out, you will find that there are many holes in them. Writing exposes untested premises, disjointed steps, fighting judgments, and things that just "feel right" but don't make sense (see Paul Graham's [Putting Ideas into Words](https://www.paulgraham.com/words.html)).

Prompt writing is the same way.

I thought I knew what “good writing” was. But when I asked the model to write and it wrote a news summary, I realized that I had not made it clear: what I wanted was personal reflection, not information collection.

I thought I knew what “rigor” was. But when the model piled up a bunch of links, I realized that I didn't make it clear: rigor is not about stacking sources, but about handling source boundaries.

I thought I knew what “product sense” was. But when the model expanded the requirements into a huge system, I realized that I had not made it clear: the focus of this task was minimum verifiable, not roadmap imagination.

The model's bias acted like a mirror, reflecting my unexpressed judgments.

Therefore, blog writing and prompt writing are essentially practicing the same thing: turning the vague standards in the mind into externally reviewable, reusable, and improveable language structures.

Blogs are geared toward readers and your future selves. prompt is oriented towards the model and current task. But they all force me to answer the same set of questions: What do I want to say? Why are you so judgmental? What premises are left unstated? What boundaries must be marked? How might other people or models misunderstand it? Can this judgment be reused for the next task?

From this perspective, Prompt Engineering is not about learning how to manipulate the model, but about learning how to verbalize judgments.

![Writing blogs and writing prompts are both externalizing implicit judgments into reusable language](/images/blog/ai-sop-skills-after-fable5/writing-prompt-loop-en.svg)

## What should be written in future SOPs?

If this matter is put into practice, when I write SOP, Skill or Prompt in the future, I will write less "Please strictly follow the following steps" and more "You must meet the following conditions".

For coding tasks, I will focus on writing these things: what are the goals and non-goals of this change; which files can be changed and which modules should not be touched; which tests, type checks and lint must pass; which behaviors must be verified in a real environment; if there is a problem with the requirement itself, stop and explain it first; if a trade-off is made, explain the reason; if there are risks, clearly list them in the summary.

For writing tasks, I will focus on writing: what type of writing does this article belong to; is it a personal reflection, technical note, information memo, or public opinion article; which materials are official facts, which are first-hand experiences, and which are just community discussions; which judgments are my opinions, and which are just statements from sources; do not write a single case as a general trend; do not sacrifice personal entry for the sake of completeness; the final draft should retain editable space, rather than pretending to be perfectly finalized.

For product tasks, I will focus on writing: who are the users; what are the specific scenarios; how do users solve this problem now; what is the minimum available wedge; what are the success indicators; which functions are just imagined; which assumptions must be verified before development; which acceptance criteria must be observable.

These are still SOPs. It’s just that they’re no longer assembly lines, but review protocols.

Of course, low-level constraints don't completely disappear. Some boundaries must be hard-coded: do not delete production data, do not force push, do not modify security policies without authorization, do not print secrets, and do not expand permissions without confirmation. The more autonomous the model is, the clearer the permission boundaries must be.

Therefore, the direction of SOP in the future is not to “manage less management model” but to “manage the right level”.

You can let the model explore its own paths, but you cannot let it define its own goals. You can let the model verify the process on its own, but you can't let it decide which risks can be ignored. You can let the model advance the task on its own, but you must tell it when to stop and give control back to the human.

## People don’t quit, they change the control surface

After Fable 5, my understanding of human-machine collaboration has changed significantly: humans have not withdrawn from the workflow, but the control surface has moved up.

In the past, we were more like process managers: breaking down tasks, arranging steps, monitoring execution, and reminding models to continue.

Now we are more like task owners: defining goals, setting boundaries, judging outcomes, reviewing risks, deciding trade-offs.

This is especially important for individual developers. Independent development does not have a complete team to complete product, design, engineering, QA, editing, marketing and legal affairs for you. The allure of an AI agent is that it appears to fill all of these roles. But the more this happens, the more one needs to have a cross-role judgment framework.

Otherwise, the agent is not helping you build a team, but helping you scale chaos.

I will continue to write prompts, continue to maintain SOPs, and continue to use Skills. But I will no longer understand them as "dead procedures to prevent model errors." Better to understand: they are my way of externalizing the working paradigm in my head.

They record how I define good results, how I view risks, how I write, how I develop, how I review, and how I make choices. They give the model a chance to get close to how I work, and they give me a chance to scrutinize how I work in turn.

So after Fable 5, Prompt Engineering is not dead.

It just migrated from a relatively elementary problem - "How to make the model follow my steps" - to a more difficult and important problem:

**Can I clearly state what I really want, what I cannot accept, and the criteria for judging good from bad? **

The stronger the model, the less likely this problem will go away.

It will only become more important.
