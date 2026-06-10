# Knowledge Atlas Design Brief

Status: Draft V1  
Created: 2026-06-09  
Source PRD: [Knowledge Atlas PRD](./prd.md)  
Development plan: [Knowledge Atlas Development Plan](./development-plan.md)

## 0. Document Purpose

This brief translates the Knowledge Atlas PRD into a design-ready artifact for low-fidelity prototype, visual design, motion specification, and frontend implementation.

Knowledge Atlas is the new public knowledge system for `/knowledge`. It uses a 2.5D hybrid model:

- 3D creates entry feeling.
- 2D creates credibility.

It is not a game, a show-off demo, a generic dashboard, or a blog category page. It should feel like a professional, restrained, memorable public knowledge map. Visitors should infer Evan's thinking quality through structure, evidence, sources, project links, status labels, and revisions. The page must not explicitly claim that Evan is rigorous, deep, independent, or visionary.

## 1. Design Goals

### 1.1 First Impression

The first impression should be:

- "This person has a real knowledge system, not just scattered posts."
- "The structure is broad, but not random."
- "The visual idea is memorable, but the content is serious."
- "I can quickly inspect evidence, sources, projects, and revisions."

The orbit layer should make the page feel distinct within Evan's personal site. The 2D content layer should quickly pull the visitor back into trust: readable text, clear status, direct links, and no vague self-promotion.

### 1.2 Visitor Understanding Timeline

| Time on Page | What the Visitor Should Understand |
| --- | --- |
| 30 seconds | There are six major knowledge planets. This is a public atlas of Evan's thinking, not a blog archive. The visitor can enter a planet or use Search, Recent Updates, or Index Mode. |
| 60 seconds | Each planet has subdomains, called continents. Entries are not just articles. They include thesis, signals, project evidence, tool evaluations, case studies, open questions, and revisions. |
| 3 minutes | Evan connects frontier AI signals, Agent/RAG knowledge, developer tools, product judgment, and personal systems into a maintained knowledge structure. Claims have status, sources, related work, and revision history. |

### 1.3 Professional Use Cases

For career and interview display, the page should make it easy to evaluate:

- Breadth of attention across AI, tools, product, systems, and personal workflows.
- Ability to explain AI Agents and RAG clearly.
- Ability to connect knowledge to engineering and product practice.
- Taste for evidence, source boundaries, revision, and honest uncertainty.
- Communication quality in both Chinese and English.

For technical peers, it should reveal how Evan thinks. For recruiters and interviewers, it should reduce the time needed to find proof. For future Evan and agent maintainers, it should expose a maintainable structure, not a one-off visual shell.

### 1.4 Exploration and Credibility Balance

Exploration is the entry mechanism. Credibility is the lasting value.

The 3D-like orbit should make visitors want to enter. Once inside, the page must become calmer, denser, and easier to read. If animation competes with content, the design is wrong. If the page becomes only cards and filters, it loses the atlas memory point.

## 2. Target Users and Usage Scenarios

| User Type | What They Want to Judge | What They Need to See | What Must Not Distract Them |
| --- | --- | --- | --- |
| Recruiter / Interviewer | Is Evan credible, thoughtful, and useful in an AI product role? | Six-domain structure, concise entry summaries, related projects, status labels, source links, clear Chinese/English copy. | Long animation, vague claims, missing evidence, playful game UI, unclear navigation. |
| Technical Peer / Builder | Does Evan understand AI systems and developer tooling beyond surface usage? | AI Agents, RAG, Developer Tools planets, implementation notes, tool evaluations, project evidence, tradeoff judgment. | Overdesigned visuals, hidden text in canvas, shallow category labels, marketing-style copy. |
| AI Product or Engineering Collaborator | Can Evan connect frontier signals, user value, engineering constraints, and product judgment? | Product Judgment planet, AI Research signals, case studies, working hypotheses, related posts/projects, revision notes. | Dashboard clutter, too many placeholder entries, unsupported predictions. |
| Ordinary Reader | What does this person care about, and where should I start? | Plain-language planet descriptions, default continents, readable cards, Index Mode, Search, Recent Updates. | Specialist jargon without explanation, tiny controls, complex 3D interaction. |
| Future Evan and Agent Maintainer | Can this system be updated, checked, and extended without becoming a mess? | Entry SOP fields, stale status, revision notes, source requirements, predictable IA, URL state. | One-off layout tricks, manual-only visual rules, unstructured copy, hidden state. |

## 3. Design Principles

### 3.1 3D Creates Entry Feeling, 2D Creates Credibility

