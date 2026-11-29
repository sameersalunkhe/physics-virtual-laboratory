/* Experiment 9: numerical aperture of a step-index fibre from the output cone and the spot size on a screen. */
Lab.defs();
const FIBS = [{ n1: 1.49, n2: 1.41, nm: 'PMMA plastic fibre', core: '1 mm' }, { n1: 1.48, n2: 1.46, nm: 'Glass fibre', core: '0.2 mm' }];
const S = { f: 0, L: 3, tilt: 0, m1: -20, m2: 20, reveal: false, perm: [0, 1] };
const F = () => FIBS[S.perm[S.f]];
const NA = () => Math.sqrt(F().n1 ** 2 - F().n2 ** 2);
const th0 = () => Math.asin(Math.min(1, NA()));
const PXMM = 5; // screen: 5 px per mm in the front view
const spotRad = () => S.L * 10 * Math.tan(th0());   // mm (core size neglected, edge of visible spot)
function spot() { const r = spotRad(), c = Math.cos(S.tilt * Math.PI / 180); return { rx: r / Math.max(0.35, c) , ry: r, r }; }
const ap = $('#ap'), dg = $('#dg');
function drawAp() {
  ap.innerHTML = ''; const g = el('g', {}, ap); el('rect', { width: 640, height: 470, fill: '#8d6238' }, g); el('rect', { width: 640, height: 470, fill: 'url(#lgWood)', opacity: .5 }, g);
  // rail
  el('rect', { x: 20, y: 150, width: 600, height: 14, fill: 'url(#lgSteel)', stroke: '#334155' }, g);
  for (let c = 0; c <= 12; c++) { const x = 140 + c * 36; el('line', { x1: x, y1: 164, x2: x, y2: c % 5 === 0 ? 180 : 172, stroke: '#fff' }, g); if (c % 2 === 0) el('text', { x, y: 192, 'text-anchor': 'middle', 'font-size': 10, fill: '#fff' }, g, c); }
  el('text', { x: 100, y: 192, 'font-size': 10, fill: '#fde68a' }, g, 'cm');
  const fx = 140, sxp = 140 + S.L * 36;
  // LED box
  el('rect', { x: 30, y: 105, width: 70, height: 45, rx: 5, fill: 'url(#lgBake)' }, g); el('text', { x: 65, y: 132, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fca5a5' }, g, 'LED');
  el('circle', { cx: 65, cy: 115, r: 5, fill: '#ef4444' }, g);
  // fibre coil
  el('path', { d: 'M100,128 C100,95 60,95 60,75 C60,55 120,55 120,75 C120,95 90,100 140,128', fill: 'none', stroke: '#fbbf24', 'stroke-width': 3 }, g);
  el('rect', { x: fx - 6, y: 112, width: 16, height: 38, rx: 3, fill: 'url(#lgSteelH)', stroke: '#334155' }, g);
  // cone
  const h = 44, tt = Math.tan(th0()), len = sxp - fx - 2, hh = len * tt * 36 / 36 * 1; const half = Math.min(110, (S.L * 1) * tt * 36);
  el('path', { d: `M${fx + 10},131 L${sxp},${131 - half} L${sxp},${131 + half}Z`, fill: '#ef4444', opacity: .28 }, g);
  // screen edge-on
  el('rect', { x: sxp, y: 20, width: 8, height: 230, fill: '#f8fafc', stroke: '#64748b' }, g);
  el('text', { x: sxp + 4, y: 268, 'text-anchor': 'middle', 'font-size': 11, fill: '#fff', 'font-weight': 700 }, g, 'screen');
  el('line', { x1: fx + 5, y1: 215, x2: sxp, y2: 215, stroke: '#fff', 'stroke-width': 1.4 }, g); el('text', { x: (fx + sxp) / 2, y: 232, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fff' }, g, 'L = ' + S.L.toFixed(2) + ' cm');
  // front screen view
  const cx = 200, cy = 350;
  el('rect', { x: 30, y: 255, width: 340, height: 205, rx: 8, fill: '#f8fafc', stroke: '#334155', 'stroke-width': 3 }, g);
  el('text', { x: 40, y: 272, 'font-size': 11, fill: '#334155', 'font-weight': 700 }, g, 'Screen, front view (1 mm squares, 5 px per mm)');
  const sp = spot(), big = Math.max(sp.rx, sp.ry) * PXMM, k = Math.min(1, 80 / big);
  const sc = PXMM * k; // px per mm actually
  const gx = 30, gy = 255;
  for (let m = -33; m <= 33; m++) { const x = cx + m * 5 * k * 1; if (x > 36 && x < 364) el('line', { x1: x, y1: 280, x2: x, y2: 455, stroke: m % 10 === 0 ? '#94a3b8' : '#e2e8f0', 'stroke-width': m % 10 === 0 ? 1 : .6 }, g); }
  for (let m = -17; m <= 17; m++) { const y = cy + m * 5 * k; if (y > 280 && y < 456) el('line', { x1: 36, y1: y, x2: 364, y2: y, stroke: m % 10 === 0 ? '#94a3b8' : '#e2e8f0', 'stroke-width': m % 10 === 0 ? 1 : .6 }, g); }
  const grad = el('radialGradient', { id: 'spg', cx: .5, cy: .5, r: .5 }, g); grad.innerHTML = '<stop offset="0" stop-color="#ff5547"/><stop offset=".8" stop-color="#ff5547" stop-opacity=".9"/><stop offset=".95" stop-color="#ff5547" stop-opacity=".5"/><stop offset="1" stop-color="#ff5547" stop-opacity="0"/>';
  const rr = x => x * PXMM * k;
  el('ellipse', { cx, cy, rx: rr(sp.rx), ry: rr(sp.ry), fill: 'url(#spg)' }, g);
  const mx1 = cx + S.m1 * 5 * k / 1 * 0 + rr(S.m1), mx2 = cx + rr(S.m2); // markers in mm
  [[S.m1, '#1d4ed8'], [S.m2, '#15803d']].forEach(m => el('line', { x1: cx + rr(m[0]), y1: 283, x2: cx + rr(m[0]), y2: 452, stroke: m[1], 'stroke-width': 2 }, g));
  el('text', { x: 40, y: 452, 'font-size': 11, fill: '#334155' }, g, 'View scale: 1 grid square = ' + (1 / k).toFixed(1) + ' mm');
  // zoom window of edge region around marker 2
  const zx = 390, zy = 255, zw = 235, zh = 205; el('rect', { x: zx, y: zy, width: zw, height: zh, rx: 8, fill: '#f8fafc', stroke: '#334155', 'stroke-width': 3 }, g);
  el('text', { x: zx + 8, y: zy + 16, 'font-size': 11, fill: '#334155', 'font-weight': 700 }, g, 'Zoom: right edge, ticks every 0.1 mm');
  const ez = sp.rx, zs = 60; // px per mm in zoom
  for (let i = -20; i <= 20; i++) { const mm = Math.round(ez * 10) / 10 + i * 0.1, x = zx + zw / 2 + (mm - ez) * zs * 1 + 0; const x2 = zx + zw / 2 + (mm - S.m2) * zs; if (x2 > zx + 6 && x2 < zx + zw - 6) { el('line', { x1: x2, y1: zy + 150, x2: x2, y2: zy + (Math.abs(i % 5) === 0 ? 125 : 138), stroke: '#334155' }, g); } }
  // zoom ruler labelled in absolute mm
  for (let mm = Math.ceil((S.m2 - 1.8) * 10) / 10; mm <= S.m2 + 1.8; mm = Math.round((mm + 0.1) * 10) / 10) { const x = zx + zw / 2 + (mm - S.m2) * zs; if (x < zx + 6 || x > zx + zw - 6) continue; const big = Math.abs(mm * 10 % 5) < 1e-6; el('line', { x1: x, y1: zy + 190, x2: x, y2: zy + (big ? 170 : 180), stroke: '#0f172a', 'stroke-width': big ? 1.4 : 1 }, g); if (Math.abs(mm * 10 % 10) < 1e-6 || Math.abs(mm * 10 % 10 - 10) < 1e-6) el('text', { x, y: zy + 202, 'text-anchor': 'middle', 'font-size': 9, fill: '#0f172a' }, g, mm.toFixed(0)); }
  const zc = zx + zw / 2;
  // spot edge in zoom: soft gradient
  const gz = el('linearGradient', { id: 'zg', x1: 0, x2: 1 }, g); gz.innerHTML = '<stop offset="0" stop-color="#ff5547"/><stop offset=".75" stop-color="#ff5547" stop-opacity=".9"/><stop offset="1" stop-color="#ff5547" stop-opacity="0"/>';
  const ex = zc + (sp.rx - S.m2) * zs;
  el('rect', { x: zx + 6, y: zy + 28, width: Math.max(0, Math.min(zw - 12, ex + 10 - zx - 6)), height: 90, fill: '#ff5547', opacity: .9, 'clip-path': '' }, g);
  el('rect', { x: Math.max(zx + 6, Math.min(ex - 10, zx + zw - 6)), y: zy + 28, width: Math.max(0, Math.min(20, zx + zw - 6 - (ex - 10))), height: 90, fill: 'url(#zg)' }, g);
  el('line', { x1: zc, y1: zy + 24, x2: zc, y2: zy + 195, stroke: '#15803d', 'stroke-width': 2 }, g);
  el('text', { x: zc + 4, y: zy + 40, 'font-size': 10, fill: '#15803d', 'font-weight': 700 }, g, 'marker 2');
  el('text', { x: zx + 8, y: zy + 140, 'font-size': 10, fill: '#0f172a' }, g, 'mm scale (marker position ' + S.m2.toFixed(1) + ' mm)');
}
function drawDg() {
  dg.innerHTML = ''; const g = el('g', {}, dg), ink = '#334155', t = th0() * 180 / Math.PI;
  el('rect', { x: 20, y: 125, width: 110, height: 24, fill: '#facc15', stroke: ink }, g); el('rect', { x: 20, y: 130, width: 110, height: 14, fill: '#fde68a', stroke: ink }, g); el('text', { x: 75, y: 141, 'text-anchor': 'middle', 'font-size': 10 }, g, 'core n₁'); el('text', { x: 75, y: 120, 'text-anchor': 'middle', 'font-size': 10, fill: '#334155' }, g, 'cladding n₂ < n₁');
  const x0 = 130, y0 = 137, Lp = 270, half = Math.min(120, Lp * Math.tan(th0()) * 0.9);
  el('path', { d: `M${x0},${y0} L${x0 + Lp},${y0 - half} L${x0 + Lp},${y0 + half}Z`, fill: '#ef4444', opacity: .22, stroke: '#ef4444' }, g);
  el('line', { x1: x0, y1: y0, x2: x0 + Lp + 20, y2: y0, stroke: '#94a3b8', 'stroke-dasharray': '4 3' }, g);
  el('rect', { x: x0 + Lp, y: 30, width: 7, height: 215, fill: '#f8fafc', stroke: ink }, g); el('text', { x: x0 + Lp + 4, y: 262, 'text-anchor': 'middle', 'font-size': 11 }, g, 'screen');
  el('line', { x1: x0 + Lp + 24, y1: y0 - half, x2: x0 + Lp + 24, y2: y0 + half, stroke: '#1d4ed8', 'stroke-width': 1.6 }, g); el('text', { x: x0 + Lp + 28, y: y0 + 4, 'font-size': 13, 'font-weight': 700, fill: '#1d4ed8' }, g, 'D');
  el('line', { x1: x0, y1: 215, x2: x0 + Lp, y2: 215, stroke: '#15803d', 'stroke-width': 1.6 }, g); el('text', { x: x0 + Lp / 2, y: 232, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#15803d' }, g, 'L');
  el('path', { d: `M${x0 + 60},${y0} A60,60 0 0 0 ${x0 + 60 * Math.cos(th0())},${y0 - 60 * Math.sin(th0())}`, fill: 'none', stroke: '#b91c1c', 'stroke-width': 1.6 }, g); el('text', { x: x0 + 70, y: y0 - 8, 'font-size': 13, fill: '#b91c1c', 'font-weight': 700 }, g, 'θ₀');
  el('text', { x: 260, y: 305, 'text-anchor': 'middle', 'font-size': 12, fill: '#5b6b82' }, g, 'tan θ₀ = D / 2L    NA = sin θ₀ = D / √(4L² + D²)    (not to scale)');
  if ($('#rays').checked) { for (let i = 0; i < 3; i++) el('path', { d: `M20,${131 + i * 4} L45,${126} L70,${143} L95,${126} L120,${143} L130,${137}`, fill: 'none', stroke: '#ef4444', 'stroke-width': 1, opacity: .8 }, g); }
}
const tb = new Lab.Table($('#tb'), [
  { k: 'n', h: 'No.', kind: 'pre' },
  { k: 'L', h: 'Distance L (cm)', kind: 'in', step: 0.01 },
  { k: 'D', h: 'Spot diameter D (cm)', kind: 'in', step: 0.01 },
  { k: 'tn', h: 'tan θ = D / 2L', kind: 'calc', fn: r => { const x = tan(r); return isFinite(x) ? x.toFixed(3) : '—'; } },
  { k: 'th', h: 'θ (°)', kind: 'calc', fn: r => { const x = tan(r); return isFinite(x) ? (Math.atan(x) * 180 / Math.PI).toFixed(1) : '—'; } },
  { k: 'na', h: 'NA = sin θ', kind: 'calc', fn: r => { const x = na(r); return isFinite(x) ? x.toFixed(3) : '—'; } },
  { k: 'chk', h: 'Check', kind: 'chk', fn: r => { const L = tb.num(r, 'L'), D = tb.num(r, 'D'); if (!isFinite(L) || !isFinite(D)) return '—'; const a = Math.abs(L - r.snap.L) <= 0.1, b = Math.abs(D - r.snap.D) <= 0.15; return a && b ? Lab.ok : Lab.bad + `<small> ${a ? '' : 'L differs; '}${b ? '' : 'D differs'}</small>`; } },
], { onChange: calc, empty: 'No readings yet. Set L, place the markers on the spot edges, press "Record reading" and type the values.' });
const tan = r => { const L = tb.num(r, 'L'), D = tb.num(r, 'D'); return isFinite(L) && isFinite(D) && L > 0 ? D / (2 * L) : NaN; };
const na = r => { const L = tb.num(r, 'L'), D = tb.num(r, 'D'); return isFinite(L) && isFinite(D) && L > 0 ? D / Math.sqrt(4 * L * L + D * D) : NaN; };
const curD = () => Math.abs(S.m2 - S.m1) / 10; // cm
function calc() {
  const v = tb.rows.map(na).filter(isFinite), pts = tb.rows.map(r => [tb.num(r, 'L'), tb.num(r, 'D')]).filter(p => isFinite(p[0]) && isFinite(p[1]));
  let h = `<div class="eq"><small>Formula</small>NA = sin θ₀ = D / √(4L² + D²), θ₀ = tan⁻¹(D / 2L)</div>`;
  if (v.length) { const m = Lab.mean(v); h += `<div class="eq"><small>Mean of ${v.length} reading${v.length > 1 ? 's' : ''}</small>NA = <b>${m.toFixed(3)}</b> (standard deviation ${v.length > 1 ? Lab.sd(v).toFixed(3) : '—'}), acceptance angle θ₀ = sin⁻¹(NA) = <b>${(Math.asin(m) * 180 / Math.PI).toFixed(1)}°</b>, full acceptance cone = ${(2 * Math.asin(m) * 180 / Math.PI).toFixed(1)}°</div>`; }
  const f = pts.length > 2 ? Lab.fit(pts) : null; if (f) h += `<div class="eq"><small>From the graph of D against L</small>slope = 2 tan θ₀ = ${f.a.toFixed(3)}, so tan θ₀ = ${(f.a / 2).toFixed(3)}, NA = ${Math.sin(Math.atan(f.a / 2)).toFixed(3)}</div>`;
  if (S.reveal) h += `<div class="eq"><small>Revealed</small>${F().nm}: n₁ = ${F().n1}, n₂ = ${F().n2}, NA = √(n₁² − n₂²) = ${NA().toFixed(3)}, θ₀ = ${(th0() * 180 / Math.PI).toFixed(1)}°${v.length ? '. Your mean differs by ' + ((Lab.mean(v) - NA()) / NA() * 100).toFixed(1) + ' %' : ''}</div>`;
  $('#calc').innerHTML = h;
  $('#res').innerHTML = v.length ? `The numerical aperture of the fibre is <b>NA = ${Lab.mean(v).toFixed(3)}</b> and its acceptance angle is <b>${(Math.asin(Lab.mean(v)) * 180 / Math.PI).toFixed(1)}°</b>.` + (S.reveal ? '' : ' Use <b>Reveal fibre specification</b> to compare with n₁ and n₂.') : 'Record readings and type L and D to get your result.';
  $('#sum').innerHTML = `<ul><li>Readings: ${tb.rows.length}</li><li>Mean NA: ${v.length ? '<b>' + Lab.mean(v).toFixed(3) + '</b>' : 'not yet'}</li></ul>`;
  Lab.hint(!tb.rows.length ? 'Set the tilt to 0° so the spot is round. Choose L = 2 cm, put each marker on a spot edge and press <b>Record reading</b>.' : tb.rows.length < 5 ? 'Change L and record more readings. At least five distances between 1 and 10 cm.' : 'Look at the mean NA and the graph of D against L. The line should pass through the origin.');
  drawGraph();
}
function drawGraph() { const cv = $('#cv'); if (!cv || cv.offsetParent === null) return; const P = tb.rows.map(r => [tb.num(r, 'L'), tb.num(r, 'D')]).filter(p => isFinite(p[0]) && isFinite(p[1])), f = P.length > 2 ? Lab.fit(P) : null, ser = [{ pts: P, dots: true, line: false, color: '#1d4ed8' }]; if (f) ser.push({ pts: [[0, f.b], [10, f.a * 10 + f.b]], color: '#16a34a', line: true, lw: 2 }); Lab.plot(cv, { xl: 'L (cm)', yl: 'D (cm)', xmin: 0, xmax: 10, ymin: 0, series: ser, marks: [] }); }
function view() {
  $('#Lo').textContent = S.L.toFixed(2) + ' cm'; $('#tilto').textContent = S.tilt + '°'; $('#mk1o').textContent = S.m1.toFixed(1) + ' mm'; $('#mk2o').textContent = S.m2.toFixed(1) + ' mm';
  drawAp(); drawDg();
  const sp = spot(); $('#rds').innerHTML = `<div class="rd"><small>L</small><b>${S.L.toFixed(2)} cm</b></div><div class="rd"><small>Marker 1 → marker 2</small><b>${(S.m1).toFixed(1)} → ${S.m2.toFixed(1)} mm</b></div><div class="rd"><small>Spot diameter D between markers</small><b>${curD().toFixed(2)} cm</b></div><div class="rd"><small>Spot shape</small><b>${S.tilt === 0 ? 'circular' : 'elliptical (' + (2 * sp.rx / 10).toFixed(2) + ' × ' + (2 * sp.ry / 10).toFixed(2) + ' cm)'}</b></div>`;
}
$('#L').oninput = e => { S.L = +e.target.value; view(); };
$('#tilt').oninput = e => { S.tilt = +e.target.value; view(); };
$('#mk1').oninput = e => { S.m1 = +e.target.value; view(); };
$('#mk2').oninput = e => { S.m2 = +e.target.value; view(); };
$('#rays').onchange = view;
$('#fib').onchange = e => { S.f = +e.target.value; view(); };
$('#rec').onclick = () => { if (S.tilt !== 0) toast($('#toast'), 'Note: the screen is tilted, the spot is elliptical.'); tb.add({ snap: { L: S.L, D: curD() }, v: { n: tb.rows.length + 1, L: '', D: '' } }); };
$('#reveal').onclick = () => { S.reveal = !S.reveal; $('#reveal').textContent = S.reveal ? 'Hide fibre specification' : 'Reveal fibre specification'; calc(); };
$('#reset').onclick = () => { S.L = 3; S.tilt = 0; S.m1 = -20; S.m2 = 20; S.reveal = false; S.perm = Math.random() < .5 ? [0, 1] : [1, 0]; $('#L').value = 3; $('#tilt').value = 0; $('#mk1').value = -20; $('#mk2').value = 20; $('#reveal').textContent = 'Reveal fibre specification'; tb.clear(); view(); calc(); };
S.perm = Math.random() < .5 ? [0, 1] : [1, 0];
view(); calc(); Lab.initMode(() => view());
initQuiz($('#qz'), [
  { q: 'The numerical aperture of a step-index fibre is…', o: ['n₁ − n₂', '√(n₁² − n₂²)', 'n₁ / n₂', 'n₁² + n₂²'], a: 1, e: 'NA = sin θ₀ = √(n₁² − n₂²) for light entering from air.' },
  { q: 'Light is guided in the fibre by…', o: ['refraction in the cladding', 'total internal reflection at the core–cladding boundary', 'absorption', 'diffraction'], a: 1, e: 'Rays that meet the boundary beyond the critical angle are totally reflected.' },
  { q: 'If the screen distance L is doubled, the spot diameter D…', o: ['stays the same', 'doubles', 'halves', 'becomes four times'], a: 1, e: 'D = 2 L tan θ₀, so D is proportional to L.' },
  { q: 'A larger NA means…', o: ['a smaller acceptance angle', 'a larger acceptance angle', 'no change in the angle', 'a shorter fibre'], a: 1, e: 'θ₀ = sin⁻¹(NA) grows with NA, so the fibre accepts light from a wider cone.' },
  { q: 'If the screen is tilted, the spot becomes elliptical and the measured D…', o: ['is unchanged', 'is larger along the tilt direction and gives a wrong NA', 'is zero', 'is smaller in every direction'], a: 1, e: 'The cone meets the screen obliquely, so the spot is stretched, and D no longer equals 2 L tan θ₀.' }
]);
Lab.numq($('#nq'), [
  { q: 'A fibre has n₁ = 1.48 and n₂ = 1.46. Find NA = √(n₁² − n₂²).', unit: '', ans: 0.2425, tol: 0.01, sol: 'NA = √(2.1904 − 2.1316) = √0.0588 = 0.2425.' },
  { q: 'The spot is 4.0 cm across on a screen 3.0 cm from the fibre. Find the NA = D / √(4L² + D²).', unit: '', ans: 0.5547, tol: 0.01, sol: 'NA = 4 / √(36 + 16) = 4 / 7.211 = 0.555.' },
  { q: 'For NA = 0.50 find the acceptance angle θ₀ = sin⁻¹(NA).', unit: '°', ans: 30, tol: 0.01, sol: 'θ₀ = sin⁻¹(0.5) = 30°.' }
]);
