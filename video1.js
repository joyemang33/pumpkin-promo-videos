// Video 1, version 4: what Pumpkin does and how it is used, in nine points. Stations on one floor (stage.js), on a 120 BPM grid.
// Sizes are screen px (S = 1): a box's front is 300 wide, its name on it 50 px. Every event is on a beat.
// Station 0: without Pumpkin, the parts of a multi-agent run lie about, wired by hand. As the camera leaves they
// fly with it and close on one point, where the file then stands: they become it.
const PARTS = ['container', 'api key', 'judge', 'logs'];
const CARD = { w: 1060, h: 590 };
function messy(l, d, g, x0) {
  const gather = prog(l, d - PAN, PAN, whip), wire = prog(l, B(3.5), B(2.5), u => u), cut = 1 - prog(l, d - PAN - B(0.5), B(0.5));
  const at = PARTS.map((name, i) => {
    const e = enter(l, B(i)), bob = 9 * Math.sin((l / BEAT + i * 0.9) * Math.PI / 2) * (1 - gather);
    return [name, lerp(i * STEP, D + CARD.w / 2 - BW / 2, gather), lerp([30, -20, 40, -10][i], 0, gather), bob + lerp(0, CARD.h / 2 - BH / 2, gather), e];
  });
  if (wire * cut > 0) for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
    const a = PW(x0 + at[i][1] + 150, at[i][2] + 85, BH + at[i][3]), b = PW(x0 + at[j][1] + 150, at[j][2] + 85, BH + at[j][3]), k = (i * 5 + j * 3) % 4;
    el('path', { d: `M${a[0]},${a[1]} C${a[0] + 60},${a[1] - 150 - 70 * k} ${b[0] - 60},${b[1] - 110 - 90 * ((k + 2) % 4)} ${b[0]},${b[1]}`, fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.45 * cut, pathLength: 1, 'stroke-dasharray': `${wire} 1` }, g);
  }
  at.forEach(([name, x, y, z, e]) => named(g, { ...e, k: e.k * (1 - 0.55 * gather), o: e.o * (1 - prog(gather, 0.9, 0.1, u => u)) }, x0 + x, y, z, name));
}

// Station 1: one file names the whole workflow. An upright card, which opens out of the gathered parts as the
// camera lands; its lines type in, one to a beat. As the camera leaves it flies with it, into the driver.
const STAR = ['workflow(', '    deadline_seconds = 300,', '    roles = [', '        {"name": "agent", ...},', '        {"name": "counter", ...},', '        {"name": "judge", ...},', '    ],', ')'];
function file(l, d, g, x0) {
  const e = enter(l, -B(0.3), B(0.7)); if (e.o <= 0) return;
  const tl = PW(x0, 0, CARD.h), cc = [tl[0] + CARD.w / 2, tl[1] + CARD.h / 2], dr = PW(x0 + D + BW / 2, 0, (BH + 50) / 2);
  const fly = prog(l, d - PAN, PAN, whip), k = (0.3 + 0.7 * back(e.u)) * (1 - 0.86 * fly), p = [lerp(cc[0], dr[0], fly), lerp(cc[1], dr[1], fly)];
  const card = el('g', { opacity: e.o * (1 - prog(fly, 0.92, 0.08, u => u)), transform: `translate(${p[0]},${p[1]}) scale(${k}) translate(${-CARD.w / 2},${-CARD.h / 2})` }, g);
  el('rect', { x: 24, y: 24, width: CARD.w, height: CARD.h, fill: '#fff', stroke: GHOST, 'stroke-width': 2 }, card);
  el('rect', { width: CARD.w, height: CARD.h, fill: '#fff', stroke: ORANGE, 'stroke-width': SW + 1 }, card);
  text([40, 66], 'task.star', { class: 'bx', style: `fill:${ORANGE};font-size:42px` }, card);
  el('line', { x1: 0, y1: 96, x2: CARD.w, y2: 96, stroke: ORANGE, 'stroke-width': 2, 'stroke-opacity': 0.5 }, card);
  STAR.forEach((line, i) => typedAt(card, [48, 160 + i * 56], line, l, B(1 + i * 0.5), B(0.4), 38));
}

