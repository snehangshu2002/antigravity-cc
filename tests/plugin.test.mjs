// Run with: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;
const readJson = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

test("manifests and schema are valid JSON without BOM", () => {
  for (const p of [".claude-plugin/plugin.json", ".claude-plugin/marketplace.json", "hooks/hooks.json", "skills/review/findings.schema.json"]) {
    const raw = readFileSync(join(root, p), "utf8");
    assert.notEqual(raw.charCodeAt(0), 0xfeff, `${p} starts with a BOM`);
    assert.doesNotThrow(() => JSON.parse(raw), p);
  }
  const plugin = readJson(".claude-plugin/plugin.json");
  const market = readJson(".claude-plugin/marketplace.json");
  assert.equal(market.plugins[0].name, plugin.name);
  for (const [key, o] of Object.entries(plugin.userConfig)) {
    assert.ok(o.type && o.title && o.description && "default" in o, `userConfig.${key} incomplete`);
  }
});

test("every skill and agent has name and description frontmatter", () => {
  const files = readdirSync(join(root, "skills")).map((d) => `skills/${d}/SKILL.md`).concat(["agents/antigravity.md"]);
  for (const f of files) {
    const text = readFileSync(join(root, f), "utf8");
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(fm, `${f}: no frontmatter`);
    assert.match(fm[1], /^name: \S+/m, `${f}: no name`);
    assert.match(fm[1], /^description: .{40,}/m, `${f}: description missing or too short`);
  }
});

test("protocol keeps the rules learned from agy behaviour", () => {
  const agent = readFileSync(join(root, "agents/antigravity.md"), "utf8");
  assert.match(agent, /Do not run any shell or terminal commands/);
  assert.match(agent, /Never combine `--disable-slash-commands` with `--mode plan`/);
  assert.match(agent, /print_timeout/);
  assert.match(agent, /allowNonWorkspaceAccess":false/);
  assert.match(agent, /Pick the model\.\*\* Run `agy models`/);
  assert.match(agent, /first available model whose name ends in `\(High\)`/);
});

function runHook(env) {
  const out = execFileSync(node, [join(root, "hooks/session-start.mjs")], {
    env: { PATH: process.env.PATH, CLAUDE_PLUGIN_ROOT: root, ...env },
    encoding: "utf8",
  });
  return JSON.parse(out).hookSpecificOutput;
}

test("SessionStart hook: defaults", () => {
  const h = runHook({});
  assert.equal(h.hookEventName, "SessionStart");
  assert.match(h.additionalContext, /--print-timeout 900s/);
  assert.match(h.additionalContext, /auto-pick from `agy models`/);
  assert.match(h.additionalContext, /Auto-delegation ON/);
  assert.match(h.additionalContext, /agy-trace\.mjs/);
});

test("SessionStart hook: user options", () => {
  const h = runHook({
    CLAUDE_PLUGIN_OPTION_DEFAULT_MODEL: "gemini-4-hydrogen-low",
    CLAUDE_PLUGIN_OPTION_EFFORT: "high",
    CLAUDE_PLUGIN_OPTION_TIMEOUT: "25m",
    CLAUDE_PLUGIN_OPTION_AUTO_DELEGATE: "off",
  });
  assert.match(h.additionalContext, /gemini-4-hydrogen-low if `agy models` lists it, otherwise auto-pick/);
  assert.match(h.additionalContext, /--effort high/);
  assert.match(h.additionalContext, /--print-timeout 25m/);
  assert.match(h.additionalContext, /Auto-delegation OFF/);
});

test("SessionStart hook: warns when agy is not on PATH", () => {
  const h = runHook({ PATH: "" });
  assert.match(h.additionalContext, /agy` was not found on PATH/);
});

test("agy-trace: summarises a transcript", () => {
  const brain = join(root, "tests/fixtures/brain");
  assert.ok(existsSync(brain));
  const out = execFileSync(node, [join(root, "scripts/agy-trace.mjs"), "test-run-0001", "--json"], {
    env: { ...process.env, AGY_BRAIN_DIR: brain },
    encoding: "utf8",
  });
  const r = JSON.parse(out);
  assert.deepEqual(r.models, ["gemini-4-hydrogen-high"]);
  assert.equal(r.tokens.input, 4500);
  assert.deepEqual(r.files_written, ["/repo/calc.py", "/repo/test_calc.py"]);
  assert.deepEqual(r.commands, ["pytest -q"]);
  assert.equal(r.failed_steps.length, 2);
  assert.deepEqual(r.failed_steps.map((f) => [f.tool, f.target, f.error]), [
    ["read_file", "/repo/missing.py", "file does not exist"],
    ["run_command", "pytest -q", "permission denied"],
  ]);
});

test("agy-trace: unknown id exits 1", () => {
  assert.throws(() =>
    execFileSync(node, [join(root, "scripts/agy-trace.mjs"), "nope"], {
      env: { ...process.env, AGY_BRAIN_DIR: join(root, "tests/fixtures/brain") },
      stdio: "pipe",
    }),
  );
});
