// Video 2: seven agents on Pumpkin do one piece of research by themselves. Stations on one floor (stage.js), on a
// 120 BPM grid. Placeholder records: the skills, the posts, the scores and the counts are made up, to be replaced
// by a real wave's.
const SKILLS = ['math', 'code', 'vision', 'health', 'puzzles', 'facts', 'science'];
// an upright group at a point of the world
const upright = (g, p, attrs = {}) => el('g', { transform: `translate(${p[0]},${p[1]})`, ...attrs }, g);
// a card that rides a wire: its middle at p
function token(g, p, str, w, colour = INK) {
  const t = upright(g, [p[0] - w / 2, p[1] - 40]);
  el('rect', { width: w, height: 80, fill: '#fff', stroke: colour, 'stroke-width': SW }, t);
  text([w / 2, 54], str, { class: 'bx', 'text-anchor': 'middle', style: `font-size:42px;fill:${colour}` }, t);
}
// Station 0: the task. One model, a block of seven slices, a skill each; one slice turns orange and is lifted out.
const SL = { w: 110, d: 200, h: 220, pick: 2, lift: 245 };
function task(l, d, g, x0) {
  const marked = l >= B(3), lift = prog(l, B(4), B(1), out), bob = lift >= 1 ? 7 * Math.sin((l - B(5)) / BEAT * Math.PI / 2) : 0;
  const slice = i => {
    const mine = i === SL.pick, z = mine ? SL.lift * lift + bob : 0, k = mine ? 1 + 0.08 * pulse(l, B(3), B(1)) : 1, e = enter(l, B(i * 0.25));
    popBox(g, { ...e, k: e.k * k }, [x0 + i * SL.w, x0 + (i + 1) * SL.w], [0, SL.d], [z, z + SL.h], mine && marked ? '#fff' : 'url(#hatch)', mine && marked ? ORANGE : INK);
  };
  for (let i = 0; i < 7; i++) if (i !== SL.pick) slice(i);
  if (enter(l, B(1.75)).o > 0) floorText(PW(x0 + 3.5 * SL.w, -150, 0), 'model', { class: 'bx', opacity: enter(l, B(1.75)).o }, g);
  slice(SL.pick);                               // above the rest once lifted, so drawn last
}

// the agents' boxes in the forum's row
const AG = { w: 220, d: 120, h: 150, step: 256 };

// Station 2: an agent reads the model's weights: a scan crosses a grid of experts, three columns a beat, and the
// ones that carry its skill light up.
const GRID = { cols: 12, rows: 6, cell: 64, tile: 56, hot: { 2: [1, 4], 5: [2], 8: [0, 3], 11: [5, 2] } };
function weights(l, d, g, x0) {
  named(g, enter(l, 0), x0, 0, 0, 'agent', 'math');
  const GH = GRID.rows * GRID.cell, tl = PW(x0 + 640, 0, GH - 60), e = enter(l, B(0.5)); if (e.o <= 0) return;
  const a = PW(x0 + BW + BD / 2 + 20, BD / 2, BH / 2); el('line', { x1: a[0], y1: a[1], x2: tl[0] - 22, y2: tl[1] + (GH - 8) / 2, stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.4 * e.o }, g);
  const p = upright(g, [tl[0], tl[1] + e.dz], { opacity: e.o }), scan = clamp((l - B(1)) / B(4)) * GRID.cols * GRID.cell;
  for (let c = 0; c < GRID.cols; c++) for (let r = 0; r < GRID.rows; r++) {
    const seen = scan >= (c + 1) * GRID.cell - 4, hot = (GRID.hot[c] || []).includes(r), at = B(1) + (c + 1) / 3 * BEAT, k = hot && seen ? 1 + 0.35 * pulse(l, at, B(1)) : 1;
    const x = c * GRID.cell + GRID.tile / 2, y = r * GRID.cell + GRID.tile / 2, h = GRID.tile / 2 * k;
    el('rect', { x: x - h, y: y - h, width: 2 * h, height: 2 * h, fill: !seen ? '#fff' : hot ? ORANGE : 'url(#hatch)', stroke: !seen ? GHOST : hot ? ORANGE : INK, 'stroke-width': seen ? 2.6 : 2 }, p);
  }
  if (l >= B(1) && scan < GRID.cols * GRID.cell) el('line', { x1: scan, y1: -18, x2: scan, y2: GH + 6, stroke: ORANGE, 'stroke-width': 5 }, p);
}

