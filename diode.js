/* Experiment 6: PN junction diode. Circuit equation  Vsupply = Vj + I (Rrheo + Rs), with
   I(Vj) from the Shockley equation plus reverse leakage and breakdown. Solved by bisection; meters show the solution. */
Lab.defs();
const VT = 0.02585;
const TYPES = {
  si: { name: 'Silicon rectifier', Is: 14.1e-9, n: 1.98, Rs: 0.034, Ig: 2e-9, Iz: 1e-3, Vz: 1000, Vs: 10, Imax: 1.0 },
  ge: { name: 'Germanium', Is: 3e-7, n: 1.1, Rs: 2, Ig: 4e-7, Iz: 1e-3, Vz: 120, Vs: 10, Imax: 0.05 },
  zn: { name: 'Zener 5.1 V', Is: 1.4e-9, n: 1.9, Rs: 1.0, Ig: 3e-9, Iz: 0.02, Vz: 5.1, Vs: 0.11, Imax: 0.098 }
};
const S = { type: 'si', bias: 'fwd', Vs: 0, R: 100, key: true, dmg: false, tr: { fwd: [], rev: [] }, sel: [], rows: null };
const T = () => TYPES[S.type];
function Idev(Vj, t) {
  if (Vj >= 0) return t.Is * (Math.exp(Math.min(Vj / (t.n * VT), 60)) - 1);
  const a = -Vj;
  return -(t.Is * (1 - Math.exp(-a / (t.n * VT))) + t.Ig * a + t.Iz * Math.exp(Math.min((a - t.Vz) / t.Vs, 40)));
}
function solve(Vsig, Rext, t) {
  let lo = -80, hi = 3;
  for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; (m + Idev(m, t) * (Rext + t.Rs) - Vsig > 0) ? hi = m : lo = m; }
  const Vj = (lo + hi) / 2, I = Idev(Vj, t);
  return { I, Vd: Vj + I * t.Rs };
}
function sim() {
  const t = T();
  if (!S.key || S.dmg) return { I: 0, Vd: 0, on: false };
  const Vsig = S.bias === 'fwd' ? S.Vs : -S.Vs;
  const r = solve(Vsig, S.R + 0.5, t);
  if (Math.abs(r.I) > t.Imax) { S.dmg = true; return { I: 0, Vd: 0, on: false }; }
  return { I: r.I, Vd: Math.abs(r.Vd) < 0.005 ? 0 : r.Vd, on: true };
}
const fmtA = a => { const x = Math.abs(a); if (x === 0) return ['0.000', 'mA']; if (x >= 1) return [a.toFixed(3), 'A']; if (x >= 1e-3) return [(a * 1e3).toFixed(3), 'mA']; if (x >= 1e-6) return [(a * 1e6).toFixed(2), 'µA']; return [(a * 1e9).toFixed(1), 'nA']; };
const svg = $('#svg'), bs = $('#bsvg'), flows = [];
let tI, tV;

