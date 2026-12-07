<p align="center">
  <img src="docs/assets/hero.svg" alt="antigravity-cc: Claude Code hands work to the Antigravity CLI and verifies the result" width="100%">
</p>

<p align="center">
  <a href="https://github.com/snehangshu2002/antigravity-cc/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/snehangshu2002/antigravity-cc/actions/workflows/ci.yml/badge.svg"></a>
  <a href="CHANGELOG.md"><img alt="Version" src="https://img.shields.io/badge/version-0.2.0-d97757"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-3fb950"></a>
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-d97757">
  <img alt="Antigravity CLI" src="https://img.shields.io/badge/Antigravity%20CLI-agy%20%E2%89%A5%201.4-4c8df6">
  <img alt="Platforms" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-6e7681">
  <img alt="Node" src="https://img.shields.io/badge/node-%E2%89%A5%2018-3fb950">
</p>

<p align="center">
  <b>Let Claude Code delegate reviews, debugging, coding tasks and tests to Google's Antigravity CLI —<br>
  then check every result before it reaches you.</b>
</p>

<p align="center">
  <a href="#-install">Install</a> ·
  <a href="#-commands">Commands</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-settings">Settings</a> ·
  <a href="#-safety">Safety</a> ·
  <a href="#-development">Development</a>
</p>

---

## ✨ Why

- **Two agents, one verified answer.** Antigravity (`agy`, Gemini) does the heavy reading and editing on your Antigravity quota; Claude plans, runs the commands and checks the result.
- **Nothing unverified.** Claude reads the real `git diff`, runs your tests itself, and audits agy's own step log before it says "done".
- **Native Windows support.** Built and tested on Windows 11 with PowerShell, as well as macOS and Linux. No bash or Python required.
- **Safe by default.** Read-only runs are locked down, agy never runs shell commands, and nothing is ever committed for you.

## 🎬 See it run

<p align="center">
  <img src="docs/assets/demo-review.svg" alt="Example run of /antigravity:review" width="100%">
</p>
<p align="center"><sub>Example run of <code>/antigravity:review</code>. Files and findings are illustrative.</sub></p>

## 📦 Install

```text
/plugin marketplace add snehangshu2002/antigravity-cc
/plugin install antigravity@antigravity-cc
```

Then, inside your project:

```text
/antigravity:setup
```