The orbit, planet focus, and transition create a sense of entering Evan's knowledge space. They do not carry the core content. The core content lives in HTML, with readable text, links, status, and evidence.

### 3.2 Credible Before Impressive

The first prototype should prove that the atlas is useful even if the 3D layer is disabled. The 2D fallback is not a backup afterthought. It is the credibility baseline.

### 3.3 Animation Is Navigation, Not Performance

Motion should explain spatial state:

- Which planet am I entering?
- What changed after the click?
- How do I return or switch planets?
- Why did the orbit shrink into a mini star map?

Motion should not become a decorative show.

### 3.4 Evidence Speaks, Not Self-Promotion

Do not write copy like "I am rigorous" or "I have deep judgment." Use evidence:

- source links
- project links
- related posts
- current status
- revision notes
- stale markers
- open questions
- thesis changes over time

### 3.5 Content Must Not Be Trapped in Canvas

Canvas, WebGL, CSS 3D, or Framer-like animation may render the orbit and transition. They must not render core titles, summaries, sources, project links, or detail content as inaccessible canvas text.

### 3.6 Core Content Must Be HTML Accessible

Every planet, continent, entry card, entry detail, link, source, status, and update must be reachable through semantic HTML. Keyboard and screen reader users should still understand the atlas.

### 3.7 Chinese Is a First-Class Language

Chinese UI and entry copy must feel natural. It cannot be a rough translation of English labels. Common technical terms may remain English when that is the clearest option.

### 3.8 Professional, Restrained, Memorable

The design should be memorable because the atlas metaphor is sharp and the information structure is unusual. It should not rely on loud neon, childish planets, inflated hero copy, or novelty effects.

### 3.9 No Game Systems

Do not add points, NPCs, quests, achievements, collectibles, or game-like mission language. The visitor is exploring a knowledge map, not playing a game.

## 4. Information Architecture Design

### 4.1 Six Planets

The six planets are the top-level domains from the PRD.

| Planet | Chinese Label | Visual Role | Content Role |
| --- | --- | --- | --- |
| AI Research / Frontier Signals | 前沿 AI 信号 | A fast-moving planet with signal activity and visible update rhythm. | Shows frontier attention and independent interpretation of major events. |
| AI Agents | AI Agents | A structured, architectural planet. It should feel modular and layered. | Shows whether Evan can explain Agent architecture, models, memory, workflows, and products. |
| RAG / Knowledge Systems | RAG / 知识系统 | A compilation and archive planet, calmer and more systematic. | Shows RAG as a long-term knowledge system, not only retrieval. |
| Developer Tools | 开发者工具 | A practical workshop planet. It should imply workflows, tools, and automation. | Shows how Evan uses, evaluates, automates, and builds AI-native developer tools. |
| Product Judgment | 产品判断 | A judgment and case-study planet. It should feel analytical, not managerial. | Shows systematic learning as a new AI product manager. |
| Personal Systems | 个人系统 | A memory and output-loop planet. It should feel personal but not diary-like. | Shows how inputs become ideas, writing, projects, and durable systems. |

### 4.2 Continents

Continents are subproblem domains, not content-type filters.

For example, RAG has "Knowledge Compilation" as a continent because it is a thesis area. It should not be replaced by categories like "Articles," "Projects," or "Notes." The point is to show how Evan organizes the problem space.

Continent design should:

- Show the default continent as the recommended starting point.
- Let visitors scan other subdomains without losing planet context.
- Use short bilingual labels.
- Support entries of multiple types inside the same continent.
- Avoid making the surface feel like a file folder list.

### 4.3 Entry Cards

Entry cards are proof units. Each card answers:

- What is this entry?
- What type of thinking is it?
- How mature is it?
- What evidence supports it?
- What does it connect to?
- When was it last updated?

Cards should be compact enough for scanning, but not so compressed that sources and status disappear.

### 4.4 Visual Distinction by Content Type

| Entry Type | Visual Treatment | Purpose |
| --- | --- | --- |
| Thesis | Strong title, calm status, short judgment line, revision hint. | Durable judgment that can change over time. |
| Frontier Signal | Priority badge, date, source prominence, short interpretation. | Time-sensitive event with Evan's judgment. |
| Project Evidence | Related project area is visually strong. | Shows implementation, not just opinion. |
| Case Study | Structured problem/context/outcome preview. | Shows product thinking and tradeoff analysis. |
| Tool Evaluation | Pros/cons or fit/not-fit cues, related workflow links. | Shows practical judgment from use. |
| Open Question | Distinct unresolved marker, softer border, clear "not final" status. | Shows honest uncertainty without looking empty. |
| Revision | Date-first treatment, previous/current status, reason. | Shows maintenance and intellectual honesty. |

