/* Experiment 1: Ohm's law. I = V / R computed from the slider values. */
const VMAX = 12;
let rows = [];
const vs = $('#vs'), rs = $('#rs');
const svg = $('#svg');
let flows = {}, tV, tI;
const Veff = () => BS.on ? +vs.value : 0;
const okConn = () => BS.on && BS.conn === 'ok';

function buildCircuit() {
  svg.innerHTML = '';
  const g = el('g', {}, svg), gf = el('g', {}, svg), gs = el('g', {}, svg);
  // wires: battery(60,150) top -> up to y=50 -> right ... ammeter at x=220 ... junction x=380 ... resistor right x=460
  wire(g, 'M60,136 V50 H203'); wire(g, 'M237,50 H460 V115'); wire(g, 'M460,185 V250 H60 V164');
  wire(g, 'M380,50 V133'); wire(g, 'M380,167 V250'); // voltmeter branch (ideal, infinite resistance)
  // flow (conventional current: + terminal, through A, then through R, back to - terminal)
  flows.a = flowPath(gf, 'M60,136 V50 H203', 0);
  flows.b = flowPath(gf, 'M237,50 H460 V115', 0);
  flows.c = flowPath(gf, 'M460,185 V250 H60 V164', 0);
  dot(g, 380, 50); dot(g, 380, 250);
  battery(gs, 60, 150, 'DC');
  resistor(gs, 460, 150, true, 'R');
  meter(gs, 220, 50, 'A', '#b91c1c', 'tA'); tI = $('#tA');
  tI.setAttribute('y', 18);
  meter(gs, 380, 150, 'V', '#1d4ed8', 'tV'); tV = $('#tV');
  tV.setAttribute('x', 335); tV.setAttribute('y', 154); tV.setAttribute('text-anchor', 'end');
  el('text', { x: 260, y: 285, 'text-anchor': 'middle', 'font-size': 13, fill: '#5b6b82' }, g, 'Conventional current flows out of the + terminal');
}

function regress(pts) { // fit V = a I + b
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.I, 0) / n, my = pts.reduce((s, p) => s + p.V, 0) / n;
  let sxx = 0, sxy = 0, syy = 0;
  pts.forEach(p => { sxx += (p.I - mx) ** 2; sxy += (p.I - mx) * (p.V - my); syy += (p.V - my) ** 2; });
  if (sxx < 1e-18) return null;
  const a = sxy / sxx, b = my - a * mx;
  return { a, b, r2: syy ? sxy * sxy / (sxx * syy) : 1 };
}

function update() {
  const Vs = +vs.value, V = Veff(), R = +rs.value, I = V / R;
  $('#vo').textContent = V.toFixed(1) + ' V'; $('#ro').textContent = fmtOhm(R);
  $('#rV').textContent = fmtV(V); $('#rR').textContent = fmtOhm(R); $('#rI').textContent = fmtI(I);
  $('#rVI').textContent = V > 0 ? (V / I).toFixed(1) + ' Ω' : '—';
  Bench.diagramKey(svg, 60, 136, 50);
  Bench.render('ohm', { Vs, V, R, I });
  tV.textContent = fmtV(V); tI.textContent = fmtI(I);
  Object.values(flows).forEach(p => setFlow(p, I));
  drawTable(); drawCalc(); drawGraph(); drawResult();
}

