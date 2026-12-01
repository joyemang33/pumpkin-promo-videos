// Video 1, version 5: what Pumpkin does and how it is used, in seven points. Stations on one floor (stage.js), on a 120 BPM grid.
// Sizes are screen px (S = 1): a box's front is 300 wide, its name on it 50 px. Every event is on a beat.
// Station 0: without Pumpkin, the parts of a multi-agent run lie about, wired by hand. As the camera leaves they
// fly with it and close on one point, where the file then stands: they become it.
const PARTS = [['agent 1', 'aws'], ['agent 2', 'daytona'], ['agent 3', 'gcp'], ['runner', 'slurm'], ['api keys', '.env'], ['judge', 'k8s'], ['gpus', 'modal'], ['held-out', 's3'], ['logs', 'ssh']];   // [a part, where it runs or lives]
const CARD = { w: 1060, h: 590 };
const ROWY = 640, COLX = 500, EACH = 0.6;                    // the depth between two rows of parts; the beats between two parts
function messy(l, d, g, x0) {
  const gather = prog(l, d - PAN, PAN, whip), wire = prog(l, B(5), B(3), u => u), cut = 1 - prog(l, d - PAN - B(0.5), B(0.5));
  const at = PARTS.map(([name, on], i) => {
    const r = 2 - Math.floor(i / 3), c = i % 3, e = enter(l, B(i * EACH)), bob = 9 * Math.sin((l / BEAT + i * 0.9) * Math.PI / 2) * (1 - gather);
    return [name, lerp(c * COLX + [0, 50, -30][r], D + CARD.w / 2 - BW / 2, gather), lerp(r * ROWY + [30, -20, 40][c], 0, gather), bob + lerp(0, CARD.h / 2 - BH / 2, gather), e, on];
  });
  // the outer ring is also wired straight, along the rows and the columns: one line through each
  [[0, 1], [1, 2], [2, 5], [5, 8], [7, 8], [6, 7], [3, 6], [0, 3]].forEach(([i, j], m) => {
    const w = clamp(wire * 4 - m / 3) * cut; if (w <= 0) return;
    const P = k => { const r = 2 - Math.floor(k / 3), c = k % 3; return PW(x0 + lerp(c * COLX + BW / 2, at[k][1] + BW / 2, gather), lerp(r * ROWY + BD / 2, at[k][2] + BD / 2, gather), BH / 2 + lerp(0, at[k][3], gather)); };
    const a = P(i), b = P(j);
    el('path', { d: `M${a[0]},${a[1]} L${b[0]},${b[1]}`, fill: 'none', stroke: INK, 'stroke-width': SW, 'stroke-linecap': 'round', 'stroke-opacity': cut, pathLength: 1, 'stroke-dasharray': `${w} 1` }, g);
  });
  const N = at.length * (at.length - 1) / 2; let n = 0;
  for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++, n++) {
    if ((i * 7 + j * 3) % 5 > 2) continue;        // 3 pairs in 5: enough wire to tangle
    const w = clamp(wire * N / 4 - (n * 7 % N) / 4) * cut; if (w <= 0) continue;   // in a scrambled order, so every part is wired early
    const a = PW(x0 + at[i][1] + 150, at[i][2] + BD, BH + at[i][3]), b = PW(x0 + at[j][1] + 150, at[j][2] + BD, BH + at[j][3]), k = (i * 5 + j * 3) % 4;
    el('path', { d: `M${a[0]},${a[1]} C${a[0] + 60},${a[1] - 150 - 70 * k} ${b[0] - 60},${b[1] - 110 - 90 * ((k + 2) % 4)} ${b[0]},${b[1]}`, fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.55 * cut, pathLength: 1, 'stroke-dasharray': `${w} 1` }, g);
  }
  // each part carries where it runs as an ink sticker in its front's corner
  at.forEach(([name, x, y, z, e, on]) => popBox(g, { ...e, k: e.k * (1 - 0.55 * gather), o: e.o * (1 - prog(gather, 0.9, 0.1, u => u)) }, [x0 + x, x0 + x + BW], [y, y + BD], [z, z + BH], '#fff', INK, gg => {
    const w = 26 * on.length + 34, h = 56, X = x0 + x;
    frontText(PW, X + BW / 2, y, z + (BH - h) / 2, name, { class: 'bx' }, gg);
    el('polygon', { points: pts([PW(X, y, z + BH - h), PW(X + w, y, z + BH - h), PW(X + w, y, z + BH), PW(X, y, z + BH)]), fill: INK, stroke: INK, 'stroke-width': SW, 'stroke-linejoin': 'round' }, gg);
    frontText(PW, X + w / 2, y, z + BH - h / 2, on, { class: 'bs', stroke: 'none', style: 'fill:#fff;font-size:34px;font-weight:600' }, gg);
  }));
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