// Station 2: `pumpkin run` starts each role in a sandbox of its own, whose only way out is its session with the
// driver (orange: Pumpkin's part). The driver is there before the camera is, to take the file.
const ROLES = [['agent', '', '#fff'], ['job 0', 'probe', 'url(#hatch)'], ['job 1', 'dev_eval', 'url(#hatch)']];
function sandboxes(l, d, g, x0) {
  const e0 = enter(l, -B(3), B(1)), flash = pulse(l, -B(0.1));
  typedAt(g, PW(x0, BD, BH + 150), '$ pumpkin run task.star', l, B(0.25), B(1.5));
  const shown = ROLES.map(([name, sub, fill], i) => [name, sub, fill, (i + 1) * STEP, enter(l, B(2 + i))]);
  for (const [, , , x, e] of shown) {
    if (e.u <= 0) continue;
    const a = PW(x0 + x + BW / 2, 0, 0), m = PW(x0 + x + BW / 2, -100, 0), q = PW(x0 + BW / 2, -100, 0), z = PW(x0 + BW / 2, 0, 0);
    el('path', { d: `M${z[0]},${z[1]} L${q[0]},${q[1]} L${m[0]},${m[1]} L${a[0]},${a[1]}`, fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.5, pathLength: 1, 'stroke-dasharray': `${out(e.u)} 1` }, g);
  }
  flashFront(named(g, { ...e0, k: e0.k * (1 + 0.07 * flash) }, x0, 0, 0, 'driver', '', '#fff', ORANGE, BW, BH + 50), x0, flash, BW, BH + 50);
  for (const [name, sub, fill, x, e] of shown) named(g, e, x0 + x, 0, 0, name, sub, fill);
}


// a sandbox's wall: a wire frame drawn around a box at x, from `at` over a beat, in Pumpkin's orange
function cage(g, x0, x, l, at, w = BW, pad = 50) {
  const fr = prog(l, at, B(1), out); if (fr <= 0) return;
  const X = [x - pad, x + w + pad], Y = [-pad, BD + pad], Z = BH + pad, P = (a, b, c) => PW(x0 + a, b, c), edges = [];
  for (const z of [0, Z]) edges.push([P(X[0], Y[0], z), P(X[1], Y[0], z), P(X[1], Y[1], z), P(X[0], Y[1], z), P(X[0], Y[0], z)]);
  for (const a of X) for (const b of Y) edges.push([P(a, b, 0), P(a, b, Z)]);
  edges.forEach(e => el('polyline', { points: pts(e), fill: 'none', stroke: ORANGE, 'stroke-width': 3, 'stroke-opacity': 0.7, pathLength: 1, 'stroke-dasharray': `${fr} 1` }, g));
}


