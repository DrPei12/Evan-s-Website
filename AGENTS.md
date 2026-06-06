# Project Agent Instructions

This repository uses separate branch lanes for production publishing, blog operations, and new page/application development. Keep those lanes isolated unless the user explicitly requests a combined release.

## Branch Lanes

- `master` is the production source of truth. It must contain the complete current blog corpus and every committed blog image under `public/images/blog/**`.
- Blog publishing branches must start from the latest `master` and use `blog/<post-or-asset-slug>`. They should only change `content/blog/**`, `public/images/blog/**`, and directly related blog metadata or rendering files when the user explicitly requests infrastructure changes.
- New page or product-surface branches must start from the latest `master` and use `codex/page-<feature>` or `codex/<feature>`. They should not add, delete, or rewrite blog posts or blog images unless that is part of the explicit task.
- Do not publish blog posts from a page-development branch. Do not develop new pages from a blog publishing branch.

## Preflight

Before committing or merging branch work, run these checks from the relevant worktree:

- `git status --short --branch`
- `git fetch --all --prune`
- `git diff --name-status master..HEAD`
- If the branch is not a blog lane, confirm the diff does not delete or unexpectedly modify `content/blog/**` or `public/images/blog/**`.
- If the branch is a blog lane, confirm the diff does not include unrelated page, API, component, or app-wide copy changes.

## Migration And Archive Rules

- Archive old or mixed-purpose branches under `archive/YYYY-MM-DD/<old-branch-name>` before deleting or renaming the active branch.
- When cleaning a mixed branch, create a new branch from `master`, then migrate only the intended files. For page work, bring over page routes, components, APIs, tests, and necessary navigation/i18n entry points while keeping blog content and images from `master` intact.
- If a feature branch appears to delete production blog posts or images when compared with `master`, do not merge it. Rebase or rebuild the feature branch from `master` and reapply only the intended feature files.
- Avoid detached-HEAD publishing work. If a detached worktree contains useful changes, create a named branch before committing.

## Completion Checks

- For blog work, verify every referenced cover/image path exists before commit.
- For page work, verify route files, navigation entry points, and tests/build checks relevant to the changed surface.
- Keep commits scoped to one lane. If one task requires both a page change and a blog publication, split them into separate commits and preferably separate branches.