### 4.5 Why Not Content-Type Categories

If the atlas uses "Posts / Projects / Notes" as primary navigation, it becomes a blog archive. The core story becomes publishing format. That is too weak.

The atlas should organize around domains of judgment:

- What does Evan understand about AI Agents?
- How does he think RAG becomes long-term memory infrastructure?
- How does he judge new AI product signals?
- What tools and workflows has he tested or built?

Content types are secondary metadata inside each domain.

## 5. Key Page States and Prototype Scope

Low-fidelity prototypes must cover all states in this section.

### 5.1 A. `/knowledge` Orbit Home

Required behavior:

- Six planets orbit slowly around a center.
- The center should not become a giant logo or hero slogan.
- The page should not feel like a landing page. Avoid oversized marketing H1, CTA-heavy composition, and generic value-prop blocks.
- The page should not feel like a game start screen. Avoid "Start mission," "Explore the galaxy," or character-driven language.
- Each planet has a visible label or accessible label.
- Hover/focus reveals a concise bilingual planet description and content count/status hint.
- Search, Recent Updates, and Index/List Mode are present as auxiliary entrances.

Background direction:

- Use quiet spatial depth, subtle star-map/grid texture, or layered orbital lines.
- Avoid heavy black space wallpaper.
- Avoid purple-blue gradient dominance.
- Avoid decorative blobs or neon bokeh.

Auxiliary entrance treatment:

- Place Search, Recent Updates, and Index/List Mode in a restrained side rail, top utility bar, or bottom command strip.
- They should be visible but secondary to the atlas.
- On mobile, they can become primary because motion is simplified.

### 5.2 B. Planet Entered State

After clicking a planet:

- The selected planet becomes the active context.
- The orbit compresses into a mini star map navigation.
- The current planet is highlighted.
- Other planets remain available as navigation targets.
- The content surface becomes 2D and readable.
- URL state updates without a full page reload.

The mini star map should:

- Be small enough not to compete with content.
- Preserve spatial identity from the orbit.
- Support keyboard focus and accessible labels.
- Allow direct planet switching.
- Avoid tiny mobile tap targets.

### 5.3 C. Continent View

The planet surface shows continents as subproblem areas.

Required elements:

- Planet header with bilingual name and short description.
- Continent navigation with default continent emphasized.
- Active continent summary.
- Entry card grid/list for that continent.
- Optional "why this continent matters" line, but no self-praise.

Layout relationship:

- Continents act as the local IA.
- Entry cards are the proof layer inside the active continent.
- Default continent should be visually recommended, not forced.

### 5.4 D. Entry Detail

Entry detail may be a panel, modal, or sheet. The preferred desktop pattern is a right-side or centered detail panel with preserved context. The preferred mobile pattern is a full-screen sheet.

Required fields:

- title
- type
- status
- summary
- judgment
- sources
- related posts
- related projects
- last updated
- revision notes

Evidence visibility:

- Sources should be obvious and clickable.
- Related projects should be visually distinct from related posts.
- Revision notes should show what changed and why.
- Stale or needs-review content should be visible without making the page feel broken.

### 5.5 E. Mobile Fallback

Do not force small 3D on mobile.

Mobile should use:

- A horizontal planet switcher or compact planet list.
- Search and Index/List Mode as strong entry points.
- Continent navigation as segmented control, tabs, or stacked list.
- Entry detail as a full-screen sheet.
- Reduced animation by default if performance or interaction clarity suffers.

### 5.6 F. Reduced-Motion State

Reduced-motion users should get:

- No fly-in animation.
- Fade, direct state change, or short scale transition.
- No required orbit motion.
- Full access to planets, continents, entries, search, recent updates, and index mode.

Reduced motion is not "less content." It is the same content with less movement.

### 5.7 G. Empty, Placeholder, Loading, Error, and WebGL Fallback States

Placeholder rules:

- Placeholder content must be clearly marked.
- Do not imply unsupported claims are finished knowledge.
- Use status labels such as Draft, Placeholder, Needs Source, or Deferred if represented.

Empty states:

- Tell the visitor what exists in adjacent continents.
- Offer Search or Index Mode.
- Avoid "No content" dead ends.

Loading states:

- Keep layout stable.
- Do not flash the orbit repeatedly.
- Prefer skeletons for 2D content, not animated distractions.

Error states:

- URL errors should fall back to a safe default.
- WebGL/canvas failure should show the 2D atlas overview.
- Sources that fail or move should be marked as needing review if the data supports it.

