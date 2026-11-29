/* Experiment 1: Vernier caliper. 1 MSD = 1 mm, 10 VSD = 9 mm, LC = 0.1 mm.
   State: jaw opening `open` (true gap between the jaw faces), hidden zero error `ze`, object sizes.
   The vernier zero sits at (open + ze) on the main scale. The vernier line k is drawn at (open + ze + 0.9 k) mm,
   so the coincidence the student sees comes from geometry, not from a stored answer. */
Lab.defs();
const PX = 7, X0 = 70, LC = 0.1;
const OBJ = { rod_d: ['Rod: diameter', 8, 22, 'circle'], rod_l: ['Rod: length', 30, 65, 'rod'], sph_d: ['Sphere: diameter', 12, 26, 'sphere'], blk_l: ['Block: length', 35, 70, 'block'], blk_b: ['Block: breadth', 20, 45, 'block'], blk_t: ['Block: thickness', 8, 22, 'block'] };
let S;
function fresh() {
  const sizes = {}; Object.keys(OBJ).forEach(k => sizes[k] = Lab.rnd(OBJ[k][1], OBJ[k][2], 0.1));
  const zes = [0.2, 0.3, -0.2, -0.3, 0.1, -0.1, 0.4, -0.4]; 
  return { obj: 'none', open: 0, locked: false, ze: zes[Math.floor(Math.random() * zes.length)], size: sizes, grip: 0, reveal: false };
}
const sizeNow = () => S.obj === 'none' ? 0 : S.size[S.obj] + S.grip;
const minOpen = () => S.obj === 'none' ? 0 : sizeNow();
/* what a student reads at the instrument */
function read(R) {
  let m = Math.floor(R + 1e-9), n = Math.round((R - m) * 10);
  if (n === 10) { n = 0; m += 1; }
  return { msr: m, n };
}
const zeKey = z => { const r = Math.round(z * 10) / 10; return r > 0 ? ['pos', Math.round(r * 10)] : r < 0 ? ['neg', 10 - Math.round(-r * 10)] : ['none', 0]; };

const ap = $('#ap'), inst = $('#inst'), dg = $('#dg');
const setZoom = Lab.zoomView($('#zm'), 'inst', 900, 300);

function line(g, x1, y1, x2, y2, w, c) { return el('line', { x1, y1, x2, y2, stroke: c || '#0f172a', 'stroke-width': w || 1 }, g); }

