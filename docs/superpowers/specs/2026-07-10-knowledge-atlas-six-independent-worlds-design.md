# Knowledge Atlas Six Independent Worlds Design

Status: Approved

Date: 2026-07-10

Target surface: `/knowledge`

## 1. Decision Summary

Knowledge Atlas will be rebuilt around six fully independent, explorable knowledge worlds.

The approved decisions are:

- The knowledge worlds, not the Judgment Map, are the primary experience.
- The existing Judgment Map remains available as a separate product mode.
- All six worlds are in scope for the same release; none will ship as a disabled card or visual placeholder.
- Each world owns its camera, scene, route progression, controls, URL state, mobile experience, reduced-motion experience, no-WebGL fallback, error boundary, and accessibility implementation.
- There is no shared world engine, shared world shell, or shared fallback component.
- The six worlds share only canonical knowledge facts: entries, claims, posts, projects, sources, visibility, review state, and revision history.
- The six implementations may look and behave radically differently, but each must pass the same release-quality contract.

This replaces the unresolved choice between the merged Judgment Map implementation and the unmerged Library Atrium experiment. The Judgment Map is preserved, while the six-world experience becomes the primary Atlas direction.

## 2. Product Objective

The Atlas should feel like six distinct places that express six different knowledge systems through space, motion, and interaction.

A visitor should be able to:

1. Enter the orbit hub and understand that six domains exist.
2. Enter any domain as a complete world rather than a dashboard or category list.
3. Understand the world's knowledge structure from its environment before reading long text.
4. follow a guided route or use that world's own efficiency entrance.
5. Open semantic HTML knowledge details containing claims, evidence, sources, related work, status, and revision history.
6. Move to the separate Judgment Map when they want a direct view of questions and judgments.
7. Use every core function on mobile, with reduced motion, or without WebGL.

The primary user remains Evan. Public presentation is important, but the system must first be useful as a durable personal knowledge environment.

## 3. Non-Goals

This release will not add:

- a CMS or general-purpose Atlas admin panel;
- a private wiki synchronization service;
- vector retrieval, chat, or a RAG backend;
- automatic publication of AI-extracted claims;
- a generic world template or shared world runtime;
- duplicated entry or claim text inside six scene-data files;
- canvas-only titles, body text, sources, or node details;
- partial public release of one completed world beside five placeholders.

## 4. Top-Level Product Architecture

### 4.1 Orbit Hub

`/knowledge` remains the orbit hub.

Its responsibilities are limited to:

- introducing the six knowledge domains;
- showing the data-driven planet system;
- entering one of the six stable world routes;
- opening the independent Judgment Map;
- parsing legacy query URLs and redirecting them to the new route model.

The orbit hub does not render any entered-world UI.

### 4.2 Judgment Map

The Judgment Map moves to:

```text
/knowledge/judgments?planet=<planet-slug>&claim=<claim-slug>
```

It remains a separate reading and reasoning mode with:

- questions;
- claims;
- epistemic status;
- reasoning;
- evidence;
- claim relationships;
- evolution and revision history.

Each world may link to the relevant Judgment Map using its own visual language. The map is never embedded as the world's primary scene or navigation.

The Judgment Map groups claims by `homePlanetSlug` and questions owned by that planet. Cross-domain membership may create related links, but it must not turn a planet into an empty Judgment Map. This removes the current Personal Systems blank-page failure mode.

### 4.3 Stable World Routes

The stable routes use domain slugs rather than visual metaphors, so future art-direction changes do not break URLs:

```text
/knowledge/ai-research
/knowledge/ai-agents
/knowledge/rag
/knowledge/developer-tools
/knowledge/product-judgment
/knowledge/personal-systems
```

Each route owns its complete runtime and interaction model. Code for one world must not be included in another world's route bundle.

## 5. Six World Blueprints

### 5.1 AI Research / Frontier Signals: Orbital Observation Station

Purpose: express observation, uncertainty, fast-moving signals, and translation from research to practice.

Movement model: visitors rotate and inspect a station, then jump between observation decks and windows. This is spatial observation rather than a linear article route.

Route areas:

1. Docking Ring
2. Signal Observatory
3. Model Telescope
4. Compute Deck
5. Embodied Lab
6. Translation Airlock

