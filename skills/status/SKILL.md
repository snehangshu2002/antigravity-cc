---
name: status
description: Quick read-only status of the Antigravity CLI (agy) - version, sign-in, model in use, plugin settings, recent agy runs with a trajectory audit, and uncommitted changes in this repo. Use when the user runs /antigravity:status, asks whether Antigravity is working, or asks what an agy run actually did.
argument-hint: "[conversation_id | last]"
---

Give a compact status. No smoke test (that is `/antigravity:setup`). Run these yourself, in parallel where possible, each with a 60 s shell timeout:

- `agy --version`
- `agy -p /model --print-timeout 30s` → the model agy actually uses (also proves sign-in works; an auth error here means not signed in)
- Plugin settings from the session context ("antigravity plugin settings"), if present: default model, effort, timeout, auto-delegation on/off
- agy settings (usually `~/.gemini/antigravity-cli/settings.json`): whether the current project is in `trustedWorkspaces`, count of `permissions.allow` rules
- In a git repo: `git status --short` → uncommitted changes that may come from an agy run (say "may"; attribute only what a trajectory audit confirms)

**Runs and trajectory audit**
- List agy runs from earlier in this conversation: what was asked, result class, `conversation_id`, duration.
- Audit one run: `$ARGUMENTS` if it is a conversation id, the most recent run from this conversation, or `--last` when `$ARGUMENTS` is `last`. Run `node "<plugin root>/scripts/agy-trace.mjs" <id|--last>`; the plugin root is two folders up from this skill's folder. It prints models, tokens, tools used, files written, commands tried and failed steps. Without node, Grep `~/.gemini/antigravity-cli/brain/<id>/.system_generated/logs/transcript.jsonl` for `"status":"ERROR"` instead.
- Call out failed steps that matter (a failed write or edit, a denied command) versus harmless ones (agy probing a file that does not exist).

Output a short table plus the audit summary. If anything is broken, point to `/antigravity:setup`.
