# Knowledge Atlas PRD

Status: Draft V1  
Owner: Evan  
Created: 2026-06-09  
Target surface: `/knowledge`  
Working name: Knowledge Atlas / 知识星图

## 1. Summary

Knowledge Atlas is a rebuild of the current public wiki experience into a 2.5D knowledge exploration system. The core idea is simple: 3D creates the sense of entering Evan's knowledge space, and 2D carries the credible content, evidence, links, and reasoning.

The first version should be a prototype-quality public experience that lets visitors explore six knowledge planets, enter each planet through a short transition, browse subdomains as continents, and open structured content cards with source links, project evidence, status labels, and bilingual copy. It should not become a flashy game or a generic dashboard.

## 2. Contacts

| Name | Role | Comment |
| --- | --- | --- |
| Evan | Product owner, content owner | Defines the knowledge structure, tone, bilingual naming, content priorities, and what should be publicly visible. |
| Developer | Prototype builder | Builds the `/knowledge` experience, URL state, data model, 2.5D interaction, responsive views, and integration with existing blog/project data. |
| Designer, if available | Visual and interaction reviewer | Reviews the atmosphere, 3D/2D balance, motion restraint, and whether the page feels professional rather than gimmicky. |
| Future agent maintainer | Wiki operator | Maintains raw sources, generated wiki pages, index, log, schema, and content status over time. |

## 3. Background

### 3.1 Current Situation

The current personal site has a public knowledge/wiki direction, but the initial shape is closer to a content console plus AI/RAG query entry. That solves browsing and demo needs, but it does not fully express the desired system:

- It does not make the knowledge base feel like a persistent, compounding artifact.
- It does not clearly show how ideas evolve from sources into judgments, projects, and revisions.
- It risks looking like a dashboard or categorized blog list.
- Chinese copy and localization must be treated as first-class. Current repo files include some mojibake in topic/localized copy, so V1 must avoid reusing corrupted Chinese strings without repair.

Current local content baseline, as of 2026-06-09:

- `content/blog`: 26 markdown posts.
- `content/projects`: 5 markdown project pages.
- Notable project evidence includes `SecondBrain`, `ErrorPare`, `Model Catalog Builder`, `AITextTool`, and `ClothingRecycler`.
- Existing topic helper: `src/lib/topics.ts`, but it is not sufficient for the new atlas data model and has corrupted Chinese strings.

### 3.2 Source Inspiration

The architecture is inspired by Karpathy's LLM Wiki pattern:

- Raw sources are immutable.
- The wiki is a persistent Markdown layer maintained by an LLM.
- The schema tells the LLM how to ingest, query, lint, update, and cite.
- `index.md` is content-oriented.
- `log.md` is chronological and append-only.
- Good answers and new analyses can be filed back into the wiki.

Knowledge Atlas is the public display layer over that deeper system. The internal knowledge system should compound. The external experience should help visitors understand Evan's thinking without saying self-promotional things directly.

### 3.3 Why Now

The personal site already has enough AI, agent, RAG, product, and project content to justify a stronger knowledge surface. The first wiki version proved the route can exist, but the next version needs a sharper product shape.

This is also a career-facing asset. A visitor, recruiter, interviewer, collaborator, or peer should be able to open `/knowledge` and quickly understand:

- Evan tracks a wide set of AI and product domains.
- Evan forms independent judgments instead of repeating news.
- Evan can explain technical systems clearly.
- Evan connects knowledge to engineering practice.
- Evan marks uncertainty and does not invent certainty for attention.

## 4. Objective

### 4.1 Product Objective

Build a public Knowledge Atlas that shows Evan's knowledge structure through a memorable 2.5D exploration layer and a rigorous 2D content layer.

The product should make visitors feel they are exploring a real thinking system, not reading a portfolio pitch. The page must never directly say "Evan is rigorous" or "Evan has deep thinking." Those judgments should come from the structure, evidence density, source boundaries, project links, and revision behavior.

### 4.2 Strategic Goals

1. Replace the current wiki dashboard feel with a distinctive Knowledge Atlas.
2. Preserve and improve the public visitor use case.
3. Prepare the foundation for an internal Karpathy-style Markdown wiki.
4. Make the system useful in interview and professional contexts.
5. Keep the experience honest, bilingual, accessible, and maintainable.

### 4.3 Key Results

V1 should meet these measurable goals:

| Key Result | Target |
| --- | --- |
| Route availability | `/knowledge` loads successfully on desktop and mobile. |
| Planet coverage | All 6 planets exist with bilingual names, descriptions, default continent, and at least placeholder content cards. |
| URL state | Planet, continent, and entry states can be represented in the URL and restored on refresh. |
| Motion control | Full motion, reduced motion, and mobile fallback states are implemented. |
| Content credibility | Every real content card has at least one source, project, post, or status field. Placeholder cards must be clearly marked. |
| Bilingual behavior | Chinese mode uses natural Chinese terms, while common terms like Agent, RAG, LLM, MCP, GPU can remain English. |
| Accessibility | Core content is reachable without canvas-only interaction. Keyboard users can open planets, continents, and entries. |
| Existing site safety | Homepage, blog, projects, topics, RSS, sitemap, and admin routes are not broken. |

## 5. Market Segments

This is a personal website feature, so "market" means visitor jobs rather than commercial demographics.

### 5.1 Primary Visitors

#### Recruiters and Interviewers

Job to be done: quickly judge whether Evan has real AI/product/engineering thinking, not only surface-level interest.

Needs:

- Fast overview of domains.
- Proof of writing and project work.
- Clear explanations of Agent, RAG, developer tools, and product thinking.
- Evidence that uncertain claims are marked honestly.

#### Technical Peers and Builders

Job to be done: explore Evan's thinking, projects, and practical judgments.

Needs:

- See how ideas connect to engineering.
- Browse concrete articles and projects.
- Find reusable tools, workflows, and frameworks.
- Understand what Evan has actually tried.

#### Product and AI Collaborators

Job to be done: evaluate Evan's AI product judgment, learning trajectory, and communication style.

Needs:

- Product case studies.
- AI product frameworks.
- Signals about market, workflow, and user problems.
- Honest separation between facts, hypotheses, and opinions.

### 5.2 Secondary Visitors

#### Casual Readers

Job to be done: find interesting AI, product, tool, or thinking content.

Needs:

- Low-friction entry points.
- Search and recent updates.
- Clear explanations without deep jargon.

#### Future Evan and Future Agents

Job to be done: use the public layer as a navigation and publishing layer over a deeper wiki.

Needs:

- Stable slugs.
- Explicit schema.
- Source boundaries.
- Content status.
- Logs and revision trails.

## 6. Value Propositions