// Station 2: `pumpkin run` on four FrontierCS workflows in turn, each as the sandboxes its
// run had (read off the runs' pages in `pumpkin view`): a role's box, what it runs on, and how many of it there were.
// White is CPU, hatch is H100s. The driver stays; the workflow beside it changes every 1.75 beats.
const FLOWS = [
  ['fast_kv', [['agent'], ['runner', 'H100', 'Qwen3-4B'], ['judge'], ['shard', 'H100 ×8', 'Qwen3-4B']]],
  ['vllm', [['agent'], ['runner', 'H100', 'Qwen3-Coder'], ['judge'], ['swe', 'H100 ×2', 'Qwen3-Coder'], ['bfcl', 'H100 ×2', 'Qwen3-Coder']]],
  ['rtx-h100', [['agent'], ['runner', 'H100', 'Cycles'], ['judge', 'H100 ×5', 'Cycles']]],
  ['agentic-ppl', [['agent'], ['runner', '2×H100 ×8', 'Flint + Inkling'], ['judge', '×21'], ['evaluator', '2×H100 ×4', 'Flint + Inkling']]],
];
const SEGS = [6.5, 8.75, 6.25, 6.5], STARTS = SEGS.map((_, i) => SEGS.slice(0, i).reduce((a, b) => a + b, 0)), STEP2 = 400;   // the beats each workflow stays
// vllm's swe role: SWE-bench's own sandboxes, one to a task, which the role's sandbox takes in
const LOAD = { at: 1.4, fall: 1, gap: 1.1 };   // the beat a workflow's models start to drop into their boxes, the beats a drop takes, the beats between a box's two models
const MINI = { n: 12, w: 84, d: 56, h: 58, at: 2.9, fly: 4.8 };
function shapes(l, d, g, x0) {
  const e0 = enter(l, -B(3), B(1)), n = Math.max(0, STARTS.findLastIndex(b => l >= B(b))), SEG = SEGS[n], ls = l - B(STARTS[n]), [name, roles] = FLOWS[n];
  const leave = n < FLOWS.length - 1 ? 1 - prog(ls, B(SEG - 0.2), B(0.2), u => u) : 1, flash = pulse(ls, 0, B(1));
  if (l < 0) { named(g, e0, x0, 0, 0, 'driver', '', '#fff', ORANGE, BW, BH + 50); return; }
  typedAt(g, PW(x0, BD, BH + 150), '$ pumpkin run ' + name, ls, 0, B(0.5));
  const shown = roles.map(([role, on, model], i) => [role, on, on && on.includes('H100') ? 'url(#hatch)' : '#fff', (i + 1) * STEP2, enter(ls, B(0.25 + i * 0.15), B(0.4)), model, B(LOAD.at + i * 0.12)]);
  const all = el('g', { opacity: leave }, g);
  for (const [, , , x, e] of shown) {
    if (e.u <= 0) continue;
    const a = PW(x0 + x + BW / 2, 0, 0), m = PW(x0 + x + BW / 2, -100, 0), q = PW(x0 + BW / 2, -100, 0), z = PW(x0 + BW / 2, 0, 0);
    el('path', { d: `M${z[0]},${z[1]} L${q[0]},${q[1]} L${m[0]},${m[1]} L${a[0]},${a[1]}`, fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.5, pathLength: 1, 'stroke-dasharray': `${out(e.u)} 1` }, all);
  }
  flashFront(named(g, { ...e0, k: e0.k * (1 + 0.05 * flash) }, x0, 0, 0, 'driver', '', '#fff', ORANGE, BW, BH + 50), x0, flash, BW, BH + 50);
  for (const [role, on, fill, x, e, model, mt] of shown) {
    const many = on && /×(\d+)$/.exec(on), k = many ? Math.min(4, +many[1] - 1) : 0;
    for (let i = k; i > 0; i--) popBox(all, e, [x0 + x, x0 + x + BW], [i * 44, i * 44 + BD], [0, BH], fill, INK);
    const took = Math.max(name === 'vllm' && role === 'swe' ? pulse(ls, B(MINI.fly + 0.9), B(1)) : 0, ...(model ? model.split(' + ').map((_, j) => pulse(ls, mt + B(LOAD.fall + j * LOAD.gap), B(1))) : []));
    const bx = named(all, { ...e, k: e.k * (1 + 0.06 * took) }, x0 + x, 0, 0, role, on || '', fill);
    flashFront(bx, x0 + x, took);
    if (model && bx) {
      // the models the role holds: each a card that drops into the box in its turn, then one sticker in its front's corner
      const parts = model.split(' + '), w = 19 * model.length + 30, h = 46, X = x0 + x, in_ = prog(ls, mt + B(LOAD.fall + (parts.length - 1) * LOAD.gap), B(0.25), out);
      parts.forEach((part, j) => {
        const u = prog(ls, mt + B(j * LOAD.gap), B(LOAD.fall), v => v * v), cw = 19 * part.length + 30; if (u <= 0 || u >= 1) return;
        const z = lerp(BH + 200, BH / 2, u), c = el('g', { opacity: clamp(u * 6) * clamp((1 - u) * 3) }, all);
        box(PW, [X + BW / 2 - cw / 2, X + BW / 2 + cw / 2], [BD / 2 - 14, BD / 2 + 14], [z, z + 64], '#fff', INK, SW, c);
        frontText(PW, X + BW / 2, BD / 2 - 14, z + 32, part, { class: 'bx', style: 'font-size:30px' }, c);
      });
      if (in_ > 0) { const st = el('g', { opacity: in_ }, bx);
        el('polygon', { points: pts([PW(X, 0, BH - h), PW(X + w, 0, BH - h), PW(X + w, 0, BH), PW(X, 0, BH)]), fill: INK, stroke: INK, 'stroke-width': SW, 'stroke-linejoin': 'round' }, st);
        frontText(PW, X + w / 2, 0, BH - h / 2, model, { class: 'bs', stroke: 'none', style: 'fill:#fff;font-size:26px;font-weight:600' }, st); }
    }
    if (name !== 'vllm' || role !== 'swe') continue;
    for (let i = MINI.n - 1; i >= 0; i--) {
      const c = i % 4, r = Math.floor(i / 4), em = enter(ls, B(MINI.at + i * 0.05), B(0.3)), u = prog(ls, B(MINI.fly + i * 0.03), B(0.6), v => v * v);
      if (em.o <= 0 || u >= 1) continue;
      const mx = lerp(x0 + x - 75 + c * 122, x0 + x + BW / 2 - MINI.w / 2, u), my = lerp(r * 96 - 30, BD / 2 - MINI.d / 2, u), mz = lerp(BH + 130 + 8 * Math.sin(ls / BEAT * Math.PI + i), BH / 2, u);
      popBox(all, { ...em, k: em.k * (1 - 0.6 * u), o: em.o * clamp((1 - u) * 4) }, [mx, mx + MINI.w], [my, my + MINI.d], [mz, mz + MINI.h], '#fff', INK);
    }
    const lab = PW(x0 + x + BW / 2, 220, BH + 130 + MINI.h + 95), lo = enter(ls, B(MINI.at)).o * (1 - prog(ls, B(MINI.fly), B(0.5)));
    if (lo > 0) text([lab[0], lab[1]], 'swe-bench sandboxes', { class: 'bx', 'text-anchor': 'middle', style: 'font-size:40px', opacity: lo }, all);
  }
}


