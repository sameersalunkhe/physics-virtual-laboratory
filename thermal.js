/* Experiment 8: Lee's disc. Lumped heat model for steam chamber (C1), specimen (steady conduction) and brass disc (C2). */
Lab.defs();
const R = 0.06, H = 0.007, MD = 0.6732, SP = 380, TA = 28, EH = 8; // disc radius, thickness, mass, brass specific heat, ambient, loss coefficient W/m2K
const C2 = MD * SP, C1 = 1500, PW = 600, GCH = 0.6, GCON = 6;
const MATS = [{ n: 'Cardboard', K: 0.06, x: 3 }, { n: 'Ebonite', K: 0.16, x: 3 }, { n: 'Glass', K: 0.9, x: 4 }, { n: 'Rubber', K: 0.15, x: 3 }, { n: 'Mica', K: 0.7, x: 4 }];
const S = { t: 0, th1: TA, th2: TA, mode: 'A', burner: false, mat: 0, x: 3, sw: { on: false, t0: 0, acc: 0 }, log: [], reveal: false, perm: [0, 1, 2, 3, 4] };
const AA = Math.PI * R * R, GA = EH * (Math.PI * R * R + 2 * Math.PI * R * H), GC = EH * (2 * Math.PI * R * R + 2 * Math.PI * R * H);
const M = () => MATS[S.perm[S.mat]];
const tcond = () => M().K * AA / (S.x / 1000);
function step(dt) {
  const Gs = tcond();
  let q = 0;
  if (S.mode === 'A') q = Gs * (S.th1 - S.th2); else if (S.mode === 'B') q = GCON * (S.th1 - S.th2);
  const loss2 = (S.mode === 'C' ? GC : S.mode === 'A' ? GA : GA) * (S.th2 - TA);
  // chamber
  let d1 = (S.burner ? PW : 0) - GCH * (S.th1 - TA) - q;
  S.th1 += d1 / C1 * dt;
  if (S.burner && S.th1 > 99.9) S.th1 = 99.9;      // boiling plateau
  S.th2 += (q - loss2) / C2 * dt;
  S.t += dt;
}
let last = 0, acc = 0, logT = 0;
function advance(sim) {
  let left = sim; const h = 0.5;
  while (left > 0) { const d = Math.min(h, left); step(d); left -= d; logT += d; if (logT >= 10) { logT = 0; S.log.push([S.t / 60, S.th1, S.th2]); if (S.log.length > 2000) S.log.shift(); } }
}
function loop(ts) { const dt = Math.min(0.1, (ts - last) / 1000 || 0.016); last = ts; advance(dt * +$('#spd').value); view(); requestAnimationFrame(loop); }
const swT = () => S.sw.acc + (S.sw.on ? S.t - S.sw.t0 : 0);
const fmtSW = t => { const m = Math.floor(t / 60), s = t - m * 60; return String(m).padStart(2, '0') + ':' + s.toFixed(1).padStart(4, '0'); };
const T1 = () => Math.round(S.th1 * 10) / 10, T2 = () => Math.round(S.th2 * 10) / 10;
const ap = $('#ap'), dg = $('#dg');
const MCOL = ['#a8845a', '#1f2937', '#bfe3ee', '#44403c', '#d6b3c9'];
function tcol(T) { const f = Math.max(0, Math.min(1, (T - TA) / 75)); return `rgb(${Math.round(60 + 195 * f)},${Math.round(130 - 60 * f)},${Math.round(210 - 180 * f)})`; }
function lcd(g, x, y, w, label, val, col) { el('rect', { x, y, width: w, height: 48, rx: 6, fill: '#0f172a', stroke: '#475569', 'stroke-width': 2 }, g); el('rect', { x: x + 5, y: y + 16, width: w - 10, height: 28, rx: 3, fill: 'url(#lgLcd)' }, g); el('text', { x: x + w / 2, y: y + 12, 'text-anchor': 'middle', 'font-size': 10, fill: '#cbd5e1', 'font-weight': 700 }, g, label); el('text', { x: x + w / 2, y: y + 38, 'text-anchor': 'middle', 'font-size': 22, 'font-family': 'monospace', 'font-weight': 700, fill: col || '#4ade80' }, g, val); }
function drawAp() {
  ap.innerHTML = ''; const g = el('g', {}, ap), mi = S.perm[S.mat];
  el('rect', { width: 640, height: 470, fill: '#8d6238' }, g); el('rect', { width: 640, height: 470, fill: 'url(#lgWood)', opacity: .5 }, g);
  const cx = 200, base = 330;
  // stand
  el('rect', { x: cx - 120, y: base + 40, width: 240, height: 12, rx: 3, fill: 'url(#lgSteel)', stroke: '#334155' }, g);
  [-95, 95].forEach(d => el('rect', { x: cx + d - 5, y: base - 20, width: 10, height: 60, fill: 'url(#lgSteelH)', stroke: '#334155' }, g));
  // disc
  const dy = base - 26, glow = tcol(S.th2);
  el('rect', { x: cx - 80, y: dy, width: 160, height: 20, rx: 3, fill: 'url(#lgBrassH)', stroke: '#713f12', 'stroke-width': 1.5 }, g);
  el('rect', { x: cx - 80, y: dy, width: 160, height: 20, rx: 3, fill: glow, opacity: .22 }, g);
  el('text', { x: cx, y: dy + 14, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#422006' }, g, 'brass disc');
  // thermometer in disc
  el('rect', { x: cx + 80, y: dy + 8, width: 36, height: 4, fill: '#cbd5e1', stroke: '#475569' }, g);
  el('rect', { x: cx + 114, y: dy - 55, width: 6, height: 66, rx: 3, fill: '#e2e8f0', stroke: '#475569' }, g); el('rect', { x: cx + 115.5, y: dy - 55 + 66 * (1 - Math.max(0, Math.min(1, (S.th2 - 20) / 90))), width: 3, height: 66 * Math.max(0, Math.min(1, (S.th2 - 20) / 90)), fill: '#dc2626' }, g); el('text', { x: cx + 128, y: dy - 42, 'font-size': 11, 'font-weight': 700, fill: '#fff' }, g, 'θ₂');
  const chY = S.mode === 'C' ? 50 : dy - 22 - 78 - (S.mode === 'A' ? 14 : 0), cxx = S.mode === 'C' ? 470 : cx;
  // specimen
  if (S.mode === 'A') { el('rect', { x: cx - 80, y: dy - 14, width: 160, height: 14, fill: MCOL[mi], stroke: '#0f172a' }, g); el('text', { x: cx, y: dy - 3, 'text-anchor': 'middle', 'font-size': 10, fill: mi === 1 || mi === 3 ? '#fff' : '#111' }, g, 'specimen'); }
  // chamber
  const cY = S.mode === 'C' ? 40 : dy - (S.mode === 'A' ? 14 : 0) - 100, cX = S.mode === 'C' ? 470 : cx;
  const ch = el('g', { transform: `translate(${cX},${cY})` }, g);
  el('rect', { x: -80, y: 0, width: 160, height: 100, rx: 8, fill: 'url(#lgSteel)', stroke: '#334155', 'stroke-width': 2 }, ch);
  el('rect', { x: -80, y: 0, width: 160, height: 100, rx: 8, fill: tcol(S.th1), opacity: .22 }, ch);
  el('rect', { x: -14, y: -26, width: 28, height: 26, fill: 'url(#lgSteelH)', stroke: '#334155' }, ch);
  el('text', { x: 0, y: 55, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, ch, 'steam chamber');
  if (S.th1 > 98) for (let i = 0; i < 3; i++) el('path', { d: `M${-10 + i * 10},-30 q-8,-12 0,-22 q8,-10 0,-20`, fill: 'none', stroke: '#e5e7eb', 'stroke-width': 3, opacity: .8 }, ch);
  el('rect', { x: 84, y: 20, width: 5, height: 70, rx: 2, fill: '#e2e8f0', stroke: '#475569' }, ch); el('rect', { x: 85, y: 20 + 70 * (1 - Math.max(0, Math.min(1, (S.th1 - 20) / 90))), width: 3, height: 70 * Math.max(0, Math.min(1, (S.th1 - 20) / 90)), fill: '#dc2626' }, ch); el('text', { x: 96, y: 40, 'font-size': 11, 'font-weight': 700, fill: '#fff' }, ch, 'θ₁');
  // burner
  if (S.mode !== 'C') { el('rect', { x: cX - 24, y: base + 24, width: 0, height: 0 }, g); }
  const bx = S.mode === 'C' ? 470 : -999, by = 290;
  if (S.mode === 'C') { el('rect', { x: bx - 20, y: cY + 100 + 40, width: 40, height: 14, rx: 3, fill: '#334155' }, g); if (S.burner) el('path', { d: `M${bx - 12},${cY + 140} q6,-22 12,-30 q6,8 12,30z`, fill: '#f97316', opacity: .9 }, g); }
  else if (S.burner) el('text', { x: cx - 112, y: cY + 30, 'font-size': 11, fill: '#fde68a', 'font-weight': 700 }, g, 'steam supply on');
  // instrument panel
  lcd(g, 330, 270, 140, 'θ₁ steam (°C)', T1().toFixed(1), '#fbbf24'); lcd(g, 485, 270, 140, 'θ₂ disc (°C)', T2().toFixed(1)); lcd(g, 330, 335, 140, 'Stopwatch (mm:ss.s)', fmtSW(swT()), S.sw.on ? '#4ade80' : '#94a3b8'); lcd(g, 485, 335, 140, 'Simulated time', fmtSW(S.t), '#93c5fd');
  // data panel
  el('rect', { x: 20, y: 392, width: 290, height: 70, rx: 6, fill: '#fefce8', stroke: '#a16207' }, g);
  [['Balance: ' + (MD * 1000).toFixed(1) + ' g', 408], ['Vernier: disc diameter ' + (2 * R * 100).toFixed(2) + ' cm', 424], ['Screw gauge: disc ' + (H * 1000).toFixed(2) + ' mm, specimen ' + S.x.toFixed(2) + ' mm', 440], ['Specific heat of brass s = 380 J kg⁻¹ K⁻¹', 456]].forEach(t => el('text', { x: 30, y: t[1], 'font-size': 11, fill: '#422006', 'font-weight': 600 }, g, t[0]));
  el('text', { x: 330, y: 255, 'font-size': 12, fill: '#fff', 'font-weight': 700 }, g, S.mode === 'A' ? 'Arrangement: steam – specimen – disc' : S.mode === 'B' ? 'Arrangement: steam chamber on the disc' : 'Arrangement: bare disc cooling');
}
function drawDg() {
  dg.innerHTML = ''; const g = el('g', {}, dg), ink = '#334155';
  const box = (x, y, w, h, f, t, tc) => { el('rect', { x, y, width: w, height: h, fill: f, stroke: ink, 'stroke-width': 1.8 }, g); if (t) el('text', { x: x + w / 2, y: y + h / 2 + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: tc || '#0f172a' }, g, t); };
  const arrow = (x, y1, y2, c) => { el('line', { x1: x, y1, x2: x, y2, stroke: c, 'stroke-width': 2.4 }, g); el('path', { d: 'M0,0 L-5,-9 L5,-9Z', fill: c, transform: `translate(${x},${y2}) rotate(${y2 > y1 ? 0 : 180})` }, g); };
  if (S.mode === 'C') { box(170, 120, 180, 40, '#facc15', 'Brass disc (θ₂ falling)'); for (let i = 0; i < 5; i++) { arrow(190 + i * 35, 165, 200, '#ef4444'); arrow(190 + i * 35, 115, 80, '#ef4444'); } el('text', { x: 260, y: 230, 'text-anchor': 'middle', 'font-size': 12, fill: '#b91c1c' }, g, 'heat lost from both faces and the side'); el('text', { x: 260, y: 260, 'text-anchor': 'middle', 'font-size': 12, fill: '#334155' }, g, 'm s dθ/dt = loss, area 2πr² + 2πrh'); }
  else {
    box(170, 50, 180, 70, '#e2e8f0', 'Steam chamber (θ₁)'); let y = 120;
    if (S.mode === 'A') { box(170, y, 180, 18, MCOL[S.perm[S.mat]], 'specimen, thickness x', S.perm[S.mat] === 1 || S.perm[S.mat] === 3 ? '#fff' : '#111'); y += 18; }
    box(170, y, 180, 40, '#facc15', 'Brass disc (θ₂)');
    for (let i = 0; i < 4; i++) arrow(200 + i * 40, 55, y - 4, '#ef4444'); for (let i = 0; i < 4; i++) arrow(200 + i * 40, y + 45, y + 80, '#3b82f6');
    el('text', { x: 260, y: y + 98, 'text-anchor': 'middle', 'font-size': 12, fill: '#1d4ed8' }, g, 'loss from the bottom and the side, area πr² + 2πrh');
    el('text', { x: 260, y: y + 125, 'text-anchor': 'middle', 'font-size': 12, fill: '#334155' }, g, S.mode === 'A' ? 'K A (θ₁ − θ₂) / x = loss  (steady state)' : 'Direct contact: disc heats quickly');
  }
  el('text', { x: 20, y: 320, 'font-size': 11, fill: '#5b6b82' }, g, 'Not to scale');
}
function tangentFit() {
  const t2 = parseFloat($('#in2').value); if (!isFinite(t2)) return null;
  const P = tb.rows.map(r => [tb.num(r, 't'), tb.num(r, 'th')]).filter(p => isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[1] - t2) <= 4);
  if (P.length < 3) return { n: P.length }; const f = Lab.fit(P); return f ? { ...f, n: P.length, P } : { n: P.length };
}
const tb = new Lab.Table($('#tb'), [
  { k: 'n', h: 'No.', kind: 'pre' },
  { k: 't', h: 'Time t (s)', kind: 'in', step: 'any' },
  { k: 'th', h: 'θ₂ (°C)', kind: 'in', step: 0.1 },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const t = tb.num(r, 't'), T = tb.num(r, 'th'); if (!isFinite(t) || !isFinite(T)) return '—'; const a = Math.abs(t - r.snap.t) <= 2, b = Math.abs(T - r.snap.th) <= 0.2; return a && b ? Lab.ok : Lab.bad + `<small> ${a ? '' : 'time differs; '}${b ? '' : 'temperature differs'}</small>`; } }
], { onChange: calc, empty: 'No cooling readings yet. Start the stopwatch, remove the chamber and press "Record cooling reading".' });
function inputs() { const g = id => parseFloat($('#' + id).value); return { m: g('inm'), d: g('ind') / 100, h: g('inh') / 1000, x: g('inx') / 1000, t1: g('in1'), t2: g('in2') }; }
function Kcalc() {
  const o = inputs(), f = tangentFit(); if (!f || !f.a) return null;
  const slope = -f.a, r = o.d / 2; // dθ/dt magnitude, K/s
  if (![o.m, o.d, o.h, o.x, o.t1, o.t2].every(isFinite) || o.t1 === o.t2) return null;
  const K = o.m * SP * slope * o.x * (r + 2 * o.h) / (2 * Math.PI * r * r * (r + o.h) * (o.t1 - o.t2));
  return { K, slope, o, f };
}
function calc() {
  const k = Kcalc(), f = tangentFit(), o = inputs();
  let h = `<div class="eq"><small>Formula</small>K = m s (dθ/dt) x (r + 2h) / [ 2π r² (r + h) (θ₁ − θ₂) ]</div>`;
  h += `<div class="eq"><small>Steady state</small>θ₁ − θ₂ = ${isFinite(o.t1) && isFinite(o.t2) ? (o.t1 - o.t2).toFixed(1) + ' °C' : 'enter θ₁ and θ₂'}</div>`;
  h += `<div class="eq"><small>Cooling rate at θ₂</small>${!f ? 'enter the steady θ₂' : f.n < 3 ? 'need at least 3 cooling readings within 4 °C of θ₂ (have ' + f.n + ')' : 'dθ/dt = <b>' + (-f.a).toFixed(5) + ' °C s⁻¹</b> (' + f.n + ' readings, r² = ' + f.r2.toFixed(4) + ')'}</div>`;
  if (k) h += `<div class="eq"><small>Result</small>K = ${k.o.m.toFixed(4)} × 380 × ${k.slope.toFixed(5)} × ${(k.o.x * 1000).toFixed(2)}×10⁻³ × (${(k.o.d / 2).toFixed(4)} + 2×${k.o.h.toFixed(4)}) / [2π (${(k.o.d / 2).toFixed(4)})² (${(k.o.d / 2 + k.o.h).toFixed(4)}) (${(k.o.t1 - k.o.t2).toFixed(1)})] = <b>${k.K.toFixed(3)} W m⁻¹ K⁻¹</b></div>`;
  if (S.reveal) h += `<div class="eq"><small>Revealed</small>Specimen: ${M().n}, tabulated K = ${M().K} W m⁻¹ K⁻¹${k ? ', your K differs by ' + ((k.K - M().K) / M().K * 100).toFixed(1) + ' %' : ''}</div>`;
  $('#calc').innerHTML = h;
  $('#res').innerHTML = k ? `Thermal conductivity of the specimen K = <b>${k.K.toFixed(3)} W m⁻¹ K⁻¹</b>.` + (S.reveal ? ` It is ${M().n} (tabulated ${M().K}).` : ' Press <b>Reveal specimen</b> to compare with the table value.') : 'Enter the measurements, the steady temperatures and at least three cooling readings. Your result appears here.';
  $('#sum').innerHTML = `<ul><li>Steady θ₁ = ${isFinite(o.t1) ? o.t1 : '—'} °C, θ₂ = ${isFinite(o.t2) ? o.t2 : '—'} °C</li><li>Cooling readings: ${tb.rows.length}</li><li>K = ${k ? '<b>' + k.K.toFixed(3) + ' W m⁻¹ K⁻¹</b>' : 'not yet'}</li></ul>`;
  let hn; const st = Math.abs(S.th2 - S.th1) > 1;
  if (S.mode === 'A' && !S.burner && S.th1 < 60) hn = 'Press <b>Start burner</b> to heat the steam chamber, with the chamber on the specimen.';
  else if (S.mode === 'A' && S.th1 < 99) hn = 'The chamber is heating. Raise the speed and wait for steam (θ₁ about 100 °C).';
  else if (S.mode === 'A') hn = isFinite(o.t2) ? 'Now press <b>Chamber directly on disc</b> to heat the disc about 10 °C higher.' : 'Wait until θ₂ stops rising, then type θ₁ and θ₂ in the steady-state boxes.';
  else if (S.mode === 'B') hn = 'Remove the chamber when θ₂ is about 10 °C above the steady value (or as high as it will go).';
  else if (tb.rows.length < 6) hn = 'Start the stopwatch and record θ₂ at regular intervals (use 10× speed or lower).';
  else hn = 'Check the cooling curve and the calculated K. Compare with the specimen table.';
  Lab.hint(hn);
}
function drawGraphs() {
  const cl = $('#cvl'), cc = $('#cvc');
  if (cl && cl.offsetParent !== null) Lab.plot(cl, { xl: 'Time (min)', yl: 'Temperature (°C)', xmin: 0, xmax: Math.max(10, S.t / 60 * 1.05), ymin: 20, ymax: 105, series: [{ pts: S.log.map(p => [p[0], p[1]]), color: '#f59e0b', line: true, lw: 2 }, { pts: S.log.map(p => [p[0], p[2]]), color: '#2563eb', line: true, lw: 2 }], marks: [] });
  if (cc && cc.offsetParent !== null) {
    const P = tb.rows.map(r => [tb.num(r, 't'), tb.num(r, 'th')]).filter(p => isFinite(p[0]) && isFinite(p[1])), f = tangentFit(), t2 = parseFloat($('#in2').value), ser = [{ pts: P, dots: true, line: false, color: '#1d4ed8' }];
    if (f && f.a && isFinite(t2)) { const xs = f.P.map(p => p[0]), x0 = Math.min(...xs) - 20, x1 = Math.max(...xs) + 20; ser.push({ pts: [[x0, f.a * x0 + f.b], [x1, f.a * x1 + f.b]], color: '#16a34a', line: true, lw: 2 }); }
    Lab.plot(cc, { xl: 'Time t (s)', yl: 'θ₂ (°C)', xmin: 0, ymin: P.length ? Math.max(0, Math.min(...P.map(p => p[1])) - 3) : 0, ser: undefined, series: ser, marks: [] });
  }
}
let vt = 0;
function view() {
  drawAp(); const p = (++vt % 10 === 0); if (p) drawDg();
  $('#rds').innerHTML = `<div class="rd"><small>θ₁ (steam)</small><b>${T1().toFixed(1)} °C</b></div><div class="rd"><small>θ₂ (disc)</small><b>${T2().toFixed(1)} °C</b></div><div class="rd"><small>Stopwatch</small><b>${fmtSW(swT())}</b></div><div class="rd"><small>Rate of change of θ₂</small><b>${rate().toFixed(4)} °C/s</b></div>`;
  if (vt % 20 === 0) { drawGraphs(); calc(); }
  $('#arrn').textContent = S.mode === 'A' ? 'steam – specimen – disc' : S.mode === 'B' ? 'steam directly on the disc (no specimen)' : 'bare disc cooling';
  $('#thko').textContent = S.x.toFixed(1) + ' mm';
}
let pr = [TA, 0];
function rate() { const q = S.mode === 'A' ? tcond() * (S.th1 - S.th2) : S.mode === 'B' ? GCON * (S.th1 - S.th2) : 0; return (q - (S.mode === 'C' ? GC : GA) * (S.th2 - TA)) / C2; }
const mode = m => { S.mode = m; drawDg(); calc(); };
$('#mA').onclick = () => { if (S.mode !== 'A') { S.mode = 'A'; } view(); };
$('#mB').onclick = () => { S.mode = 'B'; view(); };
$('#mC').onclick = () => { S.mode = 'C'; S.burner = S.burner; view(); };
$('#heat').onclick = e => { S.burner = !S.burner; e.target.textContent = S.burner ? 'Stop burner' : 'Start burner'; };
$('#sw1').onclick = e => { if (S.sw.on) { S.sw.acc += S.t - S.sw.t0; S.sw.on = false; e.target.textContent = 'Start stopwatch'; } else { S.sw.on = true; S.sw.t0 = S.t; e.target.textContent = 'Stop stopwatch'; } };
$('#sw0').onclick = () => { S.sw.on = false; S.sw.acc = 0; $('#sw1').textContent = 'Start stopwatch'; };
$('#rec').onclick = () => { if (S.mode !== 'C') { toast($('#toast'), 'Cooling readings are for the bare disc. Remove the chamber first.'); return; } tb.add({ snap: { t: swT(), th: T2() }, v: { n: tb.rows.length + 1, t: '', th: '' } }); };
$('#thk').oninput = e => { S.x = +e.target.value; calc(); };
function pick() { const m = Math.floor(Math.random() * 5); S.mat = m; S.x = MATS[S.perm[m]].x; $('#thk').value = S.x; $('#mat').value = m; }
$('#mat').onchange = e => { S.mat = +e.target.value; S.x = M().x; $('#thk').value = S.x; calc(); };
['inm', 'ind', 'inh', 'inx', 'in1', 'in2'].forEach(id => $('#' + id).oninput = () => { calc(); drawGraphs(); });
$('#reset').onclick = () => { Object.assign(S, { t: 0, th1: TA, th2: TA, mode: 'A', burner: false, log: [], reveal: false, sw: { on: false, t0: 0, acc: 0 } }); S.perm = [0, 1, 2, 3, 4].sort(() => Math.random() - .5); $('#heat').textContent = 'Start burner'; $('#sw1').textContent = 'Start stopwatch'; ['inm', 'ind', 'inh', 'inx', 'in1', 'in2'].forEach(id => $('#' + id).value = ''); tb.clear(); pick(); view(); };