### 6.1 For Professional Visitors

Knowledge Atlas gives a fast, credible view of Evan's thinking. It shows breadth through planets, depth through continents and entries, and execution through project evidence.

It avoids the usual personal-site failure mode where a person says they are curious, rigorous, and product-minded. Instead, it shows linked evidence.

### 6.2 For Technical Visitors

Knowledge Atlas organizes technical writing around problems and judgments rather than dates. This makes it easier to answer:

- What does Evan understand about AI Agents?
- How does Evan think about RAG as a long-term knowledge system?
- What tools has Evan built?
- Where has Evan turned repeated work into automation?

### 6.3 For Evan

Knowledge Atlas becomes a public front door for a deeper knowledge workflow. It turns reading, writing, projects, product ideas, and technical experiments into a system that can compound.

The long-term value is not only presentation. The deeper value is maintenance:

- Ingest sources.
- Update wiki pages.
- File new judgments.
- Track uncertainty.
- Connect projects to ideas.
- Revise stale claims.

## 7. Solution

## 7.1 Product Concept

The product is a 2.5D Knowledge Atlas:

- 3D handles the sense of entering and moving through a knowledge space.
- 2D handles evidence, text, sources, project links, search, and entry detail.

The core product rule:

> 3D creates entry feeling. 2D creates credibility.

The atlas uses a solar-system-like metaphor:

- Planets represent major knowledge domains.
- Continents represent subdomains or problem areas.
- Entries represent judgments, signal cards, articles, projects, open questions, tools, or frameworks.
- Satellites represent projects.
- Rings represent durable theses or principles.
- Glow represents recent activity.
- Dark zones represent open questions or unverified hypotheses.
- Orbit crossings represent cross-domain connections.

The metaphor must remain implicit. Do not use copy like "welcome to my thought universe." That feels forced. Use concrete labels like "Knowledge Atlas", "Planet", "Continent", "Signal", "Thesis", "Project Evidence", and "Revision".

## 7.2 UX Model

### 7.2.1 Default Route

`/knowledge`

Default state:

- Full 3D orbit view.
- Six planets slowly orbit the center.
- A restrained auxiliary panel offers search, recent updates, and index/list mode.
- The first screen should hint that content exists below or beside the 3D view.
- No landing-page marketing hero.

Primary visitor action:

- Click a planet.

Secondary visitor actions:

- Search.
- Open recent update.
- Switch to list/index mode.
- Toggle language.
- Toggle theme.

### 7.2.2 Planet Entry

When a visitor clicks a planet:

1. Orbit animation pauses or slows.
2. Camera or 3D-like scene focuses on the planet.
3. A short fly-in animation plays.
4. A cloud or atmosphere transition covers the screen.
5. The view resolves into the 2D planet surface.

Motion requirements:

- The transition should feel deliberate and premium.
- Target duration: 800ms to 1500ms.
- It must be skippable.
- It must not replay aggressively when using browser back/forward.
- Reduced-motion users should get a fade or instant state change.

### 7.2.3 Planet Surface

After entering a planet:

- The 3D orbit shrinks into a small star-map navigation element.
- Current planet is highlighted.
- Other planets remain accessible.
- On desktop, the mini star map can sit in a side rail or top corner.
- On mobile, replace mini 3D with a horizontal planet switcher.

The planet surface is 2D and content-first:

- Show planet title, description, and default continent.
- Show continent navigation.
- Show selected continent content cards.
- Show related articles, projects, theses, open questions, and revision status.
- Preserve the sense of being inside the atlas without making text hard to read.

### 7.2.4 Continent View

Each continent is a subdomain, not a content-type bucket.

Bad structure:

- Articles
- Projects
- Notes

Good structure:

- Knowledge Compilation
- Agent Architecture
- AI Coding Workflow
- AI Product Case Studies

Inside each continent, use content-type sections:

- Core thesis.
- Explainers.
- Evidence cards.
- Related posts.
- Related projects.
- Open questions.
- Revision records.

### 7.2.5 Entry Detail

Entries can open inline in a panel, modal, or lower detail area. V1 should prefer a right-side detail panel on desktop and a full-screen sheet on mobile.

Every entry detail should support:

- Title.
- Type.
- Status.
- Short summary.
- Main judgment or takeaway.
- Source links.
- Related blog posts.
- Related projects.
- Related planets/continents.
- Last updated.
- Revision notes, if available.

Do not trap important content inside WebGL/canvas. Entry details must be HTML.

## 7.3 URL State

Use same-page transition with URL state.

Required URL states:

| URL | Meaning |
| --- | --- |
| `/knowledge` | Full orbit view. |
| `/knowledge?planet=rag` | RAG planet surface, default continent. |
| `/knowledge?planet=rag&continent=knowledge-compilation` | RAG planet, Knowledge Compilation continent. |
| `/knowledge?planet=rag&continent=knowledge-compilation&entry=rag-as-knowledge-compilation` | Specific entry open. |

Behavior requirements:

- Refresh restores the same state.
- Browser back/forward works.
- Direct links can skip the 3D fly-in if appropriate.
- Language and theme should not break URL state.
- Invalid planet, continent, or entry slugs should fall back gracefully and show a user-safe message.

## 7.4 Primary Information Architecture

V1 has six planets.

| Planet | Chinese Name | Slug | Default Continent | Product Role |
| --- | --- | --- | --- | --- |
| AI Research / Frontier Signals | 前沿 AI 信号 | `ai-research` | Frontier Signal Log | Shows sustained frontier attention and independent judgment. |
| AI Agents | AI Agents | `ai-agents` | Agent Architecture | Shows whether Evan can explain Agent clearly and from experience. |
| RAG / Knowledge Systems | RAG / 知识系统 | `rag` | Knowledge Compilation | Explains RAG as a long-term knowledge system, not only retrieval. |
| Developer Tools | 开发者工具 | `developer-tools` | AI Coding Workflow | Shows how Evan uses, evaluates, automates, and builds tools. |
| Product Judgment | 产品判断 | `product-judgment` | AI Product Case Studies | Shows systematic training of AI product judgment. |
| Personal Systems | 个人系统 | `personal-systems` | Creative Output Loop | Shows how inputs become ideas, judgments, writing, and projects. |

### 7.4.1 AI Research / Frontier Signals

Positioning:

This planet is not an AI news feed. It is a signal processing station. It records events Evan believes are heavy, influential, or worth long-term discussion, then attaches Evan's judgment.

Default continent:

- Frontier Signal Log / 前沿信号档案

Continents:

1. **Frontier Signal Log / 前沿信号档案**
   - Short card plus expandable long analysis.
   - Captures important events and Evan's judgment.
   - Priority labels: 重磅, 行业参考, 讨论价值.
   - Does not include low-value daily updates.