// Station 5: Pumpkin manages each sandbox's talk and walls. The agent's sandbox closes around it; a request leaves
// it bare; the route adds the key; only then does it reach the model.
function comms(l, d, g, x0) {
  const X = [0, 660, 1320], mid = (a, b, u, w = 0) => { const p = PW(x0 + X[a] + BW + BD / 2 + 20 + w / 2, BD / 2, BH / 2), q = PW(x0 + X[b] - 20 - w / 2, BD / 2, BH / 2); return [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; };
  for (const [a, b] of [[0, 1], [1, 2]]) { const p = mid(a, b, 0), q = mid(a, b, 1), u = prog(l, B(0.5 + a * 0.5), B(1), out); el('line', { x1: p[0], y1: p[1], x2: lerp(p[0], q[0], u), y2: lerp(p[1], q[1], u), stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.4 }, g); }
  const fr = pulse(l, B(3)), fm = pulse(l, B(5));
  named(g, enter(l, 0), x0 + X[0], 0, 0, 'agent');
  cage(g, x0, X[0], l, B(0.25), BW, 40);
  // the request rides behind the boxes it enters, so it is drawn before them
  for (const s of [B(2)]) {
    const u1 = prog(l, s, B(1)), u2 = prog(l, s + B(2), B(1));
    if (l < s || u2 >= 1) continue;
    const keyed = l >= s + B(1), w = keyed ? 300 : 140, p = keyed ? mid(1, 2, u2, w - 190) : mid(0, 1, u1);
    if (keyed && u2 <= 0) continue;
    const t = el('g', { transform: `translate(${p[0] - w / 2},${p[1] - 40})` }, g);
    el('rect', { width: w, height: 80, rx: 0, fill: '#fff', stroke: keyed ? ORANGE : INK, 'stroke-width': SW }, t);
    text([70, 54], 'req', { class: 'bx', 'text-anchor': 'middle', style: 'font-size:42px' }, t);
    if (keyed) text([208, 54], '+ key', { class: 'bx', 'text-anchor': 'middle', style: `font-size:42px;fill:${ORANGE}` }, t);
  }
  flashFront(named(g, { ...enter(l, B(0.5)), k: enter(l, B(0.5)).k * (1 + 0.06 * fr) }, x0 + X[1], 0, 0, 'route', 'api key', '#fff', ORANGE), x0 + X[1], fr);
  flashFront(named(g, { ...enter(l, B(1)), k: enter(l, B(1)).k * (1 + 0.06 * fm) }, x0 + X[2], 0, 0, 'model', '', 'url(#hatch)'), x0 + X[2], fm);
}


// Station 3: a clean workflow makes recursive self-improvement (RSI) work cheaper to build. One bar: the lines of
// orchestration code that FCS2's 61 tasks keep, before (FCS2's own harness) and on Pumpkin; it shrinks on a beat.
// Counted: the non-blank, non-comment lines of harness, launcher, judge wiring, image build and per-task glue that
// the tasks' repository keeps; task content that both sides share unchanged, and both engines, are left out.
const LOC = [37379, 9583];
const BARS = { w: 1560, h: 300 };
const comma = n => Math.round(n).toLocaleString('en-US');
function rsi(l, d, g, x0) {
  const o = PW(x0, 0, BARS.h), TX = 0, TW = 1000, e = enter(l, B(0.5)); if (e.o <= 0) return;
  const row = el('g', { opacity: e.o, transform: `translate(${o[0] - 60 * (1 - out(e.u))},${o[1]})` }, g);
  const at = B(3.5), u = prog(l, at, B(1), out), w = TW * lerp(1, LOC[1] / LOC[0], u) * prog(l, B(1), B(1), out), hitp = pulse(l, at + B(1), B(1));
  text([0, 50], 'orchestration code', { class: 'bx' }, row);
  text([0, 96], 'lines · 61 FCS2 tasks', { class: 'bs' }, row);
  el('rect', { x: TX, y: 140, width: TW, height: 120, fill: 'none', stroke: GHOST, 'stroke-width': 2 }, row);
  if (w > 0) el('rect', { x: TX, y: 140, width: w, height: 120, fill: u > 0 ? '#fff' : 'url(#hatch)', stroke: u > 0 ? ORANGE : INK, 'stroke-width': SW }, row);
  if (u > 0 && w > 0) el('rect', { x: TX, y: 140, width: w, height: 120, fill: ORANGE, opacity: 0.18 + 0.3 * hitp }, row);
  const lab = el('g', { transform: `translate(${TX + w + 30},222) scale(${1 + 0.2 * hitp})` }, row);
  text([0, 0], comma(lerp(LOC[0], LOC[1], u)), { class: 'v', style: `font-size:72px;font-weight:600;fill:${u > 0 ? ORANGE : INK}` }, lab);
  text([0, 50], u > 0.5 ? 'on pumpkin' : 'fcs2 harness', { class: 'bs' }, lab);
  const cut = prog(l, at + B(1), B(0.5), out);
  if (cut > 0) text([TX + TW + 30, 150 - 20 * (1 - cut)], `−${Math.round(100 * (1 - LOC[1] / LOC[0]))}%`, { class: 'v', opacity: cut, style: `font-size:110px;font-weight:600;fill:${ORANGE}` }, row);
}

// Station 4: a budget on each resource. The run's deadline, the agent's CPUs and memory fill toward their marks;
// below, the train judge's lane: each call has its own time limit, and the call that runs past it is cut there.
// The limits are those of an FCS2 task on Pumpkin (approximate_mips_global_probing).
const LIMITS = [['deadline', '5 h', 0.64], ['cpu', '4 cores', 0.8], ['memory', '4 GiB', 0.55]];
const CALLS = [[0.0, 0.55], [0.3, 0.8], [0.62, 1.6]];       // [start, length], in units of one call's limit
const PANEL = { w: 1500, h: 640 };
function limits(l, d, g, x0) {
  const o = PW(x0, 0, PANEL.h), TX = 440, TW = 860;
  LIMITS.forEach(([name, cap, v], i) => {
    const e = enter(l, B(i * 0.5)); if (e.o <= 0) return;
    const y = o[1] + 10 + i * 120, row = el('g', { opacity: e.o, transform: `translate(${o[0] - 60 * (1 - out(e.u))},${y})` }, g), w = TW * v * prog(l, B(1.5 + i * 0.5), B(2), out);
    text([0, 50], name, { class: 'bx' }, row);
    el('rect', { x: TX, y: 0, width: TW, height: 70, fill: 'none', stroke: GHOST, 'stroke-width': 2 }, row);
    if (w > 0) el('rect', { x: TX, y: 0, width: w, height: 70, fill: 'url(#hatch)', stroke: INK, 'stroke-width': SW }, row);
    el('line', { x1: TX + TW, y1: -14, x2: TX + TW, y2: 84, stroke: ORANGE, 'stroke-width': 7 }, row);
    text([TX + TW + 30, 52], cap, { class: 'bx', style: `fill:${ORANGE}` }, row);
  });
  // the train judge's lane: one call a beat from beat 3; each call's limit is an orange tick, 15 min after its start
  const e = enter(l, B(1.5)); if (e.o <= 0) return;
  const y = o[1] + 10 + 3 * 120 + 30, lane = el('g', { opacity: e.o, transform: `translate(${o[0]},${y})` }, g), LW = TW / 2.4, used = CALLS.filter((_, i) => l >= B(3 + i)).length;
  text([0, 50], 'train judge', { class: 'bx' }, lane);
  text([0, 96], `calls ${used} / 50`, { class: 'bs' }, lane);
  el('line', { x1: TX, y1: 35, x2: TX + TW, y2: 35, stroke: GHOST, 'stroke-width': 2 }, lane);
  CALLS.forEach(([s, len], i) => {
    const at = B(3 + i), grow = prog(l, at, B(i === 2 ? 1.5 : 0.75), u => u); if (grow <= 0) return;
    const x = TX + s * LW, row = i % 2 ? 62 : 0, cap = Math.min(len, 1), w = LW * Math.min(len * grow, cap), cut = len > 1 && len * grow >= 1;
    el('line', { x1: x + LW, y1: row - 10, x2: x + LW, y2: row + 62, stroke: ORANGE, 'stroke-width': 5, opacity: 0.85 }, lane);
    el('rect', { x, y: row, width: w, height: 52, fill: cut ? ORANGE : 'url(#hatch)', 'fill-opacity': cut ? 0.35 : 1, stroke: cut ? ORANGE : INK, 'stroke-width': 3 }, lane);
    if (cut) { const k = 1 + 0.2 * pulse(l, at + B(1.5 / 1.6), B(1)); const t = el('g', { transform: `translate(${x + LW + 22},${row + 42}) scale(${k})` }, lane); text([0, 0], 'timeout · 15 min', { class: 'bx', style: `font-size:38px;fill:${ORANGE}` }, t); }
  });
}

// Station 6: Harbor's task format runs as it is. A Harbor task's directory types in; it flies into Pumpkin, which
// starts the agent and the verifier, each in a sandbox of its own.
const HTASK = ['task.toml', 'instruction.md', 'environment/', 'tests/', 'solution/'];
const TREE = { w: 620, h: 430 };
function harbor(l, d, g, x0) {
  const PX = 860, fly = prog(l, B(3), B(0.75), whip), e = enter(l, B(0), B(0.6)), tl = PW(x0 - 80, 0, TREE.h + 40);
  const dst = PW(x0 + PX + BW / 2, 0, BH / 2), cc = [tl[0] + TREE.w / 2, tl[1] + TREE.h / 2], p = [lerp(cc[0], dst[0], fly), lerp(cc[1], dst[1], fly)];
  if (e.o > 0 && fly < 1) {
    const card = el('g', { opacity: e.o * (1 - prog(fly, 0.85, 0.15, u => u)), transform: `translate(${p[0]},${p[1]}) scale(${(0.3 + 0.7 * back(e.u)) * (1 - 0.85 * fly)}) translate(${-TREE.w / 2},${-TREE.h / 2})` }, g);
    el('rect', { width: TREE.w, height: TREE.h, fill: '#fff', stroke: INK, 'stroke-width': SW }, card);
    text([36, 62], 'harbor task/', { class: 'bx', style: 'font-size:42px' }, card);
    el('line', { x1: 0, y1: 92, x2: TREE.w, y2: 92, stroke: INK, 'stroke-width': 2, 'stroke-opacity': 0.4 }, card);
    HTASK.forEach((f, i) => typedAt(card, [60, 150 + i * 60], f, l, B(0.5 + i * 0.5), B(0.4), 38));
  }
  const took = pulse(l, B(3.75), B(1));
  flashFront(named(g, { ...enter(l, B(0.5)), k: enter(l, B(0.5)).k * (1 + 0.07 * took) }, x0 + PX, 0, 0, 'pumpkin', '', '#fff', ORANGE), x0 + PX, took);
  [['agent', '#fff'], ['verifier', 'url(#hatch)']].forEach(([name, fill], i) => {
    const x = PX + (i + 1) * STEP, at = B(4 + i), u = prog(l, at - B(0.5), B(0.5), out);
    if (u > 0) { const a = PW(x0 + PX + BW + BD / 2 + 10, BD / 2, BH / 2 - 40 * i), b = PW(x0 + x - 10, BD / 2, BH / 2); el('line', { x1: a[0], y1: a[1], x2: lerp(a[0], b[0], u), y2: lerp(a[1], b[1], u), stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.4 }, g); }
    named(g, enter(l, at), x0 + x, 0, 0, name, '', fill);
    cage(g, x0, x, l, at, BW, 40);
  });
}

// Station 7: no adapter between Harbor and Pumpkin. The adapter box appears, is struck out and folds away; the
// wire then joins Harbor to Pumpkin directly, and Harbor's benchmarks ride it in, counted. The names and the count
// are the adapters of Harbor v0.9.0 (project/harbor/adapters).
const BENCH = ['aa-lcr', 'abc-bench', 'ace-bench', 'adebench', 'aider_polyglot', 'aime', 'algotune', 'arc_agi_2', 'autocodebench', 'bfcl', 'bigcodebench_hard', 'bird_bench', 'bixbench', 'clbench', 'codepde', 'compilebench', 'cooperbench', 'crmarena', 'crustbench', 'cybergym', 'dabstep', 'dacode', 'deepsynth', 'deveval', 'devopsgym', 'ds1000', 'evoeval', 'featbench', 'featurebench', 'financeagent', 'frontier-cs-algorithm', 'gaia', 'gaia2', 'gdb', 'gpqa-diamond', 'gso', 'hle', 'humanevalfix', 'ineqmath', 'kramabench', 'kumo', 'labbench', 'lawbench', 'livecodebench', 'llmsr_bench', 'medagentbench', 'ml_dev_bench', 'mlgym-bench', 'mmau', 'mmmlu', 'multi-swe-bench', 'omnimath', 'pixiu', 'qcircuitbench', 'quixbugs', 'reasoning-gym', 'refav', 'replicationbench', 'research-code-bench', 'rexbench', 'satbench', 'scicode', 'scienceagentbench', 'seal0', 'simpleqa', 'sldbench', 'spider2-dbt', 'spreadsheetbench-verified', 'strongreject', 'swebench', 'swebench_multilingual', 'swebenchpro', 'swegym', 'swelancer', 'swesmith', 'swtbench', 'tau3-bench', 'textarena', 'theagentcompany', 'usaco', 'webgen_bench', 'widesearch'];
const RIDE = ['swebench', 'gpqa-diamond', 'aime', 'livecodebench', 'gaia', 'hle', 'scicode', 'usaco', 'bfcl', 'tau3-bench', 'algotune', 'arc_agi_2'];
function adapters(l, d, g, x0) {
  const X = [0, 660, 1320], gone = prog(l, B(2.25), B(0.5)), strike = prog(l, B(2), B(0.25), out);
  const a = PW(x0 + X[0] + BW + BD / 2 + 20, BD / 2, BH / 2), b = PW(x0 + X[2] - 20, BD / 2, BH / 2), wu = prog(l, B(2.5), B(0.5), out);
  if (wu > 0) el('line', { x1: a[0], y1: a[1], x2: lerp(a[0], b[0], wu), y2: lerp(a[1], b[1], wu), stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.4 }, g);
  // the benchmarks ride behind the boxes they enter: one every quarter beat from beat 3
  RIDE.forEach((name, i) => {
    const s = B(3 + i * 0.25), u = prog(l, s, B(1), u => u); if (u <= 0 || u >= 1) return;
    const w = 26 * name.length + 40, p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], t = el('g', { transform: `translate(${p[0] - w / 2},${p[1] - 30})`, opacity: clamp(u * 6) * clamp((1 - u) * 6) }, g);
    el('rect', { width: w, height: 60, fill: '#fff', stroke: INK, 'stroke-width': 3 }, t);
    text([w / 2, 42], name, { class: 'cmd', 'text-anchor': 'middle', style: 'font-size:38px' }, t);
  });
  named(g, enter(l, B(0.5)), x0 + X[0], 0, 0, 'harbor');
  if (gone < 1) {
    const e = enter(l, B(1)), c = PW(x0 + X[1] + BW / 2, BD / 2, 0);
    const gg = el('g', { transform: `translate(${c[0]},${c[1]}) scale(${1 - gone}) translate(${-c[0]},${-c[1]})`, opacity: 1 - gone }, g);
    named(gg, e, x0 + X[1], 0, 0, 'adapter', '', '#fff', GHOST);
    if (strike > 0) { const p = PW(x0 + X[1] - 30, 0, BH / 2 - 60), q = PW(x0 + X[1] + BW + 30, 0, BH / 2 + 60); el('line', { x1: p[0], y1: p[1], x2: lerp(p[0], q[0], strike), y2: lerp(p[1], q[1], strike), stroke: ORANGE, 'stroke-width': 10, 'stroke-linecap': 'round' }, gg); }
  }
  const n = Math.round(BENCH.length * prog(l, B(3.5), B(3), u => u)), got = pulse(l, B(6.5), B(1));
  flashFront(named(g, { ...enter(l, B(1.5)), k: enter(l, B(1.5)).k * (1 + 0.06 * got) }, x0 + X[2], 0, 0, 'pumpkin', '', '#fff', ORANGE), x0 + X[2], got);
  if (n > 0) { const p = PW(x0 + X[2] + BW / 2, BD / 2, BH + 130), t = el('g', { transform: `translate(${p[0]},${p[1]}) scale(${1 + 0.15 * got})` }, g); text([0, 0], String(n), { class: 'v', 'text-anchor': 'middle', style: `font-size:120px;font-weight:600;fill:${ORANGE}` }, t); text([0, 50], 'benchmarks', { class: 'bs', 'text-anchor': 'middle' }, t); }
}

