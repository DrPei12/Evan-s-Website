# AI as a Learning Operating System: Karpathy's LLM Workflow, NotebookLM and Obsidian

When I look at Karpathy's method, the most resonant part is not that "a few more learning tools", but that it explains my own increasingly obvious feelings in the past two years: learning is no longer just about collecting materials, but about organizing materials, questions, models, notes and review mechanisms into a system that can be maintained for a long time.

If the model can already interpret, retrieve, write code, read files, generate audio, and organize notes, then the bottleneck of learning will change from "Can I find the answer?" to "Can I leave a knowledge structure that can continue to grow in the future?"

## Leave a judgment first

- Karpathy's method is not to "find the strongest model to answer the question", but to put different models, search, code execution, files, voice, multi-modal and notebook into a learning action chain.
- NotebookLM is suitable for temporarily turning a set of clear sources into a learning space that can be asked, listened to, and reviewed; its strength is to generate views around sources, rather than automatically maintaining a long-term knowledge base for you.
- The LLM Wiki proposed by Karpathy in 2026 goes a step further: Let LLM compile raw sources into a set of persistent, interlinked, and auditable Markdown pages, and use schema, index, log, and lint to maintain order.
- Obsidian is not an ordinary note-taking app in this system, but more like a knowledge base IDE: local Markdown, double links, graphs, plug-ins, Web Clipper, and Git history, turning model products into browsable and rollable assets.
- What really matters is not the name of the tool, but the division of labor: humans are responsible for topic selection, sources, judgments, and questions; models are responsible for interpretation, cross-referencing, updating, organizing, and repeating work.

## 1. This is not a tool list, but a learning system migration

