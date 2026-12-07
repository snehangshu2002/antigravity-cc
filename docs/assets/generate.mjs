#!/usr/bin/env node
// Generates the animated SVGs used in README.md.
// Run: node docs/assets/generate.mjs   (writes docs/assets/*.svg)
// Pure CSS keyframes + SMIL, no external fonts or scripts, so GitHub renders them inline.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = dirname(fileURLToPath(import.meta.url));

const C = {
  bg: "#0d1117", card: "#161b22", card2: "#1c2330", border: "#30363d",
  text: "#e6edf3", muted: "#8b949e", dim: "#6e7681",
  claude: "#d97757", agy: "#4c8df6", green: "#3fb950", yellow: "#d29922", red: "#f85149", violet: "#a371f7",
};
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pct = (t, T) => +((t / T) * 100).toFixed(3);

// Keyframes: hidden until `at`, fade in over `fade`, stay until 96% of the cycle, fade out.
function appear(name, at, T, fade = 0.25) {
  const a = pct(at, T), b = pct(Math.min(at + fade, T * 0.95), T);
  return `@keyframes ${name}{0%,${a}%{opacity:0}${b}%,96%{opacity:1}100%{opacity:0}}`;
}
// Keyframes: highlight pulse between `from` and `to` seconds.
function glow(name, from, to, T, prop, off, on) {
  const a = pct(from, T), b = pct(from + 0.3, T), c = pct(to, T), d = pct(to + 0.3, T);
  return `@keyframes ${name}{0%,${a}%{${prop}:${off}}${b}%,${c}%{${prop}:${on}}${d}%,100%{${prop}:${off}}}`;
}
const reduced = `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

// ───────────────────────────── 1. HERO ─────────────────────────────
function hero() {
  const W = 1200, H = 360, T = 6;
  const L = { x: 260, y: 215 }, R = { x: 940, y: 215 };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="antigravity-cc: Claude Code delegates work to the Antigravity CLI and verifies the result">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1117"/><stop offset="1" stop-color="#131a26"/></linearGradient>
  <radialGradient id="gc" r=".5"><stop offset="0" stop-color="${C.claude}" stop-opacity=".55"/><stop offset="1" stop-color="${C.claude}" stop-opacity="0"/></radialGradient>
  <radialGradient id="ga" r=".5"><stop offset="0" stop-color="${C.agy}" stop-opacity=".55"/><stop offset="1" stop-color="${C.agy}" stop-opacity="0"/></radialGradient>
  <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#ffffff" stroke-opacity=".035"/></pattern>
</defs>
<style>
  .t{font-family:${SANS};fill:${C.text}} .m{font-family:${MONO}}
  .flow{stroke-dasharray:6 10;animation:dash 1.2s linear infinite} .back{animation-direction:reverse}
  @keyframes dash{to{stroke-dashoffset:-32}}
  .halo{transform-box:fill-box;transform-origin:center;animation:breathe 3s ease-in-out infinite}
  .halo2{animation-delay:1.5s}
  @keyframes breathe{0%,100%{transform:scale(.85);opacity:.7}50%{transform:scale(1.08);opacity:1}}
  .ok{animation:okp ${T}s ease-in-out infinite}
  @keyframes okp{0%,55%{opacity:0;transform:translateY(6px)}65%,92%{opacity:1;transform:translateY(0)}100%{opacity:0}}
  ${reduced}
</style>
<rect width="${W}" height="${H}" rx="18" fill="url(#bg)"/>
<rect width="${W}" height="${H}" rx="18" fill="url(#grid)"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="${C.border}"/>

<text x="${W / 2}" y="70" text-anchor="middle" class="t" font-size="44" font-weight="700" letter-spacing="-1">antigravity<tspan fill="${C.claude}">-cc</tspan></text>
<text x="${W / 2}" y="104" text-anchor="middle" class="t" font-size="18" fill="${C.muted}">Hand work from Claude Code to Google's Antigravity CLI — and verify every result</text>

<!-- links -->
<path d="M${L.x + 70} ${L.y - 18} C ${L.x + 260} ${L.y - 70}, ${R.x - 260} ${R.y - 70}, ${R.x - 70} ${R.y - 18}" fill="none" stroke="${C.claude}" stroke-width="2.5" class="flow"/>
<path d="M${R.x - 70} ${R.y + 18} C ${R.x - 260} ${R.y + 70}, ${L.x + 260} ${L.y + 70}, ${L.x + 70} ${L.y + 18}" fill="none" stroke="${C.agy}" stroke-width="2.5" class="flow back"/>

<!-- packets -->
<g><rect x="-58" y="-15" width="116" height="30" rx="15" fill="${C.card2}" stroke="${C.claude}"/><text text-anchor="middle" y="5" class="t m" font-size="13" fill="${C.claude}">brief.md</text>
  <animateMotion dur="${T}s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.45;1" calcMode="linear" path="M${L.x + 70} ${L.y - 18} C ${L.x + 260} ${L.y - 70}, ${R.x - 260} ${R.y - 70}, ${R.x - 70} ${R.y - 18}"/>
  <animate attributeName="opacity" dur="${T}s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.05;.4;.46;1"/></g>
<g><rect x="-66" y="-15" width="132" height="30" rx="15" fill="${C.card2}" stroke="${C.agy}"/><text text-anchor="middle" y="5" class="t m" font-size="13" fill="${C.agy}">result.json</text>
  <animateMotion dur="${T}s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.45;.85;1" calcMode="linear" path="M${R.x - 70} ${R.y + 18} C ${R.x - 260} ${R.y + 70}, ${L.x + 260} ${L.y + 70}, ${L.x + 70} ${L.y + 18}"/>
  <animate attributeName="opacity" dur="${T}s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;.45;.5;.8;.86;1"/></g>

<!-- nodes -->
<circle cx="${L.x}" cy="${L.y}" r="110" fill="url(#gc)" class="halo"/>
<circle cx="${L.x}" cy="${L.y}" r="66" fill="${C.card}" stroke="${C.claude}" stroke-width="2"/>
<text x="${L.x}" y="${L.y - 4}" text-anchor="middle" class="t" font-size="19" font-weight="700">Claude Code</text>
<text x="${L.x}" y="${L.y + 20}" text-anchor="middle" class="t" font-size="13" fill="${C.muted}">plans · verifies</text>

<circle cx="${R.x}" cy="${R.y}" r="110" fill="url(#ga)" class="halo halo2"/>
<circle cx="${R.x}" cy="${R.y}" r="66" fill="${C.card}" stroke="${C.agy}" stroke-width="2"/>
<text x="${R.x}" y="${R.y - 4}" text-anchor="middle" class="t" font-size="19" font-weight="700">Antigravity</text>
<text x="${R.x}" y="${R.y + 20}" text-anchor="middle" class="t m" font-size="13" fill="${C.muted}">agy · Gemini</text>

<!-- verified chip -->
<g class="ok"><rect x="${L.x - 62}" y="${L.y + 82}" width="124" height="30" rx="15" fill="#12261a" stroke="${C.green}"/>
<text x="${L.x}" y="${L.y + 102}" text-anchor="middle" class="t" font-size="14" font-weight="600" fill="${C.green}">✓ verified</text></g>

<text x="${W / 2}" y="${H - 26}" text-anchor="middle" class="t m" font-size="13" fill="${C.dim}">/antigravity:review · debug · task · test · setup · status</text>
</svg>`;
}

