// The shared engine of the promo videos: a 1920 x 1080 SVG in the line-art 3D register of writing:plot's
// schematics, drawn anew for each time t (seconds) by the page's scenes. Timing is on a beat grid (BPM), so the
// music and the sound effects can land on the cuts and the motions; every key motion is a cue (cue()), which
// the renderer writes out as the cue sheet.
const NS = 'http://www.w3.org/2000/svg';
const W = 1920, H = 1080;
const INK = '#131215', GHOST = 'rgba(19,18,21,.22)', DIM = 'rgba(19,18,21,.55)', LABEL = 'rgba(19,18,21,.62)';
const ORANGE = '#FF631F', HATCH = '#9DBBE0';
const BPM = 120, BEAT = 60 / BPM, BAR = 4 * BEAT;
const svg = document.getElementById('v');
svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
svg.setAttribute('width', W); svg.setAttribute('height', H);

function el(tag, attrs = {}, parent = svg) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) e.setAttribute(k, v);
  parent.appendChild(e); return e;
}
const pts = a => a.map(p => p.map(n => n.toFixed(2)).join(',')).join(' ');
function text(p, str, attrs = {}, parent = svg) { const t = el('text', { x: p[0], y: p[1], ...attrs }, parent); t.textContent = str; return t; }
function group(attrs = {}, parent = svg) { return el('g', attrs, parent); }

// oblique projection: x right and a little down, y (depth) up-right, z up
const EX = [1, 0.19], EY = [0.5, -0.28];
const proj = (O, s = 1) => (x, y, z) => [O[0] + s * (x * EX[0] + y * EY[0]), O[1] + s * (x * EX[1] + y * EY[1] - z)];
const deg = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;

function defs() {
  const d = el('defs', {});
  const pat = el('pattern', { id: 'hatch', patternUnits: 'userSpaceOnUse', width: 11, height: 11, patternTransform: 'rotate(40)' }, d);
  el('rect', { width: 11, height: 11, fill: '#fff' }, pat);
  el('line', { x1: 0, y1: 0, x2: 0, y2: 11, stroke: HATCH, 'stroke-width': 2.4 }, pat);
  for (const [id, c] of [['aInk', DIM], ['aOr', ORANGE]]) {
    const m = el('marker', { id, viewBox: '0 0 6 6', refX: 5, refY: 3, markerWidth: 5, markerHeight: 5, orient: 'auto' }, d);
    el('path', { d: 'M0,0L6,3L0,6Z', fill: c }, m);
  }
}

// a box's three visible faces (front y=y0, top z=z1, right x=x1)
function box(P, [x0, x1], [y0, y1], [z0, z1], fill = '#fff', stroke = INK, sw = 2, parent = svg) {
  const g = el('g', {}, parent);
  [[P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)],
   [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)],
   [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)]]
    .forEach(f => el('polygon', { points: pts(f), fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }, g));
  return g;
}
function floor(P, [x0, x1], [y0, y1], parent = svg) {
  return el('polygon', { points: pts([P(x0, y0, 0), P(x1, y0, 0), P(x1, y1, 0), P(x0, y1, 0)]), fill: 'none', stroke: GHOST, 'stroke-width': 1.3 }, parent);
}
// a Mono label on a box's front face (the x-z plane at y), centred at (x, z), upright, with a white halo
function frontText(P, x, y, z, str, attrs = {}, parent = svg) {
  const [cx, cy] = P(x, y, z), u = Math.hypot(...EX);
  return text([0, 0], str, { class: 'm', 'text-anchor': 'middle', 'dominant-baseline': 'central', stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...attrs,
    transform: `matrix(${EX[0] / u},${EX[1] / u},0,1,${cx},${cy})` }, parent);
}
// a Mono label lying along the floor's x direction
function floorText(p, str, attrs = {}, parent = svg) {
  return text(p, str, { class: 'm', 'text-anchor': 'middle', ...attrs, transform: `rotate(${deg(EX)} ${p[0]} ${p[1]})` }, parent);
}

// time: easing, the progress of a motion that starts at a and lasts d, and a beat count
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const out = u => 1 - Math.pow(1 - u, 3);
const prog = (t, a, d, f = ease) => f(clamp((t - a) / d));
const beats = n => n * BEAT;

// the cue sheet: each key motion's time, kind and words, for the sound pass
const CUES = [];
function cue(at, kind, what) { CUES.push({ at: +at.toFixed(3), beat: +(at / BEAT).toFixed(2), kind, what }); }