## 6. Visual Direction

### 6.1 Overall Mood

Direction: professional knowledge map, restrained sci-fi, editorial, not game UI.

The page should feel like a thinking instrument with spatial memory. It can have atmospheric depth, but the reading surfaces must feel precise and trustworthy.

Recommended aesthetic mix:

- Editorial typography for hierarchy.
- Industrial/utilitarian details for metadata, sources, and status.
- Restrained sci-fi only in orbit, transition, and star-map navigation.

### 6.2 Color Direction

Avoid:

- One-note purple/blue "AI tech" palette.
- Cheap neon.
- Heavy dark-space background.
- Over-saturated gradients.
- Beige-only or slate-only monotone systems.

Preferred approach:

- Neutral reading surfaces.
- A small set of semantic accents for status and priority.
- Planet colors that are distinct but not loud.
- Dark mode that reduces saturation and protects readability.
- Light mode that still feels spatial through lines, depth, and contrast rather than black-space wallpaper.

Suggested color behavior:

- Background: near-white or deep neutral, depending on site theme.
- Orbit lines: low-contrast, precise, not glowing by default.
- Active planet: color plus size/focus, not color alone.
- Status badges: semantic and consistent.
- Priority badges: only for Frontier Signal Log.

### 6.3 Light and Dark Mode

Light mode:

- Should not look like a normal SaaS dashboard.
- Use subtle orbital linework, soft depth, and strong typography.
- Keep content panels readable with high contrast.

Dark mode:

- Should not become a generic black galaxy.
- Avoid heavy glow on every element.
- Use muted planet accents and careful contrast.
- Keep body text bright enough for long reading.

### 6.4 Typography

Typography should create trust.

Recommended roles:

- Display: distinctive but restrained, used only for page/planet headings.
- Body: highly readable, supports Chinese and English well.
- Metadata: compact, possibly mono or tabular numeric style for dates, status, source counts, and revision notes.

Rules:

- Do not use hero-scale type inside cards or panels.
- Do not use negative letter spacing.
- Do not scale font size directly with viewport width.
- Chinese and English must both look first-class.
- Long bilingual labels must wrap gracefully.

### 6.5 Cards and Panels

Cards should not become a dashboard pile.

Use cards for:

- Individual entries.
- Detail panels.
- Repeated evidence units.

Do not use cards for:

- Every page section.
- The whole hero/orbit area.
- Nested card stacks inside cards.

Panel style:

- Radius 8px or less unless the existing site system requires otherwise.
- Clear border or surface separation.
- Compact metadata rows.
- Strong source and related work zones.

### 6.6 Planet and Continent Visual Language

Planets:

- Symbolize top-level knowledge domains.
- Use size, satellites, ring, glow, dark zone, and orbit behavior as data-driven visual encoding.
- Must still have text labels and accessible descriptions.

Continents:

- Symbolize subproblem domains.
- Can be rendered as surface regions, map-like panels, or structured clusters.
- Should not look like random decorative land masses.

### 6.7 Memory Point Without Reading Sacrifice

The memory point is: "Evan's knowledge is structured like an atlas of domains, and I can inspect proof."

To preserve reading:

- Keep long text in 2D.
- Keep source links visible.
- Keep animations short.
- Keep the active continent and entry list stable.

### 6.8 Avoiding Dashboard and Childish Solar System Feel

Avoid dashboard feel:

- Do not lead with KPI tiles.
- Do not make every entry a same-size stat card.
- Do not overuse filters as the first visual hierarchy.

Avoid childish solar system feel:

- No cartoon planets.
- No playful orbit sounds or mascots.
- No mission copy.
- No bright toy palette.
- No exaggerated space icons.

## 7. 2.5D and 3D Interaction Specs

### 7.1 Rendering Scope

V1 may use lightweight 3D-like CSS, Canvas, Framer-style motion, or Three.js.

If Three.js is used:

- Use it only for orbit and transition.
- Do not render core text content in Three.js.
- Keep a 2D fallback path.
- Lazy-load the orbit layer if needed.

The design must work even if the 3D layer is replaced by a simpler prototype.

### 7.2 Orbit Speed

Principles:

- Slow enough to feel ambient.
- Never fast enough to make labels hard to target.
- Pause or reduce motion during reading and focus states.

Recommended V1 range:

- Full orbit cycle: 90s to 180s.
- Hover/focus easing: 150ms to 250ms.
- Planet click to entered state: 900ms to 1600ms on desktop.
- Reduced-motion transition: 0ms to 250ms fade or direct state change.

### 7.3 Hover, Click, and Focus States