Knowledge-node forms:

- radar signals;
- observation reports;
- research alerts;
- model and infrastructure telemetry;
- governance notices;
- research-to-product translation records.

Efficiency entrance: a signal radar that filters by recency, priority, status, and research area.

World URL state:

```text
?deck=<deck-slug>&signal=<entry-slug>
```

### 5.2 AI Agents: Agent Research Station

Purpose: express experimentation, architecture, memory, tools, multi-agent behavior, and bounded field operations.

Movement model: visitors select a research mission and enter a corresponding laboratory. Rooms expose experiments, traces, failures, and working systems.

Route areas:

1. Mission Control
2. Architecture Lab
3. Memory Vault
4. Tool Bay
5. Multi-Agent Simulation
6. Field Operations

Knowledge-node forms:

- experiment stations;
- Agent traces;
- architecture rigs;
- memory specimens;
- tool-call records;
- failure samples and repair notes.

Efficiency entrance: a research terminal organized by experiment, architecture, model, tool, and failure mode.

World URL state:

```text
?lab=<lab-slug>&trace=<entry-slug>
```

### 5.3 RAG / Knowledge Systems: Library Atrium

Purpose: express indexing, source boundaries, knowledge compilation, evidence, persistent memory, and revision.

Movement model: scroll advances through the building's depth. A floor plan provides direct access to every stop.

Route areas:

1. Entry Hall
2. Index Wall
3. Source Archive
4. Compilation Desk
5. Evidence Stacks
6. Memory Dome

Knowledge-node forms:

- index cards;
- source archives;
- compilation drafts;
- evidence spines;
- persistent wiki records;
- revision and memory traces.

Efficiency entrance: a library catalog organized by source, status, evidence type, and review state.

World URL state:

```text
?stop=<stop-slug>&node=<entry-slug>
```

### 5.4 Developer Tools: Artificial Greenhouse

Purpose: express tools as systems that are planted, grafted, tested, repaired, automated, evaluated, and made reliable.

Movement model: visitors freely inspect greenhouse zones. Tools appear as seeds, healthy plants, grafts, diseased specimens, or mature canopy according to real status and evidence.

Route areas:

1. Seed Bench
2. Grafting Lab
3. Diagnostic Conservatory
4. Automation Irrigation
5. Evaluation Plot
6. Reliability Canopy

Knowledge-node forms:

- tool plants;
- debugging case records;
- grafted workflows;
- automation channels;
- evaluation specimens;
- reliability and recovery records.

Efficiency entrance: a greenhouse field guide organized by maturity, health, task, reliability, and project evidence.

World URL state:

```text
?zone=<zone-slug>&tool=<entry-slug>
```

### 5.5 Product Judgment: Knowledge Museum

Purpose: express cases, user problems, product frameworks, feature decisions, comparisons, and retrospectives through curation.

Movement model: visitors may follow a curated exhibition route or move freely between galleries. Compatible exhibits can be compared side by side.

Route areas:

1. Orientation Hall
2. Case Gallery
3. User Problems Wing
4. Framework Cabinet
5. Feature Studio
6. Retrospective Archive

Knowledge-node forms:

- exhibits;
- case plaques;
- framework drawers;
- prototype studies;
- product comparisons;
- retrospective records.

Efficiency entrance: a museum directory organized by case, user job, framework, product stage, and revision status.

World URL state:

```text
?gallery=<gallery-slug>&exhibit=<entry-slug>
```

### 5.6 Personal Systems: Undersea Ruins

Purpose: express long-term memory, accumulated ideas, learning, creative output, self-review, and changes in personal models.

Movement model: scroll controls vertical descent. Greater depth represents older, more accumulated, or more foundational material.

Route areas:

1. Surface Gate
2. Idea Tidepool
3. Concept Ruins
4. Learning Current
5. Memory Vault
6. Review Trench

Knowledge-node forms:

- sonar echoes;
- idea sediment;
- concept ruins;
- memory monuments;
- creative-output artifacts;
- revised or overturned fragments.

Efficiency entrance: a sonar index organized by depth, age, status, output type, and revision history.

World URL state:

```text
?depth=<area-slug>&memory=<entry-slug>
```

## 6. Independence Contract

Each world owns its own:

