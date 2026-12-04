---
title: "TeamSwarm"
date: "2026-12-03"
category: "AI/ML"
tags: ["Multi-Agent", "Local-First", "AI Harness"]
description: "A local workspace for AI agent teams. Agree on a goal with the Host, let members work independently, and carry decisions, tasks and deliverables into the next session."
githubUrl: "https://github.com/DrPei12/teamswarm"
galleryLead: true
showReadme: false
film:
  src: "/videos/teamswarm-film-en.mp4"
  poster: "/images/projects/teamswarm-cover-en.webp"
  originalUrl: "https://github.com/DrPei12/teamswarm/releases/download/v0.6.0/TeamSwarm-launch-film-4K120-EN.mp4"
---

## Deliver a task report, then revise it in the same thread

In TeamSwarm, the workspace keeps the history of the work even when a conversation ends. The [public task-report walkthrough](https://github.com/DrPei12/teamswarm/blob/v0.6.0/README.md#first-project) shows how this works using a small dataset and two runnable checks.

**Agree on the goal with the Host.** Ask for a Node.js script that counts open, done and blocked tasks, plus a short usage guide. Keep the supplied data and verification scripts unchanged. Those are acceptance criteria the team can carry into a later session.

**Do the work and check the deliverable.** A member can write `report.mjs` in its own harness while a Codex member runs `verify.mjs` against the result. In the collaboration canvas, you can see which members are working and what they actually exchanged. The deliverable is the script and guide, with a check result you can inspect.

**Continue the original work.** Select **Continue modifying** on the delivery and ask for a `--status` filter. Keep the unfiltered behavior and validate all input records before filtering. Run both `verify.mjs` and `verify-followup.mjs`, then compare the earlier and current file versions in **Results and reasoning**. After reopening the app, return to the same team and thread to inspect the work.

The **collaboration canvas** shows who worked together. The **history canvas** connects discussions, decisions, work and deliverables so you can trace what changed and why.