function draw() {
  inst.innerHTML = '';
  const g = inst, xj = X0 + S.open * PX, xv0 = xj + S.ze * PX;
  // beam
  el('rect', { x: 40, y: 118, width: 890, height: 47, fill: 'url(#lgSteel)', stroke: '#475569' }, g);
  el('rect', { x: 40, y: 150, width: 890, height: 15, fill: 'rgba(255,255,255,.35)' }, g);
  el('rect', { x: 40, y: -40, width: 30, height: 205, fill: 'url(#lgSteelH)', stroke: '#475569' }, g); // fixed jaw
  el('text', { x: 55, y: 70, 'font-size': 11, fill: '#334155', transform: 'rotate(-90 55 70)', 'text-anchor': 'middle' }, g, 'FIXED JAW');
  // object
  if (S.obj !== 'none') {
    const s = sizeNow(), t = OBJ[S.obj][3], w = s * PX;
    if (t === 'circle') { el('circle', { cx: X0 + w / 2, cy: 62, r: w / 2, fill: 'url(#lgBrass)', stroke: '#7c4a03', 'stroke-width': 1.5 }, g); el('circle', { cx: X0 + w / 2, cy: 62, r: w / 2 * 0.35, fill: 'rgba(255,255,255,.15)' }, g); }
    else if (t === 'sphere') { el('circle', { cx: X0 + w / 2, cy: 62, r: w / 2, fill: 'url(#lgBall)', stroke: '#334155', 'stroke-width': 1.2 }, g); }
    else if (t === 'rod') { el('rect', { x: X0, y: 38, width: w, height: 48, rx: 3, fill: 'url(#lgBrass)', stroke: '#7c4a03' }, g); }
    else { el('rect', { x: X0, y: 20, width: w, height: 84, fill: '#c7a46a', stroke: '#6b4a1d', 'stroke-width': 1.5 }, g); el('path', { d: `M${X0} 20 l10 -8 h${w} l-10 8 M${X0 + w} 20 l10 -8 v84 l-10 8`, fill: '#e2c48e', stroke: '#6b4a1d' }, g); }
  }
  // main scale
  for (let m = 0; m <= 110; m++) {
    const x = X0 + m * PX, len = m % 10 === 0 ? 22 : m % 5 === 0 ? 15 : 9;
    line(g, x, 165, x, 165 - len, m % 10 === 0 ? 1.6 : 1);
    /* numerals drawn later, on top of the jaws */
  }
  el('text', { x: 925, y: 140, 'font-size': 12, fill: '#334155', 'text-anchor': 'end' }, g, 'cm');
  el('text', { x: 925, y: 156, 'font-size': 10, fill: '#334155', 'text-anchor': 'end' }, g, '1 division = 1 mm');
  // depth rod strip
  if (xj + 250 < 910) el('rect', { x: xj + 250, y: 205, width: 910 - xj - 250, height: 7, fill: 'url(#lgSteel)', stroke: '#64748b' }, g);
  // slider
  const sl = el('g', { id: 'slider' }, g);
  el('rect', { x: xj, y: 165, width: 250, height: 72, rx: 6, fill: 'url(#lgChrome)', stroke: '#334155' }, sl);
  el('rect', { x: xj, y: -40, width: 30, height: 205, fill: 'url(#lgSteelH)', stroke: '#475569' }, sl); // movable jaw
  el('text', { x: xj + 15, y: 70, 'font-size': 11, fill: '#334155', transform: `rotate(-90 ${xj + 15} 70)`, 'text-anchor': 'middle' }, sl, 'MOVABLE JAW');
  // vernier plate
  el('rect', { x: xj - 6, y: 165, width: 100, height: 48, fill: '#f8fafc', stroke: '#475569' }, sl);
  const v = read(S.open + S.ze);
  for (let k = 0; k <= 10; k++) {
    const x = xv0 + 0.9 * k * PX, len = k % 5 === 0 ? 20 : 14;
    line(sl, x, 165, x, 165 + len, k % 5 === 0 ? 1.6 : 1);
    if (k % 2 === 0) el('text', { x, y: 165 + 31, 'text-anchor': 'middle', 'font-size': 8.5, 'font-weight': k % 5 === 0 ? 700 : 400, fill: '#0f172a' }, sl, k);
  }
  el('text', { x: xj + 46, y: 207, 'text-anchor': 'middle', 'font-size': 8.5, fill: '#475569' }, sl, '10 div = 9 mm');
  if ($('#hl').checked && !document.body.classList.contains('indep')) {
    const x = xv0 + 0.9 * v.n * PX;
    el('path', { d: `M${x} 214 l-6 10 h12z`, fill: '#16a34a', stroke: '#14532d' }, sl);
  }
  // thumb wheel and lock
  el('circle', { cx: xj + 150, cy: 238, r: 24, fill: 'url(#lgKnob)', stroke: '#334155' }, sl);
  for (let a = 0; a < 360; a += 20) { const r = a * Math.PI / 180; line(sl, xj + 150 + 16 * Math.cos(r), 238 + 16 * Math.sin(r), xj + 150 + 24 * Math.cos(r), 238 + 24 * Math.sin(r), 1.4, '#334155'); }

  const lk = el('g', { id: 'lockknob', style: 'cursor:pointer' }, sl);
  el('circle', { cx: xj + 205, cy: 200, r: 14, fill: S.locked ? 'url(#lgRedK)' : 'url(#lgKnob)', stroke: '#334155', 'stroke-width': 2 }, lk);
  el('rect', { x: xj + 205 - 10, y: 198, width: 20, height: 4, fill: '#1e293b', transform: `rotate(${S.locked ? 90 : 20} ${xj + 205} 200)` }, lk);
  el('text', { x: xj + 205, y: 226, 'text-anchor': 'middle', 'font-size': 9, fill: '#e2e8f0' }, sl, S.locked ? 'LOCKED' : 'LOCK');
  // drag handler
  sl.style.cursor = S.locked ? 'not-allowed' : 'grab'; sl.style.touchAction = 'none';
  lk.addEventListener('pointerdown', e => { e.stopPropagation(); $('#lock').checked = !S.locked; S.locked = !S.locked; refresh(); });
  for (let m = 0; m <= 110; m += 10) el('text', { x: X0 + m * PX, y: 138, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#0f172a', stroke: '#f8fafc', 'stroke-width': 3, 'paint-order': 'stroke' }, g, m / 10);
  // dimension labels
  el('text', { x: 60, y: 118, 'font-size': 11, fill: '#334155' }, g, '');
  // diagram + zoom
  setZoom(xv0 + 36, 163, +$('#zoom').value);
}

/* drag the slider; the listener is attached once on the svg and re-used after each redraw */
let dragOff = null;
ap.addEventListener('pointerdown', e => {
  if (!e.target.closest || !e.target.closest('#slider') || S.locked) return;
  const p = Lab.svgPoint(ap, e); dragOff = (p.x - X0) / PX - S.open; ap.setPointerCapture(e.pointerId);
});
ap.addEventListener('pointermove', e => { if (dragOff === null) return; const p = Lab.svgPoint(ap, e); setOpen((p.x - X0) / PX - dragOff); });
ap.addEventListener('pointerup', () => { dragOff = null; });
ap.addEventListener('pointercancel', () => { dragOff = null; });

function setOpen(v) {
  if (S.locked) return;
  v = Math.round(v / 0.05) * 0.05;
  S.open = Math.min(80, Math.max(minOpen(), v));
  S.open = +S.open.toFixed(3);
  $('#jaw').value = S.open; refresh();
}

/* diagram: simplified labelled caliper, same state */
function drawDiagram() {
  dg.innerHTML = '';
  const g = el('g', {}, dg), k = 3.1, x0 = 70, xj = x0 + S.open * k;
  const ink = '#334155';
  el('rect', { x: 40, y: 150, width: 460, height: 26, fill: '#eef2f7', stroke: ink, 'stroke-width': 1.6 }, g);
  for (let m = 0; m <= 110; m += 1) { const x = x0 + m * k; if (x > 495) break; line(g, x, 150, x, 150 + (m % 10 === 0 ? 11 : m % 5 === 0 ? 8 : 5), 1, ink); }
  el('rect', { x: 40, y: 70, width: 30, height: 106, fill: '#cbd5e1', stroke: ink, 'stroke-width': 1.6 }, g);
  el('rect', { x: xj, y: 70, width: 22, height: 106, fill: '#cbd5e1', stroke: ink, 'stroke-width': 1.6 }, g);
  el('rect', { x: xj, y: 176, width: 125, height: 30, fill: '#dbeafe', stroke: '#1d4ed8', 'stroke-width': 1.8 }, g);
  for (let q = 0; q <= 10; q++) line(g, xj + 3 + q * 2.8, 176, xj + 3 + q * 2.8, 176 + 8, 1, '#1d4ed8');
  if (S.obj !== 'none') {
    const s = sizeNow(), t = OBJ[S.obj][3], w = s * k;
    if (t === 'circle' || t === 'sphere') el('circle', { cx: x0 + w / 2, cy: 112, r: w / 2, fill: '#fde68a', stroke: '#92610f', 'stroke-width': 1.6 }, g);
    else el('rect', { x: x0, y: 98, width: w, height: 48, fill: '#fde68a', stroke: '#92610f', 'stroke-width': 1.6 }, g);
  }
  // dimension arrow
  const dy = 30; line(g, x0, dy, xj, dy, 1.6, '#b91c1c'); line(g, x0, dy - 6, x0, dy + 6, 1.6, '#b91c1c'); line(g, xj, dy - 6, xj, dy + 6, 1.6, '#b91c1c');
  el('text', { x: (x0 + xj) / 2, y: dy - 8, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#b91c1c' }, g, S.obj === 'none' ? 'jaw gap' : 'size to measure');
  // callouts
  const lab = (x, y, tx, ty, t, anchor) => { line(g, x, y, tx, ty, 1, '#64748b'); el('text', { x: tx + (anchor === 'end' ? -4 : 4), y: ty + 4, 'font-size': 11.5, fill: '#0f172a', 'text-anchor': anchor || 'start' }, g, t); };
  lab(50, 100, 20, 60, 'Fixed jaw', 'start');
  lab(xj + 11, 100, xj + 46, 70, 'Movable jaw');
  lab(440, 160, 440, 125, 'Main scale', 'middle');
  lab(xj + 60, 196, xj + 70, 236, 'Vernier scale', 'middle');
  lab(xj + 105, 200, xj + 120, 262, 'Locking screw', 'middle');
  lab(470, 176, 450, 215, 'Depth rod', 'middle');
  el('text', { x: 260, y: 290, 'text-anchor': 'middle', 'font-size': 12.5, fill: '#5b6b82' }, g, 'Reading = MSR + n × LC     Corrected = reading − ZE');
}

/* ---------- tables ---------- */
const zeOf = r => { const n0 = zt.num(r, 'n0'); if (!isFinite(n0)) return NaN; const s = r.v.side; return s === 'pos' ? n0 * LC : s === 'neg' ? -(10 - n0) * LC : 0; };
const zt = new Lab.Table($('#zt'), [
  { k: 'n0', h: 'Coinciding VSD n₀', kind: 'in', step: 1 },
  { k: 'side', h: 'Vernier zero lies', kind: 'sel', opts: [['pos', 'to the right of main zero (+)'], ['neg', 'to the left of main zero (−)'], ['none', 'exactly on main zero']] },
  { k: 'ze', h: 'Zero error ZE (mm)', kind: 'calc', fn: r => { const z = zeOf(r); return isFinite(z) ? (z >= 0 ? '+' : '−') + Math.abs(z).toFixed(1) : '—'; } },
  { k: 'zc', h: 'Zero correction (mm)', kind: 'calc', fn: r => { const z = zeOf(r); return isFinite(z) ? (z === 0 ? '0.0' : (z > 0 ? '−' : '+') + Math.abs(z).toFixed(1)) : '—'; } },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const n0 = zt.num(r, 'n0'); if (!isFinite(n0)) return '—'; const [sd, n] = zeKey(r.snap.ze); return (sd === r.v.side && n === n0) ? L_ok : L_bad + ` <small>instrument: ${sd === 'none' ? 'no error' : sd === 'pos' ? 'right' : 'left'}, n₀ = ${n}</small>`; } },
], { onChange: calcAll, empty: 'No zero error reading yet. Close the jaws with no object and press "Record measurement".' });
const L_ok = Lab.ok, L_bad = Lab.bad;
const ZE = () => { const z = zt.rows.map(zeOf).filter(isFinite); return z.length ? Lab.mean(z) : NaN; };
const obsOf = r => { const m = mt.num(r, 'msr'), n = mt.num(r, 'vsd'); return isFinite(m) && isFinite(n) ? m + n * LC : NaN; };
const mt = new Lab.Table($('#mt'), [
  { k: 'obj', h: 'Dimension measured', kind: 'pre' },
  { k: 'msr', h: 'MSR (mm)', kind: 'in', step: 1 },
  { k: 'vsd', h: 'Coinciding VSD n', kind: 'in', step: 1 },
  { k: 'vsr', h: 'VSR = n × LC (mm)', kind: 'calc', fn: r => { const n = mt.num(r, 'vsd'); return isFinite(n) ? (n * LC).toFixed(1) : '—'; } },
  { k: 'obs', h: 'Observed = MSR + VSR (mm)', kind: 'calc', fn: r => { const o = obsOf(r); return isFinite(o) ? o.toFixed(1) : '—'; } },
  { k: 'cor', h: 'Corrected = observed − ZE (mm)', kind: 'calc', fn: r => { const o = obsOf(r), z = ZE(); return isFinite(o) && isFinite(z) ? (o - z).toFixed(1) : (isFinite(o) ? 'needs ZE' : '—'); } },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const m = mt.num(r, 'msr'), n = mt.num(r, 'vsd'); if (!isFinite(m) || !isFinite(n)) return '—'; return (m === r.snap.msr && n === r.snap.n) ? L_ok : L_bad + ` <small>instrument: MSR ${r.snap.msr}, n = ${r.snap.n}</small>`; } },
], { onChange: calcAll, empty: 'No measurements yet. Choose an object, close the jaws on it and press "Record measurement".' });