S.perm = [0, 1, 2, 3, 4].sort(() => Math.random() - .5); pick();
view(); drawDg(); calc(); drawGraphs(); requestAnimationFrame(loop);
Lab.initMode(() => view());
initQuiz($('#qz'), [
  { q: 'In Lee\u2019s disc method, the specimen should be…', o: ['a good conductor in a thick block', 'a poor conductor in the form of a thin disc', 'a gas', 'a liquid'], a: 1, e: 'A thin disc of a poor conductor gives a measurable temperature difference and a small time to steady state.' },
  { q: 'The steady state is reached when…', o: ['θ₁ becomes 100 °C', 'θ₂ stops changing with time', 'the specimen melts', 'the stopwatch starts'], a: 1, e: 'At steady state heat gained by the disc through the specimen equals the heat lost to the air, so θ₂ is constant.' },
  { q: 'The factor (r + 2h) / 2(r + h) in the formula arises because…', o: ['the disc is heavier in cooling', 'in steady state only one face and the side lose heat, in cooling both faces and the side do', 'the specific heat changes', 'steam has latent heat'], a: 1, e: 'Loss areas are πr² + 2πrh in the steady state and 2πr² + 2πrh in the bare-disc cooling.' },
  { q: 'The cooling rate dθ/dt must be taken at…', o: ['the room temperature', '100 °C', 'the steady temperature θ₂ of the disc', 'the highest temperature'], a: 2, e: 'Heat loss depends on the excess over the air, so the rate must be taken at the same disc temperature as the steady state.' },
  { q: 'If the specimen is made thicker, with the same material, the steady θ₂…', o: ['rises', 'falls', 'stays the same', 'becomes 100 °C'], a: 1, e: 'Heat flow K A (θ₁ − θ₂)/x is smaller, so the disc reaches a lower steady temperature.' }
]);
Lab.numq($('#nq'), [
  { q: 'A disc of mass 0.673 kg, s = 380 J kg⁻¹ K⁻¹, cools at 0.020 °C s⁻¹ at the steady temperature. Find the heat lost per second m s dθ/dt.', unit: 'W', ans: 5.115, tol: 0.01, sol: 'Q = 0.673 × 380 × 0.020 = 5.12 W.' },
  { q: 'Heat flows at 2.0 W through a specimen of area 0.0113 m², thickness 3 mm, with θ₁ − θ₂ = 70 °C. Find K.', unit: 'W m⁻¹ K⁻¹', ans: 0.00758, tol: 0.02, sol: 'K = Q x / (A Δθ) = 2.0 × 0.003 / (0.0113 × 70) = 0.0076 W m⁻¹ K⁻¹.' },
  { q: 'For r = 6.0 cm and h = 7.0 mm find the ratio (r + 2h) / 2(r + h).', unit: '', ans: 0.5522, tol: 0.005, sol: '(0.060 + 0.014) / (2 × 0.067) = 0.552.' }
]);
