<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:bytellia-design -->
## Design: antislop + DESIGN.md (mandatory for UI/copy work)

Before generating, editing, or reviewing UI, web pages, or user-facing copy
in this repo, load `DESIGN.md` (Signal Ink direction) and the antislop
skills in `.agents/skills/` (antislop core always; antislop-ui,
antislop-human, antislop-layoutmobile, antislop-copywriting, antislop-code,
antislop-pixel as the task needs). antislop is the filter, DESIGN.md is the
direction; neither replaces the other. Installed from antislop-ai v4.1.1
(`npx antislop-ai`); update by re-running the installer or copying the new
skills over `.agents/skills/antislop*`, keeping DESIGN.md as-is.
<!-- END:bytellia-design -->