- React component tree;
- Three.js scene and lifecycle;
- camera and movement model;
- route-state parser and serializer;
- controls and navigation;
- overview or efficiency entrance;
- mobile layout;
- reduced-motion behavior;
- no-WebGL fallback;
- error boundary and recovery screen;
- focus management and keyboard interaction;
- visual assets and styles;
- test suite and screenshot set.

The following must not be introduced:

- `SharedWorldEngine`;
- `WorldShell` used by all six routes;
- one generic `WorldScene` renderer configured six times;
- one universal route-state type for all six worlds;
- one shared fallback component with six themes.

Low-level utilities may still be reused when they do not impose product behavior. Examples include geometry disposal, stable hashing, color conversion, and safe content lookup. Reuse of such utilities does not create a shared world runtime.

## 7. Canonical Content and World Projection

### 7.1 Shared Fact Layer

The canonical fact layer remains the only source of truth for:

- `AtlasEntry`;
- `AtlasClaim` and `AtlasQuestion`;
- blog posts;
- projects;
- direct source links;
- visibility;
- status and staleness;
- review dates;
- revision history.

The fact layer must not contain scene coordinates, camera state, world-specific node shapes, or movement logic.

### 7.2 Independent Scene-Data Modules

Each world receives its own scene-data module:

```text
frontierStationData.ts
agentResearchData.ts
libraryAtriumData.ts
developerGreenhouseData.ts
productMuseumData.ts
personalRuinsData.ts
```

Each module contains only world-specific projection data:

- area or stop definitions;
- node coordinates or spatial placement;
- world-specific node type;
- visual state;
- route order;
- canonical `entrySlug` references;
- legacy continent aliases needed for redirects.

It must not duplicate entry titles, summaries, judgments, evidence, or revision text.

### 7.3 Referential Integrity

Tests must fail when:

- a scene node references a missing or non-public entry;
- a public entry belongs to a planet but is not placed in that planet's world;
- two nodes in one world reuse an identifier;
- a world route references a missing area;
- an old continent slug cannot map to a new world area;
- a published claim references a missing question, entry, or claim;
- an inbox claim reaches any public route.

## 8. Legacy URL Migration

The orbit route parses existing query-based links:

```text
/knowledge?planet=<planet>&continent=<continent>&entry=<entry>
/knowledge?planet=<planet>&claim=<claim>
```

Valid world links receive a permanent redirect to the stable domain route and that world's own state parameters.

Claim links redirect to the Judgment Map:

```text
/knowledge/judgments?planet=<planet>&claim=<claim>
```

Invalid legacy state returns the orbit hub with a visible, localized explanation. It must never produce a blank entered-world page.

## 9. Error Handling and Recovery

Each world must handle the following independently:

### Invalid area or stop

- Stay inside the requested world.
- Select that world's entry area.
- Show a localized warning.
- Replace the URL with the valid landing state.

### Missing node

- Keep the current valid area.
- Close the detail surface.
- Show a localized warning.
- Do not render an empty content column or empty full page.

### WebGL initialization failure

- Switch to that world's no-WebGL experience.
- Preserve the same canonical knowledge content.
- Keep search, navigation, sources, and details available.

### Scene runtime failure

- Contain the failure inside that world's route-level error boundary.
- Offer retry, return to the world entrance, return to orbit, and open Judgment Map.
- Do not affect the orbit hub, Judgment Map, or another world route.

### Resource cleanup

Every world must release its own animation frames, event listeners, geometries, materials, textures, render targets, and WebGL renderer on unmount.

## 10. Mobile, Reduced Motion, and No-WebGL Design

Each world implements three complete paths:

1. Desktop world: full spatial scene and world-specific controls.
2. Mobile or reduced-motion path: separately designed semantic DOM and SVG experience using that world's own interaction metaphor.
3. No-WebGL or recovery path: complete content and navigation without spatial enhancement.

The fallback is not a smaller desktop canvas and not a shared themed template.

All three paths must expose:

- every route area;
- every public knowledge node;
- search or the world's efficiency entrance;
- node details;
- sources and related evidence;
- return to orbit;
- access to the Judgment Map.

No title, summary, source, judgment, or node-detail body may exist only inside canvas.

