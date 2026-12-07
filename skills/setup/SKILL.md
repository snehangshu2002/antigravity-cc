---
name: setup
description: Check and set up the Antigravity CLI (agy) for use from Claude Code - install, sign-in, models, workspace trust and a live smoke test. Use when the user runs /antigravity:setup, when agy is missing or failing, or before the first Antigravity delegation in a project.
argument-hint: "[fix]"
---

Check that the Antigravity CLI works headless from this project, and fix what can be fixed safely.
Run each check yourself and show a short checklist at the end (✓ / ✗ / ⚠ with one line each).

1. **Installed**: `agy --version`. Missing → tell the user to install it from https://antigravity.google and make sure `agy` is on PATH. Stop here.
2. **Up to date**: mention `agy update` if the user asked to fix things (`$ARGUMENTS` contains "fix"); otherwise just show the version.
3. **Signed in**: `agy models`. If it fails or asks to log in → the user must run `agy` once interactively in a terminal and sign in (you cannot do this for them). Record the model list.
4. **Settings**: read agy's settings file (usually `~/.gemini/antigravity-cli/settings.json`). Report: default `model`, whether the current project root is in `trustedWorkspaces`, and the `permissions.allow` rules. Flag broad allow rules (for example a bare `command(&)` or wildcard-like entries) as a risk, but do not change them.
5. **Smoke test** (read-only), from the project root:
   `agy -p "Reply with exactly: OK" --mode plan --output-format json --print-timeout 120s`
   Pass = JSON with `"status":"SUCCESS"` and a response containing OK. If it hangs until the timeout, report it (older agy versions hung when run as a subprocess; `agy update` fixes that).
6. **Edit mode** check: note that `--mode accept-edits` is what `/antigravity:task` and `/antigravity:test` use, and `--mode auto` may be unavailable on some accounts (agy prints a warning and falls back).
7. **Shell commands**: explain in one line that headless agy cannot run shell commands without allow rules, so this plugin has Claude run commands (git, tests) and pass the output to agy. No action needed.

Do not edit agy's settings, sign in, or pass `--dangerously-skip-permissions`. If something needs the user, say exactly what to run.

Finish with the commands available: `/antigravity:status`, `/antigravity:review`, `/antigravity:debug`, `/antigravity:task`, `/antigravity:test`.
