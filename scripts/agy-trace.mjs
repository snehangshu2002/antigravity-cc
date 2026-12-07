#!/usr/bin/env node
// Audit an Antigravity CLI (agy) run from its step log.
// Usage: node agy-trace.mjs <conversation_id | --last> [--json]
// Reads ~/.gemini/antigravity-cli/brain/<id>/.system_generated/logs/transcript.jsonl
// and prints: models, tokens, tools used, files written, commands tried, failed steps.
// Read-only. No dependencies.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const BRAIN = process.env.AGY_BRAIN_DIR || join(homedir(), ".gemini", "antigravity-cli", "brain");
const LOG = [".system_generated", "logs", "transcript.jsonl"];
const WRITE_TOOL = /write|edit|replace|create|delete|move|rename/i;
const PATH_KEYS = ["TargetFile", "Path", "AbsolutePath", "TargetPath", "FilePath", "DirectoryPath", "SearchPath"];

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const target = args.find((a) => a !== "--json");

if (!target || target === "-h" || target === "--help") {
  console.error("usage: node agy-trace.mjs <conversation_id | --last> [--json]");
  process.exit(1);
}

function lastId() {
  if (!existsSync(BRAIN)) return null;
  const dirs = readdirSync(BRAIN)
    .map((name) => ({ name, file: join(BRAIN, name, ...LOG) }))
    .filter((d) => existsSync(d.file))
    .map((d) => ({ ...d, mtime: statSync(d.file).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
  return dirs[0]?.name ?? null;
}

const id = target === "--last" ? lastId() : target;
const file = id ? join(BRAIN, id, ...LOG) : null;
if (!file || !existsSync(file)) {
  console.error(`agy-trace: no transcript for '${target}' under ${BRAIN}`);
  process.exit(1);
}

const steps = [];
for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
  if (!line.trim()) continue;
  try { steps.push(JSON.parse(line)); } catch { /* skip partial line */ }
}

const strip = (v) => (typeof v === "string" ? v.replace(/^"+|"+$/g, "").replace(/\\\\/g, "\\") : v);
const pathOf = (a = {}) => strip(PATH_KEYS.map((k) => a[k]).find(Boolean) ?? "");

const out = {
  conversation_id: id,
  transcript: file,
  models: new Set(),
  tokens: { input: 0, output: 0, thinking: 0, cache_read: 0 },
  steps: steps.length,
  tools: {},
  files_written: new Set(),
  commands: [],
  failed_steps: [],
  last_status: steps.at(-1)?.status ?? "UNKNOWN",
};

let pending = []; // tool calls of the latest planner step, matched in order to the results that follow
for (const s of steps) {
  if (s.type === "PLANNER_RESPONSE") {
    if (s.model) out.models.add(s.model);
    out.tokens.input += s.input_tokens ?? 0;
    out.tokens.output += s.output_tokens ?? 0;
    out.tokens.thinking += s.thinking_tokens ?? 0;
    out.tokens.cache_read += s.cache_read_tokens ?? 0;
    pending = [...(s.tool_calls ?? [])];
    for (const t of pending) {
      out.tools[t.name] = (out.tools[t.name] ?? 0) + 1;
      if (t.name === "run_command") out.commands.push(strip(t.args?.CommandLine ?? ""));
    }
    continue;
  }
  const call = s.type === "GENERIC" ? pending.shift() : undefined;
  if (s.status === "ERROR" || s.status === "CANCELED" || s.error) {
    out.failed_steps.push({
      step: s.step_index,
      status: s.status,
      tool: call?.name ?? s.type,
      target: call ? pathOf(call.args) || strip(call.args?.CommandLine ?? "") : "",
      error: s.error ?? "",
    });
  } else if (call && WRITE_TOOL.test(call.name)) {
    const p = pathOf(call.args);
    if (p) out.files_written.add(p);
  }
}

const result = { ...out, models: [...out.models], files_written: [...out.files_written] };

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const lines = [
    `agy run ${id}`,
    `  transcript : ${file}`,
    `  last step  : ${result.last_status}   steps: ${result.steps}   models: ${result.models.join(", ") || "-"}`,
    `  tokens     : in ${result.tokens.input}, out ${result.tokens.output}, thinking ${result.tokens.thinking}, cache ${result.tokens.cache_read}`,
    `  tools      : ${Object.entries(result.tools).map(([k, v]) => `${k}×${v}`).join(", ") || "-"}`,
    `  files written (${result.files_written.length}):`,
    ...result.files_written.map((f) => `    - ${f}`),
    `  commands tried (${result.commands.length}):`,
    ...result.commands.map((c) => `    - ${c}`),
    `  failed steps (${result.failed_steps.length}):`,
    ...result.failed_steps.map((f) => `    - step ${f.step} ${f.status} ${f.tool}${f.target ? ` ${f.target}` : ""}: ${f.error}`),
  ];
  console.log(lines.join("\n"));
}
