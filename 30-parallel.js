/* Experiment 2: resistors in parallel. All values computed from V and R1..R3. */
const ids = ['r1', 'r2', 'r3'];
let rows = [], flows = [], texts = {};
const svg = $('#svg'), BX = [250, 390, 530];

function sim() {
  const Vs = +$('#vs').value, V = BS.on ? Vs : 0, n = $('#third').checked ? 3 : 2;
  const R = ids.map(i => +$('#' + i).value);
  const I = R.map((r, k) => k < n ? V / r : 0);
  const It = I.reduce((a, b) => a + b, 0);
  const Req = 1 / R.slice(0, n).reduce((s, r) => s + 1 / r, 0);
  return { Vs, V, n, R, I, It, Req, Rm: It > 0 ? V / It : Req };
}
const eqN = (R, k) => 1 / R.slice(0, k).reduce((s, r) => s + 1 / r, 0);

function build() {
  const s = sim(), n = s.n;
  svg.innerHTML = ''; flows = []; texts = {};
  const g = el('g', {}, svg), gf = el('g', {}, svg), gs = el('g', {}, svg), last = BX[n - 1], top = 50, bot = 310;
  // rails and source branch
  wire(g, `M70,136 V${top} H133`); wire(g, `M167,${top} H${last}`);
  wire(g, `M${last},${bot} H70 V164`);
  // voltmeter across the combination at x=205
  wire(g, `M205,${top} V133`); wire(g, `M205,167 V${bot}`);
  dot(g, 205, top); dot(g, 205, bot);
  for (let k = 0; k < 3; k++) {
    const x = BX[k], on = k < n;
    if (on) {
      wire(g, `M${x},${top} V128`); wire(g, `M${x},172 V200`); wire(g, `M${x},${200} V${bot}`);
      dot(g, x, top); dot(g, x, bot);
    }
    
    resistor(gs, x, 150, true, 'R' + (k + 1), 64);
    if (on) {
      meter(gs, x, 235, 'A', '#b91c1c', 'ta' + k);
      texts['a' + k] = $('#ta' + k); texts['a' + k].setAttribute('x', x + 24); texts['a' + k].setAttribute('y', 240); texts['a' + k].setAttribute('text-anchor', 'start');
      el('text', { x: x + 24, y: 160, 'font-size': 12, fill: '#475569' }, g).textContent = '';
      texts['r' + k] = el('text', { x: x + 24, y: 172, 'font-size': 12, 'font-weight': 600, fill: '#475569' }, g, '');
    } else {
      el('text', { x: x + 24, y: 150, 'font-size': 12, fill: '#94a3b8' }, g, 'not connected');
    }
  }
  // fix: the branch ammeter sits on the wire; mask wire under it handled by circle fill
  battery(gs, 70, 150, 'DC');
  meter(gs, 150, top, 'A', '#b91c1c', 'tat'); texts.at = $('#tat'); texts.at.setAttribute('y', top - 26);
  meter(gs, 205, 150, 'V', '#1d4ed8', 'tvv'); texts.vv = $('#tvv'); texts.vv.setAttribute('x', 190); texts.vv.setAttribute('text-anchor', 'end'); texts.vv.setAttribute('y', 154);
  // flows (conventional current, in direction of travel)
  const Ik = s.I;
  flows.push([flowPath(gf, `M70,136 V${top} H133`, 0), () => sim().It]);
  flows.push([flowPath(gf, `M167,${top} H${BX[0]}`, 0), () => sim().It]);
  flows.push([flowPath(gf, `M${BX[0]},${bot} H70 V164`, 0), () => sim().It]);
  for (let k = 0; k < n; k++) flows.push([flowPath(gf, `M${BX[k]},${top} V${bot}`, 0), () => sim().I[k]]);
  for (let k = 0; k < n - 1; k++) {
    flows.push([flowPath(gf, `M${BX[k]},${top} H${BX[k + 1]}`, 0), () => { const q = sim(); return q.I.slice(k + 1).reduce((a, b) => a + b, 0); }]);
    flows.push([flowPath(gf, `M${BX[k + 1]},${bot} H${BX[k]}`, 0), () => { const q = sim(); return q.I.slice(k + 1).reduce((a, b) => a + b, 0); }]);
  }
  // bottom rail drawn with flow only along bottom between source and first branch handled by the main bottom path
  el('text', { x: 320, y: 345, 'text-anchor': 'middle', 'font-size': 13, fill: '#5b6b82' }, g, 'The same voltage V appears across every branch');
}

