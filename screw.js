/* Experiment 2: micrometer screw gauge. Pitch 0.5 mm, 50 circular divisions, LC 0.01 mm.
   State: spindle gap s (true gap between anvil and spindle faces, mm) and hidden zero error ze.
   Reading R = s + ze. The thimble edge is drawn at R on the sleeve scale and the circular scale is drawn
   rotated by R / 0.01 divisions, so everything the student reads comes from this geometry. */
Lab.defs();
const PXM = 12, XA = 70, XB = 395, XZ0 = 430, AX = 70, LC = 0.01, PITCH = 0.5;
const OBJ = { wire: ['Thin wire: diameter', 0.30, 0.90], rod: ['Small cylinder: diameter', 3, 9], ball: ['Ball bearing: diameter', 5, 12] };
let S;
function fresh() {
  const size = {}; Object.keys(OBJ).forEach(k => size[k] = Lab.rnd(OBJ[k][1], OBJ[k][2], 0.01));
  const zes = [0.03, 0.05, 0.02, -0.03, -0.04, -0.02, 0.04, -0.05];
  return { obj: 'none', s: 0, locked: false, ze: zes[Math.floor(Math.random() * zes.length)], size, grip: 0, reveal: false };
}
const sizeNow = () => S.obj === 'none' ? 0 : +(S.size[S.obj] + S.grip).toFixed(2);
function read(R) {
  let m = Math.floor(R / PITCH + 1e-9) * PITCH, c = Math.round((R - m) / LC);
  if (c >= 50) { c = 0; m += PITCH; }
  return { msr: +m.toFixed(1), c };
}
const zeKey = z => { const r = Math.round(z / LC); return r > 0 ? ['pos', r] : r < 0 ? ['neg', 50 + r] : ['none', 0]; };
const ap = $('#ap'), inst = $('#inst'), dg = $('#dg');
const setZoom = Lab.zoomView($('#zm'), 'inst', 900, 300);
const ln = (g, x1, y1, x2, y2, w, c) => el('line', { x1, y1, x2, y2, stroke: c || '#0f172a', 'stroke-width': w || 1 }, g);

