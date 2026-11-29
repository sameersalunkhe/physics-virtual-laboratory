/* Experiment 10: glass slab refractive index. Rays follow Snell's law at both faces. */
Lab.defs();
const PX = 20, TH = 4, OX = 300, OY = 140; // 20 px per cm, thickness 4 cm, entry point O
const D2R = Math.PI / 180;
const S = { i: 40, n: 1.5, ar: 0, dm: 0, p3: null, p4: null, reveal: false, aligned: false, rb: false };
const rOf = () => Math.asin(Math.sin(S.i * D2R) / S.n) / D2R;
const dOf = () => TH * Math.sin((S.i - rOf()) * D2R) / Math.cos(rOf() * D2R);
const ap = $('#ap'), dg = $('#dg');
const O = () => [OX, OY], O2 = () => [OX + TH * PX * Math.tan(rOf() * D2R), OY + TH * PX];
const u = () => [Math.sin(S.i * D2R), Math.cos(S.i * D2R)]; // ray direction (down-right in screen coords)
const along = (p, s) => [p[0] + u()[0] * s, p[1] + u()[1] * s];
function distToEmergent(p) { const a = O2(), d = u(); const vx = p[0] - a[0], vy = p[1] - a[1]; return Math.abs(vx * d[1] - vy * d[0]) / PX; }
function resetPins() { const a = O2(); S.p3 = along(a, 70 + 20); S.p3[0] += 28; S.p4 = along(a, 150); S.p4[0] += 9; S.aligned = false; }
function drawAp() {
  ap.innerHTML = ''; const g = el('g', {}, ap); el('rect', { width: 640, height: 470, fill: '#8d6238' }, g); el('rect', { x: 10, y: 10, width: 620, height: 450, rx: 6, fill: '#fffef8', stroke: '#5b3d1e', 'stroke-width': 4 }, g);
  const rr = rOf() * D2R, o = O(), o2 = O2(), U = u();
  // slab
  el('rect', { x: OX - 150, y: OY, width: 300, height: TH * PX, fill: '#bae6fd', opacity: .55, stroke: '#0369a1', 'stroke-width': 2 }, g);
  el('text', { x: OX - 140, y: OY + 45, 'font-size': 12, fill: '#075985' }, g, 'glass slab');
  // normals
  el('line', { x1: OX, y1: OY - 100, x2: OX, y2: OY + 30, stroke: '#64748b', 'stroke-dasharray': '5 4' }, g); el('line', { x1: o2[0], y1: OY + 50, x2: o2[0], y2: OY + 190, stroke: '#64748b', 'stroke-dasharray': '5 4' }, g);
  el('text', { x: OX + 6, y: OY - 90, 'font-size': 11, fill: '#475569' }, g, 'normal'); el('circle', { cx: o[0], cy: o[1], r: 3, fill: '#111' }, g); el('text', { x: o[0] - 14, y: o[1] - 6, 'font-size': 12, 'font-weight': 700 }, g, 'O'); el('circle', { cx: o2[0], cy: o2[1], r: 3, fill: '#111' }, g); el('text', { x: o2[0] + 6, y: o2[1] + 16, 'font-size': 12, 'font-weight': 700 }, g, "O′");
  // incident line (pencil)
  const src = along(o, -150); el('line', { x1: src[0], y1: src[1], x2: o[0], y2: o[1], stroke: S.rb ? '#dc2626' : '#cbd5e1', 'stroke-width': S.rb ? 2.5 : 1.2 }, g);
  if (S.rb || S.aligned) { el('line', { x1: o[0], y1: o[1], x2: o2[0], y2: o2[1], stroke: S.rb ? '#dc2626' : '#94a3b8', 'stroke-width': S.rb ? 2.5 : 1.2 }, g); const e = along(o2, 160); el('line', { x1: o2[0], y1: o2[1], x2: e[0], y2: e[1], stroke: S.rb ? '#dc2626' : '#94a3b8', 'stroke-width': S.rb ? 2.5 : 1.2 }, g); }
  if (S.aligned || S.rb) { const e = along(o, TH * PX / U[1]); el('line', { x1: o[0], y1: o[1], x2: e[0], y2: e[1], stroke: '#2563eb', 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }, g); }
  // pins
  const pin = (p, lab, col) => { el('circle', { cx: p[0], cy: p[1], r: 5, fill: col, stroke: '#111', 'stroke-width': 1.2 }, g); el('circle', { cx: p[0] - 1.5, cy: p[1] - 1.5, r: 1.5, fill: '#fff', opacity: .7 }, g); el('text', { x: p[0] + 8, y: p[1] + 4, 'font-size': 12, 'font-weight': 700 }, g, lab); };
  pin(along(o, -80), 'P₁', '#dc2626'); pin(along(o, -40), 'P₂', '#dc2626');
  const h3 = el('g', {}, g), h4 = el('g', {}, g); const mk = (p, lab) => { const c = el('circle', { cx: p[0], cy: p[1], r: 13, fill: 'transparent', style: 'cursor:grab' }, g); pin(p, lab, '#16a34a'); return c; };
  const c3 = mk(S.p3, 'P₃'), c4 = mk(S.p4, 'P₄');
  const dr = (c, key) => Lab.drag(ap, c, (x, y, e, ph) => { S[key] = [Math.max(30, Math.min(610, x)), Math.max(30, Math.min(450, y))]; S.aligned = false; if (ph === 'end') { } drawAp(); drawDg(); });
  dr(c3, 'p3'); dr(c4, 'p4');
  // protractor at O
  const pc = el('g', { transform: `translate(${o2[0]},${o2[1]})`, opacity: .9 }, g);
  const pg = el('g', {}, g); pg.setAttribute('transform', `translate(${o[0]},${o[1]})`);
  el('path', { d: 'M0,0 L0,90 A90,90 0 0 1 0,-0.01', fill: 'none' }, pg);
  el('path', { d: `M90,0 A90,90 0 0 0 0,90 L0,0Z`, fill: 'rgba(250,250,210,.35)', stroke: '#a16207' }, pg);
  for (let a = 0; a <= 90; a += 1) { const q = a * D2R, l = a % 10 === 0 ? 10 : a % 5 === 0 ? 7 : 4; el('line', { x1: 90 * Math.sin(q), y1: 90 * Math.cos(q), x2: (90 - l) * Math.sin(q), y2: (90 - l) * Math.cos(q), stroke: '#78350f', 'stroke-width': a % 10 === 0 ? 1.2 : .6 }, pg); if (a % 10 === 0) el('text', { x: 72 * Math.sin(q) - 4, y: 72 * Math.cos(q) + 3, 'font-size': 9, fill: '#78350f' }, pg, a); }
  // arm (inside slab, from O)
  const ar = S.ar * D2R; el('line', { x1: 0, y1: 0, x2: 110 * Math.sin(ar), y2: 110 * Math.cos(ar), stroke: '#7c3aed', 'stroke-width': 2 }, pg);
  // ruler: bracket from incident extension, perpendicular
  if (S.dm > 0) { const e = along(o, TH * PX / U[1]), perp = [-U[1], U[0]], L = S.dm * PX; el('line', { x1: e[0], y1: e[1], x2: e[0] + perp[0] * L, y2: e[1] + perp[1] * L, stroke: '#0f766e', 'stroke-width': 3 }, g); el('circle', { cx: e[0] + perp[0] * L, cy: e[1] + perp[1] * L, r: 3, fill: '#0f766e' }, g); }
  el('text', { x: 430, y: 440, 'font-size': 11, fill: '#334155' }, g, '20 px = 1 cm. Slab thickness 4 cm.');
  // zoom window around arm tip
  const zx = 20, zy = 285, zw = 190, zh = 165; el('rect', { x: zx, y: zy, width: zw, height: zh, rx: 6, fill: '#fff', stroke: '#334155', 'stroke-width': 2 }, g);
  el('text', { x: zx + 6, y: zy + 14, 'font-size': 10, 'font-weight': 700, fill: '#334155' }, g, 'Protractor zoom (0.1° ticks)');
  const base = Math.round(S.ar * 2) / 2; for (let k = -12; k <= 12; k++) { const a = Math.round((S.ar + k * 0.5) * 2) / 2, x = zx + zw / 2 + (a - S.ar) * 28; if (x < zx + 6 || x > zx + zw - 6) continue; const big = Math.abs(a - Math.round(a)) < 1e-6; el('line', { x1: x, y1: zy + 70, x2: x, y2: zy + (big ? 100 : 88), stroke: '#78350f', 'stroke-width': big ? 1.4 : .8 }, g); if (big) el('text', { x, y: zy + 114, 'text-anchor': 'middle', 'font-size': 10, fill: '#78350f' }, g, a.toFixed(0)); }
  el('line', { x1: zx + zw / 2, y1: zy + 40, x2: zx + zw / 2, y2: zy + 100, stroke: '#7c3aed', 'stroke-width': 2 }, g);
  el('text', { x: zx + zw / 2, y: zy + 32, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#7c3aed' }, g, S.ar.toFixed(1) + '°');
  // true ray in zoom (only when aligned): angle difference display
  if (S.aligned || S.rb) { const x = zx + zw / 2 + (rOf() - S.ar) * 28; if (x > zx + 6 && x < zx + zw - 6) el('line', { x1: x, y1: zy + 125, x2: x, y2: zy + 160, stroke: '#2563eb', 'stroke-width': 3 }, g), el('text', { x, y: zy + 168, 'text-anchor': 'middle', 'font-size': 9, fill: '#2563eb' }, g, 'line O O′'); }
  // i protractor label
  el('text', { x: OX - 120, y: OY - 105, 'font-size': 12, 'font-weight': 700, fill: '#b91c1c' }, g, 'i = ' + S.i + '°');
}
function drawDg() {
  dg.innerHTML = ''; const g = el('g', {}, dg), ink = '#334155', cx = 220, cy = 105, t = 100;
  el('rect', { x: 60, y: cy, width: 320, height: t, fill: '#bae6fd', opacity: .6, stroke: '#0369a1', 'stroke-width': 1.8 }, g); el('text', { x: 70, y: cy + 56, 'font-size': 12, fill: '#075985' }, g, 'glass, n');
  const i = S.i * D2R, r = rOf() * D2R, x2 = cx + t * Math.tan(r);
  const ln = (x1, y1, x2, y2, c, w, d) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w || 2, 'stroke-dasharray': d || '' }, g);
  ln(cx - 100 * Math.sin(i), cy - 100 * Math.cos(i), cx, cy, '#dc2626'); ln(cx, cy, x2, cy + t, '#dc2626'); ln(x2, cy + t, x2 + 90 * Math.sin(i), cy + t + 90 * Math.cos(i), '#dc2626');
  ln(cx, cy - 60, cx, cy + 40, '#64748b', 1.2, '4 3'); ln(x2, cy + t - 40, x2, cy + t + 70, '#64748b', 1.2, '4 3');
  ln(cx, cy, cx + t * Math.tan(i), cy + t, '#2563eb', 1.5, '6 4');
  el('text', { x: cx - 38, y: cy - 36, 'font-size': 13, 'font-weight': 700, fill: '#b91c1c' }, g, 'i'); el('text', { x: cx + 8, y: cy + 42, 'font-size': 13, 'font-weight': 700, fill: '#b91c1c' }, g, 'r');
  el('text', { x: cx - 10, y: cy - 6, 'font-size': 11, 'text-anchor': 'end' }, g, 'O'); el('text', { x: x2 + 6, y: cy + t + 14, 'font-size': 11 }, g, "O′");
  el('text', { x: 400, y: 150, 'font-size': 12, fill: '#2563eb' }, g, 'd = lateral shift'); el('text', { x: 260, y: 305, 'text-anchor': 'middle', 'font-size': 12, fill: '#5b6b82' }, g, 'n = sin i / sin r      d = t sin(i − r) / cos r     (schematic)');
  const dx = (t * Math.tan(i)) ; // lateral shift shown at bottom
}
const tb = new Lab.Table($('#tb'), [
  { k: 'n', h: 'No.', kind: 'pre' },
  { k: 'i', h: 'i (°)', kind: 'in', step: 0.1 },
  { k: 'r', h: 'r (°)', kind: 'in', step: 0.1 },
  { k: 'd', h: 'Lateral shift d (cm)', kind: 'in', step: 0.01 },
  { k: 'si', h: 'sin i', kind: 'calc', fn: r => { const x = tb.num(r, 'i'); return isFinite(x) ? Math.sin(x * D2R).toFixed(3) : '—'; } },
  { k: 'sr', h: 'sin r', kind: 'calc', fn: r => { const x = tb.num(r, 'r'); return isFinite(x) ? Math.sin(x * D2R).toFixed(3) : '—'; } },
  { k: 'nn', h: 'n = sin i / sin r', kind: 'calc', fn: r => { const x = nOf(r); return isFinite(x) ? x.toFixed(3) : '—'; } },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const i = tb.num(r, 'i'), rr = tb.num(r, 'r'), d = tb.num(r, 'd'); if (!isFinite(i) || !isFinite(rr)) return '—'; const a = Math.abs(i - r.snap.i) <= 0.5, b = Math.abs(rr - r.snap.r) <= 1, c = !isFinite(d) || Math.abs(d - r.snap.d) <= 0.15; return a && b && c ? Lab.ok : Lab.bad + `<small> ${a ? '' : 'i differs; '}${b ? '' : 'r differs; '}${c ? '' : 'd differs'}</small>`; } },
], { onChange: calc, empty: 'No readings yet. Choose i, align the pins, measure r and d and press "Record reading".' });
const nOf = r => { const i = tb.num(r, 'i'), rr = tb.num(r, 'r'); return isFinite(i) && isFinite(rr) && rr > 0 ? Math.sin(i * D2R) / Math.sin(rr * D2R) : NaN; };
function calc() {
  const v = tb.rows.map(nOf).filter(isFinite), P = tb.rows.map(r => [tb.num(r, 'r'), tb.num(r, 'i')]).filter(p => isFinite(p[0]) && isFinite(p[1])).map(p => [Math.sin(p[0] * D2R), Math.sin(p[1] * D2R)]);
  let h = `<div class="eq"><small>Formulas</small>n = sin i / sin r,&nbsp; theoretical lateral shift d = t sin(i − r) / cos r, t = 4.00 cm</div>`;
  if (v.length) h += `<div class="eq"><small>Mean of ${v.length} reading${v.length > 1 ? 's' : ''}</small>n = <b>${Lab.mean(v).toFixed(3)}</b>${v.length > 1 ? ' (standard deviation ' + Lab.sd(v).toFixed(3) + ')' : ''}</div>`;
  const f = P.length > 2 ? Lab.fit(P) : null; if (f) h += `<div class="eq"><small>Graph of sin i against sin r</small>slope = <b>${f.a.toFixed(3)}</b>, r² = ${f.r2.toFixed(4)}</div>`;
  const dd = tb.rows.map(r => { const i = tb.num(r, 'i'), rr = tb.num(r, 'r'), d = tb.num(r, 'd'); return isFinite(i) && isFinite(rr) && isFinite(d) ? `i = ${i}°: measured d = ${d.toFixed(2)} cm, from formula ${(TH * Math.sin((i - rr) * D2R) / Math.cos(rr * D2R)).toFixed(2)} cm` : null; }).filter(Boolean);
  if (dd.length) h += `<div class="eq"><small>Lateral shift</small>${dd.join('<br>')}</div>`;
  if (S.reveal) h += `<div class="eq"><small>Revealed</small>Actual n = ${S.n.toFixed(3)}${v.length ? '. Your mean differs by ' + ((Lab.mean(v) - S.n) / S.n * 100).toFixed(1) + ' %' : ''}</div>`;
  $('#calc').innerHTML = h;
  $('#res').innerHTML = v.length ? `The refractive index of the glass slab is <b>n = ${Lab.mean(v).toFixed(2)}</b>` + (f ? ` (graph slope ${f.a.toFixed(2)})` : '') + '.' + (S.reveal ? '' : ' Use <b>Reveal refractive index</b> to compare.') : 'Record readings with i and r to get your result.';
  $('#sum').innerHTML = `<ul><li>Readings: ${tb.rows.length}</li><li>Mean n: ${v.length ? '<b>' + Lab.mean(v).toFixed(3) + '</b>' : 'not yet'}</li></ul>`;
  Lab.hint(!S.aligned && !S.rb && !tb.rows.length ? 'Drag pins P₃ and P₄ in line with the images of P₁ and P₂, then press <b>Check pin alignment</b>.' : !tb.rows.length ? 'Turn the protractor arm along O O′ to read r, measure d with the ruler and press <b>Record reading</b>.' : tb.rows.length < 5 ? 'Change i and repeat. Take at least five angles.' : 'Compare the mean n with the graph slope.');
  drawGraph();
}
function drawGraph() { const cv = $('#cv'); if (!cv || cv.offsetParent === null) return; const P = tb.rows.map(r => [Math.sin(tb.num(r, 'r') * D2R), Math.sin(tb.num(r, 'i') * D2R)]).filter(p => isFinite(p[0]) && isFinite(p[1])), f = P.length > 2 ? Lab.fit(P) : null, ser = [{ pts: P, dots: true, line: false, color: '#1d4ed8' }]; if (f) ser.push({ pts: [[0, f.b], [0.7, f.a * 0.7 + f.b]], color: '#16a34a', line: true, lw: 2 }); Lab.plot(cv, { xl: 'sin r', yl: 'sin i', xmin: 0, xmax: 0.75, ymin: 0, ymax: 1, series: ser, marks: [] }); }
function view() { $('#aio').textContent = S.i + '°'; $('#aro').textContent = S.ar.toFixed(1) + '°'; $('#dmo').textContent = S.dm.toFixed(2) + ' cm'; drawAp(); drawDg(); $('#rds').innerHTML = `<div class="rd"><small>Angle of incidence i</small><b>${S.i}°</b></div><div class="rd"><small>Protractor arm</small><b>${S.ar.toFixed(1)}°</b></div><div class="rd"><small>Ruler</small><b>${S.dm.toFixed(2)} cm</b></div><div class="rd"><small>Pins P₃, P₄ in line?</small><b>${S.aligned ? 'yes' : 'not checked'}</b></div>`; }
$('#ai').oninput = e => { S.i = +e.target.value; resetPins(); view(); calc(); };
$('#ar').oninput = e => { S.ar = +e.target.value; view(); };
$('#dm').oninput = e => { S.dm = +e.target.value; view(); };
$('#rb').onchange = e => { S.rb = e.target.checked; view(); calc(); };
$('#chk').onclick = () => { const a = distToEmergent(S.p3), b = distToEmergent(S.p4); S.aligned = a < 0.12 && b < 0.12; toast($('#toast'), S.aligned ? 'P₃ and P₄ are in line with P₁ and P₂. The line O O′ is drawn.' : `Not in line yet: P₃ is ${a.toFixed(2)} cm and P₄ ${b.toFixed(2)} cm off the line.`); view(); calc(); };
$('#rec').onclick = () => { if (!S.aligned && !S.rb) { toast($('#toast'), 'Align the pins first (or use ray-box mode).'); return; } tb.add({ snap: { i: S.i, r: rOf(), d: dOf() }, v: { n: tb.rows.length + 1, i: '', r: '', d: '' } }); };
$('#reveal').onclick = () => { S.reveal = !S.reveal; $('#reveal').textContent = S.reveal ? 'Hide refractive index' : 'Reveal refractive index'; calc(); };
$('#reset').onclick = () => { S.i = 40; S.ar = 0; S.dm = 0; S.reveal = false; S.n = +(1.48 + Math.random() * 0.08).toFixed(3); ['ai', 'ar', 'dm'].forEach((id, k) => $('#' + id).value = [40, 0, 0][k]); $('#reveal').textContent = 'Reveal refractive index'; tb.clear(); resetPins(); view(); calc(); };
S.n = +(1.48 + Math.random() * 0.08).toFixed(3); resetPins(); view(); calc(); Lab.initMode(() => view());
initQuiz($('#qz'), [
  { q: 'When light enters glass from air it bends…', o: ['away from the normal', 'towards the normal', 'not at all', 'along the surface'], a: 1, e: 'Glass is optically denser, so the ray bends towards the normal and r < i.' },
  { q: 'The emergent ray from a parallel-sided slab is…', o: ['parallel to the incident ray but shifted', 'along the incident ray', 'perpendicular to it', 'bent more than the incident ray'], a: 0, e: 'The deviations at the two faces are equal and opposite.' },
  { q: 'The slope of the graph of sin i against sin r is…', o: ['1/n', 'n', 'n²', 'zero'], a: 1, e: 'sin i = n sin r.' },
  { q: 'The lateral shift is largest for…', o: ['i = 0°', 'a small i', 'a large i', 'it is the same for all i'], a: 2, e: 'd = t sin(i − r)/cos r increases with i.' },
  { q: 'Pins P₃ and P₄ should be placed…', o: ['as far apart as possible and in line with the images of P₁ and P₂', 'touching each other', 'on the slab', 'at any position'], a: 0, e: 'A longer base line gives a more accurate direction of the emergent ray.' }
]);
Lab.numq($('#nq'), [
  { q: 'A ray enters glass with i = 45° and r = 28°. Find n = sin i / sin r.', unit: '', ans: 1.5062, tol: 0.01, sol: 'n = 0.7071 / 0.4695 = 1.506.' },
  { q: 'Glass of n = 1.5, i = 60°. Find r (degrees).', unit: '°', ans: 35.26, tol: 0.01, sol: 'sin r = 0.866 / 1.5 = 0.5774, r = 35.3°.' },
  { q: 'A slab of thickness 4 cm, i = 60°, r = 35.3°. Find the lateral shift d = t sin(i − r) / cos r.', unit: 'cm', ans: 2.0654, tol: 0.015, sol: 'd = 4 sin 24.7° / cos 35.3° = 4 × 0.4179 / 0.8165 = 2.05 cm.' }
]);