Hover:

- Slight scale or brightness increase.
- Label and short description become clearer.
- Orbit motion can slow.
- Do not show long content on hover.

Click:

- Selected planet gains focus.
- Other planets recede.
- Route state updates.
- Transition begins.

Focus:

- Keyboard focus must be visually obvious.
- Focus ring should be clear against both orbit and content surfaces.
- Focused planet should expose the same information as hover.

### 7.4 Data-Driven Visual Encoding

Planet visual features should map to current site data from blogs, projects, and atlas entries.

| Visual Feature | Data Meaning | Design Rule |
| --- | --- | --- |
| Planet size | Content density or maturity. | Use capped scale. Do not imply huge gaps from small differences. |
| Satellites | Related projects or major artifacts. | Satellites should be countable but not cluttered. |
| Rings | Cross-domain links or structural maturity. | Use rings sparingly for domains with strong cross-links. |
| Glow | Recent activity or active frontier signal volume. | Glow should be subtle and time-bound. |
| Dark zones | Stale, unresolved, or underdeveloped areas. | Must pair with status labels. Never rely on dark color alone. |
| Orbit crossing | Strong cross-domain relationship. | Use only when meaningful, otherwise orbit geometry becomes noisy. |

Placeholder visual metrics must be marked as placeholder in internal design notes or data fields. Do not let visual richness imply false evidence.

### 7.5 Fly-In and Atmosphere Transition

Direction:

- The camera or view moves toward the selected planet.
- A short atmosphere/cloud layer masks the shift from orbit to 2D surface.
- The transition lands on the planet header and default continent.

Timing:

- Desktop default: 900ms to 1600ms.
- Tablet: 600ms to 1000ms.
- Mobile: prefer direct 2D state, or 250ms to 450ms simple transition.

Visual tone:

- Soft atmospheric pass.
- No explosive warp effect.
- No cinematic overstay.
- No disorienting rotation.

### 7.6 Mini Star Map Behavior

After entry:

- Orbit compresses to mini star map.
- Current planet is highlighted.
- Other planets remain selectable.
- The mini map should be visible but not dominant.
- It can live in a side rail, top strip, or compact header area.

On mobile:

- Replace mini star map with horizontal planet switcher or list if needed.
- Tap targets must remain large enough.

### 7.7 Skip, Pause, Resume, and Fallback

Skip animation:

- Provide a visible or keyboard-reachable skip path if transition exceeds 900ms.
- Reduced-motion users skip by default.

Pause orbit:

- Pause or slow orbit on hover, focus, active menu, detail open, or when the user is reading a planet surface.

Resume orbit:

- Resume when returning to the orbit home and no focus/hover state is active.

Direct 2D fallback:

- Use direct 2D fallback when WebGL/canvas fails, reduced-motion is enabled, device performance is weak, mobile layout cannot support clear orbit targets, or a direct URL opens a planet/continent/entry state.

## 8. 2D Credible Content Design

### 8.1 Entry Card Layout

Recommended card structure:

1. Header row: type badge, status badge, optional priority badge.
2. Title: bilingual or current-language title.
3. Summary: 1 to 2 lines, plain language.
4. Judgment line: the key interpretation or claim.
5. Evidence row: source count, related post count, related project count, last updated.
6. Optional revision hint: "Revised 2026-06-09" or equivalent localized copy.

Cards should support scanning. Do not show full detail inside the card.

### 8.2 Status Badges

Status badges communicate maturity and honesty.

Recommended states:

- Verified
- In Practice
- Working Hypothesis
- Draft
- Needs Review
- Stale
- Archived

Visual rules:

- Use text labels, not color alone.
- Stale and Needs Review should be visible but not alarming.
- Verified and In Practice should feel earned, not decorative.

### 8.3 Priority Badge for Frontier Signal Log

Priority is only for Frontier Signal Log.

Recommended states:

- Major
- Industry Reference
- Niche Update

Priority badge should sit near date/source, because signal priority depends on time and evidence.

### 8.4 Source and Citation Area

Source area should:

- Show source title, publisher/site, date if available.
- Clearly distinguish primary source, article, paper, product page, repo, or personal post.
- Use link icons or compact metadata, not large decorative citation cards.
- Mark invalid, moved, or stale sources if the data supports it.

### 8.5 Related Project Area

Project evidence is a major proof path.

Design rules:

- Related projects should be visually stronger than normal links.
- Show project name, short relation, and status if available.
- Avoid claiming a project proves more than it does.

Examples:

- ErrorPare as debugging workflow evidence.
- PromptPilot as prompt/product tooling evidence.
- SecondBrain or public wiki work as RAG/knowledge-system evidence.

