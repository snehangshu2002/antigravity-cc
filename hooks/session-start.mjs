#!/usr/bin/env node
// SessionStart hook: tell Claude the plugin's settings, where the plugin lives,
// and whether agy is on PATH. Claude Code passes userConfig options to hooks only
// (as CLAUDE_PLUGIN_OPTION_*), not to Claude's own shell commands, so this is how
// they reach the session. Never fails the session: always exits 0.

import { existsSync } from "node:fs";
import { delimiter, join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

try {
  const opt = (key, fallback = "") => (process.env[`CLAUDE_PLUGIN_OPTION_${key}`] ?? "").trim() || fallback;
  const root = process.env.CLAUDE_PLUGIN_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), "..");

  const model = opt("DEFAULT_MODEL");
  const effort = opt("EFFORT");
  const timeout = opt("TIMEOUT", "900s");
  const auto = !/^(off|false|0|no|disabled)$/i.test(opt("AUTO_DELEGATE", "on"));

  const exts = process.platform === "win32" ? ["", ".exe", ".cmd", ".bat"] : [""];
  const agyFound = (process.env.PATH ?? "")
    .split(delimiter)
    .filter(Boolean)
    .some((dir) => exts.some((ext) => existsSync(join(dir, `agy${ext}`))));

  const lines = [
    "antigravity plugin settings (Antigravity CLI / agy delegation):",
    `- agy model: ${model ? `${model} if \`agy models\` lists it, otherwise auto-pick` : "auto-pick from `agy models`"} (see the antigravity subagent, step 1); ${effort ? `--effort ${effort}` : "agy default effort"}; --print-timeout ${timeout}`,
    `- plugin root: ${root} (trajectory audit: node "${join(root, "scripts", "agy-trace.mjs")}" <conversation_id>)`,
    "- When delegating to the antigravity subagent, include these settings and the plugin root in its prompt.",
    auto
      ? "- Auto-delegation ON: you may hand a large, well-defined job (broad search, multi-file refactor, batch of tests, second-opinion review, long investigation) to the antigravity subagent without being asked. Do small or judgement-heavy work yourself. Always verify agy's result before reporting it."
      : "- Auto-delegation OFF: use Antigravity only when the user runs /antigravity:* or explicitly asks for Antigravity/agy.",
  ];
  if (!agyFound) lines.push("- WARNING: `agy` was not found on PATH. Antigravity delegation will fail until it is installed; suggest /antigravity:setup.");

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: lines.join("\n") },
  }));
} catch {
  // Never block a session over this hook.
}
process.exit(0);