function draw() {
  inst.innerHTML = '';
  const g = inst, R = S.s + S.ze, xS = XA + S.s * PXM, xT = XZ0 + S.s * PXM, zero = XZ0 - S.ze * PXM;
  // frame (C shape)
  el('path', { d: `M0,-40 H40 V140 H${XB + 10} V180 H0 Z`, fill: 'url(#lgChrome)', stroke: '#334155', 'stroke-width': 1.5 }, g);
  el('rect', { x: 0, y: -40, width: 40, height: 220, fill: 'rgba(15,23,42,.12)' }, g);
  el('text', { x: 20, y: 70, 'text-anchor': 'middle', 'font-size': 11, fill: '#0f172a', transform: 'rotate(-90 20 70)', 'font-weight': 700 }, g, 'FRAME  0–25 mm');
  // anvil
  el('rect', { x: 40, y: AX - 20, width: XA - 40, height: 40, fill: 'url(#lgChrome)', stroke: '#334155' }, g);
  // spindle (visible part)
  el('rect', { x: xS, y: AX - 20, width: XB - xS + 20, height: 40, fill: 'url(#lgChrome)', stroke: '#334155' }, g);
  ln(g, xS, AX - 20, xS, AX + 20, 1, '#475569');
  // object
  if (S.obj !== 'none') {
    const d = sizeNow(), w = d * PXM;
    if (S.obj === 'ball') el('circle', { cx: XA + w / 2, cy: AX, r: w / 2, fill: 'url(#lgBall)', stroke: '#334155' }, g);
    else el('circle', { cx: XA + w / 2, cy: AX, r: Math.max(w / 2, 2.2), fill: S.obj === 'wire' ? 'url(#lgBrass)' : 'url(#lgBrass)', stroke: '#7c4a03', 'stroke-width': 1 }, g);
  }
  // barrel (sleeve)
  el('rect', { x: XB, y: AX - 38, width: XZ0 + 25 * PXM + 40 - XB, height: 76, fill: 'url(#lgChrome)', stroke: '#334155', 'stroke-width': 1.4 }, g);
  el('rect', { x: XB, y: AX - 38, width: XZ0 + 25 * PXM + 40 - XB, height: 76, fill: 'rgba(255,255,255,.35)' }, g);
  ln(g, XB + 4, AX, XZ0 + 25 * PXM + 36, AX, 1.8, '#0f172a');
  for (let k = 0; k <= 50; k++) {
    const m = k * 0.5, x = zero + m * PXM;
    if (k % 2 === 0) { ln(g, x, AX, x, AX - (m % 5 === 0 ? 24 : 15), m % 5 === 0 ? 1.8 : 1.2); if (m % 5 === 0) el('text', { x, y: AX - 28, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#0f172a' }, g, m); }
    else ln(g, x, AX, x, AX + 15, 1.2);
  }
  // lock lever
  const lk = el('g', { id: 'lockknob', style: 'cursor:pointer' }, g);
  el('rect', { x: XB - 8, y: AX + 38, width: 26, height: 30, fill: '#334155' }, lk);
  el('rect', { x: XB - 4, y: AX + 66, width: 56, height: 12, rx: 6, fill: S.locked ? '#dc2626' : '#64748b', stroke: '#0f172a', transform: `rotate(${S.locked ? 0 : 35} ${XB + 6} ${AX + 72})` }, lk);
  el('text', { x: XB + 30, y: AX + 102, 'text-anchor': 'middle', 'font-size': 10, fill: '#0f172a' }, g, S.locked ? 'LOCKED' : 'LOCK');
  lk.addEventListener('pointerdown', e => { e.stopPropagation(); S.locked = !S.locked; $('#lock').checked = S.locked; refresh(); });
  // thimble
  const th = el('g', { id: 'thimble' }, g);
  el('rect', { x: xT, y: AX - 44, width: 200, height: 88, rx: 6, fill: 'url(#lgChrome)', stroke: '#334155', 'stroke-width': 1.4 }, th);
  for (let i = 0; i < 14; i++) ln(th, xT + 60 + i * 9, AX - 43, xT + 60 + i * 9, AX + 43, 1, 'rgba(15,23,42,.35)');
  // circular scale: 50 divisions on the cylinder, division k at angle (k - cFrac) * 7.2 deg from the index line
  const cFrac = (R / LC) % 50, rad = 44;
  el('rect', { x: xT, y: AX - 44, width: 46, height: 88, fill: '#f1f5f9', opacity: .92 }, th);
  for (let kk = -30; kk <= 80; kk++) {
    const kd = Math.floor(cFrac) + kk, off = kd - cFrac, phi = off * 2 * Math.PI / 50;
    if (Math.abs(phi) >= Math.PI / 2 - 0.05) continue;
    const y = AX + rad * Math.sin(phi), kmod = ((kd % 50) + 50) % 50, big = kmod % 5 === 0;
    ln(th, xT, y, xT + (big ? 24 : 15), y, big ? 1.6 : 1, '#0f172a');
    if (big) el('text', { x: xT + 28, y: y + 4, 'font-size': 11 * Math.max(0.55, Math.cos(phi)), 'font-weight': 700, fill: '#0f172a' }, th, kmod);
  }
  el('rect', { x: xT, y: AX - 44, width: 46, height: 88, fill: 'url(#lgShade)', pointerEvents: 'none' }, th);
  // thimble edge line
  ln(th, xT, AX - 44, xT, AX + 44, 2, '#0f172a');
  // ratchet
  const rt = el('g', { id: 'ratchetg', style: 'cursor:pointer' }, g);
  el('rect', { x: xT + 200, y: AX - 32, width: 70, height: 64, rx: 10, fill: 'url(#lgKnob)', stroke: '#334155' }, rt);
  for (let i = 0; i < 6; i++) ln(rt, xT + 212 + i * 10, AX - 30, xT + 212 + i * 10, AX + 30, 1.4, '#334155');
  rt.addEventListener('pointerdown', e => { e.stopPropagation(); setS(sizeNow()); });
  el('text', { x: xT + 235, y: AX + 52, 'text-anchor': 'middle', 'font-size': 9, fill: '#334155' }, g, 'RATCHET (click)');
  if ($('#hl').checked && !document.body.classList.contains('indep')) {
    el('path', { d: `M${xT - 14} ${AX} l-10 -6 v12z`, fill: '#16a34a', stroke: '#14532d' }, g);
  }
  // thimble drag
  th.style.cursor = S.locked ? 'not-allowed' : 'ns-resize'; th.style.touchAction = 'none';
  setZoom(xT + 20, AX, +$('#zoom').value);
}
let dragY = null, dragS = 0;
ap.addEventListener('pointerdown', e => { if (!e.target.closest('#thimble') || S.locked) return; dragY = Lab.svgPoint(ap, e).y; dragS = S.s; ap.setPointerCapture(e.pointerId); });
ap.addEventListener('pointermove', e => { if (dragY === null) return; const y = Lab.svgPoint(ap, e).y; setS(dragS + (dragY - y) / (44 * 2 * Math.PI / 50) * LC); });
ap.addEventListener('pointerup', () => dragY = null); ap.addEventListener('pointercancel', () => dragY = null);

function setS(v, force) {
  if (S.locked && !force) return;
  v = Math.round(v / LC) * LC;
  S.s = +Math.min(25, Math.max(sizeNow(), v)).toFixed(2);
  syncSliders(); refresh();
}
function syncSliders() { const cs = Math.floor(S.s / PITCH + 1e-9) * PITCH; $('#cs').value = cs; $('#fs').value = +(S.s - cs).toFixed(2); }

function drawDiagram() {
  dg.innerHTML = '';
  const g = el('g', {}, dg), ink = '#334155', k = 6;
  el('path', { d: 'M30,60 H55 V210 H260 V240 H30 Z', fill: '#cbd5e1', stroke: ink, 'stroke-width': 1.6 }, g);
  el('rect', { x: 55, y: 125, width: 25, height: 24, fill: '#e2e8f0', stroke: ink, 'stroke-width': 1.6 }, g);
  const xs = 80 + S.s * 3.2 * 0.0 + Math.min(S.s, 10) * k; 
  el('rect', { x: xs, y: 125, width: 260 - xs + 10, height: 24, fill: '#e2e8f0', stroke: ink, 'stroke-width': 1.6 }, g);
  if (S.obj !== 'none') { const w = Math.max(Math.min(S.s, 10) * k, 3); el('circle', { cx: 80 + w / 2, cy: 137, r: w / 2, fill: '#fde68a', stroke: '#92610f', 'stroke-width': 1.6 }, g); }
  el('rect', { x: 262, y: 108, width: 150, height: 58, fill: '#e2e8f0', stroke: ink, 'stroke-width': 1.6 }, g);
  el('rect', { x: 330, y: 98, width: 130, height: 78, rx: 5, fill: '#dbeafe', stroke: '#1d4ed8', 'stroke-width': 1.8 }, g);
  for (let i = 0; i < 9; i++) ln(g, 333 + i * 3, 98, 333 + i * 3, 176, 1, '#1d4ed8');
  el('rect', { x: 460, y: 112, width: 40, height: 50, rx: 8, fill: '#cbd5e1', stroke: ink, 'stroke-width': 1.6 }, g);
  ln(g, 262, 137, 330, 137, 1.4, '#0f172a');
  for (let i = 0; i < 12; i++) ln(g, 270 + i * 5, 137, 270 + i * 5, 137 - (i % 2 ? 6 : 10), 1, ink);
  el('rect', { x: 262, y: 166, width: 26, height: 22, fill: '#64748b' }, g);
  const lab = (x, y, tx, ty, t, a) => { ln(g, x, y, tx, ty, 1, '#64748b'); el('text', { x: tx, y: ty + (ty < y ? -4 : 12), 'font-size': 11.5, fill: '#0f172a', 'text-anchor': a || 'middle' }, g, t); };
  lab(42, 100, 60, 40, 'Frame'); lab(68, 130, 80, 78, 'Anvil'); lab(xs + 20, 130, xs + 40, 84, 'Spindle');
  lab(300, 108, 300, 70, 'Sleeve (main scale)'); lab(395, 98, 400, 60, 'Thimble (circular scale)'); lab(480, 112, 470, 80, 'Ratchet');
  lab(275, 188, 250, 262, 'Locking lever');
  el('text', { x: 260, y: 290, 'text-anchor': 'middle', 'font-size': 12.5, fill: '#5b6b82' }, g, 'Reading = MSR + CSR × LC     Corrected = reading − ZE');
}

/* ---------- tables ---------- */
let zt, mt, pt;
const zeOf = r => { const n0 = zt.num(r, 'n0'); if (!isFinite(n0)) return NaN; return r.v.side === 'pos' ? n0 * LC : r.v.side === 'neg' ? -(50 - n0) * LC : 0; };
const f2 = z => (z >= 0 ? '+' : '−') + Math.abs(z).toFixed(2);
zt = new Lab.Table($('#zt'), [
  { k: 'n0', h: 'Circular division at index n₀', kind: 'in', step: 1 },
  { k: 'side', h: 'Circular zero is', kind: 'sel', opts: [['pos', 'below the index line (+)'], ['neg', 'above the index line (−)'], ['none', 'exactly on the index line']] },
  { k: 'ze', h: 'ZE (mm)', kind: 'calc', fn: r => { const z = zeOf(r); return isFinite(z) ? f2(z) : '—'; } },
  { k: 'zc', h: 'Zero correction (mm)', kind: 'calc', fn: r => { const z = zeOf(r); return isFinite(z) ? (z === 0 ? '0.00' : f2(-z)) : '—'; } },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const n0 = zt.num(r, 'n0'); if (!isFinite(n0)) return '—'; const [sd, n] = zeKey(r.snap.ze); return (sd === r.v.side && n === n0) ? Lab.ok : Lab.bad + ` <small>instrument: ${sd === 'none' ? 'no error' : sd === 'pos' ? 'below' : 'above'}, n₀ = ${n}</small>`; } },
], { onChange: calcAll, empty: 'No zero error reading yet. Choose None, close with the ratchet and press "Record measurement".' });
const ZE = () => { const z = zt.rows.map(zeOf).filter(isFinite); return z.length ? Lab.mean(z) : NaN; };
const obsOf = r => { const m = mt.num(r, 'msr'), c = mt.num(r, 'csr'); return isFinite(m) && isFinite(c) ? m + c * LC : NaN; };
mt = new Lab.Table($('#mt'), [
  { k: 'obj', h: 'Object', kind: 'pre' },
  { k: 'msr', h: 'MSR (mm)', kind: 'in', step: 0.5 },
  { k: 'csr', h: 'CSR (div)', kind: 'in', step: 1 },
  { k: 'cv', h: 'CSR × LC (mm)', kind: 'calc', fn: r => { const c = mt.num(r, 'csr'); return isFinite(c) ? (c * LC).toFixed(2) : '—'; } },
  { k: 'obs', h: 'Observed = MSR + CSR × LC (mm)', kind: 'calc', fn: r => { const o = obsOf(r); return isFinite(o) ? o.toFixed(2) : '—'; } },
  { k: 'cor', h: 'Corrected = observed − ZE (mm)', kind: 'calc', fn: r => { const o = obsOf(r), z = ZE(); return isFinite(o) && isFinite(z) ? (o - z).toFixed(2) : (isFinite(o) ? 'needs ZE' : '—'); } },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const m = mt.num(r, 'msr'), c = mt.num(r, 'csr'); if (!isFinite(m) || !isFinite(c)) return '—'; return (Math.abs(m - r.snap.msr) < 1e-6 && c === r.snap.c) ? Lab.ok : Lab.bad + ` <small>instrument: MSR ${r.snap.msr}, CSR ${r.snap.c}</small>`; } },
], { onChange: calcAll, empty: 'No measurements yet. Choose an object, close the gauge on it with the ratchet and press "Record measurement".' });
pt = new Lab.Table($('#pt'), [
  { k: 'n', h: 'Full turns N', kind: 'in', step: 1 },
  { k: 'd', h: 'Distance moved on sleeve (mm)', kind: 'in', step: 0.1 },
  { k: 'p', h: 'Pitch = distance / N (mm)', kind: 'calc', fn: r => { const n = pt.num(r, 'n'), d = pt.num(r, 'd'); return isFinite(n) && isFinite(d) && n > 0 ? (d / n).toFixed(3) : '—'; } },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const n = pt.num(r, 'n'), d = pt.num(r, 'd'); if (!isFinite(n) || !isFinite(d)) return '—'; return (n === r.snap.n && Math.abs(d - r.snap.d) < 0.06) ? Lab.ok : Lab.bad + ` <small>instrument: ${r.snap.n} turns, ${r.snap.d.toFixed(1)} mm</small>`; } },
], { onChange: calcAll, empty: 'No pitch test yet. Use "Turn thimble 4 full turns and log it" (Guided mode).' });
const pitchMean = () => { const p = pt.rows.map(r => { const n = pt.num(r, 'n'), d = pt.num(r, 'd'); return n > 0 && isFinite(d) ? d / n : NaN; }).filter(isFinite); return p.length ? Lab.mean(p) : NaN; };