2. **Frontier Models / 前沿模型**
   - New models, model capability shifts, long context, tool use, multimodal ability.
   - Chinese mode should use "前沿模型", not a direct awkward translation.

3. **AI Infrastructure / AI 基础设施**
   - GPU, TPU, inference cost, data centers, local AI, edge AI, model serving.
   - Connects to posts about compute and hardware economics.

4. **Embodied Intelligence / 具身智能**
   - Robotics, world models, LiDAR, embodied AI, brain-like systems.
   - Use "具身智能" in Chinese mode.

5. **AI Governance / AI 治理**
   - Policy, safety, privacy, copyright, regulation, labor impact.

6. **Research-to-Product Translation / 研究到产品转化**
   - How frontier research becomes product, workflow, or engineering practice.

7. **Business and Career Signals / 商业与职场信号**
   - AI business models, FDE, job change, new roles, monetization paths.
   - This is a continent in V1, not a planet.
   - Upgrade to planet only when content density and judgment maturity justify it.

Upgrade rule for Business and Career Signals:

- At least 6 related content entries.
- At least 2 stable theses.
- At least 1 project or practical workflow connection.
- At least 1 revision record.
- The content must show a judgment framework, not only news reaction.

Frontier Signal card fields:

- Event title.
- Priority: 重磅, 行业参考, 讨论价值.
- One-sentence judgment.
- Impact tags: model, product, engineering, business, career, governance.
- Status: observing, working hypothesis, verified, revised.
- Source count.
- Last updated.

Expanded Frontier Signal analysis:

- Event background.
- Evan's judgment.
- Evidence.
- Counterpoints or uncertainty.
- Engineering/product/business impact.
- Follow-up signals to watch.
- Related posts/projects/wiki entries.
- Revision record.

### 7.4.2 AI Agents

Positioning:

This planet should show that Evan can explain AI Agent clearly. It should combine teaching structure with experience-based judgment. It is useful for interviews because it shows conceptual clarity, practical use, comparison ability, and awareness of failure modes.

Default continent:

- Agent Architecture / Agent 架构

Continents:

1. **Agent Architecture / Agent 架构**
   - Explain ReAct, planner-executor, reflection, tool-calling agent, workflow agent, autonomous agent.
   - Focus on when to use each architecture and where each fails.

2. **Agent Models / Agent 模型**
   - Personal understanding and use of Claude, OpenAI, Gemini, Qwen, DeepSeek, local models, and future models.
   - Compare coding, long context, tool use, cost, reliability, and failure modes.

3. **Agent Memory / Agent 记忆**
   - Short-term memory, long-term memory, project memory, user profile, episodic memory, semantic memory.
   - Focus on how memory changes agent behavior.

4. **Multi-Agent Work Patterns / 多 Agent 工作范式**
   - Dispatcher-worker, planner-reviewer, specialist routing, critic loop, parallel exploration, team/swarm styles.
   - Use personal workflow experience where possible.

5. **Skills and MCP Recommendations / Skills 与 MCP 推荐**
   - Useful skills, MCP servers, connectors, and tool surfaces.
   - Not a tool directory. Each recommendation should say why it helps and where it fails.

6. **Agent Product Workflows / Agent 产品工作流**
   - Debugging, coding, research, knowledge maintenance, customer support, operations, personal productivity.
   - Focus on the path from demo to useful system.

Tone:

- Teaching skeleton.
- Experience-based judgment.
- Avoid hype.
- Include failure modes.
- Include "when not to use an agent."

### 7.4.3 RAG / Knowledge Systems

Positioning:

The RAG planet is not "What is RAG?" It is "How Evan understands RAG as a long-term knowledge system and turns that into engineering practice."

Default continent:

- Knowledge Compilation / 知识编译层

Continents:

1. **Knowledge Compilation / 知识编译层**
   - Core thesis: RAG is not only query-time retrieval. It can be a compilation layer between raw sources and persistent wiki.
   - Directly explains why the wiki is being rebuilt.

2. **RAG Basics / RAG 基础范式**
   - Chunking, embedding, hybrid search, rerank, long context, citation.
   - Proves Evan can explain the basics, but it is not the default entry.

3. **Retrieval and Indexing / 检索与索引**
   - `index.md`, `log.md`, BM25, vector search, qmd, MCP search.
   - Judgment: use index/log first at small scale, add heavier search only when the scale demands it.

4. **Trust and Hallucination Control / 可信度与幻觉控制**
   - Source boundary, citation, refusal, contradiction check, stale claim detection, revision records.
   - This is a key credibility continent.

5. **Long-Term Memory and Agent Context / 长期记忆与 Agent 上下文**
   - Working memory, project memory, user profile, semantic memory, episodic memory.
   - Crosses into AI Agents, but focuses on knowledge systems supporting long-term reasoning.

6. **Local-First Wiki Workflow / 本地优先 Wiki 工作流**
   - Markdown, Obsidian, Git, raw sources, schema, ingest/query/lint.
   - Connects to Karpathy's architecture and maintenance-cost thinking.

7. **Personal Practice and Projects / 个人实践与项目**
   - SecondBrain, current public wiki rebuild, mistakes, tradeoffs, implementation choices.
   - This should also appear as related evidence inside other continents, not only here.

### 7.4.4 Developer Tools

Positioning:

This planet shows that Evan does not only use AI developer tools. Evan evaluates tools, automates repeated work, and builds AI-native tools for narrow problems when needed.

Default continent:

- AI Coding Workflow / AI 编程工作流

Continents:

1. **AI Coding Workflow / AI 编程工作流**
   - How Evan uses Codex, Claude Code, Cursor, Gemini, and similar tools in real development.
   - Must discuss human/AI division of labor, review, testing, rollback, and hallucination control.
   - Do not use cheap claims like "10x productivity."

2. **Debugging and Error Repair / 调试与错误修复**
   - ErrorPare, log reading, reproduction, root cause, tests, repair loop.

3. **Workflow Automation / 重复工作自动化**
   - Scripts, CLIs, agent workflows, and small tools created for repeated or narrow tasks.

4. **Prompt and Agent Workflow Design / Prompt 与 Agent 工作流设计**
   - PromptPilot-style reusable workflows, prompt chains, schemas, tests, versioning.
   - Not a prompt template dump.

5. **AI-Native Tool Design / AI 原生工具设计**
   - Context management, tool calling, feedback loops, explainability, safety boundaries, failure recovery.

6. **Tool Evaluation / 工具评估与取舍**
   - Compare tools by use case, cost, reliability, model behavior, stability, and setup friction.
   - Shows Evan does not blindly follow new tools.