### 8.6 Related Post Area

Related posts show reasoning over time.

Design rules:

- Keep posts lighter than projects.
- Show title, date, and topic if available.
- Support multiple posts without creating a huge list.

### 8.7 Revision Notes Area

Revision notes should show:

- Date.
- What changed.
- Why it changed.
- Evidence that triggered revision.
- Previous and current status if relevant.

This area is a trust signal. It should be visible in detail view and optionally summarized in Recent Updates.

### 8.8 Open Questions and Working Hypotheses

Open questions should look alive, not empty.

Visual treatment:

- Distinct unresolved status.
- Clear "not final" framing.
- Links to signals, posts, or projects that may answer it later.
- Optional next review date.

Working hypotheses should:

- Use softer confidence language.
- Show evidence boundary.
- Invite revision without inviting unsupported speculation.

### 8.9 Evidence Chain

Visitors should see the evidence chain within 60 seconds.

Each entry detail should answer:

- Claim: what is being said?
- Basis: what source, post, or project supports it?
- Status: how mature is the claim?
- Time: when was it last updated?
- Revision: has the judgment changed?

## 9. Bilingual and Copy Rules

### 9.1 Core Rules

- Chinese mode uses natural Chinese.
- English mode uses clear English, not forced literal translation.
- Chinese and English do not need to match word for word, but meaning must match.
- All UI copy should come from unified i18n data.
- Do not use current corrupted Chinese text.
- Do not write self-praising copy.
- Do not use slogan-like copy.
- Do not hide uncertainty.

### 9.2 Technical Term Rules

Common terms can remain English in Chinese mode when they are widely understood:

- AI Agent
- RAG
- LLM
- MCP
- GPU
- GitHub
- Prompt

Less common terms, or terms that read more naturally in Chinese, should be localized:

- Embodied AI -> 具身智能
- Knowledge Compilation -> 知识编译
- Long-term Memory -> 长期记忆
- Frontier Signal -> 前沿信号
- Working Hypothesis -> 工作假设
- Revision Notes -> 修订记录

### 9.3 Terminology Table

| English | Chinese |
| --- | --- |
| Knowledge Atlas | 知识地图 |
| AI Research / Frontier Signals | 前沿 AI 信号 |
| AI Agents | AI Agents |
| RAG / Knowledge Systems | RAG / 知识系统 |
| Developer Tools | 开发者工具 |
| Product Judgment | 产品判断 |
| Personal Systems | 个人系统 |
| Planet | 星球 |
| Continent | 大洲 |
| Entry | 条目 |
| Thesis | 核心判断 |
| Frontier Signal | 前沿信号 |
| Project Evidence | 项目证据 |
| Case Study | 案例分析 |
| Tool Evaluation | 工具评测 |
| Open Question | 开放问题 |
| Working Hypothesis | 工作假设 |
| Revision Notes | 修订记录 |
| Source Boundary | 来源边界 |
| Stale | 已过期 |
| Verified | 已验证 |
| In Practice | 实践中 |
| Needs Review | 待复查 |
| Knowledge Compilation | 知识编译 |
| Agent Architecture | Agent 架构 |
| Embodied AI | 具身智能 |

### 9.4 Tone

Good copy:

- "RAG as a compilation layer between raw sources and persistent wiki."
- "This entry is a working hypothesis and needs more project evidence."
- "Updated after product behavior changed."

Bad copy:

- "Evan is a deep and rigorous thinker."
- "Explore my genius knowledge universe."
- "The ultimate AI wisdom system."

## 10. Responsive Design Requirements

### 10.1 Desktop

Orbit:

- Full orbit home is allowed.
- Six planets can orbit with labels and hover/focus previews.
- Auxiliary entrances can sit in a side rail or compact command area.

Mini star map:

- Can live in left rail, top strip, or planet header.
- Current planet clearly highlighted.

Continent navigation:

- Can use tabs, map-like clusters, or segmented domain navigation.
- Active continent and entry list can share one wide layout.

Entry detail:

- Prefer side panel or modal that preserves context.
- Sources and related work should be visible without deep scrolling.

Search / Recent / Index:

- Can be auxiliary but always reachable.

### 10.2 Tablet

Orbit:

- Simplify orbital spacing.
- Reduce planet label density.
- Make touch targets clear.

Mini star map:

- Prefer horizontal strip.
- Avoid tiny radial controls.

Continent navigation:

- Use tabs, horizontal scroll, or stacked sections.

Entry detail:

- Use larger sheet or panel.
- Avoid cramped two-column detail layouts.

