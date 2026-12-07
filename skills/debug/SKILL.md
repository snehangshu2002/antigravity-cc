---
name: debug
description: Root-cause a bug with the Antigravity CLI (agy). Claude reproduces it and gathers evidence, agy investigates the code read-only and proposes a fix, Claude checks the diagnosis, then applies the fix only on request and re-runs the reproduction. Use for /antigravity:debug, or when the user wants Antigravity to investigate an error, crash, stack trace or failing test.
argument-hint: "<bug description | error | failing test command> [--fix]"
---

Bug: `$ARGUMENTS`

Follow the run protocol in this plugin's `agents/antigravity.md` (from this skill's folder: `../../agents/antigravity.md`). Read it first. Steps specific to debugging:

## 1. Reproduce and gather evidence (you run the commands)

- If there is a failing test or command, run it and capture the full output.
- Capture stack traces, logs and error messages the user gave.
- `git log --oneline -15` and, if useful, `git diff HEAD` to show recent changes.
- If you cannot reproduce it, say so and continue with the evidence you have.

Put all of this in `context.txt` in the temp folder.

## 2. Diagnose (read-only)

Brief agy: find the root cause (not just the symptom), cite the exact `file:line`s, explain the chain from cause to failure, and propose a minimal fix as a description or patch. Do not edit files.
Run with `--mode plan`.

## 3. Check the diagnosis

Read the cited code. Confirm the cause explains every piece of evidence. If it does not, run one follow-up with `--conversation <id>` giving agy what does not fit.

## 4. Fix - only if asked

- If `$ARGUMENTS` contains `--fix`: continue the same agy conversation (`--conversation <id>`) with the edit flags from step 4 of the protocol (`--mode accept-edits --disable-slash-commands`), asking for the minimal fix (plus a regression test if the project has tests).
- Otherwise report the diagnosis and ask whether to apply the fix.

After a fix: verify the diff per the protocol, re-run the reproduction from step 1, and run the related tests.

## 5. Report

Root cause (`file:line`), evidence, the fix (proposed or applied), and reproduction result before vs after.
