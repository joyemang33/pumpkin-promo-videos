// The stage of video 1, version 2: one world, one camera. Every scene is a station on one long floor that runs
// along the drawing's x axis; the camera glides from station to station over the last beats of each scene, so no
// frame is a hard cut, and a thing can leave one station and arrive at the next (the scattered parts gather into
// the file; the file flies into the driver). Sizes are for a phone: boxes about 300 px, strokes 4 px.
const S = 1, D = 2400, PW = proj([0, 0], S);
const PAN = beats(1);                            // a whip of the camera, which lands on a bar's first beat
const SW = 4;                                   // an outline's weight
const back = u => { const c = 1.70158; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
// an entrance at `at`: its scale (with a small overshoot), its opacity, and how far above its place it starts
const enter = (l, at, d = beats(0.5)) => { const u = clamp((l - at) / d); return { u, k: 0.72 + 0.28 * back(u), o: clamp(u * 2.5), dz: 50 * (1 - out(u)) }; };
const lerp = (a, b, u) => a + (b - a) * u;
const whip = u => u < 0.5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2;
// the hits: the times the picture lands something on a beat; the camera punches in a little at each, and the
// score puts a sound on each (cue)
const HITS = [];
function hit(at, kind, what) { HITS.push(at); cue(at, kind, what); }
const punch = t => { let p = 0; for (const h of HITS) if (t >= h) p = Math.max(p, Math.exp(-(t - h) * 10)); return p; };

// what the videos' stations share: a box's size, a named box, a flash, a typed line
const B = beats;
const BW = 300, BD = 170, BH = 190, STEP = 440;      // a box, and the distance from one to the next in a row
// the middle of a row whose last box starts at x, in px from the station's origin
const rowMid = (x = 3 * STEP) => [(x + BW + BD / 2) / 2, (EX[1] * (x + BW) - BH - BD * 0.28) / 2];
// a box of a row, with its name on its front, and what qualifies the name under it
function named(g, e, x, y, z, name, sub, fill = '#fff', stroke = INK, w = BW, h = BH) {
  return popBox(g, e, [x, x + w], [y, y + BD], [z, z + h], fill, stroke, gg => {
    frontText(PW, x + w / 2, y, z + (sub ? h / 2 + 22 : h / 2), name, { class: 'bx', style: stroke === ORANGE ? `fill:${ORANGE}` : null }, gg);
    if (sub) frontText(PW, x + w / 2, y, z + h / 2 - 32, sub, { class: 'bs' }, gg);
  });
}
// a flash of a box's front, as it takes something
const flashFront = (gg, x, a, w = BW, h = BH) => { if (gg && a > 0) el('polygon', { points: pts([PW(x, 0, 0), PW(x + w, 0, 0), PW(x + w, 0, h), PW(x, 0, h)]), fill: ORANGE, opacity: 0.3 * a }, gg); };
const pulse = (l, at, d = B(1.5)) => { const u = clamp((l - at) / d); return l < at ? 0 : 4 * out(u) * (1 - out(u)); };
// a line of a terminal, typed from `at` over `d`
function typedAt(g, p, str, l, at, d, size = 46) {
  const n = Math.floor(clamp((l - at) / (d / str.length), 0, str.length));
  if (n > 0) text(p, str.slice(0, n), { class: 'cmd', style: `font-size:${size}px;white-space:pre` }, g);
}

let STATIONS = [];                              // [start, end, draw, caption, [x, y]: the middle of its content, in px from its origin]
function camera(t) {
  const n = STATIONS.length;
  let i = STATIONS.findIndex(([, b]) => t < b); if (i < 0) i = n - 1;
  const u = i < n - 1 ? prog(t, STATIONS[i][1] - PAN, PAN, whip) : 0;
  const mid = j => { const o = PW(j * D, 0, 0), m = STATIONS[j][4]; return [o[0] + m[0], o[1] + m[1]]; };
  const a = mid(i), b = mid(Math.min(n - 1, i + 1));
  const zoom = j => STATIONS[j][5] || 1, j = Math.min(n - 1, i + 1);       // a station may ask to be seen from farther off
  return { i, u, c: [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], z: lerp(zoom(i), zoom(j), u) * (1 - 0.1 * Math.sin(Math.PI * u)) * (1 + 0.022 * punch(t)) };
}
// a box that enters: scaled about the middle of its base, with what `more` draws on it
function popBox(g, e, [x0, x1], [y0, y1], [z0, z1], fill, stroke, more) {
  if (e.o <= 0) return null;
  const c = PW((x0 + x1) / 2, (y0 + y1) / 2, z0);
  const gg = el('g', { transform: `translate(${c[0]},${c[1]}) scale(${e.k}) translate(${-c[0]},${-c[1] - e.dz})`, opacity: e.o }, g);
  box(PW, [x0, x1], [y0, y1], [z0, z1], fill, stroke, SW, gg);
  if (more) more(gg);
  return gg;
}
// a caption of the screen: large; its words land one to a beat from the scene's second beat, and it leaves before
// the camera does
function hero(t, a, b, str) {
  const v = 1 - prog(t, b - PAN - beats(0.25), beats(0.25));
  if (t < a || v <= 0) return;
  const line = text([W / 2, H - 64 - 16 * (1 - v)], '', { class: 'cap', 'text-anchor': 'middle', opacity: v });
  str.split(' ').forEach((word, i) => {
    const u = prog(t, a + beats(i * 0.5), beats(0.25), out), span = el('tspan', { 'fill-opacity': u }, line);
    span.textContent = (i ? ' ' : '') + word;
  });
  const w = line.getComputedTextLength(); if (w > W - 200) line.style.fontSize = `${84 * (W - 200) / w}px`;
}
const CORNER2 = { s: 2.2, x: W - 110 - WORDMARK.w * 2.2, y: 84 };

function render(t) {
  svg.replaceChildren(); defs();
  el('rect', { width: W, height: H, fill: '#fff' });
  const END = STATIONS[STATIONS.length - 1][1];
  const cam = camera(t), seen = prog(t, INTRO - beats(2.5), beats(2)) * (1 - prog(t, END - beats(1), beats(1.5)));
  if (seen > 0) {
    const world = el('g', { opacity: seen, transform: `translate(${W / 2 - cam.c[0] * cam.z},${505 - cam.c[1] * cam.z}) scale(${cam.z})` });
    // the floor: two hairlines the length of the world
    for (const y of [-150, 330]) {
      const a = PW(-2 * D, y, 0), b = PW((STATIONS.length + 1) * D, y, 0);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: GHOST, 'stroke-width': 2 }, world);
    }
    for (let j = Math.max(0, cam.i - 1); j <= Math.min(STATIONS.length - 1, cam.i + 1); j++) {
      const [a, b, draw] = STATIONS[j];
      draw(t - a, b - a, world, j * D);
    }
    // a station's caption, or its captions in turn, each for an equal part of its time
    for (const [a, b, , cap] of STATIONS) [].concat(cap || []).forEach((str, i, all) => {
      const d = (b - a) / all.length, last = i === all.length - 1;
      hero(t, a + i * d, last ? b : a + (i + 1) * d + PAN, str);
    });
  }
  // the logos: the opening's pair, then Pumpkin's alone in its corner
  const S0 = 4.5, GAP = 130, pw = WORDMARK.w * S0, fw = FCS.w * S0, x0 = (W - pw - GAP - fw) / 2, y0 = H / 2 - 24 * S0 / 2;
  const a = prog(t, 0.3, 0.1), drawn = prog(t, 0.35, beats(2.5), u => u), b = prog(t, beats(3), beats(1), out);
  const go = prog(t, INTRO - beats(3), beats(2.5)), gone = 1 - prog(t, INTRO - beats(3.25), beats(1));
  // the closing: the logo glides back to the middle, and the address of the code comes in under it
  const back2 = prog(t, END, beats(2)), yc = y0 - 50, adr = prog(t, END + beats(3), beats(1), out);
  const lx = lerp(lerp(x0, CORNER2.x, go), x0 + (pw + GAP + fw) / 2 - pw / 2, back2), ly = lerp(lerp(y0, CORNER2.y, go), yc, back2), ls = lerp(lerp(S0, CORNER2.s, go), S0, back2);
  wordmark([lx, ly], ls, el('g', { opacity: a }), drawn);
  if (adr > 0) text([W / 2, yc + 24 * S0 + 110 + 20 * (1 - adr)], 'github.com/FrontierCS/Pumpkin', { class: 'cmd', 'text-anchor': 'middle', opacity: adr, style: 'font-size:46px' });
  if (gone > 0) {
    const hx = x0 + pw + GAP / 2;
    el('line', { x1: hx, y1: H / 2 - 70 * b, x2: hx, y2: H / 2 + 70 * b, stroke: GHOST, 'stroke-width': 2, opacity: gone });
    const f = el('g', { transform: `translate(${x0 + pw + GAP + 40 * (1 - gone)},${y0 + 24 * (1 - b)}) scale(${S0})`, class: 'fcs', opacity: b * gone });
    f.innerHTML = FCS.shapes;
  }
  // the cover: frame 0 is the closing picture, held 0.2 s; it fades, and the opening draws its logo in lines
  if (t < 0.35) {
    const c = el('g', { opacity: 1 - prog(t, 0.2, 0.15) });
    el('rect', { width: W, height: H, fill: '#fff' }, c);
    wordmark([x0 + (pw + GAP + fw) / 2 - pw / 2, yc], S0, c);
    text([W / 2, yc + 24 * S0 + 110], 'github.com/FrontierCS/Pumpkin', { class: 'cmd', 'text-anchor': 'middle', style: 'font-size:46px' }, c);
  }
}
window.render = render;