7. **DevEx and Reliability / 开发者体验与可靠性**
   - Good tools must be debuggable, testable, recoverable, and low-friction.
   - Avoid demo-only tools.

### 7.4.5 Product Judgment

Positioning:

This planet should be honest about Evan being a new AI product manager. It is not a mature expert's teaching platform. It is a system for accumulating product knowledge, case studies, frameworks, and retrospectives.

Default continent:

- AI Product Case Studies / AI 产品案例拆解

Continents:

1. **AI Product Case Studies / AI 产品案例拆解**
   - Claude Code, Cursor, Perplexity, NotebookLM, Lovable, Manus, and similar AI products.
   - Focus: user, job to be done, workflow, differentiation, trust, failure point.

2. **User Problems and Use Cases / 用户问题与场景**
   - Train the habit of going from feature to user job.
   - Include user groups, scenarios, pains, current alternatives.

3. **Product Judgment Frameworks / 产品判断框架**
   - Value density, frequency, workflow embedding, trust cost, switching cost, data flywheel, model capability boundary.

4. **AI Feature Design / AI 功能设计**
   - Input/output design, controllability, citations, confirmation steps, fallback, human handoff.

5. **Growth and Monetization Observations / 增长与商业化观察**
   - Pricing, conversion, retention, PLG, B2B/B2C, subscription, seat-based versus usage-based.
   - Tone should be observational, not overconfident.

6. **Product Retrospectives / 产品复盘**
   - Evan's own projects, articles, decisions, experiments.
   - What was right, what was wrong, why.

7. **PM Skill Stack / 产品经理能力栈**
   - Requirements, user interviews, data awareness, PRD, roadmap, communication, cross-functional work.
   - This is a growth record, not self-praise.

### 7.4.6 Personal Systems

Positioning:

This planet shows how Evan turns inputs into ideas, judgments, writing, projects, and action. It is not a generic self-improvement page.

Default continent:

- Creative Output Loop / 创作输出循环

Continents:

1. **Idea Inbox / 想法收件箱**
   - New ideas triggered by news, papers, products, social changes, conversations, or personal observations.
   - Examples include AI consciousness discussion, product drafts, and product visions.
   - Most entries are observing or working hypothesis.

2. **Concept Prototypes / 概念原型**
   - Product drafts, feature ideas, system architecture ideas.
   - More formed than raw ideas, but not necessarily built.

3. **Personal Vision / 个人愿景**
   - Long-term directions, values, and commitments.
   - Must stay restrained. Prefer "what I am trying to validate" over grand declarations.

4. **Thinking Models / 思维模型**
   - 5D thinking, metacognition, systems thinking, judgment frameworks.

5. **Learning System / 学习系统**
   - How Evan reads, organizes knowledge, forms judgments, writes posts, and builds projects.
   - Connects to RAG and Karpathy-style wiki.

6. **Creative Output Loop / 创作输出循环**
   - Input to judgment to article to project to retrospective to revision.
   - Default entry because it explains why this planet exists.

7. **Self-Review / 自我复盘**
   - Reviews of ideas, projects, judgments, and workflows.
   - Shows willingness to revise rather than always appear right.

## 7.5 Content Types

The atlas should not treat everything as a blog post. Use structured content types.

| Type | Purpose | Example |
| --- | --- | --- |
| Signal | Important external event plus Evan's judgment. | Claude release, NVIDIA hardware shift, FDE trend. |
| Thesis | Durable judgment that can be revised. | RAG is a knowledge compilation layer. |
| Explainer | Teaches a concept clearly. | Agent architecture overview. |
| Case Study | Breaks down a product, workflow, or company move. | Cursor product workflow analysis. |
| Project Evidence | Connects a project to a planet/continent. | ErrorPare under Debugging and Error Repair. |
| Practice Note | Personal workflow or implementation note. | How Evan uses Codex for review loops. |
| Open Question | An unanswered question worth tracking. | When does long context replace vector search? |
| Revision | Change record for a thesis, signal, or claim. | Updated after new evidence or project result. |
| Resource | External paper, article, repo, dataset, doc, video. | Karpathy LLM Wiki gist, qmd repo. |

## 7.6 Status System

Every substantive entry should have a status.

| Chinese | English | Use |
| --- | --- | --- |
| 观察中 | Observing | Worth tracking, not enough judgment yet. |
| 工作假设 | Working Hypothesis | Evan has a current view, but evidence is incomplete. |
| 工程实践中 | In Practice | Being tested in a project or workflow. |
| 已验证 | Verified | Supported by project evidence, repeated use, or strong external evidence. |
| 已修订 | Revised | Earlier judgment changed after new evidence. |

Status behavior:

- Status must be visible on cards and details.
- Status should affect visual tone, not only text.
- "Verified" should be used carefully.
- "Revised" should link to revision notes.
- Do not hide uncertainty. Mark it.

## 7.7 Priority System for Frontier Signals

Only the Frontier Signal Log uses priority labels.

| Chinese | English | Definition |
| --- | --- | --- |
| 重磅 | Major | Changes capability boundary, infrastructure cost, platform ecosystem, governance, or 6 to 18 month product/engineering direction. |
| 行业参考 | Industry Reference | Does not change the whole field, but shows reusable product, engineering, workflow, or market patterns. |
| 讨论价值 | Discussion-Worthy | High uncertainty, but valuable because of controversy, risk, counterexample, or possible long-term impact. |

Do not add "观察记录" in V1. The lack of a low-value bucket should keep the signal threshold high.

## 7.7A Public Atlas Maintenance Workflow

This section is added after CEO review. It does not reduce the V1 product scope. It defines how public atlas content stays trustworthy once the first prototype exists.

The public atlas is not a dumping ground for every note. It is the public-facing layer of a deeper wiki. Entries must earn their place through evidence, relevance, and maintenance discipline.

### 7.7A.1 Entry SOP

Use this workflow when adding a new public atlas entry.

1. **Capture the candidate**
   - Start from a source, article, project, product experience, signal, idea, or internal wiki note.
   - Record the trigger: why this candidate is worth remembering.
   - Do not publish raw thoughts directly if they lack context, source, or status.

2. **Decide whether it belongs in the public atlas**
   - Publish if it helps a visitor understand Evan's thinking, technical judgment, product judgment, project evidence, or learning trajectory.
   - Publish if it has enough context for a stranger to understand without private background.
   - Publish if uncertainty can be marked honestly.
   - Keep internal if it contains private notes, unpublished personal details, sensitive work material, unfinished emotional processing, private conversations, credentials, private repo details, or claims that cannot be sourced.
   - Defer if the idea is interesting but lacks source, judgment, status, or connection to a planet/continent.