// a caption: one line of large Sans at the bottom, rising in on its start beat and fading at its end
function caption(t, a, b, str) {
  const u = prog(t, a, beats(1), out), v = 1 - prog(t, b - beats(1), beats(1));
  const o = Math.min(u, v);
  if (o <= 0) return;
  text([W / 2, H - 96 + 18 * (1 - u)], str, { class: 'cap', 'text-anchor': 'middle', opacity: o });
}
// a terminal line: a Mono command typed in, one character a frame-tenth of a beat
function typed(t, a, p, str, attrs = {}) {
  const n = Math.floor(clamp((t - a) / (BEAT / 8), 0, str.length));
  const shown = str.slice(0, n) + (t > a && (n < str.length || Math.floor(t / (BEAT / 2)) % 2 === 0) ? '▌' : '');
  return text(p, shown, { class: 'cmd', ...attrs });
}
// `u` < 1 draws the lockup in lines: the ring, then the tile's outline, then the name's, every letter at once; their
// fills come in at the end
function wordmark(p, scale, parent = svg, u = 1) {
  const g = el('g', { transform: `translate(${p[0]},${p[1]}) scale(${scale})`, class: 'wm' }, parent);
  g.innerHTML = WORDMARK.shapes;
  if (u >= 1) return g;
  const line = (q, v, part = 1) => { q.setAttribute('pathLength', 1); q.setAttribute('stroke-dasharray', `${v * part} 1`); if (v <= 0) q.setAttribute('visibility', 'hidden'); };
  const fill = prog(u, 0.8, 0.2), [ring, tile, name] = ['.ring', '.tile', '.name'].map(c => g.querySelector(c));
  line(ring, prog(u, 0, 0.35, out));
  // a dash pattern starts again on each letter's outline, so the name's is as long as its longest outline
  for (const [q, v, w, part] of [[tile, prog(u, 0.25, 0.25, out), 5, 1], [name, prog(u, 0.15, 0.7, v => v), 16, 0.16]]) {
    line(q, v, part); q.setAttribute('fill-opacity', fill); q.setAttribute('stroke', getComputedStyle(q).fill); q.setAttribute('stroke-width', w * (1 - fill));
  }
  return g;
}
// The opening: the Pumpkin and FrontierCS lockups side by side, a hairline between; then FrontierCS fades and the
// Pumpkin lockup glides to its corner, where every later frame draws it (render), so the hand-off has no seam.
const CORNER = { s: 1.7, x: W - 160 - WORDMARK.w * 1.7, y: 104 };
const INTRO = 4;
function intro(t, l) {
  const S0 = 4.5, GAP = 130, pw = WORDMARK.w * S0, fw = FCS.w * S0, x0 = (W - pw - GAP - fw) / 2, y0 = H / 2 - 24 * S0 / 2;
  const a = prog(l, 0, beats(1), out), b = prog(l, beats(1), beats(1), out);
  const go = prog(l, beats(5), beats(1.75)), gone = 1 - prog(l, beats(5), beats(0.75));
  const s = S0 + (CORNER.s - S0) * go, x = x0 + (CORNER.x - x0) * go, y = y0 + 24 * (1 - a) + (CORNER.y - y0) * go;
  const g = el('g', { opacity: a });
  wordmark([x, y], s, g);
  if (gone > 0) {
    const hx = x0 + pw + GAP / 2;
    el('line', { x1: hx, y1: H / 2 - 70 * b, x2: hx, y2: H / 2 + 70 * b, stroke: GHOST, 'stroke-width': 2, opacity: gone });
    const f = el('g', { transform: `translate(${x0 + pw + GAP},${y0 + 24 * (1 - b)}) scale(${S0})`, class: 'fcs', opacity: b * gone });
    f.innerHTML = FCS.shapes;
  }
}
intro.ownsLogo = true;
function introCues() {
  cue(0, 'logo', 'Pumpkin in'); cue(beats(1), 'logo', 'FrontierCS in'); cue(beats(5), 'whoosh', 'logo to its corner'); cue(beats(6.75), 'land', 'logo lands');
}

// the frame at time t: the page's scenes, each [start, end, draw(t, local)]
let SCENES = [], DURATION = 0;
function render(t) {
  svg.replaceChildren(); defs();
  el('rect', { width: W, height: H, fill: '#fff' });
  for (const [a, b, draw] of SCENES) if (t >= a && t < b) draw(t, t - a, b - a);
  // the logo with its name, on every frame but the closing one, which draws it large itself
  if (!SCENES.some(([a, b, draw]) => t >= a && t < b && draw.ownsLogo)) wordmark([W - 160 - WORDMARK.w * 1.7, 104], 1.7);
}
window.render = render;