/* ---------- circuit diagram ---------- */
function buildCircuit(cur) {
  svg.innerHTML = ''; flows.length = 0;
  const g = el('g', {}, svg), gf = el('g', {}, svg), gs = el('g', {}, svg), fwd = S.bias === 'fwd';
  wire(g, 'M60,136 V50 H110'); wire(g, 'M190,50 H215'); wire(g, 'M275,50 H303'); wire(g, 'M337,50 H430 V112'); wire(g, 'M430,188 V250 H60 V164');
  wire(g, 'M370,50 V133'); wire(g, 'M370,167 V250'); dot(g, 370, 50); dot(g, 370, 250);
  ['M60,136 V50 H110', 'M190,50 H215', 'M275,50 H303', 'M337,50 H430 V112', 'M430,188 V250 H60 V164'].forEach(d => flows.push(flowPath(gf, d, 0)));
  battery(gs, 60, 150, 'DC');
  resistor(gs, 150, 50, false, 'Rh', 80);
  el('path', { d: 'M120,70 L180,30', stroke: '#b91c1c', 'stroke-width': 2, fill: 'none', 'marker-end': '' }, gs); el('path', { d: 'M174,28 l8,0 l-2,8z', fill: '#b91c1c' }, gs);
  // key
  const kx = 245; el('circle', { cx: 215, cy: 50, r: 3.5, fill: '#334155' }, gs); el('circle', { cx: 275, cy: 50, r: 3.5, fill: '#334155' }, gs);
  el('path', { d: S.key ? 'M215,50 H275' : 'M215,50 L268,30', stroke: '#334155', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, gs);
  el('text', { x: kx, y: 24, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#334155' }, gs, S.key ? 'K (closed)' : 'K (open)');
  meter(gs, 320, 50, 'A', '#b91c1c', 'tA'); tI = $('#tA'); tI.setAttribute('y', 14);
  meter(gs, 370, 150, 'V', '#1d4ed8', 'tV'); tV = $('#tV'); tV.setAttribute('x', 340); tV.setAttribute('y', 154); tV.setAttribute('text-anchor', 'end');
  // diode symbol
  const dx = 430, dy = 150; wire(gs, `M${dx},112 V${dy - 20} M${dx},${dy + 20} V188`);
  const tri = fwd ? `M${dx - 16},${dy - 20} H${dx + 16} L${dx},${dy + 14}Z` : `M${dx - 16},${dy + 14} H${dx + 16} L${dx},${dy - 20}Z`;
  el('path', { d: tri, fill: '#fff', stroke: '#334155', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, gs);
  const by = fwd ? dy + 16 : dy - 22; el('line', { x1: dx - 18, y1: by, x2: dx + 18, y2: by, stroke: '#334155', 'stroke-width': 4 }, gs);
  el('text', { x: dx + 24, y: dy - 16, 'font-size': 11, fill: '#334155' }, gs, fwd ? 'p (anode)' : 'n (cathode)');
  el('text', { x: dx + 24, y: dy + 30, 'font-size': 11, fill: '#334155' }, gs, fwd ? 'n (cathode)' : 'p (anode)');
  el('text', { x: 260, y: 285, 'text-anchor': 'middle', 'font-size': 13, fill: '#5b6b82' }, g, fwd ? 'Forward bias: p side towards the + terminal' : 'Reverse bias: n side towards the + terminal');
}

/* ---------- bench ---------- */
function benchDefs() { }
function lcd(g, x, y, w, h, val, unit, tag, red) {
  el('rect', { x, y, width: w, height: h, rx: 5, fill: 'url(#lgLcd)', stroke: '#020617', 'stroke-width': 2 }, g);
  el('text', { x: x + w - 46, y: y + h * 0.72, 'text-anchor': 'end', 'font-family': 'ui-monospace,Consolas,monospace', 'font-size': h * 0.62, 'font-weight': 700, fill: red ? '#fca5a5' : '#4ade80' }, g, val);
  el('text', { x: x + w - 8, y: y + h * 0.72, 'text-anchor': 'end', 'font-size': h * 0.32, 'font-weight': 700, fill: red ? '#fca5a5' : '#86efac' }, g, unit);
  if (tag) el('text', { x: x + 6, y: y + 12, 'font-size': 9, fill: '#86efac' }, g, tag);
}
function post(g, x, y, red) { el('circle', { cx: x, cy: y, r: 9, fill: '#0f172a' }, g); el('circle', { cx: x, cy: y, r: 7, fill: red ? 'url(#lgRedK)' : 'url(#lgBall)' }, g); el('circle', { cx: x, cy: y, r: 2.6, fill: '#111827' }, g); }
function wirePath(g, d, red, cur) {
  el('path', { d, stroke: red ? '#7f1d1d' : '#000', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  el('path', { d, stroke: red ? '#ef4444' : '#374151', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  if (cur) { const p = el('path', { d, class: 'flow' }, g); setFlow(p, cur); }
}
let psuKnob, rhSlide;
function renderBench(r) {
  bs.innerHTML = ''; const g = el('g', {}, bs), t = T(), fwd = S.bias === 'fwd';
  el('rect', { width: 640, height: 430, fill: 'url(#lgWood)' }, g);
  for (let y = 12; y < 430; y += 24) el('path', { d: `M0 ${y} q160 -5 320 0 t320 0`, stroke: 'rgba(60,35,10,.25)', fill: 'none' }, g);
  // power supply
  el('rect', { x: 14, y: 14, width: 250, height: 150, rx: 8, fill: 'url(#lgBake)', stroke: '#020617', 'stroke-width': 2 }, g);
  el('text', { x: 28, y: 34, 'font-size': 12, 'font-weight': 700, fill: '#cbd5e1' }, g, 'REGULATED DC POWER SUPPLY  0–30 V');
  lcd(g, 28, 44, 130, 46, S.Vs.toFixed(2), 'V', 'SET VOLTAGE', false);
  const kx = 205, ky = 100, ang = -135 + S.Vs / (S.bias === 'fwd' ? 6 : 30) * 270;
  psuKnob = el('g', { id: 'knob' }, g);
  el('circle', { cx: kx, cy: ky, r: 34, fill: 'url(#lgKnob)', stroke: '#0f172a', 'stroke-width': 3 }, psuKnob);
  el('line', { x1: kx, y1: ky, x2: kx + 28 * Math.sin(ang * Math.PI / 180), y2: ky - 28 * Math.cos(ang * Math.PI / 180), stroke: '#dc2626', 'stroke-width': 5, 'stroke-linecap': 'round' }, psuKnob);
  for (let a = -135; a <= 135; a += 27) { const q = a * Math.PI / 180; el('line', { x1: kx + 38 * Math.sin(q), y1: ky - 38 * Math.cos(q), x2: kx + 44 * Math.sin(q), y2: ky - 44 * Math.cos(q), stroke: '#94a3b8', 'stroke-width': 2 }, g); }
  el('text', { x: kx, y: ky + 58, 'text-anchor': 'middle', 'font-size': 9, fill: '#cbd5e1' }, g, 'VOLTAGE (drag)');
  post(g, 50, 140, true); post(g, 100, 140, false);
  el('text', { x: 50, y: 158, 'text-anchor': 'middle', 'font-size': 10, fill: '#fca5a5', 'font-weight': 700 }, g, '+'); el('text', { x: 100, y: 158, 'text-anchor': 'middle', 'font-size': 10, fill: '#e5e7eb', 'font-weight': 700 }, g, '−');
  el('circle', { cx: 150, cy: 138, r: 5, fill: r.on || !S.key ? '#16a34a' : '#ef4444' }, g); el('text', { x: 150, y: 158, 'text-anchor': 'middle', 'font-size': 9, fill: '#cbd5e1' }, g, 'ON');
  // ammeter
  const [iv, iu] = fmtA(r.I);
  el('rect', { x: 278, y: 14, width: 170, height: 110, rx: 8, fill: 'url(#lgBake)', stroke: '#020617', 'stroke-width': 2 }, g);
  lcd(g, 288, 26, 150, 44, (r.I < 0 && parseFloat(iv) !== 0 ? '−' : '') + iv.replace('-', ''), iu, 'DIGITAL AMMETER (auto range)', false);
  el('text', { x: 363, y: 92, 'text-anchor': 'middle', 'font-size': 10, fill: '#cbd5e1' }, g, 'DC CURRENT');
  post(g, 312, 108, true); post(g, 414, 108, false);
  // voltmeter
  const vtxt = r.Vd.toFixed(2);
  el('rect', { x: 462, y: 14, width: 170, height: 110, rx: 8, fill: 'url(#lgBake)', stroke: '#020617', 'stroke-width': 2 }, g);
  lcd(g, 472, 26, 150, 44, vtxt, 'V', 'DIGITAL VOLTMETER', false);
  el('text', { x: 547, y: 92, 'text-anchor': 'middle', 'font-size': 10, fill: '#cbd5e1' }, g, 'DC VOLTAGE');
  post(g, 500, 108, true); post(g, 590, 108, false);
  // rheostat
  el('rect', { x: 14, y: 300, width: 300, height: 110, rx: 8, fill: '#374151', stroke: '#111827', 'stroke-width': 2 }, g);
  el('rect', { x: 34, y: 330, width: 250, height: 36, rx: 18, fill: '#e8dcc5', stroke: '#7c6a45', 'stroke-width': 2 }, g);
  for (let x = 44; x < 275; x += 5) el('line', { x1: x, y1: 332, x2: x + 3, y2: 364, stroke: '#a16207', 'stroke-width': 2 }, g);
  el('rect', { x: 34, y: 312, width: 250, height: 6, fill: '#94a3b8', stroke: '#475569' }, g);
  const sx = 40 + (S.R - 10) / 990 * 238;
  rhSlide = el('g', { id: 'rhs' }, g);
  el('rect', { x: sx - 10, y: 306, width: 20, height: 24, rx: 4, fill: 'url(#lgBrass)', stroke: '#7c4a03' }, rhSlide);
  el('rect', { x: sx - 14, y: 314, width: 28, height: 8, rx: 3, fill: '#1e293b' }, rhSlide);
  el('text', { x: 164, y: 388, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#e5e7eb' }, g, `RHEOSTAT 1000 Ω  ·  set ${S.R} Ω`);
  post(g, 40, 324, false); post(g, 280, 324, false);
  // diode board
  el('rect', { x: 340, y: 190, width: 290, height: 220, rx: 8, fill: 'url(#lgGreen)', stroke: '#052e16', 'stroke-width': 3 }, g);
  el('text', { x: 355, y: 212, 'font-size': 11, 'font-weight': 700, fill: '#bbf7d0' }, g, `${t.name.toUpperCase()} DIODE`);
  const ax = 400, cx2 = 570, dyc = 300;
  post(g, ax, dyc, true); post(g, cx2, dyc, false);
  // body of diode drawn left-to-right: anode at left for forward; flipped for reverse
  const left = fwd ? 'anode' : 'cathode';
  el('path', { d: `M${ax},${dyc} H${ax + 30} M${cx2},${dyc} H${cx2 - 30}`, stroke: '#cbd5e1', 'stroke-width': 4 }, g);
  const bx = ax + 30, bw = cx2 - 30 - bx;
  el('rect', { x: bx, y: dyc - 22, width: bw, height: 44, rx: 10, fill: S.type === 'ge' ? '#cbd5e1' : '#111827', stroke: '#020617', 'stroke-width': 2 }, g);
  el('rect', { x: bx + 4, y: dyc - 18, width: bw - 8, height: 10, rx: 5, fill: 'rgba(255,255,255,.18)' }, g);
  const bandX = fwd ? bx + bw - 34 : bx + 8;
  el('rect', { x: bandX, y: dyc - 22, width: 26, height: 44, fill: '#e5e7eb' }, g);
  el('text', { x: (bx + bx + bw) / 2, y: dyc + 5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: S.type === 'ge' ? '#111827' : '#cbd5e1' }, g, S.type === 'si' ? '1N4007' : S.type === 'ge' ? 'OA79' : '5V1 Z');
  el('text', { x: ax, y: dyc + 28, 'text-anchor': 'middle', 'font-size': 10, fill: '#bbf7d0' }, g, left === 'anode' ? 'A (p)' : 'K (n)');
  el('text', { x: cx2, y: dyc + 28, 'text-anchor': 'middle', 'font-size': 10, fill: '#bbf7d0' }, g, left === 'anode' ? 'K (n)' : 'A (p)');
  el('text', { x: 485, y: dyc + 56, 'text-anchor': 'middle', 'font-size': 10, fill: '#bbf7d0' }, g, 'white band = cathode (n side)');
  if (S.dmg) el('text', { x: 485, y: dyc - 40, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#fecaca' }, g, 'DIODE OVERHEATED!');
  // plug key
  el('rect', { x: 360, y: 340, width: 120, height: 50, rx: 6, fill: '#a16207', stroke: '#422006', 'stroke-width': 2 }, g);
  el('rect', { x: 388, y: 350, width: 64, height: 30, rx: 6, fill: S.key ? 'url(#lgBrass)' : '#78716c', stroke: '#422006' }, g);
  post(g, 372, 365, false); post(g, 470, 365, false);
  el('text', { x: 420, y: 404, 'text-anchor': 'middle', 'font-size': 10, fill: '#fde68a' }, g, S.key ? 'PLUG KEY (closed)' : 'PLUG KEY (open)');
  const keyB = el('rect', { x: 360, y: 340, width: 120, height: 50, fill: 'transparent', style: 'cursor:pointer' }, g);
  keyB.addEventListener('pointerdown', () => { S.key = !S.key; $('#key').checked = S.key; update(); });
  // wires: PSU+ -> rheostat -> key -> ammeter -> diode -> PSU-
  const cur = r.on ? Math.abs(r.I) : 0, ladd = fwd ? [ax, cx2] : [cx2, ax];
  wirePath(g, 'M50,140 V190 H40 V324', true, cur); // PSU+ down to rheostat left post (schematic wiring)
  wirePath(g, 'M280,324 H300 V270 H320 V365 H372', true, cur);
  wirePath(g, 'M470,365 H320', true, 0);
  wirePath(g, 'M312,108 V200 H330', true, 0);
  wirePath(g, `M414,108 V170 H${ladd[0]} V${dyc}`, true, cur);
  wirePath(g, `M${ladd[1]},${dyc} V240 H100 V140`, false, cur);
  wirePath(g, `M500,108 V150 H${ax} V${dyc}`, true, 0);
  wirePath(g, `M590,108 V150 H${cx2} V${dyc}`, false, 0);
  // redraw posts on top
  post(g, 50, 140, true); post(g, 100, 140, false); post(g, 40, 324, false); post(g, 280, 324, false); post(g, ax, dyc, true); post(g, cx2, dyc, false);
  post(g, 312, 108, true); post(g, 414, 108, false); post(g, 500, 108, true); post(g, 590, 108, false);
  psuKnob = null;
}
/* knob and rheostat dragging (listeners on the svg, hit-tested after each redraw) */
let dr = null;
bs.addEventListener('pointerdown', e => {
  if (e.target.closest && e.target.closest('#knob')) { dr = { k: 'knob', y: Lab.svgPoint(bs, e).y, v: S.Vs }; bs.setPointerCapture(e.pointerId); }
  else if (e.target.closest && e.target.closest('#rhs')) { dr = { k: 'rh', x: Lab.svgPoint(bs, e).x, v: S.R }; bs.setPointerCapture(e.pointerId); }
});
bs.addEventListener('pointermove', e => {
  if (!dr) return; const p = Lab.svgPoint(bs, e), mx = S.bias === 'fwd' ? 6 : 30;
  if (dr.k === 'knob') setVs(dr.v + (dr.y - p.y) / 160 * mx);
  else { S.R = Math.min(1000, Math.max(10, Math.round((dr.v + (p.x - dr.x) / 238 * 990) / 10) * 10)); $('#rh').value = S.R; update(); }
});
bs.addEventListener('pointerup', () => dr = null); bs.addEventListener('pointercancel', () => dr = null);

function setVs(v) { const mx = S.bias === 'fwd' ? 6 : 30; S.Vs = Math.round(Math.min(mx, Math.max(0, v)) * 100) / 100; $('#vs').value = S.Vs; update(); }

/* ---------- table ---------- */
const tb = new Lab.Table($('#tb'), [
  { k: 'diode', h: 'Diode', kind: 'pre' },
  { k: 'bias', h: 'Bias', kind: 'pre' },
  { k: 'V', h: 'Voltage V (V)', kind: 'in', step: 0.01 },
  { k: 'I', h: 'Current I (mA fwd, µA rev)', kind: 'in', step: 'any' },
  { k: 'Rs', h: 'Static R = V / I (Ω)', kind: 'calc', fn: r => { const R = rStatic(r); return isFinite(R) ? fmtR(R) : '—'; } },
  { k: 'Rd', h: 'Dynamic r<sub>d</sub> = ΔV / ΔI vs previous (Ω)', kind: 'calc', fn: (r, rows) => { const R = rDynPrev(r, rows); return isFinite(R) ? fmtR(R) : '—'; } },
], { onChange: update, empty: 'No readings yet. Close the key, set a voltage and press "Record reading".' });
const fmtR = R => R >= 1e6 ? (R / 1e6).toFixed(2) + ' MΩ' : R >= 1e4 ? (R / 1e3).toFixed(1) + ' kΩ' : R.toFixed(R < 10 ? 2 : 1);
const iAmps = r => { const x = tb.num(r, 'I'); return isFinite(x) ? x * (r.snap.unit === 'mA' ? 1e-3 : 1e-6) : NaN; };
const rStatic = r => { const V = tb.num(r, 'V'), I = iAmps(r); return isFinite(V) && isFinite(I) && I !== 0 ? Math.abs(V / I) : NaN; };
const same = (a, b) => a.snap.type === b.snap.type && a.snap.bias === b.snap.bias;
const rDynPrev = (r, rows) => { const i = rows.indexOf(r); for (let j = i - 1; j >= 0; j--) if (same(rows[j], r)) { const dV = tb.num(r, 'V') - tb.num(rows[j], 'V'), dI = iAmps(r) - iAmps(rows[j]); return Math.abs(dI) > 0 ? Math.abs(dV / dI) : NaN; } return NaN; };
const curRows = bias => tb.rows.filter(r => r.snap.type === S.type && r.snap.bias === bias);
const pts = bias => curRows(bias).map(r => [tb.num(r, 'V'), tb.num(r, 'I')]).filter(p => isFinite(p[0]) && isFinite(p[1]));

/* crossing of |I| = level (in plotted unit) by interpolation in ln I */
function cross(P, level) {
  const q = P.map(p => [Math.abs(p[0]), Math.abs(p[1])]).filter(p => p[1] > 0).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < q.length; i++) if (q[i - 1][1] < level && q[i][1] >= level) { const f = (Math.log(level) - Math.log(q[i - 1][1])) / (Math.log(q[i][1]) - Math.log(q[i - 1][1])); return q[i - 1][0] + f * (q[i][0] - q[i - 1][0]); }
  return NaN;
}
function theoryCurve(bias) {
  const t = T(), a = [];
  if (bias === 'fwd') { for (let v = 0; v <= 1.3; v += 0.01) { let lo = 0, hi = v; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (m + Idev(m, t) * t.Rs > v) ? hi = m : lo = m; } a.push([v, Idev(lo, t) * 1e3]); } }
  else { for (let v = 0; v <= 30; v += 0.1) { let lo = -v, hi = 0; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (m + Idev(m, t) * t.Rs > -v) ? hi = m : lo = m; } a.push([-v, Idev(lo, t) * 1e6]); } }
  return a;
}
const selPts = () => S.sel.map(i => curRows('fwd')[i]).filter(Boolean);
function drawGraph(cv, bias) {
  const P = pts(bias), tr = S.tr[bias], th = $('#th').checked ? theoryCurve(bias) : [];
  const fw = bias === 'fwd', unit = fw ? 'mA' : 'µA';
  const vmax = fw ? Math.max(1.0, ...P.map(p => p[0]), ...tr.map(p => p[0])) * 1.08 : 0;
  const o = { xl: 'Voltage V (V)', yl: `Current I (${unit})`, series: [{ pts: tr, color: '#f59e0b', line: true, lw: 2.5 }, { pts: th, color: '#94a3b8', dash: [6, 5], lw: 1.6 }, { pts: P, dots: true, line: false, color: '#1d4ed8', hl: fw ? S.sel.slice() : [] }], marks: [] };
  if (fw) { o.xmin = 0; o.xmax = vmax; o.ymin = 0; const ym = Math.max(10, ...P.map(p => p[1]), ...tr.map(p => p[1]), ...th.filter(p => p[0] <= vmax).map(p => p[1])); o.ymax = ym * 1.08; if (th.length && !P.length && !tr.length) o.ymax = 20; }
  else { const vm = Math.min(30, Math.max(5, ...P.map(p => -p[0]), ...tr.map(p => -p[0])) * 1.1); o.xmax = 0; o.xmin = -vm; const ymn = Math.min(-1, ...P.map(p => p[1]), ...tr.map(p => p[1])) * 1.1; o.ymin = ymn; o.ymax = -ymn * 0.03; }
  const r = sim();
  if (r.on && S.bias === bias) o.marks.push({ x: r.Vd, y: fw ? r.I * 1e3 : r.I * 1e6 });
  if (fw) { const k = cross(P, 1); if (isFinite(k)) o.marks.push({ x: k, y: 1, label: `knee ≈ ${k.toFixed(2)} V`, color: '#15803d', vline: true }); }
  else if (S.type === 'zn') { const k = cross(P, 1000); if (isFinite(k)) o.marks.push({ x: -k, y: -1000, label: `breakdown ≈ −${k.toFixed(2)} V`, color: '#b91c1c', vline: true }); }
  Lab.plot(cv, o);
  if (!fw && S.type === 'zn') { const k = cross(P, 1000), c = cv._tx; if (isFinite(k) && c) { const x = cv.getContext('2d'); x.fillStyle = 'rgba(239,68,68,.08)'; x.fillRect(c.sx(o.xmin), 16, c.sx(-k) - c.sx(o.xmin), cv.clientHeight - 62); } }
}
function pick(cv, ev, bias) {
  if (bias !== 'fwd' || !cv._tx) return;
  const rect = cv.getBoundingClientRect(), px = ev.clientX - rect.left, py = ev.clientY - rect.top, c = cv._tx, rows = curRows('fwd'); let best = -1, bd = 22;
  rows.forEach((r, i) => { const V = tb.num(r, 'V'), I = tb.num(r, 'I'); if (!isFinite(V) || !isFinite(I)) return; const d = Math.hypot(c.sx(V) - px, c.sy(I) - py); if (d < bd) { bd = d; best = i; } });
  if (best < 0) return; if (S.sel.length >= 2) S.sel = []; if (!S.sel.includes(best)) S.sel.push(best); update();
}
const cvf = $('#cvf'), cvr = $('#cvr');
cvf.addEventListener('click', e => pick(cvf, e, 'fwd'));

/* ---------- update ---------- */
let lastKey = '';
function update() {
  const r = sim();
  $('#vso').textContent = S.Vs.toFixed(2) + ' V'; $('#rho').textContent = S.R + ' Ω';
  // live trace
  if (r.on) { const tr = S.tr[S.bias], p = S.bias === 'fwd' ? [r.Vd, r.I * 1e3] : [r.Vd, r.I * 1e6], l = tr[tr.length - 1]; if (!l || Math.abs(l[0] - p[0]) > 1e-4 || Math.abs(l[1] - p[1]) > 1e-9) { tr.push(p); tr.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])); } }
  buildCircuit(); renderBench(r);
  const [iv, iu] = fmtA(r.I); tV.textContent = r.Vd.toFixed(2) + ' V'; tI.textContent = (r.I < 0 && parseFloat(iv) !== 0 ? '−' : '') + iv.replace('-', '') + ' ' + iu;
  flows.forEach(p => setFlow(p, Math.abs(r.I)));
  $('#rds').innerHTML = `<div class="rd"><small>Supply voltage</small><b>${S.Vs.toFixed(2)} V</b></div><div class="rd"><small>Diode voltage V</small><b>${r.Vd.toFixed(2)} V</b></div><div class="rd"><small>Current I</small><b>${(r.I < 0 && parseFloat(iv) !== 0 ? '−' : '') + iv.replace('-', '')} ${iu}</b></div><div class="rd"><small>Static R = V / I</small><b>${r.on && r.I !== 0 ? fmtR(Math.abs(r.Vd / r.I)) + ' Ω' : '—'}</b></div>`;
  const m = $('#msg');
  if (S.dmg) { m.style.display = 'block'; m.className = 'bmsg bad'; m.textContent = `The ${T().name.toLowerCase()} diode carried more than its rated current (${(T().Imax * 1000).toFixed(0)} mA) and was damaged. Press "Reset experiment" or change the diode to replace it, and use a larger rheostat setting.`; }
  else if (!S.key) { m.style.display = 'block'; m.className = 'bmsg'; m.textContent = 'The plug key is open, so no current flows and both meters read zero.'; }
  else m.style.display = 'none';
  calc(); drawGraph(cvf, 'fwd'); drawGraph(cvr, 'rev'); tb.refresh();
}
function calc() {
  const fw = pts('fwd'), rv = pts('rev'), c = $('#calc'), sel = selPts(), t = T();
  let h = '';
  const knee = cross(fw, 1);
  // extrapolated knee from I >= 5 mA points
  const hi = fw.filter(p => p[1] >= 5).map(p => [p[1], p[0]]), fit = hi.length >= 2 ? Lab.fit(hi) : null;
  h += `<div class="eq"><small>Knee (threshold) voltage, forward bias</small>${isFinite(knee) ? 'V<sub>k</sub> (I = 1 mA) = <b>' + knee.toFixed(2) + ' V</b>' : 'Record forward readings through the 1 mA level.'}${fit ? `<br><small>Extrapolating the steep part to I = 0: ${fit.b.toFixed(2)} V</small>` : ''}</div>`;
  if (sel.length === 2) {
    const [a, b] = sel, dV = tb.num(b, 'V') - tb.num(a, 'V'), dI = (iAmps(b) - iAmps(a)), rd = Math.abs(dV / dI), Vm = (tb.num(a, 'V') + tb.num(b, 'V')) / 2, Im = (iAmps(a) + iAmps(b)) / 2, th = t.n * VT / Im + t.Rs;
    h += `<div class="eq"><small>Dynamic resistance between your two points A and B</small>ΔV = ${Math.abs(dV).toFixed(3)} V, ΔI = ${Math.abs(dI * 1e3).toFixed(3)} mA<br>r<sub>d</sub> = ΔV / ΔI = <b>${fmtR(rd)} Ω</b><br><small>Model value n V<sub>T</sub> / I + R<sub>bulk</sub> at the midpoint (theory): ${fmtR(th)} Ω</small></div>`;
    [a, b].forEach((r, i) => h += `<div class="eq"><small>Static resistance at ${i ? 'B' : 'A'}</small>V = ${tb.num(r, 'V').toFixed(2)} V, I = ${(iAmps(r) * 1e3).toFixed(3)} mA, R = V / I = <b>${fmtR(rStatic(r))} Ω</b></div>`);
  } else h += `<div class="eq"><small>Dynamic resistance from two points</small>Record forward readings, then click two points on the forward graph. ${sel.length ? 'Point A selected, choose B.' : ''}</div>`;
  const leak = rv.filter(p => Math.abs(p[0]) >= 1).map(p => Math.abs(p[1]));
  h += `<div class="eq"><small>Reverse bias</small>${leak.length ? 'Mean reverse current (|V| ≥ 1 V) = <b>' + Lab.mean(leak).toFixed(2) + ' µA</b>, reverse resistance ≈ <b>' + fmtR(Math.abs(Lab.mean(rv.filter(p => Math.abs(p[0]) >= 1).map(p => p[0])) / (Lab.mean(leak) * 1e-6))) + ' Ω</b>' : 'Record reverse readings.'}</div>`;
  if (S.type === 'zn') { const vb = cross(rv, 1000); h += `<div class="eq"><small>Breakdown (Zener) voltage</small>${isFinite(vb) ? 'Reverse current reaches 1 mA at <b>' + vb.toFixed(2) + ' V</b> (rated 5.1 V)' : 'Take reverse readings up to 6 V in small steps.'}</div>`; }
  else h += `<div class="eq"><small>Reverse breakdown</small>None within the 30 V supply range for this diode, so the reverse current stays at the small leakage level.</div>`;
  c.innerHTML = h;
  // result + summary
  const res = $('#res');
  if (!fw.length && !rv.length) res.textContent = 'Record forward and reverse readings. Your results appear here.';
  else {
    let s = `${t.name} diode. `;
    if (isFinite(knee)) s += `Knee voltage ≈ <b>${knee.toFixed(2)} V</b>. `;
    if (sel.length === 2) s += `Dynamic resistance between your points = <b>${fmtR(Math.abs((tb.num(sel[1], 'V') - tb.num(sel[0], 'V')) / (iAmps(sel[1]) - iAmps(sel[0]))))} Ω</b>; static resistance at A = <b>${fmtR(rStatic(sel[0]))} Ω</b>, at B = <b>${fmtR(rStatic(sel[1]))} Ω</b>. `;
    if (leak.length) s += `Reverse current ≈ <b>${Lab.mean(leak).toFixed(2)} µA</b>. `;
    res.innerHTML = s + 'In forward bias the static resistance is larger than the dynamic resistance, and both fall as the current rises.';
  }
  $('#sum').innerHTML = `<ul><li>Forward readings: <b>${fw.length}</b>, reverse readings: <b>${rv.length}</b> (diode: ${t.name})</li><li>Dynamic resistance points selected: <b>${sel.length}</b> of 2</li></ul>` + (isFinite(knee) ? `<p>Knee voltage ${knee.toFixed(2)} V (1 mA criterion).</p>` : '<p>Take forward readings to find the knee voltage.</p>');
  // hint
  let hn;
  if (!S.key) hn = 'Close the plug key.'; else if (S.dmg) hn = 'The diode is damaged. Reset the experiment.';
  else if (S.bias === 'fwd' && fw.length < 8) hn = `Forward bias: raise the supply slowly and press <b>Record reading</b> every 0.05 – 0.1 V, with extra readings between 0.4 and 0.8 V (${fw.length} recorded, aim for 10 or more).`;
  else if (sel.length < 2 && fw.length >= 3) hn = 'Click two recorded points on the forward graph (A then B) to get the dynamic resistance.';
  else if (rv.length < 5) hn = 'Switch to <b>Reverse bias</b>, raise the supply from 0 to 30 V (to about 6 V in small steps for the Zener) and record at least five readings.';
  else hn = 'Good. Compare static and dynamic resistance, then check the result below.';
  Lab.hint(hn);
}
function rec() {
  const r = sim();
  if (!S.key) { toast($('#toast'), 'The plug key is open. Close it before recording.'); return; }
  if (S.dmg) { toast($('#toast'), 'The diode is damaged. Reset the experiment.'); return; }
  const fw = S.bias === 'fwd';
  tb.add({ snap: { type: S.type, bias: S.bias, unit: fw ? 'mA' : 'µA' }, v: { diode: T().name, bias: fw ? 'Forward' : 'Reverse', V: r.Vd.toFixed(2), I: fw ? (r.I * 1e3).toFixed(3) : (r.I * 1e6).toFixed(2) } });
}
function resetAll() { S.Vs = 0; S.R = 100; S.key = true; S.dmg = false; S.tr = { fwd: [], rev: [] }; S.sel = []; $('#rh').value = 100; $('#key').checked = true; $('#vs').value = 0; tb.clear(); update(); }
$('#vs').oninput = e => setVs(+e.target.value);
document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => setVs(S.Vs + +b.dataset.mv));
$('#rh').oninput = e => { S.R = +e.target.value; update(); };
$('#key').onchange = e => { S.key = e.target.checked; update(); };
$('#th').onchange = update;
$('#bias').onchange = e => { S.bias = e.target.value; $('#vs').max = S.bias === 'fwd' ? 6 : 30; S.Vs = 0; $('#vs').value = 0; S.sel = []; update(); };
$('#dtype').onchange = e => { S.type = e.target.value; S.dmg = false; S.tr = { fwd: [], rev: [] }; S.sel = []; S.Vs = 0; $('#vs').value = 0; update(); };
$('#rec').onclick = rec;
$('#clrtr').onclick = () => { S.tr = { fwd: [], rev: [] }; update(); };
$('#clrtb').onclick = () => { S.sel = []; tb.clear(); };
$('#reset').onclick = resetAll;
window.addEventListener('resize', () => { drawGraph(cvf, 'fwd'); drawGraph(cvr, 'rev'); });
update();
Lab.initMode();
initQuiz($('#qz'), [
  { q: 'A p-n junction diode is forward biased when…', o: ['the p side is connected to the negative terminal', 'the p side is connected to the positive terminal', 'no voltage is applied', 'the voltage is above the breakdown voltage'], a: 1, e: 'Forward bias: p side (anode) to the positive terminal and n side (cathode) to the negative terminal.' },
  { q: 'The knee voltage of a silicon diode is approximately…', o: ['0.1 V', '0.3 V', '0.7 V', '5 V'], a: 2, e: 'Silicon: about 0.6 – 0.7 V. Germanium: about 0.2 – 0.3 V.' },
  { q: 'The dynamic resistance of a diode at an operating point is…', o: ['V / I at that point', 'ΔV / ΔI, the slope of the V–I curve', 'always zero', 'the same in forward and reverse bias'], a: 1, e: 'r_d = ΔV/ΔI is the reciprocal of the slope of the I–V curve; static resistance is V/I.' },
  { q: 'On the forward V–I curve, which statement is true at any point above the knee?', o: ['static resistance < dynamic resistance', 'static resistance > dynamic resistance', 'they are always equal', 'both are infinite'], a: 1, e: 'The curve is convex: V/I at a point is larger than the slope ΔV/ΔI there.' },
  { q: 'In reverse bias (below breakdown) the current of a diode is…', o: ['large and increases rapidly with voltage', 'zero exactly', 'very small and almost constant (leakage current)', 'equal to the forward current'], a: 2, e: 'Only minority carriers cross the junction, giving a tiny, nearly voltage-independent reverse saturation current.' }
]);
Lab.numq($('#nq'), [
  { q: 'At 0.65 V a diode carries 12 mA. Find its static resistance.', unit: 'Ω', ans: 54.17, tol: 0.01, sol: 'R = V / I = 0.65 / 0.012 = 54.2 Ω.' },
  { q: 'When the voltage rises from 0.60 V to 0.64 V the current rises from 4 mA to 10 mA. Find the dynamic resistance.', unit: 'Ω', ans: 6.667, tol: 0.01, sol: 'r_d = ΔV / ΔI = 0.04 / 0.006 = 6.67 Ω.' },
  { q: 'Using r_d = n V_T / I with n = 1 and V_T = 26 mV, find the dynamic resistance at I = 5 mA.', unit: 'Ω', ans: 5.2, tol: 0.01, sol: 'r_d = 0.026 / 0.005 = 5.2 Ω.' }
]);