function groups() {
  const g = {};
  mt.rows.forEach(r => { const o = obsOf(r), z = ZE(); if (!isFinite(o) || !isFinite(z)) return; (g[r.v.obj] = g[r.v.obj] || { key: r.snap.key, v: [] }).v.push(o - z); });
  return g;
}
function calcAll() {
  const z = ZE(), g = groups(), c = $('#calc');
  let h = `<div class="eq"><small>Least count</small>LC = 1 MSD − 1 VSD = 1 mm − 0.9 mm = <b>0.1 mm = 0.01 cm</b></div>`;
  h += `<div class="eq"><small>Mean zero error (${zt.rows.length} reading${zt.rows.length === 1 ? '' : 's'})</small>${isFinite(z) ? 'ZE = <b>' + (z >= 0 ? '+' : '−') + Math.abs(z).toFixed(2) + ' mm</b>, zero correction = ' + (z > 0 ? '−' : '+') + Math.abs(z).toFixed(2) + ' mm' : 'Record the zero error first.'}</div>`;
  const means = {};
  Object.keys(g).forEach(name => {
    const m = Lab.mean(g[name].v); means[g[name].key] = m;
    let t = `${name}: mean corrected = <b>${m.toFixed(2)} mm = ${(m / 10).toFixed(3)} cm</b> (${g[name].v.length} reading${g[name].v.length > 1 ? 's' : ''})`;
    if (S.reveal) { const tr = S.size[g[name].key]; t += `<br><small>Actual size ${tr.toFixed(1)} mm, difference ${(m - tr).toFixed(2)} mm</small>`; }
    h += `<div class="eq"><small>Mean value</small>${t}</div>`;
  });
  if (means.rod_d !== undefined && means.rod_l !== undefined) { const V = Math.PI * (means.rod_d / 10) ** 2 * (means.rod_l / 10) / 4; h += `<div class="eq"><small>Volume of rod</small>V = π d² l / 4 = <b>${V.toFixed(2)} cm³</b></div>`; }
  if (means.sph_d !== undefined) { const V = Math.PI * (means.sph_d / 10) ** 3 / 6; h += `<div class="eq"><small>Volume of sphere</small>V = π d³ / 6 = <b>${V.toFixed(2)} cm³</b></div>`; }
  if (means.blk_l !== undefined && means.blk_b !== undefined && means.blk_t !== undefined) { const V = means.blk_l * means.blk_b * means.blk_t / 1000; h += `<div class="eq"><small>Volume of block</small>V = l × b × t = <b>${V.toFixed(2)} cm³</b></div>`; }
  c.innerHTML = h;
  // result and summary
  const keys = Object.keys(g);
  const res = $('#res');
  if (!isFinite(z) || !keys.length) res.textContent = 'Record the zero error and at least one measurement. Your results appear here.';
  else res.innerHTML = `Least count of the vernier caliper = <b>0.01 cm</b>. Zero error = <b>${(z >= 0 ? '+' : '−') + (Math.abs(z) / 10).toFixed(3)} cm</b> (zero correction ${(z > 0 ? '−' : '+') + (Math.abs(z) / 10).toFixed(3)} cm).<ul>` + keys.map(n => `<li>${n} = <b>${(Lab.mean(g[n].v) / 10).toFixed(2)} cm</b> (mean of ${g[n].v.length})</li>`).join('') + '</ul>';
  const low = keys.filter(n => g[n].v.length < 3);
  $('#sum').innerHTML = `<ul><li>Zero error readings: <b>${zt.rows.length}</b> ${zt.rows.length ? '' : '(not yet taken)'}</li><li>Measurements entered: <b>${mt.rows.length}</b> across <b>${keys.length}</b> dimension(s)</li>${keys.length ? `<li>Dimensions with fewer than three readings: ${low.length ? low.join(', ') : 'none'}</li>` : ''}</ul>` + (keys.length && isFinite(z) ? `<p>Final corrected values: ` + keys.map(n => `${n} = ${(Lab.mean(g[n].v) / 10).toFixed(2)} cm`).join('; ') + '.</p>' : '<p>Your final values will be summarised here once readings are entered.</p>');
  hint();
}
function hint() {
  let t;
  if (!zt.rows.length) t = 'Select <b>None</b>, press <b>Close jaws</b> and look at the magnified view. Press <b>Record measurement</b> to log the zero error, then type n₀ and the side.';
  else if (!mt.rows.length) t = 'Select an object, open the jaws a little, then close them gently until they touch it. Press <b>Record measurement</b>.';
  else if (mt.rows.some(r => !isFinite(mt.num(r, 'msr')) || !isFinite(mt.num(r, 'vsd')))) t = 'Type the MSR and the coinciding vernier division n into the yellow cells of the last row.';
  else { const g = groups(), low = Object.keys(g).filter(n => g[n].v.length < 3); t = low.length ? `Take at least three readings of <b>${low[0]}</b>: press <b>Grip object at a new place</b>, close the jaws and record again.` : 'Good. Try another dimension, or read the mean values and the result below.'; }
  Lab.hint(t);
}