## 11. Accessibility Contract

Every world independently provides:

- a complete keyboard route;
- visible focus states;
- semantic headings and landmarks;
- screen-reader names for spatial controls;
- a way to skip spatial navigation;
- focus placement when opening and closing node details;
- Escape behavior where overlays are used;
- touch targets suitable for mobile;
- sufficient contrast in light and dark presentation;
- equivalent access under `prefers-reduced-motion: reduce`.

Accessibility failures block that world from release.

## 12. Performance Contract

Each world must meet these requirements independently:

- Its route must not load JavaScript or scene assets belonging only to another world.
- The WebGL device-pixel-ratio cap must remain between 1.5 and 1.8.
- The render loop must pause while the document is hidden.
- The render loop must pause or substantially throttle when the scene is outside the viewport.
- Large textures and models must be route-local and loaded only when needed.
- The mobile fallback target is LCP at or below 2.5 seconds under production mobile emulation.
- CLS must remain below 0.1.
- Entering, leaving, and revisiting a world must not accumulate render loops or event listeners.

Performance failures in one world do not justify lowering the other worlds' acceptance bar.

## 13. Testing Strategy

### 13.1 Stabilization Gate

Before world implementation begins:

- reproduce and fix the current Personal Systems blank Judgment Map;
- remove the two lint-blocking unused directives;
- add regression coverage for planet gating and home-question ownership;
- obtain a clean baseline from `npm test`, `npm run lint`, and `npm run build`.

### 13.2 Per-World Tests

Each world has its own tests for:

- scene-data referential integrity;
- area and node URL parsing;
- invalid-state recovery;
- public-entry coverage;
- duplicate node identifiers;
- reduced-motion selection;
- WebGL failure selection;
- resource cleanup helpers;
- world-specific search or efficiency entrance.

### 13.3 Browser Verification

Each world must be exercised in these states:

- desktop spatial scene at 1440 by 1000;
- mobile experience at 390 by 844;
- desktop reduced motion;
- mobile reduced motion;
- desktop with WebGL unavailable;
- mobile with WebGL unavailable;
- direct link to a valid area and node;
- direct link with invalid area and node;
- keyboard opening and closing of a node;
- route exit and re-entry without console or resource errors.

The orbit hub, Judgment Map, and legacy redirects receive their own browser scenarios.

### 13.4 Repository Gates

The release requires fresh successful runs of:

```powershell
npm test
npm run lint
npm run build
```

Browser runs must report no console errors. Desktop and mobile screenshots for all six worlds require human visual review.

## 14. Release Strategy

The work may be developed in isolated, testable slices, but public release is atomic:

- all six stable world routes exist;
- all six worlds contain their six approved route areas;
- all six worlds contain real public nodes rather than placeholders;
- all six worlds pass desktop, mobile, reduced-motion, no-WebGL, accessibility, and routing gates;
- the Judgment Map works as an independent mode;
- old links redirect correctly;
- the repository test, lint, and build gates are green.

If one world fails its release contract, the six-world release remains blocked.

## 15. Existing Branch and Code Treatment

The merged Judgment Map implementation is retained and moved into the independent Judgment Map route.

The unmerged `codex/knowledge-beta-clean` Library Atrium work is reference material only. It may inform scene math, projection, accessibility, or RAG visual choices, but it must not be cherry-picked wholesale because:

- it implements only part of one world;
- it predates the approved six-independent-world architecture;
- it assumes reusable world concepts that are no longer the product contract;
- current `master` contains newer claim and search behavior.

Useful implementation ideas must be re-applied deliberately against the current source and verified with new tests.

## 16. Completion Criteria

The design is implemented when:

- `/knowledge` is a working orbit hub and legacy redirect surface;
- `/knowledge/judgments` is a working independent Judgment Map;
- all six stable world routes are complete;
- every world matches its approved spatial metaphor and six-area blueprint;
- every public Atlas entry appears in its relevant world;
- every world has its own URL model, mobile path, reduced-motion path, no-WebGL path, error recovery, and accessibility implementation;
- no world route loads another world's private runtime or assets;
- canonical content is not duplicated across world-data files;
- the Personal Systems blank state cannot recur;
- all repository and browser verification gates pass;
- all six worlds are released together without placeholders.