// a message or a thing in transit: a thin slab that stands along the floor's axis, its word on its front; x is its middle
function slab(g, x, str, stroke = INK, o = 1, w = 210, h = 84, size = 40) {
  if (o <= 0) return;
  const y = BD / 2 - 14, z = BH / 2 - h / 2, q = el('g', { opacity: o }, g);
  box(PW, [x - w / 2, x + w / 2], [y, y + 28], [z, z + h], '#fff', stroke, SW, q);
  frontText(PW, x, y, z + h / 2, str, { class: 'bx', style: `font-size:${size}px;fill:${stroke}` }, q);
}
// Station 5: a clear goal, a clear metric, a clear wall. The goal goes into the agent's sandbox; the agent
// reaches for the judge's held-out data and stops at Pumpkin's wall; the one thing that crosses back is the score.
function guard(l, d, g, x0) {
  const X = [0, 420, 1640], WX = 1330, Z = BH + 90, Y = [-70, BD + 70];
  const face = (x, w = 0) => PW(x0 + x + w, BD / 2, BH / 2);
  const msg = (xc, str, stroke, o = 1) => slab(g, x0 + xc, str, stroke, o);
  // the goal: a card that flies into the agent's sandbox
  const gu = prog(l, B(1), B(1)), ge = enter(l, B(0.25));
  if (ge.o > 0 && gu < 1) msg(lerp(X[0] + 110, X[1] - 180, gu), 'goal', INK, ge.o * clamp((1 - gu) * 5));
  // the reach for the held-out data: it runs to the wall and stops there
  const hitAt = B(3.5), ru = prog(l, B(2.75), B(0.75), u => u * u), bounce = pulse(l, hitAt, B(1)), gone = prog(l, hitAt + B(0.75), B(0.5));
  // the score: the judge's one answer, which crosses the wall back to the agent
  const su = prog(l, B(5), B(3.5), u => u), pass = pulse(l, B(5.9), B(1)), got = pulse(l, B(8.5), B(1));
  // the agent's sandbox: one plot on the floor, which ends at the wall
  const fr = prog(l, B(0.25), B(1), out);
  if (fr > 0) {
    const pad = [PW(x0 + X[1] - 150, Y[0], 0), PW(x0 + WX, Y[0], 0), PW(x0 + WX, Y[1], 0), PW(x0 + X[1] - 150, Y[1], 0)], lab = PW(x0 + X[1] - 150, Y[0], 0);
    el('polygon', { points: pts(pad), fill: ORANGE, 'fill-opacity': 0.07 * fr, stroke: ORANGE, 'stroke-width': SW, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': `${fr} 1` }, g);
    text([lab[0], lab[1] + 100], 'sandbox', { class: 'bx', style: `fill:${ORANGE}`, opacity: fr }, g);
  }
  flashFront(named(g, { ...enter(l, 0), k: enter(l, 0).k * (1 + 0.05 * got) }, x0 + X[1], 0, 0, 'agent'), x0 + X[1], got);
  if (l >= B(2.75) && gone < 1) msg(lerp(X[1] + BW + BD / 2 + 170, WX - 150, ru) - 26 * bounce, 'read?', INK, 1 - gone);
  // Pumpkin's wall: a plane across the floor between the agent and the judge
  const wu = prog(l, B(2), B(0.75), out);
  if (wu > 0) {
    const q = [PW(x0 + WX, Y[0], 0), PW(x0 + WX, Y[1], 0), PW(x0 + WX, Y[1], Z * wu), PW(x0 + WX, Y[0], Z * wu)];
    el('polygon', { points: pts(q), fill: ORANGE, 'fill-opacity': 0.1 + 0.4 * bounce + 0.25 * pass, stroke: ORANGE, 'stroke-width': SW, 'stroke-linejoin': 'round' }, g);
  }
  named(g, enter(l, B(1.5)), x0 + X[2], 0, 0, 'judge', 'held-out', 'url(#hatch)');
  if (su > 0 && su < 1) slab(g, x0 + lerp(X[2] - 150, X[1] + BW + BD / 2 + 150, su), 'score', ORANGE, clamp(su * 10) * clamp((1 - su) * 10), 260, 100, 48);
  if (bounce > 0 || (l > hitAt && gone < 1)) { const p = PW(x0 + WX, (Y[0] + Y[1]) / 2, Z + 50); text([p[0], p[1] - 24], 'blocked', { class: 'bx', 'text-anchor': 'middle', style: `fill:${ORANGE}`, opacity: 1 - gone }, g); }
}

// The lines of orchestration code that FCS2's 61 tasks keep, before (FCS2's own harness) and on Pumpkin.
// Counted: the non-blank, non-comment lines of harness, launcher, judge wiring, image build and per-task glue that
// the tasks' repository keeps; task content that both sides share unchanged, and both engines, are left out.
const LOC = [37379, 9583];
// Station 3: a clean workflow makes recursive self-improvement (RSI) work cheaper to build. FCS2's own harness is
// a tall tower of slabs with errors stuck to it. On a beat the few slabs Pumpkin still needs fly over and stand as a short orange stack; the tower fades to an outline
// and its errors go with it. The proportion is the measured one (LOC), but the picture says it, not a figure.
const SLABS = 12, KEEP = Math.round(SLABS * LOC[1] / LOC[0]), SLAB = { w: 420, h: 46, gap: 6 }, RX = 860;
const ERRS = [[9, 1.5], [5, 2], [2, 2.5]];        // [the slab an error sticks to, the beat it lands on]
function rsi2(l, d, g, x0) {
  const at = B(3.5), u = prog(l, at, B(1), out), land = pulse(l, at + B(1), B(1)), step = SLAB.h + SLAB.gap;
  const under = (x, str, o, fill, n = SLABS) => { const p = PW(x0 + x + SLAB.w / 2, BD, n * step); text([p[0], p[1] - 62], str, { class: 'bx', 'text-anchor': 'middle', opacity: o, style: `fill:${fill}` }, g); };
  for (let i = 0; i < SLABS; i++) {
    const e = enter(l, B(0.25 + i * 0.125), B(0.4)); if (e.o <= 0) continue;
    const z = i * step + e.dz;
    box(PW, [x0, x0 + SLAB.w], [0, BD], [z, z + SLAB.h], u > 0 ? '#fff' : 'url(#hatch)', u > 0 ? GHOST : INK, u > 0 ? 2 : SW, el('g', { opacity: e.o * (1 - 0.35 * u) }, g));
  }
  ERRS.forEach(([i, b]) => {
    const e = enter(l, B(b)); if (e.o <= 0 || u >= 1) return;
    const p = PW(x0 + SLAB.w + BD / 2 + 40, BD / 2, i * step + SLAB.h / 2), q = el('g', { opacity: e.o * (1 - u), transform: `translate(${p[0]},${p[1] - 36 - 40 * u}) scale(${e.k})` }, g);
    el('line', { x1: -40, y1: 36, x2: 0, y2: 36, stroke: INK, 'stroke-width': 3 }, q);
    el('rect', { width: 200, height: 72, fill: '#fff', stroke: INK, 'stroke-width': SW }, q);
    text([100, 50], 'error', { class: 'bx', 'text-anchor': 'middle', style: 'font-size:40px' }, q);
  });
  under(0, 'FrontierCS 2', enter(l, B(0.5)).o * (1 - 0.45 * u), INK);
  for (let k = 0; k < KEEP; k++) {
    const f = prog(l, at + B(k * 0.15), B(0.8), out); if (f <= 0) continue;
    const from = (SLABS - KEEP + k) * step, x = x0 + RX * f, z = lerp(from, k * step, f) + 160 * Math.sin(Math.PI * f), gg = el('g', {}, g);
    box(PW, [x, x + SLAB.w], [0, BD], [z, z + SLAB.h], '#fff', ORANGE, SW, gg);
    box(PW, [x, x + SLAB.w], [0, BD], [z, z + SLAB.h], ORANGE, 'none', 0, gg).setAttribute('opacity', 0.16 + 0.3 * land);
  }
  under(RX, 'on pumpkin', prog(l, at + B(1), B(0.5), out), ORANGE, KEEP);
}

// Station 4: each budget is a track that ends at an orange wall, as the wall of the isolation
// station is; what a role has used is a box that grows toward it. In front, the train judge's calls run one after
// another on their own track: two end by themselves, the third runs into its wall and is stopped there.
// The limits are those of an FCS2 task on Pumpkin (approximate_mips_global_probing).
const LIMITS = [['deadline', '5 h', 0.64], ['cpu', '4 cores', 0.8], ['memory', '4 GiB', 0.55], ['gpu', '8 H100', 0.72]];
const CALLS = [[2.5, 1.5, 0.5], [4.5, 2, 0.78], [7, 2.5, 1]];   // [the beat a call starts on, the beats it runs, how far along its limit it gets]
const TRACK = { len: 1100, h: 70, d: 130, gap: 480 };
function limits(l, d, g, x0) {
  const T = TRACK, row = (i, y) => {
    const left = PW(x0 - 50, y, T.h / 2), wall = [PW(x0 + T.len, y - 25, 0), PW(x0 + T.len, y + T.d + 25, 0), PW(x0 + T.len, y + T.d + 25, T.h + 60), PW(x0 + T.len, y - 25, T.h + 60)];
    return { left, wall, cap: PW(x0 + T.len + T.d / 2 + 70, y + T.d / 2, T.h / 2) };
  };
  const track = (y, e, name, cap, glow = 0) => {
    const r = row(0, y), gg = el('g', { opacity: e.o }, g);
    el('polygon', { points: pts([PW(x0, y, 0), PW(x0 + T.len, y, 0), PW(x0 + T.len, y + T.d, 0), PW(x0, y + T.d, 0)]), fill: 'none', stroke: GHOST, 'stroke-width': 2 }, gg);
    text([r.left[0], r.left[1] + 16], name, { class: 'bx', 'text-anchor': 'end' }, gg);
    return [gg, () => { el('polygon', { points: pts(r.wall), fill: ORANGE, 'fill-opacity': 0.1 + 0.45 * glow, stroke: ORANGE, 'stroke-width': SW, 'stroke-linejoin': 'round' }, gg); text([r.cap[0], r.cap[1] + 16], cap, { class: 'bx', style: `fill:${ORANGE}` }, gg); }];
  };
  LIMITS.forEach(([name, cap, v], i) => {
    const y = (LIMITS.length - i) * T.gap, e = enter(l, B(i * 0.4)); if (e.o <= 0) return;
    const [gg, wall] = track(y, e, name, cap), w = T.len * v * prog(l, B(1 + i * 0.4), B(2), out);
    if (w > 4) box(PW, [x0, x0 + w], [y, y + T.d], [0, T.h], 'url(#hatch)', INK, SW, gg);
    wall();
  });
  const e = enter(l, B(1.5)); if (e.o <= 0) return;
  const hitAt = B(CALLS[2][0] + CALLS[2][1]), bang = pulse(l, hitAt, B(1)), stopped = l >= hitAt, used = CALLS.filter(([s]) => l >= B(s)).length;
  const [gg, wall] = track(0, e, 'train judge', '15 min', bang);
  const sub = PW(x0 - 50, 0, T.h / 2); text([sub[0], sub[1] + 62], `call ${used} / 50`, { class: 'bs', 'text-anchor': 'end' }, gg);
  CALLS.forEach(([s, len, far], i) => {
    const u = prog(l, B(s), B(len), v => v); if (u <= 0) return;
    const last = i === 2, gone = last ? 0 : prog(l, B(s + len + 0.1), B(0.35)); if (gone >= 1) return;
    const w = (T.len - (last ? 16 : 0)) * far * u - (last ? 18 * bang : 0), on = last && stopped, c = el('g', { opacity: 1 - gone }, gg);
    box(PW, [x0, x0 + Math.max(w, 6)], [0, T.d], [0, T.h], on ? '#fff' : 'url(#hatch)', on ? ORANGE : INK, SW, c);
    if (on) box(PW, [x0, x0 + w], [0, T.d], [0, T.h], ORANGE, 'none', 0, c).setAttribute('opacity', 0.25 + 0.3 * bang);
  });
  wall();
  if (stopped) { const p = PW(x0 + T.len * 0.5, 0, 0), s = el('g', { transform: `translate(${p[0]},${p[1]}) scale(${1 + 0.3 * bang})` }, gg); text([0, 160], 'timeout', { class: 'v', 'text-anchor': 'middle', style: `font-size:84px;font-weight:600;fill:${ORANGE}` }, s); }
}

// The last station: the workflows of FrontierCS tasks, small, each under its task's name (their shapes are their
// task.star's: the agent, the runner it leases, the judge, the machines the judge leases); they draw together into
// one box, Pumpkin, where the logo then lands.
const TASKS = [
  ['fast_kv_compaction', [['agent'], ['runner', 'H100'], ['judge'], ['shard', 'H100 ×8']]],
  ['nano_world_model', [['agent'], ['runner', 'A100'], ['judge'], ['candidate', 'A100'], ['trusted', 'A100']]],
  ['ragen_multi_turn_rl', [['agent'], ['runner', 'A100'], ['judge'], ['candidate', 'A100 ×2']]],
  ['vllm_llm_serving', [['agent'], ['runner', 'H100'], ['judge'], ['swe', 'H100 ×2'], ['bfcl', 'H100 ×2']]],
  ['edlib_exact_alignment', [['agent'], ['judge']]],
  ['kmeans_gpu_kernel', [['agent'], ['runner', 'H100'], ['judge', 'H100']]],
  ['polygon', [['agent'], ['judge'], ['search']]],
  ['parallel_radix_sort', [['agent'], ['judge']]],
  ['dynamic_tanh', [['agent'], ['runner', 'A100'], ['judge', 'A100']]],
  ['cute_crest', [['agent'], ['judge'], ['search']]],
  ['quarter_pir', [['agent'], ['judge']]],
];
const GATHER = { k: 0.25, at: TASKS.map((_, n) => n < 2 ? n : n + 1).map(n => [(n % 3) * 700, Math.floor(n / 3) * 196]), mid: [875, 275], go: 4.5 };
function gather(l, d, g, x0) {
  const o = PW(x0, 0, 0), T = [o[0] + GATHER.mid[0], o[1] + GATHER.mid[1]], PH = BH + 50;
  TASKS.forEach(([name, roles], n) => {
    const u = prog(l, B(GATHER.go + n * 0.05), B(1.1)), k = lerp(GATHER.k, 0.03, u); if (u >= 1) return;
    const p = [lerp(o[0] + GATHER.at[n][0], T[0], u), lerp(o[1] + GATHER.at[n][1], T[1], u)], t0 = B(0.3 + n * 0.18);
    const f = el('g', { transform: `translate(${p[0]},${p[1]}) scale(${k})`, opacity: clamp((1 - u) * 2.5) }, g), e0 = enter(l, t0, B(0.4));
    if (e0.o <= 0) return;
    const shown = roles.map(([role, on], i) => [role, on, on ? 'url(#hatch)' : '#fff', (i + 1) * STEP2, enter(l, t0 + B(0.2 + i * 0.12), B(0.4))]);
    for (const [, , , x, e] of shown) {
      if (e.u <= 0) continue;
      const a = PW(x + BW / 2, 0, 0), m = PW(x + BW / 2, -100, 0), q = PW(BW / 2, -100, 0), z = PW(BW / 2, 0, 0);
      el('path', { d: `M${z[0]},${z[1]} L${q[0]},${q[1]} L${m[0]},${m[1]} L${a[0]},${a[1]}`, fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-opacity': 0.5, pathLength: 1, 'stroke-dasharray': `${out(e.u)} 1` }, f);
    }
    named(f, e0, 0, 0, 0, 'driver', '', '#fff', ORANGE, BW, PH);
    for (const [role, on, fill, x, e] of shown) {
      const many = on && /×(\d+)$/.exec(on), c = many ? Math.min(4, +many[1] - 1) : 0;
      for (let i = c; i > 0; i--) popBox(f, e, [x, x + BW], [i * 44, i * 44 + BD], [0, BH], fill, INK);
      named(f, e, x, 0, 0, role, on || '', fill);
    }
    const lab = PW(0, BD, PH + 90);
    text([lab[0], lab[1]], name, { class: 'bx', style: 'font-size:104px', opacity: e0.o }, f);
  });
  const e = enter(l, B(GATHER.go + 0.95), B(0.5)), took = pulse(l, B(GATHER.go + 1.45), B(1)), c = PW(BW / 2, BD / 2, PH / 2);
  const pg = el('g', { transform: `translate(${T[0] - c[0]},${T[1] - c[1]})` }, g);
  flashFront(named(pg, { ...e, k: e.k * (1 + 0.08 * took) }, 0, 0, 0, 'pumpkin', '', '#fff', ORANGE, BW, PH), 0, took, BW, PH);
}

// the timeline: the opening, then each station on whole bars; a station's last entry is the middle of its content,
// then how far off the camera stands (1 = near)
const up = (m, by) => [m[0], m[1] - by];
const T1 = [
  [messy, 6, 'Multi-agent, multi-sandbox runs get messy.', [(2 * COLX + BW + ROWY) / 2 + 60, -205], 0.76],
  [file, 4, 'Use one file to define the workflow.', [CARD.w / 2, -CARD.h / 2]],
  [shapes, 14, ['Every role in its own sandbox.', 'Centralized communication management.'], up(rowMid(5 * STEP2), 40), 0.74],
  [rsi2, 6, 'Less effort and error in RSI workflows.', [(RX + SLAB.w + BD / 2) / 2, -225], 0.85],
  [limits, 6, 'Set a budget for each resource.', [990, -300], 0.6],
  [guard, 6, 'Clear goal. Clear metric. Clear isolation.', up(rowMid(1640), 60), 0.88],
  [gather, 4, 'Build complex RSI workflows today.', GATHER.mid],
];
{ let at = INTRO; for (const [f, d, cap, mid, z] of T1) { STATIONS.push([at, at + d, f, cap, mid, z]); at += d; } DURATION = at + 4; }

// the cues: what lands on which beat, for the camera's punch and for the score
{
  const at = f => STATIONS.find(s => s[2] === f)[0], END = DURATION - 4;
  cue(B(0.7), 'type2', 'logo drawn'); cue(B(3.2), 'chime', 'Pumpkin'); cue(B(3.5), 'chime2', 'FrontierCS'); cue(INTRO - B(3), 'whoosh', 'logo to its corner');
  STATIONS.forEach(([a, b], i) => { if (i) hit(a, 'land', 'station ' + i); if (i < STATIONS.length - 1) cue(b - PAN, 'swish', 'camera'); });
  PARTS.forEach((_, i) => hit(at(messy) + B(i * EACH), 'pop', 'part'));
  cue(at(messy) + B(5), 'tangle', 'wires');
  STAR.forEach((_, i) => cue(at(file) + B(1 + i * 0.5), 'type', 'line'));
  FLOWS.forEach((_, i) => { cue(at(shapes) + B(STARTS[i]), 'type2', 'command'); hit(at(shapes) + B(STARTS[i] + 0.5), 'pop', 'workflow'); cue(at(shapes) + B(STARTS[i] + LOAD.at + LOAD.fall), 'drop', 'models in'); });
  cue(at(shapes) + B(STARTS[1] + MINI.at), 'fill', 'swe-bench sandboxes'); cue(at(shapes) + B(STARTS[1] + MINI.fly), 'swish', 'taken in'); hit(at(shapes) + B(STARTS[1] + MINI.fly + 0.9), 'ding', 'swe holds them');
  cue(at(rsi2) + B(0.25), 'fill', 'tower'); ERRS.forEach(([, b]) => hit(at(rsi2) + B(b), 'pop', 'error')); cue(at(rsi2) + B(3.5), 'swish', 'slabs fly'); hit(at(rsi2) + B(4.5), 'ding', 'on pumpkin');
  LIMITS.forEach((_, i) => { cue(at(limits) + B(i * 0.4), 'pop', 'track'); cue(at(limits) + B(1 + i * 0.4), 'fill', 'used'); });
  CALLS.forEach(([s]) => cue(at(limits) + B(s), 'pop', 'train call')); hit(at(limits) + B(CALLS[2][0] + CALLS[2][1]), 'down', 'call stopped at its limit');
  cue(at(guard) + B(0.25), 'fill', 'sandbox wall'); cue(at(guard) + B(1), 'swish', 'goal in'); hit(at(guard) + B(1.5), 'pop', 'judge'); cue(at(guard) + B(2), 'fill', 'wall');
  cue(at(guard) + B(2.75), 'swish', 'reach'); hit(at(guard) + B(3.5), 'down', 'blocked'); cue(at(guard) + B(5), 'swish', 'score'); hit(at(guard) + B(8.5), 'ding', 'score lands');
  TASKS.forEach((_, i) => cue(at(gather) + B(0.3 + i * 0.18), 'pop', 'workflow')); cue(at(gather) + B(GATHER.go), 'swish', 'drawn together'); hit(at(gather) + B(GATHER.go + 1.45), 'key', 'pumpkin');
  cue(END - B(1), 'whoosh', 'logo to the middle'); cue(END + B(2), 'chime', 'logo'); cue(END + B(3), 'chime2', 'address');
  cue(END, 'outro', 'the beat stops');
}
