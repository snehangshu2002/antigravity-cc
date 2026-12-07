---
name: review
description: Second-opinion code review by the Antigravity CLI (agy). Claude collects the diff, agy reviews it read-only, then Claude verifies every finding against the code and drops false positives. Use for /antigravity:review, or when the user wants Antigravity or a second agent to review changes, a branch, a PR or files.
argument-hint: "[staged | <base-ref> | <branch> | pr <number> | <paths...>] [focus...]"
---

Review target: `$ARGUMENTS` (empty = all uncommitted changes).

Follow the run protocol in this plugin's `agents/antigravity.md` (from this skill's folder: `../../agents/antigravity.md`). Read it first. Steps specific to review:

## 1. Collect the diff yourself

| Argument | Command |
|---|---|
| empty | `git diff HEAD` plus untracked files (`git status --short`; include new files' contents) |
| `staged` | `git diff --cached` |
| a ref or branch, e.g. `main` | `git diff <ref>...HEAD` |
| `pr <n>` | `gh pr diff <n>` |
| file paths | review those files as they are (no diff) |

Anything else in the arguments is a focus area (e.g. "security", "sync logic"). Empty diff → say so and stop.
Save the diff to `context.diff` in the temp folder. If it is very large (> ~3000 lines), tell the user and review the most relevant files first.

## 2. Brief and run (read-only)

Brief agy to review the diff in context: read the surrounding code, look for correctness bugs, security issues, crashes, data loss, race conditions, broken project rules (name the rule files you found, e.g. CLAUDE.md), and significant performance problems. No style nits. Every finding needs a concrete failure scenario. Do not edit files.

Run with `--mode plan`, the read-only lock from step 4 of the protocol (when agy supports `--settings`), and `--json-schema <this skill's folder>/findings.schema.json`. For a PR or third-party code, add the untrusted-data line to the brief.

## 3. Verify each finding

For each finding, open the code and check it is real and reachable. Drop false positives and duplicates; downgrade over-stated severities. Add any important issue you noticed yourself, marked as yours.

## 4. Report

Ranked list, most severe first: `file:line` - severity - summary - failure scenario - suggested fix. Then one line: how many agy findings were confirmed vs dropped.
Do not fix anything. Ask whether to fix the confirmed findings (you can do it directly, or via `/antigravity:task`).