function groups() {
  const g = {};
  mt.rows.forEach(r => { const o = obsOf(r), z = ZE(); if (!isFinite(o) || !isFinite(z)) return; (g[r.v.obj] = g[r.v.obj] || { key: r.snap.key, v: [] }).v.push(o - z); });
  return g;
}
function calcAll() {
  const z = ZE(), g = groups(), p = pitchMean(), c = $('#calc');
  let h = `<div class="eq"><small>Pitch</small>${isFinite(p) ? 'p = <b>' + p.toFixed(3) + ' mm</b>' : 'Log a pitch test (0.5 mm per turn).'}</div>`;
  h += `<div class="eq"><small>Least count</small>LC = pitch / 50 = ${isFinite(p) ? p.toFixed(3) : '0.5'} / 50 = <b>${((isFinite(p) ? p : 0.5) / 50).toFixed(4)} mm</b></div>`;
  h += `<div class="eq"><small>Mean zero error (${zt.rows.length} reading${zt.rows.length === 1 ? '' : 's'})</small>${isFinite(z) ? 'ZE = <b>' + f2(z) + ' mm</b>, zero correction ' + f2(-z) + ' mm' : 'Record the zero error first.'}</div>`;
  const means = {};
  Object.keys(g).forEach(name => {
    const m = Lab.mean(g[name].v), sd = Lab.sd(g[name].v); means[g[name].key] = m;
    let t = `${name}: mean corrected = <b>${m.toFixed(3)} mm</b> (${g[name].v.length} reading${g[name].v.length > 1 ? 's' : ''}, spread ±${sd.toFixed(3)} mm)`;
    if (S.reveal) { const tr = S.size[g[name].key]; t += `<br><small>Actual diameter ${tr.toFixed(2)} mm, difference ${(m - tr).toFixed(3)} mm</small>`; }
    h += `<div class="eq"><small>Mean value</small>${t}</div>`;
  });
  if (means.wire !== undefined) h += `<div class="eq"><small>Wire cross-section</small>A = π d² / 4 = <b>${(Math.PI * means.wire ** 2 / 4).toFixed(4)} mm²</b></div>`;
  if (means.ball !== undefined) h += `<div class="eq"><small>Ball volume</small>V = π d³ / 6 = <b>${(Math.PI * means.ball ** 3 / 6).toFixed(3)} mm³</b></div>`;
  c.innerHTML = h;
  const keys = Object.keys(g), res = $('#res');
  if (!isFinite(z) || !keys.length) res.textContent = 'Record the zero error and at least one measurement. Your results appear here.';
  else res.innerHTML = `Pitch = <b>${isFinite(p) ? p.toFixed(2) : '0.50 (not measured)'} mm</b>, least count = <b>0.01 mm</b>, zero error = <b>${f2(z)} mm</b> (correction ${f2(-z)} mm).<ul>` + keys.map(n => `<li>${n} = <b>${Lab.mean(g[n].v).toFixed(3)} mm</b> (mean of ${g[n].v.length})</li>`).join('') + '</ul>';
  const low = keys.filter(n => g[n].v.length < 3);
  $('#sum').innerHTML = `<ul><li>Pitch trials: <b>${pt.rows.length}</b></li><li>Zero error readings: <b>${zt.rows.length}</b></li><li>Measurements entered: <b>${mt.rows.length}</b> across <b>${keys.length}</b> object(s)</li>${keys.length ? `<li>Objects with fewer than three readings: ${low.length ? low.join(', ') : 'none'}</li>` : ''}</ul>` + (keys.length && isFinite(z) ? '<p>Final corrected values: ' + keys.map(n => `${n} = ${Lab.mean(g[n].v).toFixed(3)} mm`).join('; ') + '.</p>' : '<p>Your final values will be summarised here once readings are entered.</p>');
  hint();
}
function hint() {
  let t;
  if (!pt.rows.length) t = 'Optional: press <b>Turn thimble 4 full turns and log it</b>, read the distance on the sleeve and enter N and the distance to get the pitch.';
  else if (!zt.rows.length) t = 'Choose <b>None</b>, press <b>Turn ratchet</b> until the faces touch, and press <b>Record measurement</b> to log the zero error.';
  else if (!mt.rows.length) t = 'Choose an object, open the gauge, then close it with the ratchet. Press <b>Record measurement</b>.';
  else if (mt.rows.some(r => !isFinite(mt.num(r, 'msr')) || !isFinite(mt.num(r, 'csr')))) t = 'Type the MSR and the CSR in the yellow cells of the last row.';
  else { const g = groups(), low = Object.keys(g).filter(n => g[n].v.length < 3); t = low.length ? `Take at least three readings of <b>${low[0]}</b>: press <b>Measure at a new place</b>, close with the ratchet and record.` : 'Good. Try another object, or read the mean values and the result below.'; }
  Lab.hint(t);
}
function refresh() {
  $('#cso').textContent = ''; $('#fso').textContent = ''; $('#zo').textContent = (+$('#zoom').value).toFixed(1) + '×';
  $('#cs').disabled = $('#fs').disabled = S.locked;
  draw(); drawDiagram(); zt.refresh(); mt.refresh();
}
function rec() {
  if (S.obj === 'none') {
    if (S.s > 0.0001) { toast($('#toast'), 'Close the gauge with the ratchet until the faces touch to find the zero error.'); return; }
    const v = read(S.ze); zt.add({ snap: { ze: S.ze }, v: { n0: '' } }); return;
  }
  if (Math.abs(S.s - sizeNow()) > 1e-6) { toast($('#toast'), 'Close the gauge on the object with the ratchet (the spindle must touch it), then record.'); return; }
  const v = read(S.s + S.ze);
  mt.add({ snap: { key: S.obj, msr: v.msr, c: v.c }, v: { obj: OBJ[S.obj][0], msr: '', csr: '' } });
}
function init() {
  S = fresh();
  const sel = $('#objSel'); sel.innerHTML = '<option value="none">None (find zero error)</option>' + Object.keys(OBJ).map(k => `<option value="${k}">${OBJ[k][0]}</option>`).join('');
  sel.value = 'none'; $('#lock').checked = false; $('#hl').checked = false;
  pt.clear(); zt.clear(); mt.clear(); syncSliders(); refresh(); calcAll();
}
const sliderSet = () => setS(+$('#cs').value + +$('#fs').value);
$('#cs').oninput = sliderSet; $('#fs').oninput = sliderSet;
$('#objSel').onchange = e => { S.obj = e.target.value; S.grip = 0; if (S.s < sizeNow() + 0.01) S.s = Math.min(25, sizeNow() + 3); syncSliders(); refresh(); };
document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => setS(S.s + +b.dataset.mv));
$('#ratchet').onclick = () => setS(sizeNow());
$('#zoom').oninput = refresh;
$('#lock').onchange = e => { S.locked = e.target.checked; refresh(); };
$('#hl').onchange = refresh;
$('#rec').onclick = rec;
$('#regrip').onclick = () => { if (S.obj === 'none') { toast($('#toast'), 'Choose an object first.'); return; } S.grip = [-0.01, 0, 0.01, 0, 0.01, -0.01][Math.floor(Math.random() * 6)]; if (S.s < sizeNow()) S.s = sizeNow(); syncSliders(); refresh(); toast($('#toast'), 'Object moved to a new place. Open the gauge and close it again with the ratchet.'); };
$('#pitch').onclick = () => { if (S.locked) { toast($('#toast'), 'Release the locking lever first.'); return; } if (S.s + 2 > 25) { toast($('#toast'), 'Not enough travel. Close the gauge first.'); return; } setS(S.s + 4 * PITCH); pt.add({ snap: { n: 4, d: 2 }, v: { n: '', d: '' } }); };
$('#reveal').onclick = () => { S.reveal = !S.reveal; $('#reveal').textContent = S.reveal ? 'Hide true sizes' : 'Reveal true sizes'; calcAll(); };
$('#reset').onclick = () => { $('#reveal').textContent = 'Reveal true sizes'; init(); };
init();
Lab.initMode(refresh);
initQuiz($('#qz'), [
  { q: 'A screw gauge has pitch 0.5 mm and 50 circular scale divisions. Its least count is…', o: ['0.5 mm', '0.05 mm', '0.01 mm', '0.001 mm'], a: 2, e: 'LC = pitch / number of divisions = 0.5 / 50 = 0.01 mm.' },
  { q: 'The pitch of a screw gauge is…', o: ['the diameter of the screw', 'the distance moved by the screw in one full rotation', 'the number of circular divisions', 'the length of the thimble'], a: 1, e: 'Pitch = distance moved / number of rotations.' },
  { q: 'With the faces touching, division 3 of the circular scale is below the index line. The zero error and correction are…', o: ['ZE = −0.03 mm, correction +0.03 mm', 'ZE = +0.03 mm, correction −0.03 mm', 'ZE = +0.47 mm, correction −0.47 mm', 'ZE = 0.3 mm, correction −0.3 mm'], a: 1, e: 'The zero is below the index line, so the error is positive: ZE = +3 × 0.01 = +0.03 mm. Subtract it from readings.' },
  { q: 'With the faces touching, division 46 is at the index line (zero of the circular scale is above it). The zero error is…', o: ['+0.46 mm', '−0.46 mm', '+0.04 mm', '−0.04 mm'], a: 3, e: 'ZE = −(50 − 46) × 0.01 = −0.04 mm. The correction +0.04 mm is added.' },
  { q: 'Sleeve reading 2.5 mm, circular reading 28, LC = 0.01 mm, ZE = +0.03 mm. The corrected reading is…', o: ['2.78 mm', '2.75 mm', '2.81 mm', '2.53 mm'], a: 1, e: 'Observed = 2.5 + 28 × 0.01 = 2.78 mm. Corrected = observed − ZE = 2.78 − 0.03 = 2.75 mm.' }
]);
Lab.numq($('#nq'), [
  { q: 'A screw gauge moves 3.0 mm in 6 full turns and has 100 circular divisions. Find its least count.', unit: 'mm', ans: 0.005, tol: 0.001, sol: 'Pitch = 3.0 / 6 = 0.5 mm. LC = 0.5 / 100 = 0.005 mm.' },
  { q: 'Sleeve reading 4.5 mm, circular reading 32, LC = 0.01 mm, zero error −0.04 mm. Find the corrected diameter.', unit: 'mm', ans: 4.86, tol: 0.002, sol: 'Observed = 4.5 + 0.32 = 4.82 mm. Corrected = 4.82 − (−0.04) = 4.86 mm.' },
  { q: 'The mean corrected diameter of a wire is 0.62 mm. Find its cross-section area.', unit: 'mm²', ans: 0.3019, tol: 0.01, sol: 'A = π d² / 4 = π × 0.62² / 4 = 0.302 mm².' }
]);
