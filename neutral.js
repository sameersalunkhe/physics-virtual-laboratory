/* Experiment 7: neutral points of a bar magnet. Field = Earth's horizontal field (north) + two-pole field of the magnet.
   The compass needle is a damped torsion oscillator that relaxes toward the direction of the resultant field. */
Lab.defs();
const BH = 3.6e-5, K = 1e-7, PX = 10, CX = 350, CY = 260, XM = 35, YM = 25, HL = 0.04; // half magnetic length 4 cm
const MAGS = [0.8, 1.0, 1.25];
const S = { arr: 'eq', ang: 0, mag: 1, px: 25, py: 0, snap: true, th: 0, om: 0, reveal: false };
const M = () => MAGS[S.mag];
const ap = $('#ap'), dg = $('#dg');
const rad = () => S.ang * Math.PI / 180;
function Bmag(x, y) { // x,y in metres, east/north
  const a = rad(), u = [Math.sin(a), Math.cos(a)], p = M() / (2 * HL);
  const pole = (sx, sy, q) => { const dx = x - sx, dy = y - sy, r2 = dx * dx + dy * dy + 1e-8, r3 = Math.pow(r2, 1.5); return [K * q * dx / r3, K * q * dy / r3]; };
  const n = pole(HL * u[0], HL * u[1], p), s = pole(-HL * u[0], -HL * u[1], -p);
  return [n[0] + s[0], n[1] + s[1]];
}
const Btot = (x, y) => { const b = Bmag(x, y); return [b[0], b[1] + BH]; };
const dist = () => Math.hypot(S.px, S.py);
/* the neutral line for the current arrangement */
function lineDir() { if (S.arr === 'eq') return [1, 0]; if (S.arr === 'ax') return [0, 1]; return null; }
function placeCompass(x, y) {
  x = Math.max(-XM + 2, Math.min(XM - 2, x)); y = Math.max(-YM + 2, Math.min(YM - 2, y));
  const ld = lineDir();
  if (S.snap && ld) { const t = x * ld[0] + y * ld[1]; x = t * ld[0]; y = t * ld[1]; }
  if (Math.hypot(x, y) < 5.5) { const f = 5.5 / (Math.hypot(x, y) || 1); x *= f; y *= f; }
  S.px = x; S.py = y; update();
}