3. **Select the entry type**
   - Choose exactly one primary type from the atlas entry types: signal, thesis, explainer, case study, project evidence, practice note, open question, revision, or resource.
   - Add secondary tags only if they help routing, search, or related-entry display.
   - If an entry feels like multiple types, choose the type that best explains its user job.

4. **Attach planet and continent**
   - Assign at least one planet.
   - Assign at least one continent under that planet.
   - Assign more than one planet only when the connection is real, not because cross-linking looks impressive.
   - If no continent fits, update the IA deliberately instead of forcing the entry into a bad bucket.

5. **Write bilingual title and summary**
   - Provide `title.en`, `title.zh`, `summary.en`, and `summary.zh`.
   - Chinese should be natural Chinese, not word-by-word translation.
   - Keep common technical terms such as Agent, RAG, LLM, MCP, and GPU in English when that is clearer.
   - Use Chinese terms for less universal concepts, for example "具身智能" instead of "Embodied AI" in Chinese mode.

6. **Set status**
   - Choose one status: observing, working hypothesis, in practice, verified, or revised.
   - Use verified only when supported by project evidence, repeated practice, strong external evidence, or a clear reproducible result.
   - If the status is revised, link or write revision notes.

7. **Add source requirements**
   - Add at least one source for signals, case studies, explainers, tool evaluations, and external claims.
   - Prefer official sources, papers, repos, product docs, direct product usage, or Evan's own project evidence.
   - If using secondary reporting, label it as secondary.
   - If no source exists, keep the entry internal or mark it as an open question with a clear uncertainty note.

8. **Link related posts and projects**
   - Add `relatedPostSlugs` when existing blog posts support the entry.
   - Add `relatedProjectSlugs` when project work proves or tests the entry.
   - Do not create fake project evidence. If no project exists, leave the field empty.

9. **Set timestamps and revision fields**
   - Add `createdAt` and `lastUpdated`.
   - Add `lastReviewed` if the entry contains time-sensitive claims.
   - Add `nextReviewDue` for signals, case studies, tool evaluations, and product/model judgments.
   - Add `revisionNotes` when a judgment changed or confidence moved.

10. **Review before publishing**
   - Check that the entry has a clear user job.
   - Check source links.
   - Check bilingual copy.
   - Check status honesty.
   - Check that the entry does not reveal private or sensitive material.

### 7.7A.2 Public, Internal, and Deferred Boundaries

| Destination | Allowed Content | Examples |
| --- | --- | --- |
| Public atlas | Polished or understandable entries with source, status, and public relevance. | RAG as knowledge compilation, ErrorPare as debugging evidence, Claude Code workflow notes. |
| Internal wiki | Raw notes, private reflections, early drafts, sensitive project details, personal planning, unsourced observations. | Private idea fragments, unpublished career notes, private meeting notes. |
| Deferred queue | Promising but underdeveloped entries missing source, judgment, bilingual summary, status, or planet mapping. | New product idea with no evidence, signal with unclear impact. |

Publication rule:

> Public atlas entries must be useful to a stranger and honest about their certainty.

### 7.7A.3 Staleness Policy

Knowledge Atlas should make stale content visible and repairable. Stale content is not failure. Unmarked stale content is failure.

Content becomes stale when:

- A claim depends on an old product, model, API, tool, price, benchmark, regulation, or market condition.
- A signal's expected impact did not happen, changed direction, or was superseded.
- A source link is dead, moved, paywalled unexpectedly, or contradicted by newer evidence.
- A product, model, or tool judgment changed after real use.
- A project status changed and the entry still describes the old state.
- A thesis was challenged by stronger evidence or a better explanation.
- A case study uses outdated UI, pricing, feature behavior, positioning, or user segment.

Staleness labels:

| Label | Meaning | Required Action |
| --- | --- | --- |
| Fresh | Reviewed recently enough for its content type. | No action. |
| Needs Review | Review date passed or important context may have changed. | Re-check sources and claims. |
| Stale | Known outdated or contradicted content. | Mark visibly, revise or archive. |
| Archived | Preserved for history but no longer current guidance. | Remove from default prominent surfaces. |

Review frequency by content type:

| Entry Type | Default Review Frequency | Notes |
| --- | --- | --- |
| Signal | 30 to 60 days after publication, then after major related events. | Signals age fast. Revisit impact and priority. |
| Thesis | Quarterly, or when major evidence changes. | Stable theses can stay visible if source and confidence still hold. |
| Project evidence | Monthly while active, quarterly when stable. | Must match current project status and repo/demo availability. |
| Case study | Every 60 to 90 days. | Products change quickly. Check UI, pricing, positioning, and feature set. |
| Tool evaluation | Every 30 to 60 days for active tools. | Models, pricing, reliability, and APIs shift quickly. |
| Explainer | Quarterly or when core concept shifts. | Basics age slower, but examples may stale. |
| Practice note | Quarterly or when workflow changes. | Personal workflows change with tooling. |
| Open question | Monthly until answered, revised, or dropped. | Avoid accumulating dead questions. |
| Resource | Quarterly link check. | Check dead links and source quality. |
| Revision | No fixed review. | Revision records are historical. |

Staleness handling workflow:

1. **Detect**
   - Use `nextReviewDue`, broken-link checks, manual review, user feedback, interview feedback, or new source evidence.

2. **Mark**
   - Set stale label to Needs Review or Stale.
   - Show the label on entry cards and entry detail if the issue affects user trust.

3. **Re-check**
   - Re-open primary sources.
   - Check related posts/projects.
   - Check whether the entry's status, priority, and related links still hold.

4. **Decide**
   - Keep as-is if still accurate.
   - Revise if the core value remains but details changed.
   - Downgrade status if confidence fell.
   - Archive if the entry is no longer useful as current guidance.
   - Split if the entry mixed historical note and current judgment.

5. **Record**
   - Update `lastReviewed`, `lastUpdated`, `nextReviewDue`, and `revisionNotes`.
   - Future internal wiki should append this to `log.md`.

### 7.7A.4 Revision Cadence

Revisions are part of the product. They show scientific discipline and make the atlas safer to trust.

Revision triggers:

- **Scheduled review:** content reaches its review date.
- **Major event:** a new model, product release, pricing change, regulation, benchmark, or platform shift changes the context.
- **Project practice result:** Evan builds, tests, deploys, or abandons something that changes the judgment.
- **External evidence change:** official docs, papers, repos, source reporting, or direct product behavior changes.
- **User or interview feedback:** a visitor, interviewer, collaborator, or peer exposes confusion, weak evidence, or a better framing.
- **Broken source:** a citation becomes unavailable or no longer supports the claim.
- **Internal wiki update:** ingest/query/lint work finds contradiction, stale claims, or better synthesis.