// Station 8: the call to build. Every Harbor benchmark, a wall of them, row by row; then a wave of orange runs
// through it, as runs of a workflow would.
const WALL = { cols: 7, cw: 290, rh: 64, w: 7 * 290, h: 12 * 64 };
function cta(l, d, g, x0) {
  const o = PW(x0, 0, WALL.h), wall = el('g', { transform: `translate(${o[0]},${o[1]})` }, g);
  BENCH.forEach((name, i) => {
    const r = Math.floor(i / WALL.cols), c = i % WALL.cols, e = enter(l, B(0.5 + r * 0.25 + c * 0.03), B(0.4)); if (e.o <= 0) return;
    const x = c * WALL.cw, y = r * WALL.rh, wave = pulse(l, B(4.5 + (c + r) * 0.08), B(1.2));
    const t = el('g', { opacity: e.o, transform: `translate(${x + 135},${y + 26 + e.dz * 0.4}) scale(${e.k * (1 + 0.06 * wave)}) translate(-135,-26)` }, wall);
    el('rect', { width: 270, height: 52, fill: '#fff', stroke: wave > 0.05 ? ORANGE : INK, 'stroke-width': 2.5 }, t);
    if (wave > 0) el('rect', { width: 270, height: 52, fill: ORANGE, opacity: 0.3 * wave }, t);
    text([135, 35], name.length > 21 ? name.slice(0, 20) + '…' : name, { class: 'cmd', 'text-anchor': 'middle', style: 'font-size:22px' }, t);
  });
}

