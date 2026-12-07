---
name: status
description: Quick read-only status of the Antigravity CLI (agy) - version, sign-in, default model, workspace trust - plus what agy changed in this repo. Use when the user runs /antigravity:status or asks whether Antigravity is working.
---

Give a compact status, no smoke test (that is `/antigravity:setup`). Run these yourself, in parallel where possible:

- `agy --version`
- `agy models` → signed in (models listed) or not
- agy settings (usually `~/.gemini/antigravity-cli/settings.json`): default `model`, whether the current project is in `trustedWorkspaces`, count of `permissions.allow` rules
- In a git repo: `git status --short` → uncommitted changes that may come from an earlier agy run in this session (say "may"; you cannot attribute them for certain)
- If earlier in this conversation you ran agy, list those runs: what was asked, `status`, `conversation_id`, duration

Output a short table. If anything is broken, point to `/antigravity:setup`.