Cadence:

- Weekly lightweight pass: review newest public entries, broken links, and signals with high priority.
- Monthly maintenance pass: review signals, active project evidence, tool evaluations, and open questions.
- Quarterly deep pass: review theses, explainers, case studies, planet IA, and status distribution.
- Event-driven pass: run immediately when a major related event affects a public judgment.

How revisions appear:

- Entry detail must show a short revision note when a meaningful change happened.
- Recent Updates should include revisions once revision data exists.
- Revision notes should include date, what changed, why it changed, and evidence used.
- If a revision materially changes the old judgment, the old judgment should be summarized rather than silently erased.
- Future internal wiki should append revision events to `log.md` with a parseable prefix.

Future `log.md` format:

```text
## [2026-06-09] revision | rag-as-knowledge-compilation
Changed status from working-hypothesis to in-practice after linking SecondBrain and public wiki rebuild evidence.
Sources: content/blog/karpathy-ai-learning-system.md, content/projects/secondbrain.md
```

Revision detail fields:

```ts
interface AtlasRevisionNote {
  date: string
  summary: LocaleText
  reason: LocaleText
  evidenceLinks: string[]
  previousStatus?: AtlasStatus
  nextStatus?: AtlasStatus
}
```

## 7.8 Data-Driven Visual Encoding

Planet visuals should be driven by current site and wiki data. Do not manually decorate planets only because it looks good.

### 7.8.1 Visual Feature Rules

| Visual Feature | Meaning | Data Source |
| --- | --- | --- |
| Planet size | Content density | Weighted count of posts, wiki entries, theses, and project links. |
| Satellites | Projects | Related `content/projects/*.md` plus future project evidence entries. |
| Orbit crossings | Cross-domain connections | Entries or posts mapped to multiple planets. |
| Rings | Durable theses or long-running principles | Thesis entries with stable or repeated use. |
| Glow | Recent activity | Entries/posts updated or created in recent 30 to 60 days. |
| Dark zones | Open questions and unverified hypotheses | Open Question entries and Working Hypothesis status. |
| Orbit speed | Recent activity, lightly expressed | Recent activity score, capped to avoid distraction. |

### 7.8.2 Scaling Rules

Use compressed scaling. If one planet has far more posts, it should look more important but not dominate the page.

Suggested formulas for prototype:

```text
contentScore = posts * 1 + projects * 2 + theses * 1.5 + openQuestions * 0.5
planetRadius = clamp(36, 72, 34 + sqrt(contentScore) * 8)
satelliteCount = min(projectCount, 5)
glowIntensity = clamp(0.15, 0.9, recentActivityScore / maxRecentActivityScore)
ringCount = min(stableThesisCount, 3)
darkPatchCount = min(openQuestionCount + workingHypothesisCount, 5)
orbitSpeed = baseSpeed * clamp(0.8, 1.25, 1 + recentActivityScore * 0.04)
```

Prototype can use approximate values if wiki metadata is not ready, but it must separate real data from placeholder values.

### 7.8.3 Current Data Anchors

Initial prototype can derive from:

- Blog posts in `content/blog`.
- Projects in `content/projects`.
- Existing tags and categories.
- Manual planet mapping config.
- Manual continent mapping config.

Do not rely only on `src/lib/topics.ts`. It is useful as a reference but not enough for the new product.

## 7.9 Bilingual Rules

All visible content must support English and Chinese.

Rules:

- Chinese mode should use natural Chinese.
- English mode should use professional English.
- Chinese and English do not need word-for-word translation, but the meaning must match.
- Common technical terms can remain English in Chinese mode.
- Less common or more natural Chinese terms should be localized.
- All planet, continent, status, priority, content type, and UI labels must come from structured i18n data, not hard-coded scattered strings.
- Existing corrupted Chinese strings must be repaired or replaced.

Examples:

| English | Chinese Mode |
| --- | --- |
| AI Agents | AI Agents |
| RAG | RAG |
| LLM | LLM |
| MCP | MCP |
| GPU | GPU |
| Embodied Intelligence | 具身智能 |
| AI Governance | AI 治理 |
| Frontier Models | 前沿模型 |
| AI Infrastructure | AI 基础设施 |
| Research-to-Product Translation | 研究到产品转化 |
| Product Judgment | 产品判断 |
| Personal Systems | 个人系统 |
| Knowledge Compilation | 知识编译层 |
| Trust and Hallucination Control | 可信度与幻觉控制 |

## 7.10 Auxiliary Entrances

Traditional entrances remain, but they are secondary.

Auxiliary entry order:

1. **Search**
   - For visitors who know what they want.
   - Search planets, continents, entries, posts, and projects.

2. **Recent Updates**
   - Shows the system is alive.
   - Should include latest posts, latest signals, latest revisions, and latest project updates when available.

3. **Index/List Mode**
   - Complete non-3D fallback.
   - Useful for SEO, accessibility, mobile, and focused browsing.

Placement:

- Desktop: right side panel, bottom drawer, or compact "Index / Search" control.
- Mobile: collapsible panel or tabbed drawer below the planet switcher.
- Reduced motion: show list/index mode by default or make it one click away.

## 7.11 Accessibility and Reduced Motion

The atlas must not require WebGL to access content.

Requirements:

- All planets are also available as buttons or links.
- All continents are reachable through HTML controls.
- All entries open in semantic HTML.
- Keyboard navigation works for planet, continent, and entry selection.
- Focus state is visible.
- Motion respects `prefers-reduced-motion`.
- Reduced-motion users should skip fly-in animations.
- Canvas or WebGL must have an accessible alternative.
- Important text should not be rendered only in canvas.
- Color should not be the only status indicator.

## 7.12 Responsive Behavior

### Desktop

- Full 3D orbit view can be primary.
- Auxiliary panel can sit beside the orbit.
- Entered planet state can use mini star map and wide 2D content layout.
- Entry detail can open in a right-side panel.

### Tablet

- Orbit can be simplified.
- Auxiliary panel may collapse.
- Planet surface should use two-column layout where space allows.

### Mobile

- Avoid tiny 3D controls.
- Use simplified 2D planet list or compact animated orbit.
- Mini star map becomes horizontal planet switcher.
- Entry detail opens as full-screen sheet.
- Text must not be cramped inside cards.

## 7.13 Technology Guidance

### 7.13.1 Rendering

Preferred approach:

- Use Three.js or React Three Fiber only for the orbit and fly-in layer if the team is comfortable.
- Use DOM/React components for all text, links, cards, details, search, and content panels.
- Consider a 3D-like Canvas/CSS prototype first if full WebGL would slow V1.

