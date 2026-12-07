---
name: setup
description: Check and set up the Antigravity CLI (agy) for use from Claude Code - install, sign-in, model selection, settings, permission rules, MCP servers, workspace trust and a live smoke test. Use when the user runs /antigravity:setup, when agy is missing, hanging or failing, or before the first Antigravity delegation in a project.
argument-hint: "[fix]"
---

Check that the Antigravity CLI works headless from this project. Run each check yourself (in parallel where independent) and finish with a checklist: ✓ / ⚠ / ✗ and one line each, then the exact fix for every ⚠ / ✗.
Give every agy call a shell timeout (60 s for quick calls) so a hang is reported as a hang, not waited on forever.

1. **Installed**: `agy --version`. Missing → install from https://antigravity.google and put `agy` on PATH. Stop here.
2. **Version and flags**: from `agy --help`, note `--settings` (agy ≥ 1.4.10, needed for the strict read-only lock) and `--disable-slash-commands`. If `--settings` is missing, ⚠: "read-only runs rely on `--mode plan` only; `agy update` enables the strict lock". If `$ARGUMENTS` contains `fix`, run `agy update` and re-check.
3. **Signed in**: `agy models`. Lists models → ✓. Error or login prompt → ✗: the user must run `agy` once interactively and sign in (you cannot). Times out → ✗ hang, go to check 6.
4. **Model actually used**: `agy -p /model --print-timeout 30s` prints the model agy really runs (`<id>\t<name>`).
   - Report which model the plugin will pick, using the rule in step 1 of `agents/antigravity.md`: the `default_model` setting if `agy models` lists it, else the first `(High)` model, else the first listed. If `default_model` is set but not available → ⚠ with the available ids.
   - If the plugin settings in the session context set a default model, also run `agy --model <that model> -p /model --print-timeout 30s` and check the reply names that model. If not → ⚠ "--model does not take effect".
   - Compare with `model` in agy's settings file (check 5). If the settings name a model that `agy models` does not list → ⚠ "settings.json model is stale; agy silently uses <actual>".
5. **Settings file** (usually `~/.gemini/antigravity-cli/settings.json`; read it, never print secrets):
   - Is the current project root in `trustedWorkspaces`? If not → ⚠: open `agy` once interactively in this folder and trust it.
   - `allowNonWorkspaceAccess: true` → ⚠: agy may read files outside the project; on agy ≥ 1.4.10 the plugin's read-only lock overrides this per run, on older agy it does not.
   - **`permissions.allow` audit.** Rules look like `tool(body)`, e.g. `command(git status)`, `read_url(https://example.com/*)`. Flag each entry that:
     - is not of the form `name(body)` or has an empty body → unusable
     - still contains a placeholder like `<target>` or `<path>` → unusable
     - is `command(...)` whose body has no command name (only symbols, e.g. `command(&)`, `command(;)`, `command(*)`) → ⚠ risky: may allow any command or nothing; remove it
     - is very broad (`command(*)`, `write_file(*)`) → ⚠ broad: agy can run/write anything headless
     - looks one-off (a specific commit hash or a long piped command) → info only: harmless clutter
   Report counts and the flagged entries. Do not edit the file.
6. **MCP servers**: `agy mcp list`. agy waits for its MCP servers at startup, so a stdio server that never finishes connecting makes every headless call hang. If checks 3, 4 or 7 hung or were slow, list the enabled stdio servers and suggest `agy mcp disable <name>` one at a time to find the culprit. Otherwise just report the count.
7. **Smoke test** (read-only), from the project root:
   `agy -p "Reply with exactly: OK" --mode plan --output-format json --print-timeout 120s`
   Pass = `"status":"SUCCESS"` and a response containing OK. Classify a failure with the table in this plugin's `agents/antigravity.md` (step 6). A hang with no output on native Windows: run `agy update` (older versions hung when run as a subprocess) and check MCP servers (check 6).
8. **Modes**: note that `--mode accept-edits` is used for edits and `--mode auto` may be unavailable on some accounts (agy warns and falls back).
9. **Helper**: `node --version`. Present → ✓ trajectory audits use `scripts/agy-trace.mjs` and the SessionStart hook can pass plugin settings. Missing → ⚠: audits fall back to searching the log file, and plugin settings are not injected.
10. **Shell commands**: one line: headless agy cannot run shell commands without allow rules, so this plugin has Claude run commands (git, tests) and pass the output to agy. No action needed.

Never edit agy's settings, sign in, or pass `--dangerously-skip-permissions`. If something needs the user, say exactly what to run.

Finish with the commands available: `/antigravity:status`, `/antigravity:review`, `/antigravity:debug`, `/antigravity:task`, `/antigravity:test`.