// Station 3: GPUs on demand. The agent calls; Pumpkin starts a sandbox of eight H100s for the job; the score comes
// back the way the call went.
const between = (x0, xa, xb, u) => { const p = PW(x0 + xa, BD / 2, BH / 2), q = PW(x0 + xb, BD / 2, BH / 2); return [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; };
const joined = (g, x0, xa, xb, u) => { const p = between(x0, xa, xb, 0), q = between(x0, xa, xb, u); if (u > 0) el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.4 }, g); };
function gpus(l, d, g, x0) {
  const PX = 620, GX = 1240, R = BW + BD / 2, got = pulse(l, B(2)), back = pulse(l, B(6)), run = prog(l, B(3), B(2), u => u);
  joined(g, x0, R + 20, PX - 20, prog(l, B(0.5), B(0.5), out)); joined(g, x0, PX + R + 20, GX - 20, prog(l, B(2), B(1), out));
  // a card goes in behind the box it enters, so the cards are drawn first
  if (l >= B(1) && l < B(2)) token(g, between(x0, R + 105, PX - 105, prog(l, B(1), B(1))), 'call', 170);
  if (l >= B(5) && l < B(6)) token(g, between(x0, GX - 110, R + 110, prog(l, B(5), B(1))), '41.2', 180, ORANGE);
  flashFront(named(g, { ...enter(l, 0), k: enter(l, 0).k * (1 + 0.06 * back) }, x0, 0, 0, 'agent'), x0, back);
  flashFront(named(g, { ...enter(l, B(0.5)), k: enter(l, B(0.5)).k * (1 + 0.06 * got) }, x0 + PX, 0, 0, 'pumpkin', '', '#fff', ORANGE), x0 + PX, got);
  const job = named(g, enter(l, B(3)), x0 + GX, 0, 0, 'job 0', '8 × H100', 'url(#hatch)', INK, 460);
  if (job && run > 0 && run < 1) { const a = PW(x0 + GX, 0, 0), b = PW(x0 + GX + 460 * run, 0, 0); el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: ORANGE, 'stroke-width': 9 }, job); }
}