Do not build a pure 3D terrain interface for V1. The planet surface should be 2D.

### 7.13.2 Data Model

Introduce a structured atlas data model, likely under `src/lib/knowledgeAtlas.ts` or similar.

Suggested interfaces:

```ts
type LocaleText = {
  en: string
  zh: string
}

type AtlasStatus =
  | 'observing'
  | 'working-hypothesis'
  | 'in-practice'
  | 'verified'
  | 'revised'

type SignalPriority = 'major' | 'industry-reference' | 'discussion-worthy'

type AtlasEntryType =
  | 'signal'
  | 'thesis'
  | 'explainer'
  | 'case-study'
  | 'project-evidence'
  | 'practice-note'
  | 'open-question'
  | 'revision'
  | 'resource'

interface AtlasEntry {
  slug: string
  type: AtlasEntryType
  title: LocaleText
  summary: LocaleText
  judgment?: LocaleText
  status: AtlasStatus
  priority?: SignalPriority
  planetSlugs: string[]
  continentSlugs: string[]
  relatedPostSlugs: string[]
  relatedProjectSlugs: string[]
  sourceLinks: Array<{
    title: string
    url: string
    sourceType: 'official' | 'paper' | 'repo' | 'article' | 'interview' | 'internal'
  }>
  lastUpdated: string
  revisionNotes?: LocaleText[]
}

interface AtlasContinent {
  slug: string
  title: LocaleText
  description: LocaleText
  defaultEntrySlug?: string
}

interface AtlasPlanet {
  slug: string
  title: LocaleText
  description: LocaleText
  defaultContinentSlug: string
  continents: AtlasContinent[]
  visual: {
    color: string
    orbitRadius: number
    baseSize: number
  }
}
```

### 7.13.3 Data Sources

V1 can combine:

- Manual atlas config.
- Existing blog metadata.
- Existing project metadata.
- Future wiki entries.
- Future `index.md` and `log.md`.

For prototype, manual entries are acceptable if clearly structured. The data layer should be ready for future generated wiki content.

### 7.13.4 Internal Wiki Preparation

V1 does not need to fully implement the internal Karpathy wiki, but it should not block it.

Future directory concept:

```text
knowledge/
  raw/
    sources/
    assets/
  wiki/
    index.md
    log.md
    planets/
    entries/
    resources/
  schema/
    AGENTS.md or WIKI_SCHEMA.md
```

Future operations:

- Ingest source.
- Query wiki.
- File answer back into wiki.
- Lint wiki.
- Update index.
- Append log.
- Publish selected entries to public atlas.

## 7.14 UX Copy Principles

Do:

- Use concrete labels.
- Show evidence.
- Mark uncertainty.
- Keep tone calm, clear, and technical when needed.
- Let structure imply capability.

Do not:

- Say "Evan is rigorous" or similar claims.
- Use grand claims like "my thought universe."
- Over-hype productivity.
- Present hypotheses as facts.
- Turn the atlas into a game with points, quests, NPCs, badges, or achievements.

## 7.15 V1 Non-Goals

V1 should not include:

- Full internal LLM wiki ingestion automation.
- Public write actions.
- GitHub write actions.
- Admin controls exposed to visitors.
- A full RAG chat backend.
- Real-time news crawling.
- Daily AI news feed.
- Pure 3D planet terrain browsing.
- User accounts.
- Comments.
- Voting.
- Private notes.
- Paid resource area.

## 7.16 Assumptions

1. Visitors will understand a 2.5D atlas if the 2D content is clear.
2. The 3D orbit will improve memorability without hurting credibility if restrained.
3. The six-planet structure is enough for V1.
4. Manual atlas metadata is acceptable for prototype, as long as the model can later connect to generated wiki pages.
5. Bilingual content can be maintained if labels and entries are structured.
6. Business and career signals should stay inside AI Research until content density justifies a separate planet.
7. The current blog/project corpus is enough to seed prototype content, but more structured entries will be needed for a strong launch.

## 8. Release

## 8.1 Suggested Build Phases

### Phase 1: IA and Data Foundation

Goal:

Create the structured atlas data model and seed all planets, continents, and initial placeholder/real entries.

Deliverables:

- `knowledgeAtlas` data module.
- Six planets.
- All V1 continents.
- Status labels.
- Priority labels for Frontier Signal Log.
- Initial mapping from existing posts/projects to planets.
- Bilingual names and descriptions.

Exit criteria:

- Data can render without the 3D layer.
- Invalid slugs handled.
- No corrupted Chinese copy in atlas data.

### Phase 2: 2D Atlas Experience

Goal:

Build the complete 2D fallback first.

Deliverables:

- `/knowledge` route.
- Planet list/index mode.
- Planet surface.
- Continent navigation.
- Entry cards.
- Entry detail panel/sheet.
- Search and recent updates.
- URL state.
- Mobile layout.

Exit criteria:

- Full experience works with JavaScript and without relying on WebGL.
- All content reachable by keyboard.
- Direct URLs restore state.

### Phase 3: 3D Orbit and Transition Layer

Goal:

Add the 3D or 3D-like orbit layer on top of the working 2D experience.

Deliverables:

- Full orbit view.
- Slow planet revolution.
- Click-to-enter fly-in.
- Cloud/atmosphere transition.
- Mini star-map navigation after entry.
- Reduced-motion behavior.
- Performance guardrails.

Exit criteria:

- 3D enhances the experience but does not block content.
- Motion can be skipped.
- Mobile fallback is usable.

### Phase 4: Visual Encoding and Content Proof

Goal:

Connect planet visuals to real site data.

Deliverables:

- Planet size based on content density.
- Satellites from project links.
- Glow from recent activity.
- Rings from thesis count.
- Dark zones from open questions/hypotheses.
- Orbit crossings from cross-domain entries.

Exit criteria:

- Visuals have documented data sources.
- Placeholder values are visibly marked in code or comments, not silently treated as truth.

### Phase 5: QA and Prototype Handoff

Goal:

Make the prototype stable enough for review, user feedback, and the next implementation plan.

Deliverables:

- Desktop screenshots.
- Mobile screenshots.
- Reduced-motion screenshots or video.
- Route smoke checks.
- Accessibility pass.
- Build/lint/test pass.
- Known risks list.

Exit criteria:

- Product owner can review the prototype against this PRD.
- Developer can explain how to add a new planet, continent, entry, or source.

## 8.2 V1 Acceptance Criteria

### Product

- The page feels like a professional knowledge atlas, not a dashboard and not a game.
- The first screen makes the six-domain structure clear.
- Visitors can enter a planet and understand its default continent within 10 seconds.
- The experience implicitly shows breadth, independent judgment, practical work, and honesty.

