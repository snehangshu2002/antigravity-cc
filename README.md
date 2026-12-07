# antigravity-cc

A [Claude Code](https://claude.com/claude-code) plugin that hands work to Google's **Antigravity CLI** (`agy`) — code review, debugging, coding tasks and tests — and has Claude **verify every result** before reporting it.

```
You → /antigravity:review → Claude collects the diff → agy reviews it → Claude checks each finding → verified report
```

Works on **native Windows** (PowerShell), macOS and Linux.

## Commands

| Command | What it does | agy mode |
|---|---|---|
| `/antigravity:setup [fix]` | Checks install, sign-in, the model agy really uses, settings, `permissions.allow` rules, MCP servers, workspace trust; runs a live smoke test | plan |
| `/antigravity:status [id \| last]` | Version, model in use, plugin settings, recent runs, and a trajectory audit of one run | — |
| `/antigravity:review [staged \| <ref> \| pr <n> \| <paths>] [focus]` | Second-opinion review of your changes; Claude drops false positives | plan (read-only lock) |
| `/antigravity:debug <bug \| error \| failing cmd> [--fix]` | Claude reproduces, agy finds the root cause; fix applied only with `--fix` or your OK | plan → accept-edits |
| `/antigravity:task <job>` | Any self-contained job: implement, refactor, find, explain | plan or accept-edits |
| `/antigravity:test <target \| run>` | agy writes/fixes tests, Claude runs them and feeds failures back (max 3 rounds) | accept-edits |

Claude can also delegate to Antigravity **on its own** (setting `auto_delegate`, on by default): the plugin ships an `antigravity` subagent that Claude may pick for large, well-defined jobs. Say "use antigravity to …" to ask for it explicitly.

## How it works

- **Claude runs the commands, agy edits the code.** Headless `agy` auto-denies shell commands unless you allow-list them, so Claude runs `git diff`, tests and reproductions itself and passes the output to agy as a context file. Every brief tells agy not to try commands.
- **Briefs go through a file**, not a long `-p` string, so quoting and length limits don't break prompts (notably on Windows).
- **Read-only lock.** Review and diagnosis use `--mode plan`. On agy ≥ 1.4.10 they also pass `--settings` that blocks writes, commands, and reads outside the project — even if your agy settings allow more, and even on newer agy where the default `auto` mode can write.
- **Edit runs** use `--mode accept-edits --disable-slash-commands`. (`--disable-slash-commands` is never combined with plan mode: agy silently drops plan mode when it is.)
- **Failures are classified**, not lumped together: flag error, model unavailable, timeout with partial answer (resumable), hang, quota, auth, Terms-of-Service block, permission denied, mode fallback, empty answer.
- **Trajectory audit.** `scripts/agy-trace.mjs` reads agy's own step log (`~/.gemini/antigravity-cli/brain/<id>/…/transcript.jsonl`) and lists tools used, files written, commands tried and failed steps — so a `SUCCESS` that quietly skipped something gets caught.
- **Cost rules.** Delegate only when it saves Claude work, batch related jobs, ask agy for digests instead of dumps, resume with `--conversation` instead of restarting. The subagent runs on Sonnet; agy does the heavy reading on your Antigravity quota.
- **Verified.** Claude checks `git diff`, runs tests/analyzer itself, and spot-checks claims.
- **Never** uses `--dangerously-skip-permissions` unless you ask, and **never** commits, pushes or reverts.

## Settings

Set when enabling the plugin, or later in Claude Code's plugin settings:

| Option | Default | Meaning |
|---|---|---|
| `default_model` | *(auto)* | Preferred `--model`, e.g. `gemini-4-hydrogen-medium`. Used only if `agy models` lists it; otherwise the plugin auto-picks the first `(High)` model your account has |
| `effort` | *(agy default)* | `--effort`: `low`, `medium`, `high`, `xhigh`, `max` |
| `timeout` | `900s` | `--print-timeout` for agy runs |
| `auto_delegate` | `on` | `off` = use Antigravity only when you ask |

Claude Code gives plugin options to hooks only, so a small SessionStart hook (`hooks/session-start.mjs`, Node) passes them into the session, along with the plugin path and a warning if `agy` is not on PATH.

## Requirements

- Claude Code with plugin support
- [Antigravity CLI](https://antigravity.google) (`agy`) on your `PATH`, signed in once interactively (`agy`)
- `git`; `gh` only for `review pr <n>`
- Node.js for the settings hook and trajectory audit (optional: without it, settings fall back to defaults and audits search the log file directly)

Tested with agy 1.4.8 and Claude Code 2.1 on Windows 11.

## Install

```
/plugin marketplace add snehangshu2002/antigravity-cc
/plugin install antigravity@antigravity-cc
```

Then run `/antigravity:setup` in your project.

## Development

```
claude --plugin-dir /path/to/antigravity-cc   # load locally
node --test                                   # unit tests
claude plugin validate .                      # manifest checks
```

CI runs the tests on Linux, Windows and macOS and validates the plugin on every push.

## Notes and limits

- `--mode auto` is not available on every Antigravity account; the plugin doesn't rely on it.
- If agy reports `denied_actions`, it needed a permission headless mode can't grant. Claude does that step itself or tells you which `permissions.allow` rule to add to agy's settings (usually `~/.gemini/antigravity-cli/settings.json`).
- agy runs use your Antigravity quota; Claude's verification uses your Claude usage.
- Not affiliated with Google or Anthropic.

## License

MIT
