/* Experiment 3: resistors in series. All values computed from V and R1..R3. */
const ids = ['r1', 'r2', 'r3'];
let rows = [], flows = [], texts = {};
const svg = $('#svg'), XS = [190, 340, 490];

function sim() {
  const Vs = +$('#vs').value, V = BS.on ? Vs : 0, n = $('#third').checked ? 3 : 2;
  const R = ids.map(i => +$('#' + i).value);
  const Rq = R.slice(0, n).reduce((a, b) => a + b, 0);
  const I = V / Rq, Vd = R.map((r, k) => k < n ? I * r : 0);
  return { Vs, V, n, R, Rq, I, Vd, Rm: I > 0 ? V / I : Rq };
}
const sumN = (R, k) => R.slice(0, k).reduce((a, b) => a + b, 0);

function build() {
  const s = sim(), n = s.n;
  svg.innerHTML = ''; flows = []; texts = {};
  const g = el('g', {}, svg), gf = el('g', {}, svg), gs = el('g', {}, svg), top = 50, bot = 270, xr = 590, half = 40;
  // top rail with resistor spans
  let d = 'M70,136 V50', path = 'M70,136 V50';
  let x = 70;
  const segs = [];
  for (let k = 0; k < 3; k++) {
    if (k < n) { segs.push([x, XS[k] - half]); x = XS[k] + half; }
  }
  segs.forEach(([a, b]) => wire(g, `M${a},${top} H${b}`));
  wire(g, `M${x},${top} H${xr} V115`); wire(g, `M${xr},185 V${bot} H70 V164`); wire(g, 'M70,136 V50');
  // flow: continuous path around loop
  let fp = `M70,136 V${top}`;
  for (let k = 0; k < n; k++) fp += ` H${XS[k] - half} M${XS[k] + half},${top}`;
  fp += ` H${xr} V115`;
  // use separate segments for flow so gaps under resistors still show dots through them
  const loop = `M70,136 V${top} H${xr} V115`;
  flows.push(flowPath(gf, loop, 0)); flows.push(flowPath(gf, `M${xr},185 V${bot} H70 V164`, 0));
  [0, 1, 2].forEach(k => {
    const on = k < n, cx = XS[k];
    if (on) {
      el('g', {}, g);
      resistor(gs, cx, top, false, 'R' + (k + 1), 80);
      // voltmeter across this resistor
      wire(g, `M${cx - half},${top} V150 H${cx - 17}`); wire(g, `M${cx + 17},150 H${cx + half} V${top}`);
      dot(g, cx - half, top); dot(g, cx + half, top);
      meter(gs, cx, 150, 'V', '#1d4ed8', 'tv' + k); texts['v' + k] = $('#tv' + k);
    } else {
      el('text', { x: cx, y: 100, 'text-anchor': 'middle', 'font-size': 12, fill: '#94a3b8' }, g, 'R' + (k + 1) + ' not connected');
    }
  });
  battery(gs, 70, 150, 'DC');
  meter(gs, xr, 150, 'A', '#b91c1c', 'tai'); texts.a = $('#tai'); 
  el('text', { x: 320, y: 312, 'text-anchor': 'middle', 'font-size': 13, fill: '#5b6b82' }, g, 'The same current I flows through the ammeter and every resistor');
}

function update() {
  const s = sim();
  if (svg.dataset.n !== String(s.n)) { build(); svg.dataset.n = String(s.n); }
  $('#vo').textContent = s.V.toFixed(1) + ' V';
  ids.forEach((id, k) => $('#o' + (k + 1)).textContent = fmtOhm(s.R[k]));
  $('#r3').disabled = s.n < 3;
  $('#rV').textContent = fmtV(s.V); $('#rI').textContent = fmtI(s.I);
  $('#rRq').textContent = fmtOhm(s.Rq); $('#rRm').textContent = fmtOhm(+s.Rm.toFixed(2));
  texts.a.textContent = fmtI(s.I);
  for (let k = 0; k < s.n; k++) texts['v' + k].textContent = fmtV(s.Vd[k]);
  flows.forEach(p => setFlow(p, s.I));
  Bench.diagramKey(svg, 70, 136, 50);
  Bench.render('ser', { Vs: s.Vs, V: s.V, n: s.n, R: s.R, I: s.I, Vd: s.Vd });
  table(); calc(s); charts(s); result(s);
}