function refresh() {
  $('#jawo').textContent = ''; $('#zo').textContent = (+$('#zoom').value).toFixed(1) + '×';
  $('#jaw').disabled = S.locked; $('#jaw').value = S.open;
  draw(); drawDiagram(); zt.refresh(); mt.refresh();
}
function rec() {
  if (S.obj === 'none') {
    if (S.open > 0.0001) { toast($('#toast'), 'Close the jaws completely (use "Close jaws") to find the zero error.'); return; }
    const v = read(S.ze); zt.add({ snap: { ze: S.ze, msr: v.msr, n: v.n }, v: { n0: '' } }); return;
  }
  if (Math.abs(S.open - sizeNow()) > 1e-6) { toast($('#toast'), 'Close the jaws gently until they touch the object, then record.'); return; }
  const v = read(S.open + S.ze);
  mt.add({ snap: { key: S.obj, msr: v.msr, n: v.n }, v: { obj: OBJ[S.obj][0], msr: '', vsd: '' } });
}
function init() {
  S = fresh();
  const sel = $('#objSel'); sel.innerHTML = '<option value="none">None (find zero error)</option>' + Object.keys(OBJ).map(k => `<option value="${k}">${OBJ[k][0]}</option>`).join('');
  sel.value = 'none'; $('#jaw').value = 0; $('#lock').checked = false; $('#hl').checked = false;
  zt.clear(); mt.clear(); refresh(); calcAll();
}
$('#objSel').onchange = e => { S.obj = e.target.value; S.grip = 0; if (S.open < minOpen() + 0.01) { S.open = Math.min(80, minOpen() + 8); } $('#jaw').value = S.open; refresh(); };
$('#jaw').oninput = e => setOpen(+e.target.value);
document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => setOpen(S.open + +b.dataset.mv));
$('#close').onclick = () => { if (!S.locked) setOpen(0); };
$('#zoom').oninput = refresh;
$('#lock').onchange = e => { S.locked = e.target.checked; refresh(); };
$('#hl').onchange = refresh;
$('#rec').onclick = rec;
$('#regrip').onclick = () => { if (S.obj === 'none') { toast($('#toast'), 'Choose an object first.'); return; } const o = [-0.1, 0, 0.1, 0, 0.1, -0.1][Math.floor(Math.random() * 6)]; S.grip = o; if (S.open < minOpen()) S.open = minOpen(); refresh(); toast($('#toast'), 'Object re-gripped at a different place. Open and close the jaws again.'); };
$('#reveal').onclick = () => { S.reveal = !S.reveal; $('#reveal').textContent = S.reveal ? 'Hide true sizes' : 'Reveal true sizes'; calcAll(); };
$('#reset').onclick = () => { $('#reveal').textContent = 'Reveal true sizes'; init(); };
init();
Lab.initMode(refresh);
initQuiz($('#qz'), [
  { q: 'A vernier caliper has 1 MSD = 1 mm and 10 VSD = 9 mm. Its least count is…', o: ['0.01 mm', '0.1 mm', '0.9 mm', '1 mm'], a: 1, e: 'LC = 1 MSD − 1 VSD = 1 mm − 0.9 mm = 0.1 mm.' },
  { q: 'With the jaws closed, the vernier zero lies to the right of the main zero and the 4th vernier division coincides. The zero error and correction are…', o: ['ZE = −0.4 mm, correction +0.4 mm', 'ZE = +0.4 mm, correction −0.4 mm', 'ZE = +0.6 mm, correction −0.6 mm', 'ZE = 0.4 mm, correction +0.4 mm'], a: 1, e: 'Zero to the right is a positive error: ZE = +n₀ × LC = +4 × 0.1 = +0.4 mm. The correction is subtracted.' },
  { q: 'With the jaws closed, the vernier zero lies to the left of the main zero and the 7th division coincides (LC = 0.1 mm). The zero error is…', o: ['+0.7 mm', '−0.7 mm', '+0.3 mm', '−0.3 mm'], a: 3, e: 'Zero error = −(10 − n₀) × LC = −(10 − 7) × 0.1 = −0.3 mm. The correction (+0.3 mm) is added to the observed reading.' },
  { q: 'MSR = 14 mm, coinciding VSD = 6, LC = 0.1 mm, ZE = −0.2 mm. The corrected reading is…', o: ['14.4 mm', '14.6 mm', '14.8 mm', '14.2 mm'], a: 2, e: 'Observed = 14 + 6 × 0.1 = 14.6 mm. Corrected = observed − ZE = 14.6 − (−0.2) = 14.8 mm.' },
  { q: 'Which statement about reading a vernier caliper is correct?', o: ['Read the vernier division that is farthest from any main scale line.', 'Read the vernier division that lines up exactly with a main scale line.', 'Always read the 5th vernier division.', 'The vernier scale is never needed for objects thicker than 1 cm.'], a: 1, e: 'The fractional part is n × LC, where n is the vernier line that coincides with a main scale line.' }
]);
Lab.numq($('#nq'), [
  { q: 'A vernier caliper has 20 vernier divisions equal to 19 mm (1 MSD = 1 mm). Find its least count.', unit: 'mm', ans: 0.05, tol: 0.001, sol: 'LC = 1 MSD / n = 1 mm / 20 = 0.05 mm.' },
  { q: 'MSR = 24 mm, the 7th vernier division coincides, LC = 0.1 mm and the zero error is +0.3 mm. Find the corrected length.', unit: 'mm', ans: 24.4, tol: 0.002, sol: 'Observed = 24 + 7 × 0.1 = 24.7 mm. Corrected = 24.7 − 0.3 = 24.4 mm.' },
  { q: 'The mean corrected diameter of a rod is 1.24 cm and its length is 4.50 cm. Find its volume.', unit: 'cm³', ans: 5.434, tol: 0.01, sol: 'V = π d² l / 4 = π × 1.24² × 4.50 / 4 = 5.43 cm³.' }
]);
