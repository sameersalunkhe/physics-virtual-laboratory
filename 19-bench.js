/* Virtual laboratory bench: realistic instruments drawn as SVG next to the circuit diagram.
   Every number on the bench is passed in from the experiment's sim() (the same state that drives
   the circuit diagram, the calculations, the table and the graphs). Nothing here computes its own readings
   except the display-only wrong-connection cases (ideal ammeter across a resistor, ideal voltmeter in series). */
const BS = { on: true, am: 't', vm: 'all', conn: 'ok' };
const Bench = (() => {
  const CN = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
  const CC = ['#161616', '#7c3f12', '#dc2626', '#f97316', '#facc15', '#16a34a', '#2563eb', '#7c3aed', '#9ca3af', '#f8fafc'];
  let cfg = null, svgEl = null, ctl = null, drag = false;

  function bands(R) {
    let e = Math.max(0, Math.floor(Math.log10(R)) - 1);
    const m = Math.round(R / Math.pow(10, e));
    return [Math.floor(m / 10), m % 10, e];
  }
  const bandNames = R => { const b = bands(R); return `${CN[b[0]]}, ${CN[b[1]]}, ${CN[b[2]]}, gold`; };
  const ohm = r => r >= 1000 ? (r / 1000).toFixed(r % 1000 ? 2 : 0) + ' kΩ' : r + ' Ω';
  const meterI = a => {
    const x = Math.abs(a);
    if (x === 0) return ['0.00', 'mA'];
    if (x >= 1) return [a.toFixed(3), 'A'];
    if (x >= 0.01e-3 * 1) { if (x * 1e3 >= 0.01) return [(a * 1e3).toFixed(2), 'mA']; }
    return [(a * 1e6).toFixed(1), 'µA'];
  };
  const meterV = v => [v.toFixed(2), 'V'];

  function defs(s) {
    s.innerHTML = `<defs>
<linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a66"/><stop offset=".5" stop-color="#a97b49"/><stop offset="1" stop-color="#8d6238"/></linearGradient>
<linearGradient id="gPsu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#64748b"/><stop offset=".08" stop-color="#475569"/><stop offset="1" stop-color="#1e293b"/></linearGradient>
<linearGradient id="gMeterA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#52525b"/><stop offset="1" stop-color="#18181b"/></linearGradient>
<linearGradient id="gBoard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d6b45"/><stop offset="1" stop-color="#14532d"/></linearGradient>
<linearGradient id="gBrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#92610f"/></linearGradient>
<linearGradient id="gSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f5f9"/><stop offset=".5" stop-color="#94a3b8"/><stop offset="1" stop-color="#64748b"/></linearGradient>
<linearGradient id="gRes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9c6"/><stop offset=".45" stop-color="#e0b97c"/><stop offset="1" stop-color="#b98c4f"/></linearGradient>
<linearGradient id="gBake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f3f46"/><stop offset="1" stop-color="#0f0f12"/></linearGradient>
<radialGradient id="gKnob" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#f8fafc"/><stop offset=".45" stop-color="#94a3b8"/><stop offset="1" stop-color="#334155"/></radialGradient>
<radialGradient id="gRed" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fecaca"/><stop offset=".5" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient>
<radialGradient id="gBlk" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#9ca3af"/><stop offset=".5" stop-color="#1f2937"/><stop offset="1" stop-color="#000"/></radialGradient>
<linearGradient id="gLcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06180e"/><stop offset="1" stop-color="#0b2a1a"/></linearGradient>
<filter id="fSh" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".35"/></filter>
<filter id="fGl"><feGaussianBlur stdDeviation="1.3"/></filter>
</defs>`;
  }

  /* ---------- drawing primitives ---------- */
  let posts = [], labels = [];
  const T = (g, x, y, txt, a) => el('text', Object.assign({ x, y, 'font-family': 'system-ui,Arial', 'text-anchor': 'middle' }, a || {}), g, txt);

  function table(g, W, H) {
    el('rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: 'url(#gWood)' }, g);
    for (let i = 0; i < H; i += 9) el('path', { d: `M0,${i + 3} Q${W / 2},${i + (i % 18 ? 0 : 6)} ${W},${i + 3}`, stroke: '#7a5430', 'stroke-opacity': .22, fill: 'none' }, g);
    el('rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: 'none', stroke: '#5b3d1e', 'stroke-width': 3 }, g);
  }
  function lcd(g, x, y, w, h, val, unit, tag, over) {
    el('rect', { x, y, width: w, height: h, rx: 5, fill: '#020b06', stroke: '#9ca3af', 'stroke-width': 2 }, g);
    el('rect', { x: x + 2, y: y + 2, width: w - 4, height: h - 4, rx: 4, fill: 'url(#gLcd)' }, g);
    const fs = Math.round(h * (w < 100 ? .34 : .5)), tx = x + w - 10 - unit.length * h * .21 - 6;
    T(g, tx, y + h * .72, val, { 'text-anchor': 'end', 'font-family': '"Courier New",ui-monospace,monospace', 'font-weight': 700, 'font-size': fs, fill: over ? '#fca5a5' : '#86efac', filter: 'url(#fGl)', opacity: .8 });
    const t = T(g, tx, y + h * .72, val, { 'text-anchor': 'end', 'font-family': '"Courier New",ui-monospace,monospace', 'font-weight': 700, 'font-size': fs, fill: over ? '#fee2e2' : '#dcfce7' });
    T(g, x + w - 8, y + h * .72, unit, { 'text-anchor': 'end', 'font-size': Math.round(h * .3), 'font-weight': 700, fill: over ? '#fca5a5' : '#4ade80' });
    if (tag) T(g, x + 8, y + 14, tag, { 'text-anchor': 'start', 'font-size': 9, 'font-weight': 700, fill: '#4ade80', opacity: .85 });
    el('path', { d: `M${x + 3},${y + 3} h${w - 6} v${h * .35} q-${w / 2},8 -${w - 6},0 z`, fill: '#fff', opacity: .06 }, g);
  }
  function post(x, y, red, lab, labDy) {
    posts.push({ x, y, red, lab, labDy });
  }
  function drawLabels(g) {
    labels.forEach(l => {
      el('rect', { x: l.cx - 62, y: l.y1 - 13, width: 124, height: 17, rx: 6, fill: '#052e16', opacity: l.dim ? .4 : .82 }, g);
      T(g, l.cx, l.y1, l.t1, { 'font-size': 11.5, 'font-weight': 800, fill: '#fff' });
      el('rect', { x: l.cx - 62, y: l.y2 - 10, width: 124, height: 13, rx: 5, fill: '#052e16', opacity: l.dim ? .4 : .82 }, g);
      T(g, l.cx, l.y2, l.t2, { 'font-size': 8.5, fill: '#d1fae5' });
    });
  }
  function drawPosts(g) {
    posts.forEach(p => {
      el('circle', { cx: p.x, cy: p.y + 1.5, r: 11, fill: '#000', opacity: .3 }, g);
      el('circle', { cx: p.x, cy: p.y, r: 11, fill: 'url(#gSteel)', stroke: '#475569' }, g);
      el('circle', { cx: p.x, cy: p.y, r: 7.5, fill: p.red ? 'url(#gRed)' : 'url(#gBlk)' }, g);
      el('circle', { cx: p.x, cy: p.y, r: 2.4, fill: '#111', opacity: .7 }, g);
      if (p.lab) T(g, p.x, p.y + (p.labDy === undefined ? 24 : p.labDy), p.lab, { 'font-size': 10, 'font-weight': 700, fill: '#f1f5f9' });
    });
  }
  /* wire from p to q, with explicit control offsets. cur = current in A (animates the flow dots) */
  function wire(g, p, q, red, cur, k1, k2) {
    k1 = k1 || [0, 45]; k2 = k2 || [0, 45];
    const d = `M${p[0]},${p[1]} C${p[0] + k1[0]},${p[1] + k1[1]} ${q[0] + k2[0]},${q[1] + k2[1]} ${q[0]},${q[1]}`;
    el('path', { d, stroke: red ? '#4a0a0a' : '#000', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', opacity: .95 }, g);
    el('path', { d, stroke: red ? '#dc2626' : '#27303d', 'stroke-width': 5.5, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d, stroke: red ? '#fca5a5' : '#7b8697', 'stroke-width': 1.5, fill: 'none', 'stroke-linecap': 'round', transform: 'translate(0,-1.6)', opacity: .8 }, g);
    if (cur) { const f = el('path', { d, class: 'flow', style: 'stroke:#fde047;stroke-width:3' }, g); setFlow(f, cur); }
  }
  function jumper(g, p, q, red, cur) {
    const d = `M${p[0]},${p[1]} L${q[0]},${q[1]}`;
    el('path', { d, stroke: red ? '#4a0a0a' : '#000', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d, stroke: red ? '#dc2626' : '#27303d', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round' }, g);
    if (cur) { const f = el('path', { d, class: 'flow', style: 'stroke:#fde047;stroke-width:3' }, g); setFlow(f, cur); }
  }

  /* DC regulated power supply: x,y top-left, 220 x 170. Terminals + (x+50,y+150), - (x+170,y+150) */
  function psu(g, x, y, Vs, Ia, over, on) {
    const sl = cfg.vs;
    el('rect', { x, y, width: 220, height: 170, rx: 10, fill: 'url(#gPsu)', stroke: '#0f172a', 'stroke-width': 2, filter: 'url(#fSh)' }, g);
    el('rect', { x: x + 4, y: y + 4, width: 212, height: 5, rx: 2, fill: '#fff', opacity: .12 }, g);
    T(g, x + 110, y + 19, 'DC REGULATED POWER SUPPLY', { 'font-size': 10, 'font-weight': 800, fill: '#e2e8f0', 'letter-spacing': '.6' });
    lcd(g, x + 14, y + 28, 92, 42, meterV(Vs)[0], 'V', 'VOLTS', false);
    const ia = over ? ['OL', 'A'] : meterI(Ia);
    lcd(g, x + 114, y + 28, 92, 42, ia[0], ia[1], 'CURRENT', over);
    // rotary knob
    const kx = x + 110, ky = y + 108, kr = 24;
    const min = +sl.min, max = +sl.max;
    for (let i = 0; i <= 12; i++) {
      const a = (-135 + 270 * i / 12) * Math.PI / 180;
      el('line', { x1: kx + Math.sin(a) * (kr + 5), y1: ky - Math.cos(a) * (kr + 5), x2: kx + Math.sin(a) * (kr + (i % 3 ? 8 : 11)), y2: ky - Math.cos(a) * (kr + (i % 3 ? 8 : 11)), stroke: '#cbd5e1', 'stroke-width': i % 3 ? 1 : 1.8 }, g);
    }
    T(g, kx - 40, ky + 34, '0', { 'font-size': 9, fill: '#cbd5e1' }); T(g, kx + 40, ky + 34, '12 V', { 'font-size': 9, fill: '#cbd5e1' });
    const ang = -135 + 270 * (Vs - min) / (max - min);
    const kg = el('g', { id: 'bknob', style: 'cursor:grab;touch-action:none', role: 'slider', 'aria-label': 'Voltage adjust knob', 'aria-valuenow': Vs }, g);
    el('circle', { cx: kx, cy: ky + 2, r: kr + 1, fill: '#000', opacity: .35 }, kg);
    el('circle', { cx: kx, cy: ky, r: kr, fill: 'url(#gKnob)', stroke: '#1e293b', 'stroke-width': 1.5 }, kg);
    for (let i = 0; i < 24; i++) { const a = i * 15 * Math.PI / 180; el('line', { x1: kx + Math.sin(a) * (kr - 1), y1: ky - Math.cos(a) * (kr - 1), x2: kx + Math.sin(a) * (kr - 4), y2: ky - Math.cos(a) * (kr - 4), stroke: '#475569', 'stroke-width': 1 }, kg); }
    el('line', { x1: kx, y1: ky, x2: kx + Math.sin(ang * Math.PI / 180) * (kr - 4), y2: ky - Math.cos(ang * Math.PI / 180) * (kr - 4), stroke: '#dc2626', 'stroke-width': 4, 'stroke-linecap': 'round', transform: '' }, kg);
    el('circle', { cx: kx, cy: ky, r: 7, fill: 'url(#gSteel)', opacity: .8 }, kg);
    kg.addEventListener('pointerdown', e => { drag = true; e.preventDefault(); });
    T(g, kx, y + 78, 'VOLTAGE ADJUST', { 'font-size': 8, 'font-weight': 700, fill: '#cbd5e1' });
    // output LED
    el('circle', { cx: x + 30, cy: y + 108, r: 5, fill: on ? '#22c55e' : '#14532d', stroke: '#052e16' }, g);
    if (on) el('circle', { cx: x + 30, cy: y + 108, r: 9, fill: '#22c55e', opacity: .3, filter: 'url(#fGl)' }, g);
    T(g, x + 30, y + 126, over ? 'C.C.' : 'OUTPUT', { 'font-size': 8, 'font-weight': 700, fill: over ? '#fca5a5' : '#cbd5e1' });
    post(x + 50, y + 150, true, '+', 24); post(x + 170, y + 150, false, '−', 24);
  }

  /* digital meter 170 x 120. Terminals at (x+30,y+105) red and (x+140,y+105) black */
  function dmm(g, x, y, kind, val, unit, over) {
    const isA = kind === 'A', col = isA ? '#ef4444' : '#3b82f6';
    el('rect', { x, y, width: 170, height: 120, rx: 9, fill: 'url(#gMeterA)', stroke: '#09090b', 'stroke-width': 2, filter: 'url(#fSh)' }, g);
    el('rect', { x: x + 4, y: y + 4, width: 162, height: 4, rx: 2, fill: '#fff', opacity: .14 }, g);
    el('rect', { x: x + 10, y: y + 10, width: 150, height: 15, rx: 3, fill: col }, g);
    T(g, x + 85, y + 22, isA ? 'DIGITAL AMMETER (DC)' : 'DIGITAL VOLTMETER (DC)', { 'font-size': 9.5, 'font-weight': 800, fill: '#fff' });
    lcd(g, x + 12, y + 30, 146, 52, val, unit, isA ? 'DC A' : 'DC V', over);
    T(g, x + 30, y + 96, isA ? 'A' : 'V', { 'font-size': 10, 'font-weight': 800, fill: '#fca5a5' });
    T(g, x + 140, y + 96, 'COM', { 'font-size': 9, 'font-weight': 800, fill: '#d4d4d8' });
    post(x + 30, y + 105, true); post(x + 140, y + 105, false);
  }

  /* resistor body horizontally centred at (cx,y) between posts at px1, px2 */
  function resistor(g, px1, px2, y, R, label, sel, dim, idx) {
    const cx = (px1 + px2) / 2, k = el('g', { opacity: dim ? .35 : 1, style: idx !== undefined ? 'cursor:pointer' : '' }, g);
    if (sel) el('rect', { x: cx - 62, y: y - 24, width: 124, height: 48, rx: 8, fill: '#fde047', opacity: .25, stroke: '#facc15', 'stroke-dasharray': '4 3' }, k);
    el('line', { x1: px1, y1: y, x2: px2, y2: y, stroke: 'url(#gSteel)', 'stroke-width': 4, 'stroke-linecap': 'round' }, k);
    // body (dog-bone shape)
    el('ellipse', { cx: cx - 36, cy: y, rx: 12, ry: 15, fill: 'url(#gRes)', stroke: '#a37b45' }, k);
    el('ellipse', { cx: cx + 36, cy: y, rx: 12, ry: 15, fill: 'url(#gRes)', stroke: '#a37b45' }, k);
    el('rect', { x: cx - 36, y: y - 11, width: 72, height: 22, fill: 'url(#gRes)', stroke: '#a37b45' }, k);
    el('rect', { x: cx - 35, y: y - 9.5, width: 70, height: 19.4, fill: 'url(#gRes)' }, k);
    const b = bands(R), bx = [cx - 27, cx - 15, cx - 3, cx + 21];
    [b[0], b[1], b[2]].forEach((d, i) => el('rect', { x: bx[i], y: y - 11.5, width: 7, height: 23, fill: CC[d], stroke: '#00000040', 'stroke-width': .6 }, k));
    el('rect', { x: bx[3], y: y - 11.5, width: 7, height: 23, fill: '#d4a017', stroke: '#00000040', 'stroke-width': .6 }, k);
    el('rect', { x: cx - 45, y: y - 12, width: 90, height: 7, rx: 3, fill: '#fff', opacity: .28 }, k);
    labels.push({ cx, y1: y - 22, t1: label + ' = ' + ohm(R), y2: y + 31, t2: bandNames(R) + ' · ±5 %', dim });
    if (idx !== undefined && !dim) {
      const hit = el('rect', { x: cx - 55, y: y - 24, width: 110, height: 44, fill: 'transparent' }, k);
      hit.addEventListener('click', () => { BS.vm = idx; sync(); cfg.redraw(); });
      el('title', {}, k, 'Click to place the voltmeter across ' + label);
    }
  }
  function keySwitch(g, x, y) {
    el('rect', { x, y, width: 110, height: 46, rx: 7, fill: 'url(#gBake)', stroke: '#000', filter: 'url(#fSh)' }, g);
    const a = [x + 15, y + 23], b = [x + 95, y + 23];
    // contact clips
    el('rect', { x: b[0] - 8, y: b[1] - 10, width: 16, height: 20, rx: 3, fill: 'url(#gBrass)', stroke: '#6b4a0c' }, g);
    const bl = el('g', { transform: BS.on ? '' : `rotate(-58 ${a[0]} ${a[1]})` }, g);
    el('rect', { x: a[0], y: a[1] - 4, width: 80, height: 8, rx: 3, fill: 'url(#gBrass)', stroke: '#6b4a0c' }, bl);
    el('rect', { x: a[0] + 28, y: a[1] - 12, width: 22, height: 8, rx: 4, fill: '#111827' }, bl);
    el('rect', { x: a[0] + 34, y: a[1] - 20, width: 10, height: 12, rx: 3, fill: '#111827' }, bl);
    T(g, x + 55, y + 42, 'PLUG KEY', { 'font-size': 8, 'font-weight': 800, fill: '#a1a1aa' });
    const st = el('g', { style: 'cursor:pointer', id: 'bkey', role: 'switch', 'aria-checked': BS.on }, g);
    el('rect', { x: x - 4, y: y - 26, width: 118, height: 76, fill: 'transparent' }, st);
    el('title', {}, st, 'Click to open or close the key');
    st.addEventListener('click', () => { BS.on = !BS.on; sync(); cfg.redraw(); });
    T(g, x + 55, y + 64, BS.on ? 'KEY CLOSED' : 'KEY OPEN', { 'font-size': 11, 'font-weight': 800, fill: BS.on ? '#bbf7d0' : '#fecaca' });
    return { s1: [x + 15, y + 23], s2: [x + 95, y + 23] };
  }
  function postsOn(g, pts) { pts.forEach(p => post(p[0], p[1], p[2])); }
  const sw = (g, x, y) => {
    const k = keySwitch(g, x, y); post(k.s1[0], k.s1[1], true); post(k.s2[0], k.s2[1], true); return k;
  };
  const RED = true, BLK = false;
  const O = { P: [70, 170], N: [190, 170] };
  const amP = [300, 125], amM = [410, 125], vmP = [490, 125], vmM = [600, 125];

  /* ---------- Experiment 1: Ohm's law ---------- */
  function drawOhm(g, s) {
    const Ia = s.conn === 'ok' ? s.I : (s.conn === 'amP' ? 0 : 0);
    const over = s.conn === 'amP' && s.V > 0;
    const A = [330, 300], B = [570, 300], k = { s1: [55, 285], s2: [135, 285] };
    psu(g, 20, 20, s.Vs, s.conn === 'ok' ? s.I : 0, over, s.on);
    let am, vm, amOver = false;
    if (s.conn === 'ok') { am = meterI(s.I); vm = meterV(s.V); }
    else if (s.conn === 'amP') { am = ['OL', 'A']; amOver = s.V > 0; if (!s.V) am = meterI(0); vm = meterV(0); }
    else { am = meterI(0); vm = meterV(s.V); }
    dmm(g, 270, 20, 'A', am[0], am[1], amOver);
    dmm(g, 460, 20, 'V', vm[0], vm[1], false);
    el('rect', { x: 290, y: 240, width: 340, height: 110, rx: 8, fill: 'url(#gBoard)', stroke: '#052e16', 'stroke-width': 2, filter: 'url(#fSh)' }, g);
    T(g, 345, 256, 'RESISTOR BOARD', { 'font-size': 9, 'font-weight': 700, fill: '#bbf7d0' });
    resistor(g, A[0], B[0], 300, s.R, 'R', false, false);
    keySwitch(g, 40, 262); keyPosts(k);
    const I = s.I, big = (s.conn === 'amP' && s.V > 0) ? 1 : 0;
    if (s.conn === 'ok') {
      wire(g, O.P, k.s1, RED, I, [0, 30], [0, -30]);
      wire(g, k.s2, amP, RED, I, [60, -60], [-20, 60]);
      wire(g, amM, A, RED, I, [0, 60], [0, -60]);
      wire(g, B, O.N, BLK, I, [0, -85], [0, 45]);
      wire(g, vmP, A, RED, 0, [0, 90], [30, -60]);
      wire(g, vmM, B, BLK, 0, [0, 80], [0, -60]);
    } else if (s.conn === 'amP') {
      wire(g, O.P, k.s1, RED, big, [0, 30], [0, -30]);
      wire(g, k.s2, A, RED, big, [60, -10], [-40, -70]);
      wire(g, amP, A, RED, big, [0, 60], [-20, -70]);
      wire(g, amM, B, BLK, big, [0, 90], [0, -70]);
      wire(g, B, O.N, BLK, big, [0, -85], [0, 45]);
      wire(g, vmP, A, RED, 0, [0, 90], [30, -60]);
      wire(g, vmM, B, BLK, 0, [0, 80], [0, -60]);
    } else {
      wire(g, O.P, k.s1, RED, 0, [0, 30], [0, -30]);
      wire(g, k.s2, amP, RED, 0, [60, -60], [-20, 60]);
      wire(g, amM, vmP, RED, 0, [0, 60], [0, 60]);
      wire(g, vmM, A, BLK, 0, [0, 90], [0, -60]);
      wire(g, B, O.N, BLK, 0, [0, -85], [0, 45]);
    }
    posts = posts.concat([[A[0], A[1], RED], [B[0], B[1], BLK]].map(p => ({ x: p[0], y: p[1], red: p[2], lab: p[2] ? '' : '' })));
  }

  /* ---------- Experiment 2: parallel ---------- */
  function drawPar(g, s) {
    const rows = [292, 362, 432], LB = 312, RB = 612, LX = 352, RX = 572;
    const am = s.am === 't' ? s.It : s.I[s.am], vV = s.V;
    psu(g, 20, 20, s.Vs, s.It, false, s.on);
    const a = meterI(am), v = meterV(vV);
    dmm(g, 270, 20, 'A', a[0], a[1], false); dmm(g, 460, 20, 'V', v[0], v[1], false);
    el('rect', { x: 290, y: 232, width: 340, height: 300, rx: 8, fill: 'url(#gBoard)', stroke: '#052e16', 'stroke-width': 2, filter: 'url(#fSh)' }, g);
    T(g, 460, 524, 'RESISTOR BOARD (PARALLEL BUS)', { 'font-size': 9, 'font-weight': 700, fill: '#bbf7d0' });
    [LB, RB].forEach(x => { el('rect', { x: x - 5, y: 246, width: 10, height: 206, rx: 4, fill: 'url(#gBrass)', stroke: '#6b4a0c' }, g); });
    keySwitch(g, 40, 262);
    const k = { s1: [55, 285], s2: [135, 285] };
    const TL = [LB, 252], TR = [RB, 252];
    wire(g, O.P, k.s1, RED, s.It, [0, 30], [0, -30]);
    if (s.am === 't') {
      wire(g, k.s2, amP, RED, s.It, [60, -60], [-20, 60]);
      wire(g, amM, TL, RED, s.It, [0, 70], [-10, -50]);
    } else wire(g, k.s2, TL, RED, s.It, [80, 20], [-60, -60]);
    wire(g, TR, O.N, BLK, s.It, [0, -37], [0, 45]);
    for (let i = 0; i < 3; i++) {
      const y = rows[i], on = i < s.n;
      resistor(g, LX, RX, y, s.R[i], 'R' + (i + 1), s.vm === i && on, !on, on ? i : undefined);
      if (!on) continue;
      jumper(g, [RX, y], [RB, y], BLK, s.I[i]);
      if (s.am === i) {
        wire(g, [LB, y], amP, RED, s.I[i], [-30, -20], [-20, 60]);
        wire(g, amM, [LX, y], RED, s.I[i], [30, 80], [-10, -60]);
      } else jumper(g, [LB, y], [LX, y], RED, s.I[i]);
    }
    const vi = (s.vm === 'all' || s.vm >= s.n) ? null : s.vm;
    wire(g, vmP, vi === null ? [LB, 262] : [LX, rows[vi]], RED, 0, [0, 90], [30, -70]);
    wire(g, vmM, vi === null ? [RB, 262] : [RX, rows[vi]], BLK, 0, [0, 90], [0, -70]);
    posts = posts.concat([[LB, 252, RED], [RB, 252, BLK], [LB, 262, RED], [RB, 262, BLK]].map(p => ({ x: p[0], y: p[1], red: p[2] })));
    for (let i = 0; i < s.n; i++) posts = posts.concat([{ x: LB, y: rows[i], red: RED }, { x: RB, y: rows[i], red: BLK }, { x: LX, y: rows[i], red: RED }, { x: RX, y: rows[i], red: BLK }]);
    keyPosts(k);
  }
  function keyPosts(k) { posts.push({ x: k.s1[0], y: k.s1[1], red: true }, { x: k.s2[0], y: k.s2[1], red: true }); }

  /* ---------- Experiment 3: series ---------- */
  function drawSer(g, s) {
    const y = 370, px = [[60, 180], [240, 360], [420, 540]], k = { s1: [55, 245], s2: [135, 245] };
    psu(g, 20, 20, s.Vs, s.I, false, s.on);
    const a = meterI(s.I), vsel = (s.vm === 'all' || s.vm >= s.n) ? null : s.vm;
    const v = meterV(vsel === null ? (s.on ? s.V : 0) : s.Vd[vsel]);
    dmm(g, 270, 20, 'A', a[0], a[1], false); dmm(g, 460, 20, 'V', v[0], v[1], false);
    el('rect', { x: 20, y: 300, width: 610, height: 120, rx: 8, fill: 'url(#gBoard)', stroke: '#052e16', 'stroke-width': 2, filter: 'url(#fSh)' }, g);
    T(g, 325, 412, 'RESISTOR BOARD (SERIES CHAIN)', { 'font-size': 9, 'font-weight': 700, fill: '#bbf7d0' });
    keySwitch(g, 40, 222);
    const lastI = s.n - 1, last = px[lastI];
    wire(g, O.P, k.s1, RED, s.I, [0, 30], [0, -30]);
    wire(g, k.s2, amP, RED, s.I, [60, -40], [-20, 60]);
    wire(g, amM, [px[0][0], y], RED, s.I, [0, 110], [0, -90]);
    for (let i = 0; i < 3; i++) {
      const on = i < s.n;
      resistor(g, px[i][0], px[i][1], y, s.R[i], 'R' + (i + 1), vsel === i && on, !on, on ? i : undefined);
      if (on && i < s.n - 1) jumper(g, [px[i][1], y], [px[i + 1][0], y], BLK, s.I);
    }
    wire(g, [last[1], y], O.N, BLK, s.I, [0, -110], [0, 140]);
    const p0 = vsel === null ? px[0][0] : px[vsel][0], p1 = vsel === null ? last[1] : px[vsel][1];
    wire(g, vmP, [p0, y + 3], RED, 0, [0, 150], [0, -50]);
    wire(g, vmM, [p1, y + 3], BLK, 0, [0, 150], [0, -50]);
    for (let i = 0; i < s.n; i++) posts.push({ x: px[i][0], y, red: RED }, { x: px[i][1], y, red: BLK });
    keyPosts(k);
  }

  function render(type, s) {
    s.on = BS.on; s.conn = BS.conn; s.am = BS.am; s.vm = BS.vm;
    if (s.am !== 't' && s.am >= (s.n || 0)) s.am = 't';
    if (!svgEl) return;
    const old = svgEl.querySelector('#bg'); if (old) old.remove();
    posts = []; labels = [];
    const W = 640, H = { ohm: 385, par: 544, ser: 440 }[type];
    svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const g = el('g', { id: 'bg' }, svgEl);
    table(g, W, H);
    (type === 'ohm' ? drawOhm : type === 'par' ? drawPar : drawSer)(g, s);
    drawPosts(g); drawLabels(g);
    message(type, s);
  }

  function message(type, s) {
    const m = $('#bmsg'); if (!m) return;
    let t = '', bad = false;
    if (type === 'ohm' && s.conn === 'amP') {
      bad = true; t = s.on ? 'Wrong connection: the ammeter is connected in parallel with the resistor. An ammeter has almost zero resistance, so it short-circuits the resistor: the voltmeter reads 0 V and the ammeter overloads (a real ammeter fuse would blow). Reconnect the ammeter in series. Recording is disabled until the connection is correct.' : 'Wrong connection (ammeter across the resistor), but the key is open, so nothing flows yet. Closing the key would short-circuit the supply. Recording is disabled.';
    } else if (type === 'ohm' && s.conn === 'vmS') {
      bad = true; t = 'Wrong connection: the voltmeter is connected in series. A voltmeter has a very high resistance, so almost no current flows: the ammeter reads 0 and the voltmeter reads the full supply voltage. Connect the voltmeter in parallel across the resistor. Recording is disabled until the connection is correct.';
    } else if (!s.on) {
      t = 'The key is OPEN, so the circuit is broken and no current flows: the ammeter reads zero' + (type === 'ser' ? ' and every voltage drop is zero.' : '.') + ' The power supply still shows the voltage it is set to. Close the key to resume the readings.';
    } else if (type === 'ohm') {
      t = `Ammeter in series reads ${meterI(s.I).join(' ')}; voltmeter across R reads ${meterV(s.V).join(' ')}. Check: V / I = ${s.I > 0 ? (s.V / s.I).toFixed(1) : '—'} Ω = R.`;
    } else if (type === 'par') {
      t = `The voltmeter reads ${meterV(s.V).join(' ')} wherever it is placed across the combination: every branch has the same voltage. The ammeter is in the ${s.am === 't' ? 'main line (total current)' : 'branch of R' + (s.am + 1)}.`;
    } else {
      const vs = (s.vm === 'all' || s.vm >= s.n) ? 'across the whole combination (R₁ + R₂' + (s.n > 2 ? ' + R₃' : '') + ')' : 'across R' + (s.vm + 1);
      t = `The ammeter reads the same current ${meterI(s.I).join(' ')} for the whole series loop. The voltmeter is ${vs}.`;
    }
    m.className = 'bmsg' + (bad ? ' bad' : '');
    m.textContent = t;
  }
  function sync() { /* keep controls in line with BS */
    if (!ctl) return;
    const set = (id, v) => { const e = ctl.querySelector('#' + id); if (e) e.value = String(v); };
    set('bam', BS.am); set('bvm', BS.vm); set('bconn', BS.conn);
    const kb = ctl.querySelector('#bkeybtn'); if (kb) { kb.textContent = BS.on ? 'Key: ON (click to open)' : 'Key: OFF (click to close)'; kb.className = BS.on ? '' : 'warn'; }
  }

  function init(c) {
    cfg = c; svgEl = $('#bsvg'); ctl = $('#bctl');
    cfg.vs = $('#vs'); cfg.redraw = () => update();
    defs(svgEl);
    const opt = (v, t) => `<option value="${v}">${t}</option>`;
    let sel = '';
    if (c.type === 'ohm') sel = `<label>Meter connections <select id="bconn">${opt('ok', 'Correct: ammeter in series, voltmeter across R')}${opt('amP', 'Wrong: ammeter connected across R (parallel)')}${opt('vmS', 'Wrong: voltmeter connected in series')}</select></label>`;
    if (c.type === 'par') sel = `<label>Ammeter measures <select id="bam">${opt('t', 'Total current I')}${opt(0, 'Branch current I₁')}${opt(1, 'Branch current I₂')}${opt(2, 'Branch current I₃')}</select></label><label>Voltmeter across <select id="bvm">${opt('all', 'The whole combination')}${opt(0, 'R₁')}${opt(1, 'R₂')}${opt(2, 'R₃')}</select></label>`;
    if (c.type === 'ser') sel = `<label>Voltmeter across <select id="bvm">${opt('all', 'The whole combination')}${opt(0, 'R₁')}${opt(1, 'R₂')}${opt(2, 'R₃')}</select></label>`;
    ctl.innerHTML = `<div class="bbar"><button type="button" id="bkeybtn">Key</button>${sel}<button type="button" id="brst" class="sec">Reset experiment</button></div><p id="bmsg" class="bmsg" aria-live="polite"></p>`;
    const num = v => (v === 't' || v === 'all') ? v : +v;
    ctl.querySelector('#bkeybtn').onclick = () => { BS.on = !BS.on; sync(); update(); };
    const e1 = ctl.querySelector('#bam'); if (e1) e1.onchange = () => { BS.am = num(e1.value); update(); };
    const e2 = ctl.querySelector('#bvm'); if (e2) e2.onchange = () => { BS.vm = num(e2.value); update(); };
    const e3 = ctl.querySelector('#bconn'); if (e3) e3.onchange = () => { BS.conn = e3.value; update(); };
    ctl.querySelector('#brst').onclick = () => {
      document.querySelectorAll('.ctrl input[type=range]').forEach(i => i.value = i.defaultValue);
      document.querySelectorAll('.ctrl input[type=checkbox]').forEach(i => i.checked = i.defaultChecked);
      BS.on = true; BS.am = 't'; BS.vm = 'all'; BS.conn = 'ok';
      if (c.reset) c.reset();
      sync(); update();
    };
    // rotary knob dragging
    document.addEventListener('pointermove', e => {
      if (!drag) return;
      const kn = $('#bknob'); if (!kn) return;
      const r = kn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let a = Math.atan2(e.clientX - cx, -(e.clientY - cy)) * 180 / Math.PI;
      if (Math.abs(a) > 135) a = a > 0 ? 135 : -135;
      const sl = cfg.vs, min = +sl.min, max = +sl.max, st = +sl.step || 0.1;
      let v = min + (a + 135) / 270 * (max - min);
      v = Math.round(v / st) * st; v = Math.min(max, Math.max(min, +v.toFixed(3)));
      if (+sl.value !== v) { sl.value = v; sl.dispatchEvent(new Event('input')); }
    });
    ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => drag = false));
    sync();
  }

  /* switch symbol drawn on the conventional circuit diagram */
  function diagramKey(svg, x, y1, y2) {
    const old = svg.querySelector('#dkey'); if (old) old.remove();
    const g = el('g', { id: 'dkey' }, svg), m = (y1 + y2) / 2;
    el('rect', { x: x - 14, y: m - 22, width: 28, height: 44, fill: '#fff' }, g);
    el('line', { x1: x, y1: m + 22, x2: x, y2: m + 14, stroke: INK, 'stroke-width': 2.5 }, g);
    el('line', { x1: x, y1: m - 22, x2: x, y2: m - 14, stroke: INK, 'stroke-width': 2.5 }, g);
    el('circle', { cx: x, cy: m + 14, r: 3.5, fill: INK }, g); el('circle', { cx: x, cy: m - 14, r: 3.5, fill: INK }, g);
    if (BS.on) el('line', { x1: x, y1: m + 14, x2: x, y2: m - 14, stroke: INK, 'stroke-width': 2.5 }, g);
    else el('line', { x1: x, y1: m + 14, x2: x + 13, y2: m - 10, stroke: INK, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
    el('text', { x: x + 20, y: m + 4, 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, g, 'K');
    el('text', { x: x - 20, y: m + 4, 'text-anchor': 'end', 'font-size': 11, 'font-weight': 700, fill: BS.on ? '#15803d' : '#b91c1c' }, g, BS.on ? 'closed' : 'open');
  }
  return { init, render, diagramKey };
})();