function table() {
  const tb = $('#tb');
  if (!rows.length) { tb.innerHTML = '<tr><td class="empty" colspan="12">No readings yet. Press "Record reading".</td></tr>'; return; }
  tb.innerHTML = rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.V.toFixed(2)}</td><td>${r.R[0]}</td><td>${r.R[1]}</td><td>${r.n > 2 ? r.R[2] : '—'}</td><td>${mA(r.I)}</td><td>${r.Vd[0].toFixed(3)}</td><td>${r.Vd[1].toFixed(3)}</td><td>${r.n > 2 ? r.Vd[2].toFixed(3) : '—'}</td><td>${r.Vd.reduce((a, b) => a + b, 0).toFixed(3)}</td><td>${r.Rm.toFixed(2)}</td><td>${r.Rq}</td></tr>`).join('');
}

function calc(s) {
  const k = s.n, c = $('#calc');
  c.innerHTML =
    `<div class="eq"><small>Equivalent resistance, formula</small>R<sub>eq</sub> = ${s.R.slice(0, k).join(' + ')} = ${s.Rq} Ω</div>` +
    `<div class="eq"><small>Circuit current (same everywhere)</small>I = V/R<sub>eq</sub> = ${s.V.toFixed(2)} / ${s.Rq} = ${fmtI(s.I)}</div>` +
    s.Vd.slice(0, k).map((v, j) => `<div class="eq"><small>Voltage drop across R${'₁₂₃'[j]}</small>V${'₁₂₃'[j]} = I R${'₁₂₃'[j]} = ${(s.I * 1e3).toFixed(3)} mA × ${s.R[j]} Ω = ${v.toFixed(3)} V</div>`).join('') +
    `<div class="eq"><small>Kirchhoff's voltage law</small>${s.Vd.slice(0, k).map(v => v.toFixed(3)).join(' + ')} = ${s.Vd.slice(0, k).reduce((a, b) => a + b, 0).toFixed(3)} V = V (source ${s.V.toFixed(2)} V)</div>` +
    `<div class="eq"><small>Equivalent resistance, from meters</small>R<sub>eq</sub> = V / I = ${s.V.toFixed(2)} / ${s.I.toFixed(5)} = ${s.Rm.toFixed(2)} Ω</div>` +
    `<div class="eq"><small>Check</small>R<sub>eq</sub> (${s.Rq} Ω) is greater than the largest resistor (${Math.max(...s.R.slice(0, k))} Ω)</div>`;
}

function charts(s) {
  barChart($('#c1'), ['R₁ only', 'R₁ + R₂', 'R₁ + R₂ + R₃'], [1, 2, 3].map(k => sumN(s.R, k)), 'Ω', ['#64748b', '#0ea5e9', '#1d4ed8'], s.n === 3 ? [0, 1, 2] : [0, 1]);
  const labels = ['V₁', 'V₂'].concat(s.n > 2 ? ['V₃'] : []).concat(['V source']);
  barChart($('#c2'), labels, s.Vd.slice(0, s.n).concat([s.V]), 'V', ['#f59e0b', '#f59e0b', '#f59e0b', '#b91c1c']);
}

function result(s) {
  let t = `For R₁ = ${s.R[0]} Ω, R₂ = ${s.R[1]} Ω${s.n > 2 ? ', R₃ = ' + s.R[2] + ' Ω' : ''} at V = ${s.V.toFixed(2)} V, the measured R<sub>eq</sub> = V/I = <b>${s.Rm.toFixed(2)} Ω</b> equals R₁ + R₂${s.n > 2 ? ' + R₃' : ''} = <b>${s.Rq} Ω</b>, so R<sub>eq</sub> = ΣR is verified. The same current (${fmtI(s.I)}) flows through every resistor, and the voltage drops add up to the source voltage. Adding resistors in series raised R<sub>eq</sub> from ${s.R[0]} Ω to ${sumN(s.R, 2)} Ω${s.n > 2 ? ' and then to ' + sumN(s.R, 3) + ' Ω' : ''}.`;
  if (rows.length) {
    const d = Math.max(...rows.map(x => Math.abs(x.Rm - x.Rq) / x.Rq * 100));
    t += ` Over the ${rows.length} recorded reading(s) the largest difference between V/I and ΣR is ${d.toFixed(3)} %.`;
  }
  $('#res').innerHTML = t;
}

function record() { if (!BS.on) { alert('The key is open, so no current flows. Close the key before recording a reading.'); return; } const s = sim(); rows.push({ V: s.V, R: s.R.slice(), n: s.n, I: s.I, Vd: s.Vd.slice(), Rm: s.Rm, Rq: s.Rq }); update(); }
['vs', 'r1', 'r2', 'r3', 'third'].forEach(i => $('#' + i).addEventListener('input', update));
$('#third').addEventListener('change', update);
$('#rec').onclick = record; $('#clr').onclick = () => { rows = []; update(); };
window.addEventListener('resize', () => charts(sim()));
Bench.init({ type: 'ser', reset: () => { rows = []; } });
update();
initQuiz($('#qz'), [
  { q: 'Three resistors of 10 Ω, 20 Ω and 30 Ω are connected in series. R_eq is…', o: ['5.45 Ω', '20 Ω', '60 Ω', '6000 Ω'], a: 2, e: 'In series the resistances add: 10 + 20 + 30 = 60 Ω.' },
  { q: 'Which quantity is the same through every resistor in a series circuit?', o: ['Voltage', 'Power', 'Current', 'Resistance'], a: 2, e: 'There is a single path, so the same current flows through all elements.' },
  { q: 'When another resistor is added in series, the equivalent resistance…', o: ['decreases', 'increases', 'stays the same', 'becomes zero'], a: 1, e: 'R_eq = R₁ + R₂ + …, so each added resistor makes R_eq larger and the current smaller.' },
  { q: 'A 12 V source drives 100 Ω and 200 Ω in series. The voltage across the 200 Ω resistor is…', o: ['4 V', '6 V', '8 V', '12 V'], a: 2, e: 'I = 12/300 = 0.04 A, so V = 0.04 × 200 = 8 V.' },
  { q: 'In a series circuit one resistor burns out (open circuit). The current in the circuit becomes…', o: ['double', 'zero', 'unchanged', 'half'], a: 1, e: 'The only path is broken, so no current flows anywhere in the circuit.' }
]);