// Station 4: the forum, one repository that all seven share. Notes run in along the floor from the agents, one
// to a beat, and then out again to the agents that read them.
const HUB = { depth: 300, fx: 1040, fw: 460, fy: -570 };
function hub(l, d, g, x0) {
  const mid = PW(x0 + HUB.fx + HUB.fw / 2, HUB.fy + BD, 0), from = i => PW(x0 + i * AG.step + AG.w / 2, HUB.depth, 0);
  SKILLS.forEach((name, i) => {
    const x = x0 + i * AG.step;
    popBox(g, enter(l, B(i * 0.125)), [x, x + AG.w], [HUB.depth, HUB.depth + AG.d], [0, AG.h], '#fff', INK, gg => frontText(PW, x + AG.w / 2, HUB.depth, AG.h / 2, name, { class: 'bx', style: 'font-size:40px' }, gg));
  });
  const wires = prog(l, B(0.5), B(1), out);
  SKILLS.forEach((_, i) => { const a = from(i); el('line', { x1: a[0], y1: a[1], x2: lerp(a[0], mid[0], wires), y2: lerp(a[1], mid[1], wires), stroke: INK, 'stroke-width': 3, 'stroke-opacity': 0.4 }, g); });
  // the notes: in from four agents on beats 2 to 5, out to three on beats 6, 6.5 and 7
  const IN = [[2, 2], [3, 0], [4, 4], [5, 1]], OUT = [[6, 6], [6.5, 3], [7, 5]];
  for (const [b, i, back] of [...IN.map(n => [...n, false]), ...OUT.map(n => [...n, true])]) {
    const u = clamp((l - B(b - 0.75)) / B(0.75)); if (u <= 0 || u >= 1) continue;
    const a = from(i), v = back ? 1 - whipless(u) : whipless(u);
    el('circle', { cx: lerp(a[0], mid[0], v), cy: lerp(a[1], mid[1], v) - 14, r: 16, fill: back ? '#fff' : ORANGE, stroke: ORANGE, 'stroke-width': 5 }, g);
  }
  const took = Math.max(...IN.map(([b]) => pulse(l, B(b), B(1))));
  flashFront2(named(g, { ...enter(l, B(1)), k: enter(l, B(1)).k * (1 + 0.06 * took) }, x0 + HUB.fx, HUB.fy, 0, 'forum', 'shared git repo', '#fff', ORANGE, HUB.fw), x0 + HUB.fx, HUB.fy, took, HUB.fw);
}
const whipless = u => u * u * (3 - 2 * u);
const flashFront2 = (gg, x, y, a, w = BW, h = BH) => { if (gg && a > 0) el('polygon', { points: pts([PW(x, y, 0), PW(x + w, y, 0), PW(x + w, y, h), PW(x, y, h)]), fill: ORANGE, opacity: 0.28 * a }, gg); };

// a line of words typed to n characters, a word that begins with @ in orange
function rich(g, p, str, n, size = 40) {
  const t = text(p, '', { class: 'cmd', style: `font-size:${size}px;white-space:pre` }, g);
  let used = 0;
  for (const word of str.split(/(?<= )/)) {
    if (used >= n) break;
    const span = el('tspan', word.startsWith('@') ? { fill: ORANGE, 'font-weight': 600 } : {}, t); span.textContent = word.slice(0, n - used); used += word.length;
  }
}