Search / Recent / Index:

- Can move into top utility controls or drawer.

### 10.3 Mobile

Orbit:

- Do not force full 3D orbit.
- Use planet list, horizontal planet switcher, or simplified 2D star map.
- Search and Index/List Mode can become primary.

Mini star map:

- Replace with horizontal planet switcher if needed.

Continent navigation:

- Use segmented control, tabs, accordion, or compact list.
- Default continent appears first.

Entry detail:

- Full-screen sheet.
- Sticky title/status area if detail is long.
- Sources and related projects remain easy to reach.

Search / Recent / Index:

- Prioritize these over complex animation.
- Search input should be visible near the top of mobile list mode.

## 11. Accessibility Requirements

Required:

- Keyboard navigation for planets, continents, cards, detail close, mini star map, Search, Recent Updates, and Index Mode.
- Visible focus states across orbit and 2D surfaces.
- Screen reader fallback for orbit. The six planets must be exposed as semantic controls or links.
- Semantic HTML for all core content.
- No canvas-only content for titles, summaries, sources, links, or entry details.
- Reduced-motion support.
- Sufficient contrast in light and dark mode.
- Text must not overlap or overflow its containers.
- Mobile touch targets should be comfortably tappable.
- WebGL/canvas fallback must show the 2D overview or list mode.

Accessibility review should fail the design if:

- A keyboard user cannot enter a planet.
- A screen reader user cannot understand the six-planet structure.
- A reduced-motion user loses access to transition states.
- Mobile users must tap tiny orbit targets.
- Source links or related project links are only available through hover.

## 12. Low-Fidelity Prototype Deliverables

The low-fidelity prototype must cover:

1. Desktop orbit home.
2. Desktop planet entered state.
3. Desktop continent view.
4. Desktop entry detail.
5. Mobile home/list mode.
6. Mobile planet/continent state.
7. Reduced-motion version.
8. Error/fallback state.

Low-fi prototype focus:

- IA clarity.
- Navigation state.
- Entry evidence chain.
- URL state mental model.
- Mobile fallback.
- Detail panel/sheet structure.

Low-fi does not need final planet art, final colors, or polished motion.

## 13. High-Fidelity Visual Deliverables

The high-fidelity design package should include:

1. Desktop `/knowledge` first viewport.
2. RAG planet, Knowledge Compilation default continent.
3. AI Agents planet, Agent Architecture default continent.
4. Entry detail panel.
5. Mobile fallback home.
6. Mobile entry detail sheet.

High-fi must define:

- Light and dark treatment if both are in scope.
- Planet visual language.
- Continent navigation style.
- Entry card and detail typography.
- Status and priority badges.
- Source, related post, related project, and revision note components.
- Mini star map styling.
- Reduced-motion equivalent states.

## 14. Design Review Checklist

Use this checklist before handing design to frontend:

- [ ] The design matches the PRD and does not reduce the six-planet V1 direction.
- [ ] 3D creates entry feeling but does not take over the content experience.
- [ ] 2D content is readable, credible, and complete enough without 3D.
- [ ] A visitor can see an evidence path within 60 seconds.
- [ ] Sources, related projects, related posts, status, and revisions are clear.
- [ ] Chinese copy is natural and not corrupted.
- [ ] English copy is clear and not slogan-like.
- [ ] Mobile is a real experience, not a damaged desktop version.
- [ ] Reduced-motion state is complete.
- [ ] The design avoids game systems and game copy.
- [ ] The design does not collapse into a dashboard card grid.
- [ ] The design does not collapse into a normal blog category page.
- [ ] Core content is not canvas-only.
- [ ] Keyboard and screen reader paths are designed.
- [ ] Placeholder content is clearly marked.
- [ ] The design can be implemented by frontend without guessing major states.

## 15. Design Risks and Anti-Patterns

| Risk / Anti-Pattern | Why It Fails | Guardrail |
| --- | --- | --- |
| Too game-like | It weakens professional credibility. | No points, NPCs, quests, achievements, or mission copy. |
| Too dashboard-like | It makes the atlas feel like a content admin screen. | Use spatial IA and editorial hierarchy, not KPI tiles. |
| Too close to a blog category page | It hides Evan's thinking structure. | Organize by planets and continents, not post types. |
| Heavy 3D makes content hard to read | The proof layer disappears. | Keep text in HTML and let 2D carry evidence. |
| Animation is too long | Visitors feel blocked. | Keep desktop transition under 1600ms and support skip/reduced motion. |
| Chinese feels machine-translated | It breaks trust immediately. | Treat Chinese as first-class copy and review it separately. |
| Evidence chain is weak | The page becomes self-promotion. | Make sources, projects, posts, and revision notes visible. |
| Placeholder volume is too high | Prototype feels empty or fake. | Mark placeholders and seed real entries for each planet. |
| Mobile becomes a broken fallback | Many visitors will never see the intended experience. | Design mobile list/switcher as its own first-class path. |
| Canvas carries body text | Accessibility and SEO fail. | Core content must be semantic HTML. |
| Planet visuals imply false data | Visual richness becomes misleading. | Bind visuals to real metrics or mark placeholder metrics. |