// the timeline: the opening, then each station on whole bars; a station's last entry is the middle of its content,
// then how far off the camera stands (1 = near)
const up = (m, by) => [m[0], m[1] - by];
const T1 = [
  [messy, 4, 'Multi-agent, multi-sandbox runs get messy.', up(rowMid(), 60)],
  [file, 4, 'Use one file to define the workflow.', [CARD.w / 2, -CARD.h / 2]],
  [sandboxes, 4, 'Every role in its own sandbox.', up(rowMid(), 50)],
  [rsi, 4, 'Less effort to build RSI workflows.', [700, -150], 1.15],
  [limits, 4, 'Set a budget for each resource.', [PANEL.w / 2, -PANEL.h / 2 + 40], 0.95],
  [comms, 4, 'Managed communication, isolated sandboxes.', up(rowMid(1320), 30)],
  [harbor, 4, 'Works with Harbor out of the box.', [1050, 40], 0.82],
  [adapters, 4, 'Harbor benchmarks, no new adapters.', up(rowMid(1320), 70)],
  [cta, 4, 'Build complex RSI workflows today.', [WALL.w / 2, -WALL.h / 2 + 40], 0.82],
];
{ let at = INTRO; for (const [f, d, cap, mid, z] of T1) { STATIONS.push([at, at + d, f, cap, mid, z]); at += d; } DURATION = at + 4; }

