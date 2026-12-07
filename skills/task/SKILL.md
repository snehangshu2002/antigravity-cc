---
name: task
description: Hand any self-contained coding job to the Antigravity CLI (agy) - implement, refactor, find, explain, migrate - and have Claude verify the result. Use for /antigravity:task, or when the user says "ask antigravity / agy to ..." for a job that is not specifically a review, debug or test job.
argument-hint: "<what Antigravity should do>"
---

Job: `$ARGUMENTS`

Follow the run protocol in this plugin's `agents/antigravity.md` (from this skill's folder: `../../agents/antigravity.md`). Read it first, then:

1. If the job is ambiguous in a way that changes the result (which files, which behaviour), ask the user one question before running. Otherwise go.
2. Pick flags from step 4 of the protocol: read-only job (find, explain, plan, compare) → `--mode plan` plus the read-only lock; anything that changes files → `--mode accept-edits --disable-slash-commands`, after `git status --short`.
   Apply the cost rules (step 0): if the job is small enough to do in a few tool calls, say so and offer to do it directly instead.
3. In the brief, name the files involved (search for them yourself first), the definition of done, and "change only what the job needs; follow the existing style and the project rules in <rule files>".
4. Verify per the protocol. For edits also run the project's analyzer/linter and the tests closest to the changed code, if the project has them.
5. Report per the protocol. Do not commit.