// Station 6: a thread. One agent files what it found as an issue; the others answer it, a reply every two beats,
// each typed as it lands.
const THREAD = [['vision', 'experts 41-48 also fire on code'], ['code', '@vision yes. masking them costs code 12 points'], ['vision', '@code then I keep 44-48 and mask 41-43'], ['math', 'same split works in layer 30. thanks @vision']];
function thread(l, d, g, x0) {
  const o = PW(x0, 0, 500), p = upright(g, o);
  THREAD.forEach(([who, words], i) => {
    const at = B(i ? i * 2 : 0), e = enter(l, at); if (e.o <= 0) return;
    const x = i ? 150 : 0, y = i ? 30 + i * 122 : 0, w = FORUM.w - x, h = i ? 100 : 110;
    const c = el('g', { opacity: e.o, transform: `translate(${x + 50 * (1 - out(e.u))},${y})` }, p);
    el('rect', { width: w, height: h, fill: i ? '#fff' : 'url(#hatch)', stroke: INK, 'stroke-width': SW }, c);
    el('rect', { width: 190, height: h, fill: '#fff', stroke: INK, 'stroke-width': SW }, c);
    text([95, h / 2 + 13], who, { class: 'bx', 'text-anchor': 'middle', style: 'font-size:38px' }, c);
    if (i) rich(c, [220, h / 2 + 14], words, Math.floor(clamp((l - at) / B(1.25)) * words.length));
    else { text([220, h / 2 + 15], words, { class: 'bx', style: 'font-size:42px', stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke' }, c); text([w - 30, h / 2 + 12], 'issue', { class: 'bs', 'text-anchor': 'end', stroke: '#fff', 'stroke-width': 8, 'paint-order': 'stroke' }, c); }
  });
}

// Station 7: they build on the best. Three attempts, each a step higher than the one it starts from.
const STEPS = [['vision #12', '21 points', 130], ['code #19', '29 points', 200], ['facts #23', '34 points', 270]];
function build(l, d, g, x0) {
  STEPS.forEach(([name, sub, h], i) => {
    const x = x0 + i * 600, e = enter(l, B(1 + i * 2)), last = i === STEPS.length - 1;
    if (i) { const u = prog(l, B(i * 2), B(1), out), a = PW(x - 600 + 360 + BD / 2 + 25, BD / 2, STEPS[i - 1][2] / 2), b = PW(x - 25, BD / 2, h / 2); if (u > 0) el('line', { x1: a[0], y1: a[1], x2: lerp(a[0], b[0], u), y2: lerp(a[1], b[1], u), stroke: ORANGE, 'stroke-width': 8, 'marker-end': u >= 1 ? 'url(#aOr)' : null }, g); }
    named(g, { ...e, k: e.k * (1 + (last ? 0.06 * pulse(l, B(5), B(1)) : 0)) }, x, 0, 0, name, sub, last ? '#fff' : 'url(#hatch)', last ? ORANGE : INK, 360, h);
  });
}

// Station 5: the posts. Each attempt is a branch and each finding an issue; one lands on each beat, the newest on
// top, and its author lights.
const POSTS = [[1, 2, 'branch', 'mask experts 41-48', null], [2, 0, 'issue', 'layer 30 carries proofs', null], [3, 4, 'branch', 'zero 1.2k neurons', null], [4, 2, 'issue', 'vision experts overlap code', 1],
  [5, 1, 'branch', 'build on vision #12', null], [6, 6, 'issue', 'same routers fire on facts', 5], [7, 3, 'branch', 'mask 3 shared experts', null], [8, 5, 'branch', 'build on science #31', null]];
const FORUM = { w: 1500, chip: 196, card: 92, gap: 22 };
function feed(l, d, g, x0) {
  const o = PW(x0, 0, 560), p = upright(g, o);
  SKILLS.forEach((s, i) => {
    const e = enter(l, B(i * 0.125)), lit = Math.max(0, ...POSTS.filter(([, a]) => a === i).map(([b]) => pulse(l, B(b), B(2)))), x = i * (FORUM.chip + 21.3);
    const c = el('g', { opacity: e.o, transform: `translate(${x + FORUM.chip / 2},${32 + e.dz}) scale(${e.k * (1 + 0.08 * lit)}) translate(${-FORUM.chip / 2},-32)` }, p);
    el('rect', { width: FORUM.chip, height: 64, fill: '#fff', stroke: lit > 0.05 ? ORANGE : INK, 'stroke-width': SW }, c);
    if (lit > 0) el('rect', { width: FORUM.chip, height: 64, fill: ORANGE, opacity: 0.25 * lit }, c);
    text([FORUM.chip / 2, 44], s, { class: 'bx', 'text-anchor': 'middle', style: 'font-size:36px' }, c);
  });
  // a post's place is how many newer ones have landed, so the older ones slide down as each comes
  POSTS.forEach(([b, a, kind, words, at], i) => {
    const u = clamp((l - B(b)) / B(0.5)); if (u <= 0) return;
    const place = POSTS.slice(i + 1).reduce((n, [nb]) => n + out(clamp((l - B(nb)) / B(0.5))), 0); if (place > 3.6) return;
    const y = 110 + place * (FORUM.card + FORUM.gap) - 50 * (1 - out(u));
    const c = el('g', { opacity: Math.min(clamp(u * 2), clamp(3.6 - place)), transform: `translate(0,${y})` }, p);
    el('rect', { width: FORUM.w, height: FORUM.card, fill: kind === 'issue' ? 'url(#hatch)' : '#fff', stroke: INK, 'stroke-width': SW }, c);
    text([30, 60], kind, { class: 'bs', stroke: '#fff', 'stroke-width': 8, 'paint-order': 'stroke' }, c);
    text([230, 62], words, { class: 'bx', style: 'font-size:44px', stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke' }, c);
    text([FORUM.w - 30, 60], SKILLS[a] + (at !== null ? ' → @' + SKILLS[at] : ''), { class: 'bs', 'text-anchor': 'end', style: at !== null ? `fill:${ORANGE}` : null, stroke: '#fff', 'stroke-width': 8, 'paint-order': 'stroke' }, c);
  });
}

// Station 5: the iteration. The leaderboard: each agent's best score so far, growing as the clock runs to 33 hours.
const BOARD = [['vision', 34], ['code', 29], ['puzzles', 22], ['math', 17], ['facts', 12], ['health', 9], ['science', 6]];
function board(l, d, g, x0) {
  const o = PW(x0, 0, 610), e = enter(l, 0); if (e.o <= 0) return;
  const p = upright(g, [o[0], o[1] + e.dz], { opacity: e.o }), grow = prog(l, B(1), B(8), u => 1 - (1 - u) ** 2), hours = 33 * clamp((l - B(1)) / B(8)), done = pulse(l, B(9), B(1));
  text([0, 56], String(Math.floor(hours)).padStart(2, '0') + ':' + String(Math.floor(hours % 1 * 60)).padStart(2, '0') + ' h', { class: 'cmd', style: 'font-size:60px' }, p);
  BOARD.forEach(([s, v], i) => {
    // a step curve, a row behind the next by a little: a best-so-far score rises in steps
    const steps = 6, q = Math.floor(clamp(grow * 1.08 - i * 0.012) * steps) / steps, w = 1040 * v * q / 40, y = 100 + i * 72;
    text([0, y + 42], s, { class: 'bx', style: 'font-size:44px' }, p);
    el('rect', { x: 290, y: y + 4, width: Math.max(0, w), height: 50, fill: i === 0 ? ORANGE : 'url(#hatch)', stroke: i === 0 ? ORANGE : INK, 'stroke-width': 3 }, p);
    text([290 + w + 18, y + 44], (v * q).toFixed(0), { class: 'v', style: `font-size:${44 * (i === 0 ? 1 + 0.25 * done : 1)}px` }, p);
  });
}

// Station 6: the end. Each agent submits one edit, and a fresh judge scores it on tests the agent never saw.
function final(l, d, g, x0) {
  const AX = 150, JX = 770, took = pulse(l, B(2)), sc = prog(l, B(3), B(2), out), ding = pulse(l, B(5), B(1));
  joined(g, x0, BW + BD / 2 + 20, 600, prog(l, B(0.5), B(0.5), out));
  if (l >= B(1) && l < B(2)) token(g, between(x0, BW + BD / 2 + 105, 620 - 105, prog(l, B(1), B(1))), 'edit', 170, ORANGE);
  named(g, enter(l, 0), x0, 0, 0, 'agent', 'submits');
  flashFront(named(g, { ...enter(l, B(2)), k: enter(l, B(2)).k * (1 + 0.06 * took) }, x0 + 620, 0, 0, 'judge', 'held-out', 'url(#hatch)'), x0 + 620, took);
  if (sc > 0) {
    const t = upright(g, PW(x0 + 620 + BW + BD / 2 + 110, 0, BH / 2 - 30)); t.setAttribute('transform', t.getAttribute('transform') + ` scale(${1 + 0.12 * ding})`);
    text([0, 0], '+' + (31.4 * sc).toFixed(1), { class: 'v', style: `font-size:150px;font-weight:600;fill:${ORANGE};letter-spacing:-.02em` }, t);
    text([6, 56], 'points', { class: 'bs' }, t);
  }
}

// the timeline: the opening, then each station on whole bars; a station's last entry is the middle of its content
const up = (m, by) => [m[0], m[1] - by];
const T2 = [
  [task, 4, 'Remove one skill. Keep the rest.', [(7 * SL.w + SL.d / 2) / 2, (EX[1] * 7 * SL.w + 60 - SL.lift - SL.h - SL.d * 0.28) / 2]],
  [weights, 4, 'Each agent reads the weights.', [705, -120]],
  [gpus, 4, 'GPUs on demand.', [(1700 + BD / 2) / 2, (EX[1] * 1700 - BH - BD * 0.28) / 2 - 30], 0.92],
  [hub, 4, 'One forum for all seven.', [985, 45], 0.86],
  [feed, 6, 'They post every attempt.', [FORUM.w / 2, -285]],
  [thread, 6, 'They ask one another.', [FORUM.w / 2, -255]],
  [build, 4, 'They build on the best.', [822, -40]],
  [board, 6, 'Research that runs for hours.', [FORUM.w / 2, -310]],
  [final, 4, 'Scored on held-out tests.', [800, -60]],
];
{ let at = INTRO; for (const [f, d, cap, mid, zoom] of T2) { STATIONS.push([at, at + d, f, cap, mid, zoom]); at += d; } DURATION = at + 4; }

// the cues: what lands on which beat, for the camera's punch and for the score
{
  const at = f => STATIONS.find(s => s[2] === f)[0], END = DURATION - 4;
  cue(B(0.7), 'type2', 'logo drawn'); cue(B(3.2), 'chime', 'Pumpkin'); cue(B(3.5), 'chime2', 'FrontierCS'); cue(INTRO - B(3), 'whoosh', 'logo to its corner');
  STATIONS.forEach(([a, b], i) => { if (i) hit(a, 'land', 'station ' + i); if (i < STATIONS.length - 1) cue(b - PAN, 'swish', 'camera'); });
  hit(at(task) + B(3), 'key', 'the skill is marked'); cue(at(task) + B(4), 'swish', 'lifted out'); hit(at(task) + B(5), 'pop', 'out');
  [2, 3, 4, 5].forEach(b => hit(at(weights) + B(b), 'key', 'experts found')); cue(at(weights) + B(1), 'fill', 'scan');
  cue(at(gpus) + B(1), 'swish', 'call'); hit(at(gpus) + B(2), 'key', 'pumpkin takes it'); hit(at(gpus) + B(3), 'pop', 'gpu sandbox'); cue(at(gpus) + B(3), 'fill', 'job runs'); cue(at(gpus) + B(5), 'swish', 'score back'); hit(at(gpus) + B(6), 'ding', 'score');
  hit(at(hub) + B(1), 'pop', 'forum'); [2, 3, 4, 5].forEach(b => hit(at(hub) + B(b), 'key', 'a note in')); [6, 6.5, 7].forEach(b => cue(at(hub) + B(b), 'pop', 'a note out'));
  POSTS.forEach(([b, , kind]) => hit(at(feed) + B(b), kind === 'issue' ? 'key' : 'pop', kind));
  [2, 4, 6].forEach(b => { hit(at(thread) + B(b), 'pop', 'reply'); cue(at(thread) + B(b), 'type2', 'reply'); });
  [1, 3].forEach(b => hit(at(build) + B(b), 'pop', 'attempt')); [2, 4].forEach(b => cue(at(build) + B(b), 'swish', 'builds on')); hit(at(build) + B(5), 'ding', 'the best');
  cue(at(board) + B(1), 'fill', 'scores rise'); [3, 5, 7].forEach(b => cue(at(board) + B(b), 'fill', 'scores rise')); hit(at(board) + B(9), 'ding', '33 hours');
  cue(at(final) + B(1), 'swish', 'edit'); hit(at(final) + B(2), 'pop', 'judge'); cue(at(final) + B(3), 'fill', 'score'); hit(at(final) + B(5), 'ding', 'score');
  cue(END - B(1), 'whoosh', 'logo to the middle'); cue(END + B(2), 'chime', 'logo'); cue(END + B(3), 'chime2', 'address');
  cue(END, 'outro', 'the beat stops');
}