// the cues: what lands on which beat, for the camera's punch and for the score
{
  const at = f => STATIONS.find(s => s[2] === f)[0], END = DURATION - 4;
  cue(0, 'chime', 'Pumpkin'); cue(B(1), 'chime2', 'FrontierCS'); cue(INTRO - B(3), 'whoosh', 'logo to its corner');
  STATIONS.forEach(([a, b], i) => { if (i) hit(a, 'land', 'station ' + i); if (i < STATIONS.length - 1) cue(b - PAN, 'swish', 'camera'); });
  PARTS.forEach((_, i) => hit(at(messy) + B(i), 'pop', 'part'));
  cue(at(messy) + B(3.5), 'tangle', 'wires');
  STAR.forEach((_, i) => cue(at(file) + B(1 + i * 0.5), 'type', 'line'));
  cue(at(sandboxes) + B(0.25), 'type2', 'command');
  ROLES.forEach((_, i) => hit(at(sandboxes) + B(2 + i), 'pop', 'sandbox'));
  cue(at(rsi) + B(0.5), 'pop', 'row'); cue(at(rsi) + B(1), 'fill', 'fcs2 lines'); cue(at(rsi) + B(3.5), 'down', 'shrinks'); hit(at(rsi) + B(4.5), 'ding', '-74%');
  LIMITS.forEach((_, i) => { cue(at(limits) + B(i * 0.5), 'pop', 'row'); cue(at(limits) + B(1.5 + i * 0.5), 'fill', 'track'); });
  CALLS.forEach((_, i) => hit(at(limits) + B(3 + i), 'pop', 'train call'));
  hit(at(limits) + B(3 + 2 + 1.5 / 1.6), 'key', 'call cut at its limit');
  cue(at(comms) + B(0.25), 'fill', 'sandbox wall'); [0.5, 1].forEach(b => cue(at(comms) + B(b), 'pop', 'box'));
  cue(at(comms) + B(2), 'swish', 'request'); hit(at(comms) + B(3), 'key', 'key added'); cue(at(comms) + B(4), 'swish', 'request'); hit(at(comms) + B(5), 'pop', 'model');
  hit(at(harbor), 'pop', 'harbor task'); HTASK.forEach((_, i) => cue(at(harbor) + B(0.5 + i * 0.5), 'type', 'file'));
  cue(at(harbor) + B(3), 'swish', 'into pumpkin'); hit(at(harbor) + B(3.75), 'key', 'pumpkin takes it'); [4, 5].forEach(b => hit(at(harbor) + B(b), 'pop', 'sandbox'));
  [0.5, 1, 1.5].forEach(b => cue(at(adapters) + B(b), 'pop', 'box')); hit(at(adapters) + B(2), 'down', 'adapter struck'); cue(at(adapters) + B(2.5), 'swish', 'wire');
  [3, 4, 5].forEach(b => cue(at(adapters) + B(b), 'fill', 'benchmarks ride')); hit(at(adapters) + B(6.5), 'ding', '82 benchmarks');
  for (let r = 0; r < 12; r++) cue(at(cta) + B(0.5 + r * 0.25), r % 2 ? 'type' : 'drop', 'row of benchmarks');
  hit(at(cta) + B(4.5), 'key', 'wave');
  cue(END - B(1), 'whoosh', 'logo to the middle'); cue(END + B(2), 'chime', 'logo'); cue(END + B(3), 'chime2', 'address');
  cue(END, 'outro', 'the beat stops');
}