## 16. Development Plan Connection

### 16.1 Development Plans That Depend on This Brief

Directly depends on this design brief:

- [05 2D Fallback and Proof Experience](./development/05-2d-fallback-proof-experience.md)
- [06 Planet Surface and Continent Views](./development/06-planet-surface-continent-views.md)
- [07 Entry Detail and Content Cards](./development/07-entry-detail-content-cards.md)
- [08 Auxiliary Search, Recent Updates, and Index Mode](./development/08-auxiliary-search-recent-index.md)
- [09 3D Orbit and Transition Layer](./development/09-3d-orbit-transition-layer.md)
- [10 Data-Driven Visual Encoding](./development/10-data-driven-visual-encoding.md)
- [11 Accessibility, Reduced Motion, and Responsive QA](./development/11-accessibility-responsive-qa.md)

Partially depends on this design brief:

- [03 Bilingual and i18n Repair](./development/03-bilingual-i18n-repair.md), because terminology and UI copy rules must match the design.

Can proceed before final design:

- [01 IA and Data Foundation](./development/01-ia-data-foundation.md)
- [02 Content Maintenance Workflow](./development/02-content-maintenance-workflow.md)
- [04 URL State and Routing](./development/04-url-state-routing.md)

### 16.2 What Needs Design Before Development

Design first:

- Low-fi layout for orbit home, entered state, continent view, entry detail, mobile fallback.
- Entry card and detail information hierarchy.
- Reduced-motion equivalent states.
- Error/fallback state shape.
- Mini star map behavior.

Design can happen while development starts:

- Final palette.
- Final planet art direction.
- High-fi planet surfaces.
- Data-driven visual encoding details.
- Motion polish.

### 16.3 Recommended Design to Implementation Flow

1. Finalize this design brief.
2. Produce low-fidelity prototype covering section 12.
3. Review low-fi against PRD, mobile, reduced motion, and evidence-chain requirements.
4. Start implementation with [01 IA and Data Foundation](./development/01-ia-data-foundation.md), [02 Content Maintenance Workflow](./development/02-content-maintenance-workflow.md), [03 Bilingual and i18n Repair](./development/03-bilingual-i18n-repair.md), and [04 URL State and Routing](./development/04-url-state-routing.md).
5. Produce high-fidelity visual design for section 13.
6. Implement 2D experience first, then planet surfaces, entry details, auxiliary entrances, 3D orbit, visual encoding, and QA hardening.
7. Run design/UX review and accessibility review at each UI phase gate.

### 16.4 Recommended Development Start

Development should still start with [01 IA and Data Foundation](./development/01-ia-data-foundation.md). The low-fidelity prototype can proceed in parallel once the IA draft is stable. Do not start implementation from the 3D orbit layer.

## 17. Document Index

Primary product document:

- [Knowledge Atlas PRD](./prd.md)

Development bridge:

- [Knowledge Atlas Development Plan](./development-plan.md)

Development subplans:

- [01 IA and Data Foundation](./development/01-ia-data-foundation.md)
- [02 Content Maintenance Workflow](./development/02-content-maintenance-workflow.md)
- [03 Bilingual and i18n Repair](./development/03-bilingual-i18n-repair.md)
- [04 URL State and Routing](./development/04-url-state-routing.md)
- [05 2D Fallback and Proof Experience](./development/05-2d-fallback-proof-experience.md)
- [06 Planet Surface and Continent Views](./development/06-planet-surface-continent-views.md)
- [07 Entry Detail and Content Cards](./development/07-entry-detail-content-cards.md)
- [08 Auxiliary Search, Recent Updates, and Index Mode](./development/08-auxiliary-search-recent-index.md)
- [09 3D Orbit and Transition Layer](./development/09-3d-orbit-transition-layer.md)
- [10 Data-Driven Visual Encoding](./development/10-data-driven-visual-encoding.md)
- [11 Accessibility, Reduced Motion, and Responsive QA](./development/11-accessibility-responsive-qa.md)