function drawTable() {
  const tb = $('#tb');
  if (!rows.length) { tb.innerHTML = '<tr><td class="empty" colspan="5">No readings yet. Press "Record reading".</td></tr>'; return; }
  tb.innerHTML = rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.V.toFixed(2)}</td><td>${mA(r.I)}</td><td>${r.I > 0 ? (r.V / r.I).toFixed(1) : '—'}</td><td><button class="sec" data-d="${i}" title="Delete row">✕</button></td></tr>`).join('');
  tb.querySelectorAll('button').forEach(b => b.onclick = () => { rows.splice(+b.dataset.d, 1); update(); });
}

function drawCalc() {
  const R = +rs.value, c = $('#calc');
  const f = regress(rows);
  const live = `<div class="eq"><small>Ohm's law at the live setting</small>I = V/R = ${Veff().toFixed(2)} V / ${R} Ω = ${fmtI(Veff() / R)}</div>`;
  if (!f) { c.innerHTML = live + '<div class="eq"><small>Slope of V–I graph</small>Record at least two readings at different voltages.</div>'; return; }
  const mean = rows.filter(r => r.I > 0).reduce((s, r) => s + r.V / r.I, 0) / rows.filter(r => r.I > 0).length;
  const dev = Math.abs(f.a - R) / R * 100;
  c.innerHTML = live +
    `<div class="eq"><small>Slope of best-fit line (ΔV/ΔI)</small>slope = ${f.a.toFixed(2)} V/A = ${f.a.toFixed(2)} Ω</div>` +
    `<div class="eq"><small>Resistance set in the simulation</small>R = ${R} Ω &nbsp; (difference ${dev.toFixed(2)} %)</div>` +
    `<div class="eq"><small>Mean of V/I from the table</small>R<sub>mean</sub> = ${mean.toFixed(2)} Ω</div>` +
    `<div class="eq"><small>Intercept of the line on the V axis</small>c = ${(Math.abs(f.b) < 5e-4 ? 0 : f.b).toFixed(3)} V (ideal value 0)</div>` +
    `<div class="eq"><small>Straight-line fit quality</small>r² = ${f.r2.toFixed(5)}</div>` +
    `<div class="eq"><small>Conductance 1/slope</small>I/V = ${(1 / f.a * 1000).toFixed(3)} mS (constant)</div>`;
}

function drawGraph() {
  const c = $('#cv'), R = +rs.value;
  const { x, w, h } = setupCanvas(c, Math.min(420, Math.max(280, c.clientWidth * 0.6)));
  const L = 62, Rr = 16, T = 16, B = 46, pw = w - L - Rr, ph = h - T - B;
  const Imax = VMAX / R * 1000; // mA axis
  const sx = i => L + i / Imax * pw, sy = v => T + ph - v / VMAX * ph;
  x.clearRect(0, 0, w, h); x.font = '12px system-ui'; x.strokeStyle = '#e5ebf5'; x.fillStyle = '#5b6b82';
  const sI = niceStep(Imax, 6);
  x.textAlign = 'center';
  for (let i = 0; i <= Imax + 1e-9; i += sI) { x.beginPath(); x.moveTo(sx(i), T); x.lineTo(sx(i), T + ph); x.stroke(); x.fillText(+i.toPrecision(3), sx(i), T + ph + 16); }
  x.textAlign = 'right';
  for (let v = 0; v <= VMAX; v += 2) { x.beginPath(); x.moveTo(L, sy(v)); x.lineTo(w - Rr, sy(v)); x.stroke(); x.fillText(v, L - 6, sy(v) + 4); }
  x.strokeStyle = '#334155'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(L, T); x.lineTo(L, T + ph); x.lineTo(w - Rr, T + ph); x.stroke(); x.lineWidth = 1;
  x.fillStyle = '#0f172a'; x.textAlign = 'center'; x.font = '13px system-ui'; x.fillText('Current I (mA)', L + pw / 2, h - 6);
  x.save(); x.translate(14, T + ph / 2); x.rotate(-Math.PI / 2); x.fillText('Voltage V (V)', 0, 0); x.restore();
  const f = regress(rows);
  if (f) {
    x.strokeStyle = '#1d4ed8'; x.lineWidth = 2; x.beginPath();
    x.beginPath(); x.moveTo(sx(0), sy(f.b)); x.lineTo(sx(Imax), sy(f.a * Imax / 1000 + f.b)); x.stroke(); x.lineWidth = 1;
  }
  rows.forEach(r => { x.fillStyle = '#1d4ed8'; x.beginPath(); x.arc(sx(r.I * 1000), sy(r.V), 5, 0, 7); x.fill(); });
  const V = Veff(), I = V / R * 1000;
  x.setLineDash([4, 4]); x.strokeStyle = '#f59e0b'; x.beginPath(); x.moveTo(sx(I), sy(V)); x.lineTo(sx(I), T + ph); x.moveTo(sx(I), sy(V)); x.lineTo(L, sy(V)); x.stroke(); x.setLineDash([]);
  x.lineWidth = 3; x.beginPath(); x.arc(sx(I), sy(V), 7, 0, 7); x.stroke(); x.lineWidth = 1;
}