// ───────────────────────────── 2. TERMINAL DEMO ─────────────────────────────
function terminal() {
  const W = 1000, T = 15, FS = 15, LH = 26, X = 28, CW = FS * 0.6;
  const rows = [
    // [time, segments [[text,color,weight]], kind]
    [0.3, [["❯ ", C.green], ["/antigravity:review staged", C.text, 700]], "type"],
    [2.2, [["● ", C.claude], ["Preflight ", C.text, 700], ["agy 1.4.8 · model ", C.muted], ["gemini-4-hydrogen-high", C.agy], [" (auto-picked)", C.dim]]],
    [2.8, [["● ", C.claude], ["Context   ", C.text, 700], ["git diff --cached → 3 files, 142 lines", C.muted]]],
    [3.4, [["● ", C.claude], ["Brief     ", C.text, 700], ["$TMP/agy-cc-7f3a/brief.md", C.muted], ["  (no shell commands)", C.dim]]],
    [4.0, [["● ", C.agy], ["agy       ", C.text, 700], ["--mode plan --json-schema findings.schema.json", C.muted]]],
    [4.4, [["  ", C.text]], "bar"],
    [8.0, [["● ", C.claude], ["Result    ", C.text, 700], ["OK", C.green, 700], [" · 6 findings · 41s", C.muted]]],
    [8.7, [["● ", C.claude], ["Verify    ", C.text, 700], ["opened every cited file:line", C.muted]]],
    [9.5, [["  ✓ ", C.green], ["HIGH ", C.red, 700], [" src/api/client.ts:212    ", C.text], ["retry loop never resets backoff", C.muted]]],
    [10.1, [["  ✓ ", C.green], ["MED  ", C.yellow, 700], [" src/db/migrate.ts:88     ", C.text], ["skips v14 when upgrading from v12", C.muted]]],
    [10.7, [["  ✗ ", C.dim], ["dropped 4  ", C.dim], ["(unreachable code path · duplicates)", C.dim]]],
    [11.6, [["✓ ", C.green], ["2 confirmed · 4 dropped", C.text, 700], ["   conversation 2f9f…e5c7 · nothing committed", C.dim]]],
  ];
  const top = 62, H = top + rows.length * LH + 30;
  const css = [], body = [];
  rows.forEach(([at, segs, kind], i) => {
    const y = top + i * LH + 18;
    let x = X, spans = "";
    for (const [t, col, w] of segs) {
      spans += `<tspan x="${x}" fill="${col}"${w ? ` font-weight="${w}"` : ""}>${esc(t)}</tspan>`;
      x += t.length * CW;
    }
    if (kind === "bar") {
      const bx = X + 2 * CW, bw = 420;
      css.push(appear(`r${i}`, at, T, 0.15));
      css.push(`@keyframes fill{0%,${pct(at, T)}%{transform:scaleX(0)}${pct(7.6, T)}%,100%{transform:scaleX(1)}}`);
      css.push(`@keyframes lbl1{0%,${pct(at, T)}%{opacity:0}${pct(at + 0.2, T)}%,${pct(7.5, T)}%{opacity:1}${pct(7.6, T)}%,100%{opacity:0}}`);
      css.push(`@keyframes lbl2{0%,${pct(7.6, T)}%{opacity:0}${pct(7.8, T)}%,96%{opacity:1}100%{opacity:0}}`);
      body.push(`<g style="animation:r${i} ${T}s linear infinite">
  <rect x="${bx}" y="${y - 12}" width="${bw}" height="14" rx="7" fill="${C.card2}" stroke="${C.border}"/>
  <rect x="${bx}" y="${y - 12}" width="${bw}" height="14" rx="7" fill="${C.agy}" style="transform-box:fill-box;transform-origin:left;animation:fill ${T}s cubic-bezier(.3,.1,.3,1) infinite"/>
  <text x="${bx + bw + 16}" y="${y}" font-size="${FS}" fill="${C.muted}" style="animation:lbl1 ${T}s linear infinite">Gemini is reading your code…</text>
  <text x="${bx + bw + 16}" y="${y}" font-size="${FS}" fill="${C.green}" style="animation:lbl2 ${T}s linear infinite">done</text>
</g>`);
      return;
    }
    if (kind === "type") {
      const prefix = segs[0][0].length, typed = segs.slice(1).map((s) => s[0]).join("").length;
      const cx = X + prefix * CW, end = at + 1.4;
      css.push(`@keyframes cover{0%,${pct(at, T)}%{transform:translateX(0)}${pct(end, T)}%,100%{transform:translateX(${(typed * CW).toFixed(1)}px)}}`);
      css.push(`@keyframes caret{0%,${pct(end, T)}%{opacity:1}${pct(end + 0.4, T)}%,100%{opacity:0}}`);
      body.push(`<text y="${y}" font-size="${FS}">${spans}</text>
<rect x="${cx}" y="${y - 16}" width="${typed * CW + 14}" height="22" fill="${C.card}" style="animation:cover ${T}s steps(${typed},end) infinite"/>
<rect x="${cx}" y="${y - 14}" width="9" height="18" fill="${C.text}" style="animation:cover ${T}s steps(${typed},end) infinite,caret ${T}s linear infinite"/>`);
      return;
    }
    css.push(appear(`r${i}`, at, T));
    body.push(`<text y="${y}" font-size="${FS}" style="animation:r${i} ${T}s linear infinite">${spans}</text>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Example run of /antigravity:review in Claude Code">
<style>text{font-family:${MONO}} ${css.join("")} ${reduced}</style>
<rect width="${W}" height="${H}" rx="14" fill="${C.card}" stroke="${C.border}"/>
<path d="M0 14a14 14 0 0 1 14-14h${W - 28}a14 14 0 0 1 14 14v26H0z" fill="${C.card2}"/>
<line x1="0" y1="40" x2="${W}" y2="40" stroke="${C.border}"/>
<circle cx="24" cy="20" r="6" fill="#ff5f57"/><circle cx="44" cy="20" r="6" fill="#febc2e"/><circle cx="64" cy="20" r="6" fill="#28c840"/>
<text x="${W / 2}" y="25" text-anchor="middle" font-size="13" fill="${C.muted}" style="font-family:${SANS}">claude — my-app (example run)</text>
${body.join("\n")}
</svg>`;
}

// ───────────────────────────── 3. FLOW (swimlanes) ─────────────────────────────
function flow() {
  const W = 1200, H = 470, T = 16;
  const lanes = [
    { name: "You", sub: "", y: 70, col: C.green },
    { name: "Claude Code", sub: "runs every command", y: 200, col: C.claude },
    { name: "Antigravity (agy)", sub: "Gemini reads & edits", y: 330, col: C.agy },
  ];
  const LH = 110, LX = 190;
  const steps = [
    { lane: 0, x: 290, w: 172, t: "/antigravity:review", s: "or Claude decides" },
    { lane: 1, x: 405, t: "① Preflight", s: "version · pick model" },
    { lane: 1, x: 545, t: "② Context", s: "git diff, test output" },
    { lane: 1, x: 685, t: "③ Brief", s: "brief.md, no shell" },
    { lane: 2, x: 825, t: "④ agy runs", s: "plan / accept-edits" },
    { lane: 1, x: 965, t: "⑤ Classify", s: "OK · timeout · quota" },
    { lane: 1, x: 1105, t: "⑥ Verify", s: "diff · tests · trace" },
    { lane: 0, x: 1105, t: "Verified report", s: "nothing committed" },
  ];
  const BH = 58;
  const pts = steps.map((s) => [s.x, lanes[s.lane].y + LH / 2]);
  const d = "M" + pts.map((p) => p.join(" ")).join(" L");
  // timing: dwell at each step, travel between
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const dwell = 0.9, travelTotal = T - 1.5 - dwell * steps.length; // leave 1.5s at end
  let t = 0, len = 0;
  const kp = [], kt = [], at = [];
  steps.forEach((_, i) => {
    at.push(t); kp.push(len / total); kt.push(t / T);
    t += dwell; kp.push(len / total); kt.push(t / T);
    if (i < seg.length) { t += (seg[i] / total) * travelTotal; len += seg[i]; }
  });
  kp.push(1); kt.push(1);
  const css = [], boxes = [];
  steps.forEach((s, i) => {
    const ln = lanes[s.lane], cx = s.x, cy = ln.y + LH / 2, BW = s.w ?? 128;
    css.push(glow(`g${i}`, at[i], T - 1.2, T, "stroke-opacity", ".25", "1"));
    css.push(glow(`f${i}`, at[i], T - 1.2, T, "fill-opacity", "0", ".14"));
    boxes.push(`<g>
  <rect x="${cx - BW / 2}" y="${cy - BH / 2}" width="${BW}" height="${BH}" rx="12" fill="${C.card}" stroke="${ln.col}" stroke-width="1.6" style="animation:g${i} ${T}s linear infinite"/>
  <rect x="${cx - BW / 2}" y="${cy - BH / 2}" width="${BW}" height="${BH}" rx="12" fill="${ln.col}" style="animation:f${i} ${T}s linear infinite"/>
  <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${C.text}">${esc(s.t)}</text>
  <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="11" fill="${C.muted}">${esc(s.s)}</text>
</g>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="How a command flows: you, Claude Code and Antigravity">
<style>text{font-family:${SANS}} .wire{stroke-dasharray:4 7;animation:dash 1s linear infinite} @keyframes dash{to{stroke-dashoffset:-22}} ${css.join("")} ${reduced}</style>
<rect width="${W}" height="${H}" rx="16" fill="${C.bg}" stroke="${C.border}"/>
<text x="28" y="40" font-size="18" font-weight="700" fill="${C.text}">How a command flows</text>
<text x="${W - 28}" y="40" text-anchor="end" font-size="13" fill="${C.muted}">Claude runs commands and checks · agy does the heavy reading and editing</text>
${lanes.map((l) => `<rect x="20" y="${l.y}" width="${W - 40}" height="${LH - 8}" rx="12" fill="${l.col}" fill-opacity=".05" stroke="${l.col}" stroke-opacity=".22"/>
<text x="40" y="${l.y + LH / 2 - 2}" font-size="15" font-weight="700" fill="${l.col}">${esc(l.name)}</text>
<text x="40" y="${l.y + LH / 2 + 17}" font-size="11.5" fill="${C.muted}">${esc(l.sub)}</text>`).join("\n")}
<line x1="${LX}" y1="${lanes[0].y + 6}" x2="${LX}" y2="${lanes[2].y + LH - 14}" stroke="${C.border}"/>
<path d="${d}" fill="none" stroke="${C.muted}" stroke-opacity=".55" stroke-width="1.6" class="wire"/>
${boxes.join("\n")}
<g><circle r="13" fill="${C.text}" fill-opacity=".12"/><circle r="6.5" fill="${C.text}"/>
  <animateMotion dur="${T}s" repeatCount="indefinite" calcMode="linear" keyPoints="${kp.map((v) => v.toFixed(4)).join(";")}" keyTimes="${kt.map((v) => v.toFixed(4)).join(";")}" path="${d}"/></g>
</svg>`;
}

// ───────────────────────────── 4. HOOK ─────────────────────────────
function hook() {
  const W = 1200, H = 300, T = 8;
  const nodes = [
    { x: 120, t: "Session starts", s: "startup · resume · clear · compact", col: C.green },
    { x: 390, t: "hooks/hooks.json", s: "SessionStart event", col: C.violet },
    { x: 660, t: "session-start.mjs", s: "Node · ≤10 s · always exits 0", col: C.violet },
    { x: 960, t: "Claude's context", s: "settings + plugin path", col: C.claude },
  ];
  const y = 120, BW = 220, BH = 66;
  const css = [], parts = [];
  nodes.forEach((n, i) => {
    const t0 = i * 1.3;
    css.push(glow(`h${i}`, t0, T - 1, T, "stroke-opacity", ".3", "1"));
    parts.push(`<rect x="${n.x - BW / 2}" y="${y - BH / 2}" width="${BW}" height="${BH}" rx="12" fill="${C.card}" stroke="${n.col}" stroke-width="1.6" style="animation:h${i} ${T}s linear infinite"/>
<text x="${n.x}" y="${y - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="${C.text}"${i === 1 || i === 2 ? ` style="font-family:${MONO}"` : ""}>${esc(n.t)}</text>
<text x="${n.x}" y="${y + 16}" text-anchor="middle" font-size="11.5" fill="${C.muted}">${esc(n.s)}</text>`);
    if (i < nodes.length - 1) {
      const x1 = n.x + BW / 2 + 6, x2 = nodes[i + 1].x - BW / 2 - 6;
      parts.push(`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.muted}" stroke-width="1.6" class="wire"/><path d="M${x2 - 8} ${y - 5} L${x2} ${y} L${x2 - 8} ${y + 5}" fill="none" stroke="${C.muted}" stroke-width="1.6"/>`);
    }
  });
  const reads = [
    ["reads CLAUDE_PLUGIN_OPTION_*", 0], ["DEFAULT_MODEL · EFFORT", 1], ["TIMEOUT · AUTO_DELEGATE", 2], ["finds the plugin folder", 3], ["is agy on PATH?", 4],
  ];
  const note = [
    "antigravity plugin settings:",
    "- agy model: auto-pick from `agy models`",
    "- --print-timeout 900s · plugin root: …/antigravity-cc",
    "- Auto-delegation ON",
  ];
  reads.forEach(([r, i]) => css.push(appear(`e${i}`, 2.6 + i * 0.25, T, 0.2)));
  note.forEach((_, i) => css.push(appear(`n${i}`, 4.4 + i * 0.35, T, 0.2)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="The SessionStart hook passes plugin settings into Claude's context">
<style>text{font-family:${SANS}} .wire{stroke-dasharray:4 7;animation:dash 1s linear infinite} @keyframes dash{to{stroke-dashoffset:-22}} ${css.join("")} ${reduced}</style>
<rect width="${W}" height="${H}" rx="16" fill="${C.bg}" stroke="${C.border}"/>
<text x="28" y="40" font-size="18" font-weight="700" fill="${C.text}">The one hook: SessionStart</text>
<text x="${W - 28}" y="40" text-anchor="end" font-size="13" fill="${C.muted}">Claude Code gives plugin settings to hooks only — this hook hands them to Claude</text>
${parts.join("\n")}
<g style="font-family:${MONO}">${reads.map(([r, i]) => `<text x="${660 - BW / 2 + 4 + (i === 1 || i === 2 ? 16 : 0)}" y="${y + 58 + i * 19}" font-size="12" fill="${i === 4 ? C.green : C.violet}" style="animation:e${i} ${T}s linear infinite;font-family:${MONO}">${i === 4 ? "✓ " : i === 1 || i === 2 ? "" : "$ "}${esc(r)}</text>`).join("")}</g>
<rect x="${960 - 175}" y="${y + 44}" width="350" height="96" rx="10" fill="${C.card2}" stroke="${C.claude}" stroke-opacity=".5"/>
${note.map((l, i) => `<text x="${960 - 162}" y="${y + 66 + i * 20}" font-size="12" fill="${i ? C.muted : C.claude}" style="animation:n${i} ${T}s linear infinite;font-family:${MONO}">${esc(l)}</text>`).join("\n")}
<circle r="6" fill="${C.text}"><animateMotion dur="${T}s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.5;1" calcMode="linear" path="M${120 + BW / 2} ${y} L${960 - BW / 2} ${y}"/><animate attributeName="opacity" dur="${T}s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;.5;.52;1"/></circle>
</svg>`;
}

const files = { "hero.svg": hero(), "demo-review.svg": terminal(), "flow.svg": flow(), "hook.svg": hook() };
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(OUT, name), svg + "\n");
  console.log(`wrote ${name} (${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB)`);
}
