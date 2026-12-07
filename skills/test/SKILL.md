---
name: test
description: Have the Antigravity CLI (agy) write or fix tests, while Claude runs them and feeds failures back until they pass. Use for /antigravity:test, or when the user wants Antigravity to add tests, raise coverage, or fix failing tests.
argument-hint: "<code to test | failing test path | 'run' to run and fix the suite>"
---

Target: `$ARGUMENTS`

Follow the run protocol in this plugin's `agents/antigravity.md` (from this skill's folder: `../../agents/antigravity.md`). Read it first, then:

## 1. Find how this project tests (you do this)

Detect the runner from the repo (e.g. `pubspec.yaml` → `flutter test` / `dart test`; `package.json` scripts; `pyproject.toml`/`pytest.ini` → `pytest`; `go.mod` → `go test ./...`; `Cargo.toml` → `cargo test`). Find an existing test file near the target to use as the style example. If there is no test setup, ask the user before adding one.

## 2. Brief agy

- Writing tests: which code to test, where the test file goes, the example test to copy style from, which cases matter (happy path, edge cases, errors). Tests must not hit real network or production services.
- Fixing failing tests (`run`, or a test path): run the tests yourself first and put the failure output in `context.txt`.
- Rule for agy: do not change production code to make tests pass unless the test exposes a real bug - and then say so explicitly. Never delete tests or weaken assertions.

Run with the edit flags from step 4 of the protocol (`--mode accept-edits --disable-slash-commands`), after `git status --short`.

## 3. Run, feed back, repeat (max 3 rounds)

Run the relevant tests yourself. If they fail, send agy the failure output with `--conversation <id>`. Stop after 3 rounds or when they pass.

## 4. Verify and report

Check the diff per the protocol (especially any production-code edits and any removed or weakened assertions). Report: tests added/changed, final test output (pass/fail counts), production code touched (should usually be none), rounds used.