function update() {
  const s = sim();
  if (+$('#third').checked !== (svg.dataset.n === '3') ) { }
  if (svg.dataset.n !== String(s.n)) { build(); svg.dataset.n = String(s.n); }
  $('#vo').textContent = s.V.toFixed(1) + ' V';
  ids.forEach((id, k) => $('#o' + (k + 1)).textContent = fmtOhm(s.R[k]));
  $('#r3').disabled = s.n < 3;
  $('#rV').textContent = fmtV(s.V); $('#rIt').textContent = fmtI(s.It);
  $('#rRq').textContent = fmtOhm(+s.Req.toFixed(2)); $('#rRm').textContent = fmtOhm(+s.Rm.toFixed(2));
  texts.vv.textContent = fmtV(s.V); texts.at.textContent = fmtI(s.It);
  for (let k = 0; k < s.n; k++) { texts['a' + k].textContent = fmtI(s.I[k]); texts['r' + k].textContent = `V = ${s.V.toFixed(2)} V`; }
  flows.forEach(([p, f]) => setFlow(p, f()));
  Bench.diagramKey(svg, 70, 136, 50);
  Bench.render('par', { Vs: s.Vs, V: s.V, n: s.n, R: s.R, I: s.I, It: s.It });
  table(); calc(); charts(s); result(s);
}

function table() {
  const tb = $('#tb');
  if (!rows.length) { tb.innerHTML = '<tr><td class="empty" colspan="11">No readings yet. Press "Record reading".</td></tr>'; return; }
  tb.innerHTML = rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.V.toFixed(2)}</td><td>${r.R[0]}</td><td>${r.R[1]}</td><td>${r.n > 2 ? r.R[2] : '—'}</td><td>${mA(r.I[0])}</td><td>${mA(r.I[1])}</td><td>${r.n > 2 ? mA(r.I[2]) : '—'}</td><td>${mA(r.It)}</td><td>${r.Rm.toFixed(2)}</td><td>${r.Req.toFixed(2)}</td></tr>`).join('');
}

function calc() {
  const s = sim(), c = $('#calc'), k = s.n;
  const terms = s.R.slice(0, k).map(r => `1/${r}`).join(' + ');
  const inv = s.R.slice(0, k).reduce((a, r) => a + 1 / r, 0);
  c.innerHTML =
    `<div class="eq"><small>Voltage across each branch</small>V₁ = V₂ ${k > 2 ? '= V₃ ' : ''}= V = ${s.V.toFixed(2)} V</div>` +
    s.I.slice(0, k).map((i, j) => `<div class="eq"><small>Branch ${j + 1} current</small>I${'₁₂₃'[j]} = V/R${'₁₂₃'[j]} = ${s.V.toFixed(2)} / ${s.R[j]} = ${fmtI(i)}</div>`).join('') +
    `<div class="eq"><small>Total current (Kirchhoff's current law)</small>I = ${s.I.slice(0, k).map(i => (i * 1e3).toFixed(2)).join(' + ')} = ${fmtI(s.It)}</div>` +
    `<div class="eq"><small>Equivalent resistance, formula</small>1/R<sub>eq</sub> = ${terms} = ${inv.toFixed(5)} S<br>R<sub>eq</sub> = ${s.Req.toFixed(2)} Ω</div>` +
    `<div class="eq"><small>Equivalent resistance, from meters</small>R<sub>eq</sub> = V / I = ${s.V.toFixed(2)} / ${s.It.toFixed(5)} = ${s.Rm.toFixed(2)} Ω</div>` +
    `<div class="eq"><small>Check</small>R<sub>eq</sub> (${s.Req.toFixed(2)} Ω) is less than the smallest resistor (${Math.min(...s.R.slice(0, k))} Ω)</div>`;
}