function drawResult() {
  const r = $('#res'), f = regress(rows), R = +rs.value;
  if (rows.length < 3 || !f) { r.textContent = 'Record at least three readings at different voltages to obtain the result.'; return; }
  const dev = Math.abs(f.a - R) / R * 100;
  r.innerHTML = `The V–I graph is a straight line passing (almost) through the origin, with intercept ${(Math.abs(f.b) < 5e-4 ? 0 : f.b).toFixed(3)} V and r² = ${f.r2.toFixed(5)}. The current is therefore directly proportional to the applied voltage, so <b>Ohm's law is verified</b> for this resistor at constant temperature. The slope gives R = <b>${f.a.toFixed(2)} Ω</b>, which differs by ${dev.toFixed(2)} % from the set value of ${R} Ω.`;
}

function record() {
  if (!okConn()) { toast($('#toast'), BS.on ? 'Fix the meter connections first: the ammeter must be in series and the voltmeter across the resistor.' : 'The key is open, so there is no current. Close the key before recording.'); return false; }
  const V = +vs.value, R = +rs.value;
  let Vm = V, Im = V / R;
  if ($('#noise').checked && V > 0) { // simulated instrument error, uniform ±0.5 %
    Vm = V * (1 + (Math.random() - .5) * 0.01); Im = Im * (1 + (Math.random() - .5) * 0.01);
  }
  rows.push({ V: +Vm.toFixed(2), I: +Im.toFixed(6) });
  update(); return true;
}
rs.addEventListener('input', () => { if (rows.length) { rows = []; toast($('#toast'), 'Resistance changed, so the observation table was cleared. Ohm\'s law needs a constant R.'); } update(); });
vs.addEventListener('input', update);
$('#rec').onclick = record;
$('#clr').onclick = () => { rows = []; update(); };
$('#sweep').onclick = () => { if (!okConn()) { record(); return; } rows = []; for (let v = 1; v <= 10; v++) { vs.value = v; record(); } update(); };
window.addEventListener('resize', drawGraph);
Bench.init({ type: 'ohm', reset: () => { rows = []; } });
buildCircuit(); update();
initQuiz($('#qz'), [
  { q: "Ohm's law states that, at constant temperature, the current through a conductor is…", o: ['inversely proportional to the voltage', 'directly proportional to the voltage', 'independent of the voltage', 'proportional to the square of the voltage'], a: 1, e: 'I ∝ V when temperature and other physical conditions are constant, so V/I = R is constant.' },
  { q: 'On a graph of V (y-axis) against I (x-axis), the slope of the straight line gives…', o: ['the power', 'the conductance', 'the resistance', 'the charge'], a: 2, e: 'V = IR, so ΔV/ΔI = R.' },
  { q: 'A 20 Ω resistor is connected to a 5 V source. The current is…', o: ['0.25 A', '4 A', '100 A', '0.25 mA'], a: 0, e: 'I = V/R = 5 / 20 = 0.25 A.' },
  { q: 'Which of these is a non-ohmic device?', o: ['Nichrome wire at constant temperature', 'Carbon resistor at constant temperature', 'Copper wire at constant temperature', 'Semiconductor diode'], a: 3, e: 'A diode has a curved, non-linear V–I characteristic, so V/I is not constant.' },
  { q: 'If the voltage across a fixed resistor is doubled, the current becomes…', o: ['half', 'double', 'four times', 'unchanged'], a: 1, e: 'With R fixed, I = V/R, so doubling V doubles I.' }
]);