/* ---------- table scene ---------- */
const sx = x => CX + x * PX, sy = y => CY - y * PX;
let fieldCache = '';
function fieldLines() {
  const key = S.ang + '|' + S.mag; if (key === fieldCache) return; fieldCache = key;
  const paths = [], a = rad(), u = [Math.sin(a), Math.cos(a)];
  const trace = (x0, y0, dirn) => {
    let x = x0, y = y0; const pts = [[x, y]];
    for (let i = 0; i < 1800; i++) {
      const b = Btot(x / 100, y / 100), m = Math.hypot(b[0], b[1]); if (m < 1e-12) break;
      const h = 0.3 * dirn, k1 = [b[0] / m, b[1] / m], bm = Btot((x + k1[0] * h / 2) / 100, (y + k1[1] * h / 2) / 100), mm = Math.hypot(bm[0], bm[1]);
      x += bm[0] / mm * h; y += bm[1] / mm * h; pts.push([x, y]);
      if (Math.abs(x) > XM || Math.abs(y) > YM) break;
      const dsx = x + 4 * u[0], dsy = y + 4 * u[1], dnx = x - 4 * u[0], dny = y - 4 * u[1]; // S pole at -l u, N pole at +l u... (S at -4u)
      if (dirn > 0 && Math.hypot(x - (-4 * u[0]), y - (-4 * u[1])) < 0.6) break;
      if (dirn < 0 && Math.hypot(x - 4 * u[0], y - 4 * u[1]) < 0.6) break;
    }
    return pts;
  };
  for (let i = 0; i < 14; i++) { const q = i / 14 * 2 * Math.PI; paths.push(trace(4 * u[0] + 0.7 * Math.sin(q), 4 * u[1] + 0.7 * Math.cos(q), 1)); }
  for (let x = -32; x <= 32; x += 4) paths.push(trace(x, -YM + 0.3, 1));
  for (let x = -32; x <= 32; x += 4) paths.push(trace(x, YM - 0.3, 1).slice(0, 0));
  fieldLines.paths = paths;
}
function drawScene() {
  ap.innerHTML = '';
  const g = el('g', {}, ap), W = 700, H = 520;
  el('rect', { width: W, height: H, fill: '#8d6238' }, g);
  el('rect', { x: 20, y: 10, width: 660, height: 500, rx: 6, fill: '#fbfaf3', stroke: '#5b3d1e', 'stroke-width': 4 }, g);
  for (let x = -XM; x <= XM; x++) { const bold = x % 5 === 0; el('line', { x1: sx(x), y1: sy(YM), x2: sx(x), y2: sy(-YM), stroke: bold ? '#9fb7d4' : '#dbe6f2', 'stroke-width': bold ? 1 : .6 }, g); }
  for (let y = -YM; y <= YM; y++) { const bold = y % 5 === 0; el('line', { x1: sx(-XM), y1: sy(y), x2: sx(XM), y2: sy(y), stroke: bold ? '#9fb7d4' : '#dbe6f2', 'stroke-width': bold ? 1 : .6 }, g); }
  el('line', { x1: sx(-XM), y1: sy(0), x2: sx(XM), y2: sy(0), stroke: '#475569', 'stroke-width': 1.2, 'stroke-dasharray': '6 4' }, g);
  el('line', { x1: sx(0), y1: sy(YM), x2: sx(0), y2: sy(-YM), stroke: '#475569', 'stroke-width': 1.2, 'stroke-dasharray': '6 4' }, g);
  for (let x = -30; x <= 30; x += 5) if (x) el('text', { x: sx(x), y: sy(0) + 12, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#334155' }, g, Math.abs(x));
  for (let y = -20; y <= 20; y += 5) if (y) el('text', { x: sx(0) + 4, y: sy(y) + 3, 'font-size': 9.5, fill: '#334155' }, g, Math.abs(y));
  el('text', { x: 660, y: sy(0) - 6, 'text-anchor': 'end', 'font-size': 11, fill: '#334155' }, g, 'E  (cm)');
  el('text', { x: 36, y: sy(0) - 6, 'font-size': 11, fill: '#334155' }, g, 'W');
  el('text', { x: sx(0) + 14, y: 38, 'font-size': 11, fill: '#334155' }, g, '(cm)');
  // geographic north marker
  el('path', { d: 'M60 78 L72 42 L84 78 L72 70Z', fill: '#0f172a' }, g); el('text', { x: 72, y: 34, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#0f172a' }, g, 'N (geographic)');
  el('text', { x: 72, y: 500, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, g, 'S');
  // field lines
  if ($('#fl').checked) {
    fieldLines();
    (fieldLines.paths || []).forEach(p => { if (p.length < 3) return; el('path', { d: 'M' + p.map(q => `${sx(q[0]).toFixed(1)},${sy(q[1]).toFixed(1)}`).join(' L'), fill: 'none', stroke: '#3b82f6', 'stroke-width': 1.1, opacity: .55 }, g);
      const i = Math.floor(p.length / 2), a = p[i], b = p[Math.min(i + 1, p.length - 1)], ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI; el('path', { d: 'M-5,-3 L3,0 L-5,3Z', fill: '#1d4ed8', transform: `translate(${sx(a[0])},${sy(a[1])}) rotate(${ang})`, opacity: .8 }, g); });
  }
  // magnet
  const mg = el('g', { id: 'magnet', transform: `translate(${sx(0)},${sy(0)}) rotate(${S.ang})`, style: 'cursor:grab' }, g);
  el('rect', { x: -10, y: -50, width: 20, height: 50, fill: '#dc2626', stroke: '#450a0a', 'stroke-width': 1.5 }, mg);
  el('rect', { x: -10, y: 0, width: 20, height: 50, fill: '#2563eb', stroke: '#172554', 'stroke-width': 1.5 }, mg);
  el('rect', { x: -10, y: -50, width: 20, height: 100, fill: 'url(#lgShade)' }, mg);
  el('text', { x: 0, y: -33, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#fff' }, mg, 'N');
  el('text', { x: 0, y: 40, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#fff' }, mg, 'S');
  [-40, 40].forEach(y => { el('circle', { cx: 0, cy: y, r: 3, fill: '#fde68a', stroke: '#000', 'stroke-width': 1 }, mg); });
  const mgh = el('rect', { x: -14, y: -54, width: 28, height: 108, fill: 'transparent' }, mg);
  // compass
  const cg = el('g', { id: 'compass', transform: `translate(${sx(S.px)},${sy(S.py)})`, style: 'cursor:grab' }, g);
  const R = 24;
  el('circle', { r: R + 5, fill: '#1e293b', stroke: '#0f172a', 'stroke-width': 2 }, cg);
  el('circle', { r: R + 1, fill: '#f8fafc', stroke: '#94a3b8' }, cg);
  for (let a = 0; a < 360; a += 10) { const q = a * Math.PI / 180, l = a % 90 === 0 ? 8 : a % 30 === 0 ? 5 : 3; el('line', { x1: (R - l) * Math.sin(q), y1: -(R - l) * Math.cos(q), x2: R * Math.sin(q), y2: -R * Math.cos(q), stroke: '#334155', 'stroke-width': a % 90 === 0 ? 1.6 : .8 }, cg); }
  [['N', 0, -13], ['E', 14, 3], ['S', 0, 19], ['W', -14, 3]].forEach(t => el('text', { x: t[1], y: t[2], 'text-anchor': 'middle', 'font-size': 8.5, 'font-weight': 700, fill: t[0] === 'N' ? '#b91c1c' : '#334155' }, cg, t[0]));
  const nd = el('g', { id: 'needle', transform: `rotate(${S.th * 180 / Math.PI})` }, cg);
  el('path', { d: 'M0,-20 L3.6,0 L-3.6,0Z', fill: '#dc2626', stroke: '#7f1d1d', 'stroke-width': .6 }, nd);
  el('path', { d: 'M0,20 L3.6,0 L-3.6,0Z', fill: '#e2e8f0', stroke: '#64748b', 'stroke-width': .6 }, nd);
  el('circle', { r: 2, fill: '#475569' }, cg);
  // vectors at compass
  if ($('#vec').checked) {
    const bm = Bmag(S.px / 100, S.py / 100), bt = Btot(S.px / 100, S.py / 100), sc = 1.7e6; // px per tesla
    const arrow = (vx, vy, col, w, lab) => { const L = Math.hypot(vx, vy) * sc; if (L < 1.5) return; const k = Math.min(1, 95 / L), x2 = vx * sc * k, y2 = -vy * sc * k; el('line', { x1: 0, y1: 0, x2, y2, stroke: col, 'stroke-width': w }, g).setAttribute('transform', `translate(${sx(S.px)},${sy(S.py)})`); const an = Math.atan2(y2, x2) * 180 / Math.PI; el('path', { d: 'M0,0 L-9,-4.5 L-9,4.5Z', fill: col, transform: `translate(${sx(S.px) + x2},${sy(S.py) + y2}) rotate(${an})` }, g); const t = el('text', { x: sx(S.px) + x2 * 1.0 + 6, y: sy(S.py) + y2 - 5, 'font-size': 11, 'font-weight': 700, fill: col }, g, lab); };
    arrow(0, BH, '#2563eb', 3, 'B_H'); arrow(bm[0], bm[1], '#dc2626', 3, 'B_magnet'); arrow(bt[0], bt[1], '#16a34a', 4, 'B_result');
  }
  // drag handlers (re-attached each redraw)
  Lab.drag(ap, cg, (x, y, e, ph) => { placeCompass((x - CX) / PX, -(y - CY) / PX); });
  Lab.drag(ap, mgh, (x, y, e, ph) => {
    let a = Math.atan2(x - CX, -(y - CY)) * 180 / Math.PI; a = (Math.round(a / 5) * 5 + 360) % 360;
    if (ph === 'end') { if (Math.abs(a) < 7 || a > 353) a = 0; if (Math.abs(a - 180) < 7) a = 180; }
    S.ang = a; S.arr = a === 0 ? 'eq' : a === 180 ? 'ax' : 'gen'; $('#arr').value = S.arr; $('#ang').value = Math.min(355, a); placeCompass(S.px, S.py);
  });
}
function nodeNeedle() { const n = document.getElementById('needle'); if (n) n.setAttribute('transform', `rotate(${S.th * 180 / Math.PI})`); }

/* needle dynamics */
let lastT = 0;
function loop(t) {
  const dt = Math.min(0.03, (t - lastT) / 1000 || 0.016); lastT = t;
  const b = Btot(S.px / 100, S.py / 100), mag = Math.hypot(b[0], b[1]), tgt = Math.atan2(b[0], b[1]);
  const w2 = 45, c = 1.5, tq = -w2 * (mag / BH) * Math.sin(S.th - tgt) - c * S.om;
  S.om += tq * dt + (Math.random() - 0.5) * 0.02; S.th += S.om * dt; nodeNeedle(); requestAnimationFrame(loop);
}

/* ---------- schematic ---------- */
function drawDiagram() {
  dg.innerHTML = ''; const g = el('g', {}, dg), ink = '#334155', cx = 260, cy = 165, a = S.ang;
  const arr = (x1, y1, x2, y2, col, w) => { el('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': w || 2.4 }, g); const an = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; el('path', { d: 'M0,0 L-9,-4.5 L-9,4.5Z', fill: col, transform: `translate(${x2},${y2}) rotate(${an})` }, g); };
  el('path', { d: 'M40 70 L52 36 L64 70 L52 62Z', fill: '#0f172a' }, g); el('text', { x: 52, y: 28, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700 }, g, 'N (geographic)');
  const mg = el('g', { transform: `translate(${cx},${cy}) rotate(${a})` }, g);
  el('rect', { x: -9, y: -45, width: 18, height: 45, fill: '#dc2626', stroke: ink }, mg); el('rect', { x: -9, y: 0, width: 18, height: 45, fill: '#2563eb', stroke: ink }, mg);
  el('text', { x: 0, y: -28, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#fff' }, mg, 'N'); el('text', { x: 0, y: 36, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#fff' }, mg, 'S');
  const np = (x, y, lab) => { el('circle', { cx: x, cy: y, r: 7, fill: '#fff', stroke: '#16a34a', 'stroke-width': 2.4 }, g); el('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 800, fill: '#15803d' }, g, lab); };
  const vec = (x, y, dirn) => { arr(x, y + 30 * 0, x, y - 38 * dirn, '#2563eb', 2.4); arr(x, y, x, y + 38 * dirn, '#dc2626', 2.4); };
  let note;
  if (S.arr === 'eq') {
    np(cx - 135, cy, 'N₁'); np(cx + 135, cy, 'N₂');
    [cx - 135, cx + 135].forEach(x => { arr(x, cy - 12, x, cy - 52, '#2563eb', 2.6); arr(x, cy + 12, x, cy + 52, '#dc2626', 2.6); });
    el('text', { x: cx - 135, y: cy - 58, 'text-anchor': 'middle', 'font-size': 11, fill: '#2563eb', 'font-weight': 700 }, g, 'B_H'); el('text', { x: cx - 135, y: cy + 66, 'text-anchor': 'middle', 'font-size': 11, fill: '#dc2626', 'font-weight': 700 }, g, 'B_eq');
    arr(cx - 4, cy + 80, cx - 135, cy + 80, '#64748b', 1.4); arr(cx + 4, cy + 80, cx + 135, cy + 80, '#64748b', 1.4); el('text', { x: cx - 70, y: cy + 96, 'text-anchor': 'middle', 'font-size': 12, fill: '#334155' }, g, 'd'); el('text', { x: cx + 70, y: cy + 96, 'text-anchor': 'middle', 'font-size': 12, fill: '#334155' }, g, 'd');
    note = 'Equatorial line: B_eq = (μ₀/4π) M / (d² + l²)^(3/2) = B_H';
  } else if (S.arr === 'ax') {
    np(cx, cy - 115, 'N₁'); np(cx, cy + 115, 'N₂');
    [cy - 115, cy + 115].forEach(y => { arr(cx + 22, y + 10, cx + 22, y - 24, '#2563eb', 2.6); arr(cx + 22, y - 10, cx + 22, y + 24, '#dc2626', 2.6); });
    el('text', { x: cx + 54, y: cy - 128, 'font-size': 11, fill: '#2563eb', 'font-weight': 700 }, g, 'B_H'); el('text', { x: cx + 54, y: cy - 90, 'font-size': 11, fill: '#dc2626', 'font-weight': 700 }, g, 'B_ax');
    arr(cx - 60, cy - 4, cx - 60, cy - 115, '#64748b', 1.4); arr(cx - 60, cy + 4, cx - 60, cy + 115, '#64748b', 1.4); el('text', { x: cx - 74, y: cy - 60, 'font-size': 12, fill: '#334155' }, g, 'd'); el('text', { x: cx - 74, y: cy + 66, 'font-size': 12, fill: '#334155' }, g, 'd');
    note = 'Axial line: B_ax = (μ₀/4π) 2 M d / (d² − l²)² = B_H';
  } else note = 'For other directions there are neutral points off the axial and equatorial lines; the simple formulas do not apply.';
  el('text', { x: 260, y: 318, 'text-anchor': 'middle', 'font-size': 12, fill: '#5b6b82' }, g, note);
}

/* ---------- table & calcs ---------- */
const l2 = () => { const v = parseFloat($('#l2').value); return isFinite(v) && v > 0 ? v / 200 : NaN; }; // half length in m
const Mof = r => { const d = tb.num(r, 'd') / 100, l = l2(); if (!isFinite(d) || !isFinite(l) || d <= 0) return NaN; const a = r.snap.arr; return a === 'eq' ? BH * Math.pow(d * d + l * l, 1.5) / K : a === 'ax' ? BH * Math.pow(d * d - l * l, 2) / (2 * d * K) : NaN; };
const tb = new Lab.Table($('#tb'), [
  { k: 'arr', h: 'Arrangement', kind: 'pre' },
  { k: 'pt', h: 'Neutral point', kind: 'pre' },
  { k: 'd', h: 'Distance d from centre (cm)', kind: 'in', step: 0.1 },
  { k: 'M', h: 'M (A m²)', kind: 'calc', fn: r => { const m = Mof(r); return isFinite(m) ? m.toFixed(3) : (r.snap.arr === 'gen' ? 'n/a' : (isFinite(l2()) ? '—' : 'enter 2l')); } },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const d = tb.num(r, 'd'); if (!isFinite(d)) return '—'; const okN = r.snap.ratio < 0.12, okD = Math.abs(d - r.snap.dist) <= 0.5; return (okN && okD) ? Lab.ok : Lab.bad + ` <small>${okN ? '' : 'resultant field there is still ' + (r.snap.ratio * 100).toFixed(0) + '% of B_H; '}${okD ? '' : 'compass was at ' + r.snap.dist.toFixed(1) + ' cm'}</small>`; } },
], { onChange: calcAll, empty: 'No neutral points yet. Move the compass to a neutral point and press "Record neutral point".' });
function trueD(arr) { // numeric root along the line (cm)
  const sa = S.ang; S.ang = arr === 'ax' ? 180 : 0; const f = d => { const b = Btot(arr === 'eq' ? d / 100 : 0, arr === 'ax' ? d / 100 : 0); return b[1]; };
  let lo = 5.5, hi = 60, out = NaN; if (f(lo) * f(hi) <= 0) { for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (f(lo) * f(m) <= 0) ? hi = m : lo = m; } out = (lo + hi) / 2; } S.ang = sa; return out;
}
function calcAll() {
  const c = $('#calc'), rows = tb.rows.filter(r => r.snap.arr !== 'gen'), ms = {}, ds = {};
  rows.forEach(r => { const m = Mof(r); if (isFinite(m)) (ms[r.snap.arr] = ms[r.snap.arr] || []).push(m); const d = tb.num(r, 'd'); if (isFinite(d)) (ds[r.snap.arr] = ds[r.snap.arr] || []).push(d); });
  const l = l2(), all = [].concat(...Object.values(ms));
  let h = `<div class="eq"><small>Given</small>B<sub>H</sub> = 3.6 × 10⁻⁵ T, μ₀/4π = 10⁻⁷ T m A⁻¹, 2l = ${isFinite(l) ? (2 * l * 100).toFixed(1) + ' cm' : 'enter it in the Observations section'}</div>`;
  const nm = { eq: 'Equatorial line (N-pole North)', ax: 'Axial line (N-pole South)' };
  Object.keys(ms).forEach(a => { h += `<div class="eq"><small>${nm[a]}</small>mean d = <b>${Lab.mean(ds[a]).toFixed(2)} cm</b> (${ds[a].length} point${ds[a].length > 1 ? 's' : ''}), M = ${a === 'eq' ? 'B<sub>H</sub>(d² + l²)<sup>3/2</sup> / 10⁻⁷' : 'B<sub>H</sub>(d² − l²)² / (2d × 10⁻⁷)'} = <b>${Lab.mean(ms[a]).toFixed(3)} A m²</b></div>`; });
  if (all.length && isFinite(l)) { const M0 = Lab.mean(all); h += `<div class="eq"><small>Magnetic moment and pole strength</small>M = <b>${M0.toFixed(3)} A m²</b>, pole strength m = M / 2l = <b>${(M0 / (2 * l)).toFixed(2)} A m</b></div>`; }
  if (S.reveal) { h += `<div class="eq"><small>Revealed data</small>Actual M = ${M().toFixed(2)} A m², theoretical d: equatorial ${trueD('eq').toFixed(2)} cm, axial ${trueD('ax').toFixed(2)} cm${all.length ? '. Your mean M differs by ' + ((Lab.mean(all) - M()) / M() * 100).toFixed(1) + ' %.' : ''}</div>`; }
  c.innerHTML = h;
  const res = $('#res');
  if (!all.length) res.textContent = 'Record neutral points, enter 2l and the distances d. Your results appear here.';
  else { const M0 = Lab.mean(all); res.innerHTML = `Neutral points were found on the ${Object.keys(ms).map(a => a === 'eq' ? 'equatorial line' : 'axial line').join(' and on the ')} of the bar magnet, at a mean distance ${Object.keys(ms).map(a => Lab.mean(ds[a]).toFixed(1) + ' cm').join(' and ')} from its centre. The magnetic moment of the magnet is <b>M = ${M0.toFixed(2)} A m²</b> (pole strength ${(M0 / (2 * l)).toFixed(1)} A m).`; }
  $('#sum').innerHTML = `<ul><li>Neutral points recorded: <b>${tb.rows.length}</b> (equatorial ${tb.rows.filter(r => r.snap.arr === 'eq').length}, axial ${tb.rows.filter(r => r.snap.arr === 'ax').length})</li><li>2l entered: <b>${isFinite(l) ? (2 * l * 100).toFixed(1) + ' cm' : 'not yet'}</b></li></ul>` + (all.length ? `<p>Mean M = ${Lab.mean(all).toFixed(2)} A m².</p>` : '<p>Your final value will appear once you record neutral points and enter 2l.</p>');
  let hn;
  const ne = tb.rows.filter(r => r.snap.arr === 'eq').length, na = tb.rows.filter(r => r.snap.arr === 'ax').length;
  if (!tb.rows.length) hn = 'Keep the arrangement <b>N-pole pointing North</b>. Drag the compass along the east–west line towards the magnet, watching the needle, and find where it no longer points firmly. Use <b>Disturb the needle</b> to test.';
  else if (!isFinite(l)) hn = 'Measure the magnetic length 2l between the pole marks on the grid and type it in the Observations box.';
  else if (ne < 2 && S.arr === 'eq') hn = 'Find the second neutral point on the opposite side of the magnet and record it.';
  else if (na < 2) hn = 'Now choose <b>N-pole pointing South</b> and find the two neutral points on the north–south axial line.';
  else hn = 'Good. Compare the moment M from both arrangements in the Calculations panel.';
  Lab.hint(hn);
}
function update() {
  $('#ango').textContent = S.ang + '°'; drawDiagram(); drawScene();
  const bm = Bmag(S.px / 100, S.py / 100), bt = Btot(S.px / 100, S.py / 100), mt = Math.hypot(bt[0], bt[1]) * 1e6;
  $('#rds').innerHTML = `<div class="rd"><small>Compass position (east, north)</small><b>${S.px.toFixed(1)}, ${S.py.toFixed(1)} cm</b></div><div class="rd"><small>Distance d from magnet centre</small><b>${dist().toFixed(1)} cm</b></div>` + ($('#vec').checked ? `<div class="rd"><small>B_magnet</small><b>${(Math.hypot(bm[0], bm[1]) * 1e6).toFixed(1)} µT</b></div><div class="rd"><small>B_resultant</small><b>${mt.toFixed(1)} µT</b></div>` : '') + `<div class="rd"><small>Needle points</small><b id="nread">${((S.th * 180 / Math.PI % 360 + 360) % 360).toFixed(0)}°</b></div>`;
  calcAll();
}
setInterval(() => { const n = document.getElementById('nread'); if (n) n.textContent = ((S.th * 180 / Math.PI % 360 + 360) % 360).toFixed(0) + '°'; }, 250);
function rec() {
  const ld = lineDir(); const b = Btot(S.px / 100, S.py / 100), ratio = Math.hypot(b[0], b[1]) / BH;
  const arr = S.arr, n = tb.rows.filter(r => r.snap.arr === arr).length + 1;
  tb.add({ snap: { arr, ratio, dist: dist() }, v: { arr: arr === 'eq' ? 'Equatorial (N-pole North)' : arr === 'ax' ? 'Axial (N-pole South)' : 'Other (' + S.ang + '°)', pt: 'N' + n, d: '' } });
}
$('#arr').onchange = e => { S.arr = e.target.value; if (S.arr === 'eq') S.ang = 0; if (S.arr === 'ax') S.ang = 180; $('#ang').value = Math.min(355, S.ang); S.px = S.arr === 'ax' ? 0 : 20; S.py = S.arr === 'ax' ? 20 : 0; placeCompass(S.px, S.py); };
$('#ang').oninput = e => { S.ang = +e.target.value; S.arr = S.ang === 0 ? 'eq' : S.ang === 180 ? 'ax' : 'gen'; $('#arr').value = S.arr; placeCompass(S.px, S.py); };
$('#mag').onchange = e => { S.mag = +e.target.value; fieldCache = ''; update(); };
['snap', 'vec', 'fl'].forEach(id => $('#' + id).onchange = e => { if (id === 'snap') S.snap = e.target.checked; if (id === 'snap') placeCompass(S.px, S.py); else update(); });
$('#kick').onclick = () => { S.om += 9; };
$('#rec').onclick = rec;
$('#reveal').onclick = () => { S.reveal = !S.reveal; $('#reveal').textContent = S.reveal ? 'Hide magnet data' : 'Reveal magnet data'; calcAll(); };
$('#l2').oninput = calcAll;
$('#reset').onclick = () => { S.arr = 'eq'; S.ang = 0; S.px = 25; S.py = 0; S.th = 0; S.om = 0; S.reveal = false; S.mag = [0, 1, 2][Math.floor(Math.random() * 3)]; $('#mag').value = S.mag; $('#arr').value = 'eq'; $('#ang').value = 0; $('#l2').value = ''; $('#reveal').textContent = 'Reveal magnet data'; fieldCache = ''; tb.clear(); update(); };
$('#mag').value = S.mag = Math.floor(Math.random() * 3); 
update(); requestAnimationFrame(loop);
Lab.initMode(() => { update(); });
initQuiz($('#qz'), [
  { q: 'A neutral point of a bar magnet is a point where…', o: ['the magnet\u2019s field is zero', 'the resultant of the magnet\u2019s field and the Earth\u2019s horizontal field is zero', 'the Earth\u2019s field is zero', 'the compass needle points to the magnet'], a: 1, e: 'At a neutral point the field of the magnet is equal and opposite to B_H, so the resultant is zero.' },
  { q: 'With the N-pole of the magnet pointing North, the neutral points lie on…', o: ['the axial line', 'the equatorial line', 'the line joining the poles only', 'a circle around the magnet only'], a: 1, e: 'On the equatorial line the magnet\u2019s field points South, opposite to B_H (North).' },
  { q: 'With the N-pole pointing South, the neutral points lie on…', o: ['the equatorial line', 'a line at 45°', 'the axial line', 'the east–west line'], a: 2, e: 'The axial field points along the moment (South), so it cancels B_H on the north and south sides.' },
  { q: 'For a short magnet, the moment from an equatorial neutral point at distance d is…', o: ['M = 4π B_H d³ / μ₀', 'M = 2π B_H d³ / μ₀', 'M = B_H d / μ₀', 'M = μ₀ B_H d³'], a: 0, e: 'B_eq = μ₀ M / (4π d³) = B_H, so M = 4π B_H d³ / μ₀. (Axial: M = 2π B_H d³ / μ₀.)' },
  { q: 'Near a neutral point a disturbed compass needle…', o: ['returns very quickly to North', 'points exactly at the magnet', 'does not return firmly to any direction', 'stops pointing anywhere'], a: 2, e: 'The resultant field is almost zero, so there is almost no torque on the needle.' }
]);
Lab.numq($('#nq'), [
  { q: 'B_H = 3.6 × 10⁻⁵ T. A short magnet has a neutral point on its equatorial line at d = 12 cm. Find M = 4π B_H d³ / μ₀.', unit: 'A m²', ans: 0.6221, tol: 0.01, sol: 'M = B_H d³ / 10⁻⁷ = 3.6×10⁻⁵ × (0.12)³ / 10⁻⁷ = 0.622 A m².' },
  { q: 'A magnet of length 2l = 8 cm has axial neutral points at d = 18 cm. B_H = 3.6 × 10⁻⁵ T. Find M = B_H (d² − l²)² / (2 d × 10⁻⁷).', unit: 'A m²', ans: 0.9514, tol: 0.015, sol: 'd² − l² = 0.0324 − 0.0016 = 0.0308 m²; M = 3.6×10⁻⁵ × 0.0308² / (2 × 0.18 × 10⁻⁷) = 0.951 A m².' },
  { q: 'A magnet has M = 1.0 A m² and 2l = 8 cm. Find its pole strength m = M / 2l.', unit: 'A m', ans: 12.5, tol: 0.001, sol: 'm = 1.0 / 0.08 = 12.5 A m.' }
]);