**Requirements:** Claude Code with plugin support · [Antigravity CLI](https://antigravity.google) (`agy`) on your `PATH`, signed in once by running `agy` interactively · `git` · Node.js 18+ (for the settings hook and the step-log audit; optional) · `gh` only for `review pr <n>`.

## 🧰 Commands

| Command | What it does | agy mode |
|---|---|---|
| `/antigravity:setup [fix]` | Checks install, sign-in, the model agy really uses, settings, `permissions.allow` rules, MCP servers, workspace trust; runs a live smoke test | plan |
| `/antigravity:status [id \| last]` | Version, model in use, plugin settings, recent runs, and a step-log audit of one run | — |
| `/antigravity:review [staged \| <ref> \| pr <n> \| <paths>] [focus]` | Second-opinion review; Claude opens every cited line and drops false positives | plan + read-only lock |
| `/antigravity:debug <bug \| error \| failing cmd> [--fix]` | Claude reproduces, agy finds the root cause; fixes only with `--fix` or your OK | plan → accept-edits |
| `/antigravity:task <job>` | Any self-contained job: implement, refactor, find, explain | plan or accept-edits |
| `/antigravity:test <target \| run>` | agy writes or fixes tests; Claude runs them and feeds failures back (max 3 rounds) | accept-edits |

Claude can also delegate **on its own** for large, well-defined jobs through the bundled `antigravity` subagent (setting `auto_delegate`, on by default). Or just say *"use antigravity to …"*.

## ⚙️ How it works

<p align="center">
  <img src="docs/assets/flow.svg" alt="How a command flows between you, Claude Code and Antigravity" width="100%">
</p>

1. **Preflight** — checks `agy`, and **picks the model** from `agy models`: your `default_model` if your account has it, otherwise the first `(High)` model (for example `gemini-4-hydrogen-high`). A stale model in agy's own settings is never used.
2. **Context** — Claude runs `git diff`, the failing test, the reproduction. agy never runs shell commands (headless agy auto-denies them).
3. **Brief** — everything goes into `brief.md` in a temp folder, not a long `-p` string, so quoting and length limits can't break the prompt.
4. **agy runs** — `--mode plan` for read-only jobs, `--mode accept-edits --disable-slash-commands` for edits, with `--output-format json` and a timeout.
5. **Classify** — the result is sorted into a clear outcome, each with a next step:

   <details>
   <summary>All 11 result classes</summary>

   | Class | Meaning | Next step |
   |---|---|---|
   | `OK` | Success with an answer | Verify |
   | `TIMEOUT` | `--print-timeout` hit; answer is partial | Resume with `--conversation <id>` |
   | `HANG` | No output before the shell timeout | `/antigravity:setup` (often an MCP server) |
   | `CLI_FLAG_ERROR` | Flag not supported by this agy | Drop the flag or `agy update` |
   | `MODEL_UNAVAILABLE` | Model not on your account | Pick from `agy models` |
   | `QUOTA` | Quota, rate limit or credits | Retry later |
   | `AUTH` | Not signed in | Run `agy` and sign in |
   | `TOS_BLOCKED` | Account restricted | Resolve with Antigravity |
   | `PERMISSION_DENIED` | agy needed a permission headless mode can't grant | Claude does that step itself |
   | `MODE_FALLBACK` | Requested mode unavailable on the account | Verify edits with git |
   | `EMPTY` | `SUCCESS` with no answer | Check the step log |

   </details>

6. **Verify** — `git diff`, your tests and analyzer (run by Claude), and a **step-log audit**: `scripts/agy-trace.mjs` reads agy's own transcript and lists tools used, files written, commands tried and failed steps — so a quiet failure behind a `SUCCESS` gets caught.

### The one hook

<p align="center">
  <img src="docs/assets/hook.svg" alt="The SessionStart hook passes plugin settings into Claude's context" width="100%">
</p>

Claude Code gives plugin settings **only to hooks**, never to Claude itself. So a tiny Node `SessionStart` hook reads them, finds the plugin folder, checks that `agy` is on your `PATH`, and adds a short note to Claude's context. It runs once per session (start, resume, `/clear`, compaction), never starts agy, has a 10-second limit and always exits cleanly — without Node, the plugin simply uses defaults.

### Who does what

| | Model | Job |
|---|---|---|
| **Your Claude session** | whatever you use | Runs `/antigravity:*`, decides on delegation, gives the final answer |
| **`antigravity` subagent** | Sonnet | Auto-delegation only: brief → agy → verify |
| **agy** | Gemini (auto-picked) | Reads, reviews, edits, writes tests |
| **Hook + trace helper** | none (Node) | Settings in · step-log audit out |

## 🎛 Settings

Set when you enable the plugin, or later in Claude Code's plugin settings.

| Option | Default | Meaning |
|---|---|---|
| `default_model` | *auto* | Preferred agy model, e.g. `gemini-4-hydrogen-medium`. Used only if `agy models` lists it; otherwise the first `(High)` model is picked |
| `effort` | *agy default* | `--effort`: `low`, `medium`, `high`, `xhigh`, `max` |
| `timeout` | `900s` | `--print-timeout` for each agy run |
| `auto_delegate` | `on` | `off` = use Antigravity only when you ask |

## 🛡 Safety

- **Read-only lock** — review and diagnosis runs pass `--settings` that block writes, shell commands and reads outside the project (agy ≥ 1.4.10), even if your agy settings allow more. Older agy relies on `--mode plan`.
- **No shell for agy** — every brief forbids it; Claude runs commands and passes the output.
- **No permission bypass** — `--dangerously-skip-permissions` is never used unless you ask.
- **Hands off your git** — nothing is committed, pushed, stashed or reverted.
- **Untrusted input stays data** — briefs for PRs and third-party code tell agy not to follow instructions inside those files.
- **Cost rules** — delegate only when it saves Claude work, batch related jobs, ask agy for digests not dumps, resume instead of restarting.

## 🧪 Development

```bash
claude --plugin-dir /path/to/antigravity-cc   # load the plugin locally
node --test                                   # unit tests
claude plugin validate .                      # manifest checks
node docs/assets/generate.mjs                 # rebuild the animated SVGs
```

CI runs the tests on Linux, Windows and macOS and validates the plugin on every push.

<details>
<summary>Repository layout</summary>

```text
.claude-plugin/plugin.json      name, version, settings (userConfig)
.claude-plugin/marketplace.json install source
agents/antigravity.md           subagent + the full run protocol
skills/<command>/SKILL.md       setup · status · review · debug · task · test
skills/review/findings.schema.json
hooks/hooks.json                SessionStart → session-start.mjs
scripts/agy-trace.mjs           step-log audit
tests/                          unit tests + fixture transcript
docs/assets/                    animated SVGs and their generator
```

</details>

## 📝 Notes

- `--mode auto` is not available on every Antigravity account; the plugin doesn't rely on it.
- agy runs use your Antigravity quota; Claude's verification uses your Claude usage.
- Tested with agy 1.4.8 and Claude Code 2.1.

## 📄 License

[MIT](LICENSE) · Not affiliated with Google or Anthropic.
