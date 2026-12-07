# Changelog

## 0.2.0

- **Read-only lock:** review and diagnosis runs pass `--settings` that block writes, commands and outside-project reads on agy ≥ 1.4.10.
- **Failure classes:** flag error, model unavailable, timeout (partial, resumable), hang, quota, auth, ToS block, permission denied, mode fallback, empty answer — each with a next step.
- **`--disable-slash-commands`** on edit runs only (it silently disables `--mode plan`).
- **Setup:** checks the model agy really uses (`-p /model`), stale `model` in settings, `permissions.allow` rules, `allowNonWorkspaceAccess`, stdio MCP servers that can hang agy, and Node.
- **Trajectory audit:** `scripts/agy-trace.mjs` summarises agy's step log; `/antigravity:status` and the subagent use it.
- **Cost rules** in the subagent; subagent runs on Sonnet.
- **Settings:** `default_model`, `effort`, `timeout`, `auto_delegate`, passed in by a Node SessionStart hook.
- **Tests and CI** on Linux, Windows and macOS.

## 0.1.0

- First release: `/antigravity:setup`, `status`, `review`, `debug`, `task`, `test` and the `antigravity` subagent.