function charts(s) {
  const eq = [1, 2, 3].map(k => eqN(s.R, k));
  barChart($('#c1'), ['R₁ only', 'R₁ ∥ R₂', 'R₁ ∥ R₂ ∥ R₃'], eq, 'Ω', ['#64748b', '#0ea5e9', '#1d4ed8'], s.n === 3 ? [0, 1, 2] : [0, 1]);
  const labels = ['I₁', 'I₂'].concat(s.n > 2 ? ['I₃'] : []).concat(['I total']);
  const vals = s.I.slice(0, s.n).map(i => i * 1e3).concat([s.It * 1e3]);
  barChart($('#c2'), labels, vals, 'mA', ['#f59e0b', '#f59e0b', '#f59e0b', '#b91c1c']);
}

function result(s) {
  const r = $('#res');
  const eq = [1, 2, 3].map(k => eqN(s.R, k));
  let t = `For R₁ = ${s.R[0]} Ω, R₂ = ${s.R[1]} Ω${s.n > 2 ? ', R₃ = ' + s.R[2] + ' Ω' : ''} at V = ${s.V.toFixed(2)} V, the measured R<sub>eq</sub> = V/I = <b>${s.Rm.toFixed(2)} Ω</b> and the formula gives <b>${s.Req.toFixed(2)} Ω</b>, so 1/R<sub>eq</sub> = Σ 1/R is verified. The potential difference across every branch is the same (${s.V.toFixed(2)} V) and the total current is the sum of the branch currents. Connecting more resistors in parallel lowered R<sub>eq</sub> from ${eq[0].toFixed(2)} Ω to ${eq[1].toFixed(2)} Ω${s.n > 2 ? ' and then to ' + eq[2].toFixed(2) + ' Ω' : ''}.`;
  if (rows.length) {
    const d = Math.max(...rows.map(x => Math.abs(x.Rm - x.Req) / x.Req * 100));
    t += ` Over the ${rows.length} recorded reading(s) the largest difference between V/I and the formula is ${d.toFixed(3)} %.`;
  }
  r.innerHTML = t;
}

function record() {
  if (!BS.on) { alert('The key is open, so no current flows. Close the key before recording a reading.'); return; }
  const s = sim();
  rows.push({ V: s.V, R: s.R.slice(), I: s.I.slice(), n: s.n, It: s.It, Rm: s.Rm, Req: s.Req }); update();
}
['vs', 'r1', 'r2', 'r3', 'third'].forEach(i => $('#' + i).addEventListener('input', update));
$('#third').addEventListener('change', update);
$('#rec').onclick = record; $('#clr').onclick = () => { rows = []; update(); };
window.addEventListener('resize', () => charts(sim()));
Bench.init({ type: 'par', reset: () => { rows = []; } });
update();
initQuiz($('#qz'), [
  { q: 'Two 10 Ω resistors are connected in parallel. The equivalent resistance is…', o: ['20 Ω', '10 Ω', '5 Ω', '2.5 Ω'], a: 2, e: '1/R = 1/10 + 1/10 = 1/5, so R = 5 Ω.' },
  { q: 'Which quantity is the same across every branch of a parallel combination?', o: ['Current', 'Potential difference', 'Power', 'Resistance'], a: 1, e: 'All branches are joined between the same two nodes, so they share the same potential difference.' },
  { q: 'When one more resistor is connected in parallel, the equivalent resistance…', o: ['increases', 'decreases', 'stays the same', 'becomes infinite'], a: 1, e: 'A new branch gives the current an extra path, so the total conductance rises and R_eq falls.' },
  { q: 'What is the equivalent resistance of 6 Ω and 3 Ω in parallel?', o: ['9 Ω', '4.5 Ω', '2 Ω', '0.5 Ω'], a: 2, e: 'R = (6 × 3)/(6 + 3) = 18/9 = 2 Ω.' },
  { q: 'A 12 V source is connected across 4 Ω and 12 Ω in parallel. The total current is…', o: ['0.75 A', '1 A', '3 A', '4 A'], a: 3, e: 'I₁ = 12/4 = 3 A, I₂ = 12/12 = 1 A, so I = 3 + 1 = 4 A.' }
]);