In February 2025, Andrej Karpathy released a long video [How I use LLMs](https://www.youtube.com/watch?v=EWvNQjAaOHw) for ordinary users. This type of video can easily be misinterpreted as “What apps do experts usually use?” But its real value is not in the name of the tool, but in the usage posture: the model is not a question and answer box, but a learning interface that can access different inputs, different tools, and different work rhythms.

Judging from the public chapter notes, this video covers scenarios such as multi-model selection, search, in-depth research, file upload, Python/code execution, voice input and output, multi-modal input, NotebookLM, personalized instructions, etc. In other words, Karpathy is not talking about single-point prompting techniques, but how to put the model in the right place when learning: sometimes it is an interpreter, sometimes it is an accompanying reader, sometimes it is a programmer, sometimes it is a retrieval assistant, sometimes it is a converter that reorganizes the material into another medium.

The line becomes clearer in 2026. After Karpathy published [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) on GitHub Gist, the topic progressed from "how do I use LLM" to "how do I let LLM maintain knowledge". The former deals with real-time learning: I don’t understand a certain concept now, how should I ask, how should I verify it, and how can I get the model to help me read the material. The latter deals with long-term learning: the materials I have read, the questions I have followed, the answers I have repeatedly obtained, and how not to disappear in the chat history.

This is the main thread of this article: AI learning tools are migrating from chat interface to learning operating system.

## 2. Karpathy’s real-time learning method: let the model participate in the action instead of just giving the conclusion

Many people still use models like they use search engines: enter a question and expect a paragraph of answers. Karpathy’s approach is closer to “breaking learning into actions and letting the model participate in each action.”

The first step is to use the model as an interpreter. When encountering a concept, don’t just ask “What is The advantage of the model is not only that you can remember more, but that you can quickly change lectures. For beginners, this is the equivalent of having a teaching assistant who won’t get bored; for experts, it’s the equivalent of having a conversational partner who can quickly expose blind spots.

The second step is to use the model as a control group. Different models have different training data, product preferences, and inference styles. In public materials, Karpathy often treats the model ecosystem as a field that can be compared horizontally, rather than just betting on a single supplier. In actual learning, this can become a simple habit: complex problems are first explained by one model, then critiqued by another model, and finally a third model generates a checklist. This process won't automatically guarantee truth, but it will reduce the chance that a single model will lead you astray.

The third step is to treat the model as a tool caller. For math problems, the model is written in Python for verification; when reading papers, the model is asked to extract tables; when understanding the code base, the model is asked to retrieve symbols and calling relationships; when reading long texts, the model is summarized in chapters and then returned to the original text for verification. The key here is not "whether the model can answer the question correctly the first time", but to allow it to do the next step in a verifiable tool chain.

The fourth step is to use the model as a media converter. NotebookLM's Audio Overview is a typical example: the same set of sources can be converted into summaries, Q&A, study guides, audio conversations, video overviews, and tables. When Google released Audio Overviews in September 2024, it said that it would generate audio discussions of two AI hosts around the sources uploaded by users; the same official description also reminded that these generated discussions are not a comprehensive or objective view of the topic, but are only a reflection of the uploaded source, and may contain errors.

This reminder is important. Model learning does not mean "trusting the model". A more accurate statement is: let the model turn the material into more inspectable forms, and then let humans continue to judge.

## 3. AI-native education: teachers design materials, and AI provides companionship and adaptation

Karpathy’s interest in learning goes beyond personal tools. On July 16, 2024, Eureka Labs released [Introducing Eureka Labs](https://eurekalabs.ai/), clearly stating that it would establish an AI-native school. Its vision is not to let AI replace teachers, but for teachers to design high-quality course materials, and then use AI teaching assistants to expand the teaching experience: accompany students to learn step by step, explain materials, and adapt to different languages ​​​​and rhythms.

This idea explains an underlying assumption of Karpathy’s approach: good learning is not about feeding answers to students, but about providing a high-bandwidth, low-cost, patient intermediary between students and the material.

The scarce resource of traditional education is the attention of excellent teachers. The scarce resources of traditional self-study are feedback, explanation and companionship. LLM reduces both scarcities: it does not necessarily know better than experts, but it can be by the side at any time to retell an abstract concept ten times, dismantle a faulty reasoning, convert a piece of code into a runnable experiment, and turn a paper into an interrogable object.

Therefore, Karpathy’s learning method is not to “read less of the original text and ask more of the AI”. On the contrary, it requires you to organize the original text more carefully. Because the stronger the model, the more you need to give it clear materials, goals, boundaries and inspection methods. A model without sources is like a companion with broad knowledge but easy to go off topic; a model with sources, schema, and version history begins to resemble a learning system capable of long-term collaboration.

## 4. NotebookLM: Turn a set of materials into a temporary learning space

NotebookLM fits nicely in the middle of this learning chain. It's not a replacement for Obsidian, nor is it the final form of the LLM Wiki; it's more of a "source-grounded learning room".

Google's official narrative for NotebookLM has always revolved around sources. Audio Overview generates discussions based on the materials you upload; in August 2025, Google expanded Video Overviews to more than 80 languages and made multi-language Audio Overviews more complete; in November 2025, NotebookLM added Deep Research and more source types, including Google Sheets, Drive files, pictures, PDFs, Word documents, etc.; in April 2026, Google synchronized the Gemini app's Notebooks with NotebookLM; 2026 On May 27, 2020, Google even used NotebookLM to make an I/O 2026 notebook, allowing users to generate Audio Overview, Slide Deck, Infographic, and Video Overview around keynotes, demos, and blog posts, and continue to ask questions.

These updates all point to one thing: NotebookLM's value lies in turning a "collection of materials" into a "learning interface."

If you are learning a field, such as agent runtime, diffusion model, macroeconomics, neuroscience, or an open source project, NotebookLM can take on several types of tasks:

|Learn the moves|What is NotebookLM suitable for?|What do humans need to check?|
| --- | --- | --- |
|Entering the topic for the first time|Generate briefing, study guide, and FAQ based on sources|Are the sources sufficient and whether there are outdated materials?|
|Commute/Walking Review|Turn material into conversation with Audio Overview|Whether to regard tone as credibility|
|Before exam/interview|Generate quiz, flashcards, learning guide|Does the question cover key concepts?|
|Compare materials|Organize multiple sources into tables or reports|Whether the table field misses counterexamples|
|Quick question|Go back to the original text around citations|Does the quote actually support the answer?|

But it also has boundaries. The strength of NotebookLM is "working around the sources of the current notebook". If your goal is to accumulate months of readings, questions, rebuttals, updates, people, concepts, and timelines over time, a single notebook is still more like a research session than an intellectual asset in its own right.

This is where the LLM Wiki comes in.

## 5. LLM Wiki: Turn reading into a maintainable knowledge code base

Karpathy's [LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) is the most critical piece of this methodology. It directly makes the difference between RAG, file upload and knowledge base clear: ordinary RAG retrieves fragments from raw documents for each answer and temporarily synthesizes the answer; LLM Wiki allows the model to continuously build an intermediate layer to compile the read materials into a structured, interlinked, and maintainable Markdown wiki.

Its architecture has three layers:

- `raw sources`: articles, papers, images, data, warehouses, interviews, book chapters. They are the source of truth, the model reads them but does not modify them.
- `wiki`: Markdown pages generated and maintained by LLM, including concept pages, character pages, topic pages, comparison pages, summary pages, and index pages. This is the layer where the model is responsible for writing and updating.
- `schema`: A rules file that tells the model how to maintain the wiki. This could be `CLAUDE.md` for Claude Code, `AGENTS.md` for Codex, or any explicit maintenance agreement.

Karpathy's metaphor for Obsidian is very accurate: Obsidian is the IDE, LLM is the programmer, and the wiki is the codebase. The power of this metaphor is that it transforms knowledge management from "writing notes" to "maintaining systems."

If the wiki is a codebase, then naturally you will need:

- `index.md`: Like the directory and module list, tell the model which pages it has, what each page talks about, and what category it belongs to.
- `log.md`: Like submission history, it records when and what source was ingested, what query was asked, and what lint was done.
- ingest workflow: After the new source enters raw, the model needs to write summary pages, update related entity/concept pages, fill in cross-links, and record logs.
- Query workflow: When answering complex questions, the model first reads the index, then reads the relevant wiki pages, and then synthesizes the answer; valuable answers must be written back to the wiki.
- lint workflow: Periodically check for contradictions, outdated conclusions, orphan pages, missing concepts, missing sources, and issues that require continued research.

The biggest difference between this and ordinary chatting is that the learning results will not remain in the conversation. A good question, a comparison, a rebuttal, a diagram can all become a new page or paragraph in your wiki. Knowledge begins to compound interest.

![Karpathy style AI learning system flow chart: raw sources enter NotebookLM and LLM ingest, and then precipitate into Obsidian Wiki, and maintain long-term compound interest by index, log, and lint. ](/images/blog/karpathy-ai-learning-system/learning-workflow.webp)

## 6. The role of Obsidian: not a note box, but a knowledge IDE

Obsidian is suitable for hosting the LLM Wiki, and not just because of its popularity. Several of its official features correspond exactly to the needs of the LLM Wiki.

First, Obsidian stores notes in local Markdown files. The official help document explains that vault is a folder in the local file system, and notes is Markdown plain text. This means that the knowledge base is not locked away in a SaaS database; you can manipulate it directly using Git, scripts, editors, command line, and LLM agents.

Second, Obsidian's links and graph views make the structure of the wiki visible. Karpathy particularly emphasizes the value of graph views in gist: you can see which pages are hubs, which pages are isolated, and which concepts are not connected. Mapping itself does not equal understanding, but it can expose maintenance issues.

Third, Obsidian Web Clipper can convert web pages into Markdown, which is suitable for quickly putting sources into raw collection. Karpathy also recommends downloading the image locally so that the model can view the image when needed, rather than relying on a URL that may become invalid in the future.

Fourth, Obsidian's plug-in ecosystem allows wikis to have stronger query and output capabilities. For example, Dataview can read frontmatter to make dynamic tables, and Marp can generate slide deck from Markdown. These are not necessary conditions for an LLM Wiki, but they illustrate a direction: if the knowledge base is a Markdown codebase, it can be consumed by many tools.

Therefore, the core value of Obsidian is not "beautiful notes", but to provide a human-readable, machine-modifiable, and long-term transferable workbench for model maintenance knowledge.

## 7. An executable learning process

If you want to implement Karpathy's method into your personal workflow, you can start with a very small version.

The first step is to build a catalog, rather than researching tools first. A minimal structure available is:

```text
learning-vault/
  raw/
    articles/
    papers/
    books/
    images/
  wiki/
    concepts/
    entities/
    projects/
    comparisons/
    index.md
    log.md
  AGENTS.md
```

`raw/` only displays the source and does not allow the model to be modified. `wiki/` allows model writing. `AGENTS.md` Write down maintenance rules clearly: page format, reference method, when to update index, when to write log, and when to mark uncertainty.

The second step is to use NotebookLM to gain a first-level understanding of the topic. Throw in a few high-quality sources and let it generate a study guide, Audio Overview, or table. The goal at this stage is not to crystallize final knowledge, but to quickly form a list of questions: which concepts I don’t understand, which sources contradict each other, which characters/models/papers/events should become wiki pages.

The third step is to let the LLM agent do the ingest. Processing only one source at a time is usually more stable. Let the model read the raw source first, list key claims, entities, dates, and uncertainties, and then update the wiki. The important thing is to have the model report which pages it changed, why, and where it still has low confidence.

The fourth step is to write back the good questions. Many people's knowledge bases fail because they only import materials and not their own questions. The real value is often the synthesis after the query: Why do paper A and product route B conflict? Does a concept have the same meaning in the three fields? What scenarios is a tool suitable for and what scenarios is it not suitable for? These should all become wiki pages.

The fifth step is to lint regularly. Each week or after reading a topic, let the model check:

- Which pages have no source?
- Which conclusions may be outdated?
- Which pages contradict each other?
- What important concepts are mentioned multiple times but don’t have their own page?
- Which sources are only summarized but not included in the concept page?
- What questions are worth pursuing?

This step is most like software engineering. Once the knowledge base grows, the maintenance burden can quickly exceed one's patience. The advantage of LLM is to do those tedious but valuable bookkeeping: link replacement, index maintenance, log update, orphan node discovery, and conflict prompts.

## 8. Division of labor between NotebookLM and LLM Wiki

The most common mistake to make when looking at NotebookLM and Obsidian/LLM Wiki together is to treat them as mutually exclusive choices. A better division of labor is:

|Dimensions| NotebookLM | Obsidian + LLM Wiki |
| --- | --- | --- |
|Main purpose|Quickly understand, question and answer, review, and generate learning views around a set of sources|Long-term accumulation, cross-reference, update, versioning, and formation of personal knowledge assets|
|Information status|A source-grounded view of the current notebook| raw sources + generated wiki + schema + history |
|Strengths|Audio/Video Overview, quiz, reports, tables, quotation questions and answers|Local Markdown, graph, Git, scriptable, multi-file maintenance by agent|
|risk|The source snapshot may be out of date and the generated overview may be incorrect.|Model maintenance may introduce errors, and poor schema can cause knowledge pollution.|
|Suitable for the scene|Access new topics, review, conference/course/presentation materials|Research projects, long-term learning, personal second brain, team knowledge base|

Put simply: NotebookLM is more like a temporary classroom, LLM Wiki is more like a long-term library. The classroom is responsible for explaining today’s materials clearly, and the library is responsible for making knowledge still findable, changeable, and traceable a few years later.

## 9. Risk: Don’t mistake “generable” for “understood”

This method is powerful, but it can also be easily misused.

The first risk is that the illusion is obscured by the format. The tone of the Audio Overview is natural, the tables are clean, and the wiki pages look like encyclopedias, but these are not proof of reliability. Google repeatedly warns in NotebookLM’s official description that the generated content may still be inaccurate. The same goes for LLM Wiki: the more finished the page is, the more it needs source links and uncertainty tags.

The second risk is that the source of truth is contaminated. In Karpathy's three-tier architecture, raw sources must remain immutable. If the model can change the original data at will, you lose the ability to audit. The correct approach is: sources are read-only, wiki can be changed, log is appended, and schema is controlled.

The third risk is diagram worship. Obsidian graphs are beautiful, but beautiful graphs do not represent deep understanding. The really useful indicator is not the number of nodes, but whether the key concepts are explained clearly, whether the contradictions are marked, whether the page has the source, and whether the issue can be moved forward.

The fourth risk is privacy and copyright. When handing over books, papers, meeting notes, customer interviews, and personal diaries to cloud models, understand data boundaries. Sources that can be localized should be localized as much as possible; sensitive content should be divided into vaults, permissions, and models; team scenarios especially require auditing and human review.

The fifth risk is outsourcing learning. LLM can organize and provide training, but it cannot form judgments for you. The most counter-intuitive thing about Karpathy’s approach is that the stronger the model, the more humans should be responsible for question quality. You no longer spend time copying abstracts, but you have to spend more time selecting sources, designing questions, checking conclusions, and deciding what is worth settling on.

## 10. Finally: The compound interest of learning comes from maintenance, not collection

Personal knowledge management in the past often died in the same place: collection is easy but maintenance is difficult. There are more and more webpages being clipped, notes are becoming more and more scattered, links are becoming more and more broken, and old conclusions are becoming more and more outdated. Eventually, the knowledge base becomes a psychological burden.

Karpathy's LLM Wiki gives a new answer: let the model bear the maintenance cost and let humans retain the right to judge.

This is why NotebookLM, Obsidian and LLM Wiki complement each other. NotebookLM allows you to quickly access a set of materials; ordinary LLM allows you to question, explain, calculate, and compare; Obsidian makes knowledge visible, editable, and transferable; LLM Wiki allows these learning behaviors to continue to accumulate.

The real change isn’t “AI taking notes for me.” The real change is: learning starts to look like a software system, with sources, compilation layers, schema, logs, lint, version history, and continuous integration review.

When knowledge can be maintained, learning begins to compound.

## References

- Andrej Karpathy, [How I use LLMs](https://www.youtube.com/watch?v=EWvNQjAaOHw), 2025-02-27/28.
- Prasenjit Manna, [How I use LLMs | Tools | Andrej Karpathy](https://prasenjitmanna.com/blogs/2025-07-05-how-llm-used-by-andrej-karpathy/), 2025-07-05.
- Andrej Karpathy, [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), GitHub Gist, 2026-04-04.
- Andrej Karpathy, [reader3](https://github.com/karpathy/reader3), GitHub repository.
- Eureka Labs, [Introducing Eureka Labs](https://eurekalabs.ai/), 2024-07-16.
- Google, [NotebookLM now lets you listen to a conversation about your sources](https://blog.google/innovation-and-ai/products/notebooklm-audio-overviews/), 2024-09-11.
- Google, [NotebookLM's Video Overviews are now available in 80 languages](https://blog.google/innovation-and-ai/models-and-research/google-labs/notebook-lm-audio-video-overviews-more-languages-longer-content/), 2025-08-25.
- Google, [NotebookLM adds Deep Research and support for more source types](https://blog.google/technology/google-labs/notebooklm-deep-research-file-types/), 2025-11-13.
- Google, [Try notebooks in Gemini to easily keep track of projects](https://blog.google/innovation-and-ai/products/gemini-app/notebooks-gemini-notebooklm/), 2026-04-08.
- Google, [Dive deeper into Google I/O 2026 with NotebookLM](https://blog.google/innovation-and-ai/products/notebooklm/notebooklm-google-io-2026/), 2026-05-27.
- Obsidian, [Sharpen your thinking](https://obsidian.md/).
- Obsidian Help, [How Obsidian stores data](https://obsidian.md/help/data-storage).
- Obsidian Help, [Introduction to Obsidian Web Clipper](https://obsidian.md/help/web-clipper).
