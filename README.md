# antigravity-cc

A [Claude Code](https://claude.com/claude-code) plugin that hands work to Google's **Antigravity CLI** (`agy`) — code review, debugging, coding tasks and tests — and has Claude **verify every result** before reporting it.

```
You → /antigravity:review → Claude collects the diff → agy reviews it → Claude checks each finding → verified report
```

## Commands

| Command | What it does | agy mode |
|---|---|---|
| `/antigravity:setup [fix]` | Checks install, sign-in, models, settings, workspace trust; runs a live smoke test | plan |
| `/antigravity:status` | Quick status: version, sign-in, default model, uncommitted changes, agy runs this session | — |
| `/antigravity:review [staged \| <ref> \| pr <n> \| <paths>] [focus]` | Second-opinion review of your changes; Claude drops false positives | plan |
| `/antigravity:debug <bug \| error \| failing cmd> [--fix]` | Claude reproduces, agy finds the root cause; fix applied only with `--fix` or your OK | plan → accept-edits |
| `/antigravity:task <job>` | Any self-contained job: implement, refactor, find, explain | plan or accept-edits |
| `/antigravity:test <target \| run>` | agy writes/fixes tests, Claude runs them and feeds failures back (max 3 rounds) | accept-edits |

Claude can also delegate to Antigravity **on its own**: the plugin ships an `antigravity` subagent that Claude may pick for large, well-defined jobs (broad searches, multi-file refactors, test writing, second-opinion reviews). Just say "use antigravity to …" to ask for it explicitly.

## How it works

- **Claude runs the commands, agy edits the code.** Headless `agy` cannot run shell commands unless you allow-list them, so Claude runs `git diff`, tests and reproductions itself and passes the output to agy as a context file.
- **Briefs go through a file**, not a long `-p` string, so quoting and length limits don't break prompts (notably on Windows).
- **Read-only by default.** Review and diagnosis use `--mode plan`. Only task, test and `debug --fix` use `--mode accept-edits`.
- **Verified.** Claude checks `git diff`, runs tests/analyzer itself, and spot-checks claims. It reports failed runs, denied actions and out-of-scope edits.
- **Never** uses `--dangerously-skip-permissions` unless you ask, and **never** commits, pushes or reverts.

## Requirements

- Claude Code with plugin support
- [Antigravity CLI](https://antigravity.google) (`agy`) on your `PATH`, signed in once interactively (`agy`)
- `git`; `gh` only for `review pr <n>`

Tested with agy 1.4.8 and Claude Code 2.1 on Windows 11.

## Install

```
/plugin marketplace add snehangshu2002/antigravity-cc
/plugin install antigravity@antigravity-cc
```

Then run `/antigravity:setup` in your project.

Local development:

```
claude --plugin-dir /path/to/antigravity-cc
```

## Notes and limits

- `--mode auto` is not available on every Antigravity account; the plugin doesn't rely on it.
- If agy reports `denied_actions`, it needed a permission headless mode can't grant. Claude does that step itself or tells you which `permissions.allow` rule to add to agy's settings (usually `~/.gemini/antigravity-cli/settings.json`).
- agy runs use your Antigravity quota; Claude's verification uses your Claude usage.
- Not affiliated with Google or Anthropic.

## License

MIT
