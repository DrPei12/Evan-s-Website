# Antigravity Execution Plan

## Selected Execution Mode

- Mode: local-connect-adapter
- Rationale: No official SDK or `agy` CLI was detected, but the approved shared `antigravity-use-local-adapter.ps1 probe --json` wrapper returned `ok:true`, `app_running:true`, and `authenticated:true` after Antigravity was launched.
- Fallback mode: manual

## Exact Next Steps

1. Review docs/antigravity-parallel-handoff.md and docs/antigravity-tasks/AG-*.md.
2. Create the assigned AG-01 worktree from the Codex control branch after handoff docs are committed.
3. Set `ANTIGRAVITY_WORKSPACE_PATH` to the AG-01 worktree.
4. Submit `docs/antigravity-tasks/AG-01-knowledge-console.md` only through the approved shared local adapter wrapper.
5. Collect Antigravity artifacts for AG-01 before Codex review.

## What Codex May Automate

- Prepare manual handoff prompts and task files.
- Re-run the approved execution capability check later.
- Submit AG task files through the approved shared local adapter wrapper.
- Read execution status only through the selected documented interface.
- Collect artifacts only into documented output directories.

## What Requires User Confirmation

- Authentication or account setup.
- Any dependency installation.
- Any change outside an AG task's owned files.
- Any execution mode not selected by the capability check.
- Any retry that requires quota purchase, account switching, or credentials.

## Artifacts To Collect From Antigravity

- Job/task IDs when available.
- Changed-file summaries.
- Commands-run summaries.
- Screenshots or walkthroughs.
- Risk notes and follow-ups.
- Output artifacts for each AG task.

## Later Codex Review

- Review each AG branch against its task ownership.
- Check forbidden files and dependency changes.
- Run lint/build/test/browser gates.
- Integrate approved branches in documented order.
- Produce docs/ui-redesign-review.md.