### Information Architecture

- Six planets exist.
- Every planet has default continent.
- Every planet has all V1 continents listed in this PRD.
- Continents are problem domains, not raw content-type buckets.
- Entries can connect to multiple planets and continents.

### Interaction

- Planets orbit the center in the full view.
- Clicking a planet triggers a short transition.
- Entered planet state shows a mini star-map navigation.
- URL state updates without full page navigation.
- Back/forward works.
- Search, recent updates, and list mode are present as secondary entries.

### Content

- Real entries show sources or related posts/projects.
- Placeholder entries are clearly marked for prototype.
- Frontier signals use only the three approved priorities.
- Status labels are visible.
- Chinese and English names render correctly.

### Technical

- `/knowledge` builds.
- No public write actions.
- Existing routes still work.
- No important content exists only inside canvas.
- Reduced-motion mode works.
- Mobile layout is usable.

### Performance

- Initial render should not block on heavy 3D assets.
- Use lazy loading for 3D if needed.
- Provide fallback if WebGL fails.
- Avoid excessive animation on low-end devices.

## 8.3 Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| 3D becomes gimmicky | Hurts credibility | Keep 3D only for entry and navigation. Put serious content in 2D. |
| Content model too manual | Hard to maintain | Use structured data now, connect to wiki/index later. |
| Chinese localization breaks | Bad visitor experience | Centralize i18n and repair corrupted strings. |
| Mobile 3D is awkward | Users bounce | Use 2D mobile fallback and horizontal planet switcher. |
| Too many placeholder entries | Prototype feels empty | Seed each planet with at least a few real posts/projects. |
| Frontier Signal Log becomes news feed | Unsustainable | Only collect major, industry reference, or discussion-worthy events. |
| Product Judgment sounds too senior | Feels inauthentic | Frame as systematic training and accumulation. |

## 8.4 Open Questions

These should not block the first prototype:

1. Should the internal wiki live inside this repo or a separate repo?
2. Should public atlas entries be generated from Markdown frontmatter or a TypeScript config first?
3. How much 3D polish is needed before first public release?
4. Should search be local fuzzy search in V1, or just filter structured entries?
5. Should existing blog posts be backfilled with atlas metadata in frontmatter?
6. Should projects receive richer evidence metadata beyond tags/category?

## 8.5 Related Development Plans

The PRD remains the product source of truth. The linked development plans translate it into execution phases. These plans preserve the full Knowledge Atlas direction: 2.5D interaction, six planets, URL state, bilingual support, auxiliary entrances, data-driven visual encoding, accessibility, and phased release.

Master plan:

- [Knowledge Atlas Development Plan](./development-plan.md)

Design brief:

- [Knowledge Atlas Design Brief](./design-brief.md)

Recommended execution order:

1. [IA and Data Foundation](./development/01-ia-data-foundation.md)
2. [Content Maintenance Workflow](./development/02-content-maintenance-workflow.md)
3. [Bilingual and i18n Repair](./development/03-bilingual-i18n-repair.md)
4. [URL State and Routing](./development/04-url-state-routing.md)
5. [2D Fallback and Proof Experience](./development/05-2d-fallback-proof-experience.md)
6. [Planet Surface and Continent Views](./development/06-planet-surface-continent-views.md)
7. [Entry Detail and Content Cards](./development/07-entry-detail-content-cards.md)
8. [Auxiliary Search, Recent Updates, and Index Mode](./development/08-auxiliary-search-recent-index.md)
9. [3D Orbit and Transition Layer](./development/09-3d-orbit-transition-layer.md)
10. [Data-Driven Visual Encoding](./development/10-data-driven-visual-encoding.md)
11. [Accessibility, Reduced Motion, and Responsive QA](./development/11-accessibility-responsive-qa.md)

## Appendix A: First Prototype Content Seeding

Suggested seed mapping from current content:

### AI Research

- `nvidia-rtx-spark-personal-agent-pc.md`
- `fde-ai-frontier-deployment-engineer.md`
- `anthropic-claude-opus-4-8-dynamic-workflows.md`
- `ai-fast-mode-hardware-economics.md`
- `sequoia-ai-ascent-2026.md`
- `ai-math-research-2026.md`
- `lidar-causal-world-model.md`

### AI Agents

- `agent-workflow-guide.md`
- `a2a-protocol-agent-interoperability.md`
- `harness-engineering-agent-era.md`
- `claude-agent-teams.md`
- `ouroboros-self-evolving-agent.md`
- `jeff-dean-50-agents-future-developers.md`

### RAG / Knowledge Systems

- `karpathy-ai-learning-system.md`
- `5d-thinking-ai-engineer.md`
- Project: `SecondBrain`

### Developer Tools

- `openclow-webui-troubleshooting.md`
- `agent-workflow-guide.md`
- Project: `ErrorPare`
- Project: `Model Catalog Builder`
- Future project/reference: `PromptPilot`, if available in repo/content.

### Product Judgment

- `sequoia-ai-ascent-2026.md`
- `fde-ai-frontier-deployment-engineer.md`
- `anthropic-claude-opus-4-8-dynamic-workflows.md`
- `purpose-profit-dan-koe.md`

### Personal Systems

- `5d-thinking-ai-engineer.md`
- `purpose-profit-dan-koe.md`
- `ai-consciousness-functional-emotions.md`
- Future entries: product drafts, product visions, idea inbox notes.

## Appendix B: Prototype Page Skeleton

Suggested page structure:

```text
/knowledge
  OrbitStage
    Planet nodes
    AuxiliaryPanel
      Search
      RecentUpdates
      IndexMode
  PlanetSurface
    MiniStarMap
    PlanetHeader
    ContinentTabs
    DefaultContinentOverview
    EntryGrid
    EntryDetailPanel
```

Render logic:

```text
if no planet query:
  show full orbit
  show secondary panel
else:
  show planet surface
  show mini star map
  restore continent and entry from query
```

Reduced motion:

```text
if prefers-reduced-motion:
  skip fly-in
  use fade or direct state change
  show 2D planet list instead of animated orbit when needed
```

## Appendix C: Definition of Done for First Prototype

The first prototype is done when Evan can:

1. Open `/knowledge`.
2. See six orbiting planets.
3. Click RAG and enter the Knowledge Compilation continent.
4. Use the URL to share the exact RAG state.
5. Switch from RAG to AI Agents using the mini star map.
6. Open an entry detail and see status, sources, related posts, and projects.
7. Switch language and see natural Chinese labels.
8. Use search or list mode without relying on 3D.
9. View the page on mobile without broken layout.
10. Run the app without breaking existing routes.
