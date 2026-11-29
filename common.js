/* Shared helpers: formatting, SVG circuit symbols, charts, quiz */
const $ = (s, r = document) => r.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const INK = '#334155';

function el(tag, attrs, parent, text) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
  if (text !== undefined) n.textContent = text;
  if (parent) parent.appendChild(n);
  return n;
}
const fmtV = v => v.toFixed(2) + ' V';
const fmtOhm = r => r >= 1000 ? (r / 1000).toFixed(2) + ' kΩ' : r.toFixed(r % 1 ? 2 : 0) + ' Ω';
const fmtI = a => {
  const x = Math.abs(a);
  if (x >= 1) return a.toFixed(3) + ' A';
  if (x >= 1e-3) return (a * 1e3).toFixed(2) + ' mA';
  return (a * 1e6).toFixed(1) + ' µA';
};
const mA = a => (a * 1e3).toFixed(3);

/* ---- circuit symbols ---- */
function wire(g, d) { return el('path', { d, stroke: INK, 'stroke-width': 2.5, fill: 'none', 'stroke-linejoin': 'round' }, g); }
/* animated conventional-current path drawn in the direction of flow */
function flowPath(g, d, current) {
  const p = el('path', { d, class: 'flow' }, g);
  setFlow(p, current);
  return p;
}
function setFlow(p, current) {
  if (current < 1e-9) { p.style.opacity = 0; return; }
  p.style.opacity = 1;
  const speed = 25 + 55 * Math.log10(1 + current * 1000); // px per second, log scale
  p.style.animationDuration = (15 / speed).toFixed(3) + 's';
}
function resistor(g, cx, cy, vertical, label, len = 70) {
  const t = el('g', { transform: `translate(${cx},${cy}) rotate(${vertical ? 90 : 0})` }, g);
  el('rect', { x: -len / 2, y: -12, width: len, height: 24, fill: '#fff' }, t);
  const n = 6, w = (len - 16) / n;
  let d = `M${-len / 2},0 H${-len / 2 + 8}`;
  for (let i = 0; i < n; i++) d += ` l${w / 2},${i % 2 ? 10 : -10} l${w / 2},${i % 2 ? -10 : 10}`;
  d = `M${-len / 2},0 H${-len / 2 + 8}`;
  let x = -len / 2 + 8;
  const pts = [];
  for (let i = 0; i < n * 2; i++) { x += w / 2; pts.push([x, (i % 2 === 0 ? -10 : 10)]); }
  pts[pts.length - 1][1] = 0;
  d += pts.map(p => ` L${p[0]},${p[1]}`).join('') + ` H${len / 2}`;
  el('path', { d, stroke: INK, 'stroke-width': 2.5, fill: 'none', 'stroke-linejoin': 'round' }, t);
  const lt = el('text', { x: vertical ? 22 : 0, y: vertical ? 5 : -18, 'text-anchor': vertical ? 'start' : 'middle', 'font-size': 14, 'font-weight': 700, fill: '#1d4ed8' }, g, label);
  lt.setAttribute('transform', `translate(${cx},${cy})`);
  return lt;
}
function meter(g, cx, cy, letter, color, readingId) {
  el('circle', { cx, cy, r: 17, fill: '#fff', stroke: color, 'stroke-width': 3 }, g);
  el('text', { x: cx, y: cy + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: color }, g, letter);
  return el('text', { x: cx, y: cy + 36, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: color, id: readingId }, g, '');
}
function battery(g, cx, cy, label) {
  el('rect', { x: cx - 20, y: cy - 14, width: 40, height: 28, fill: '#fff' }, g);
  el('line', { x1: cx - 20, y1: cy - 7, x2: cx + 20, y2: cy - 7, stroke: INK, 'stroke-width': 3 }, g);
  el('line', { x1: cx - 11, y1: cy + 7, x2: cx + 11, y2: cy + 7, stroke: INK, 'stroke-width': 6 }, g);
  el('text', { x: cx + 26, y: cy - 4, 'font-size': 16, 'font-weight': 700, fill: '#b91c1c' }, g, '+');
  el('text', { x: cx + 26, y: cy + 16, 'font-size': 18, 'font-weight': 700, fill: '#1d4ed8' }, g, '−');
  el('text', { x: cx - 28, y: cy + 4, 'text-anchor': 'end', 'font-size': 13, 'font-weight': 700, fill: '#0f172a' }, g, label);
}
function dot(g, x, y) { el('circle', { cx: x, cy: y, r: 4, fill: INK }, g); }

/* ---- canvas helpers ---- */
function setupCanvas(c, h) {
  const dpr = window.devicePixelRatio || 1, w = c.clientWidth || 600;
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.height = h + 'px';
  const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { x, w, h };
}
function niceStep(range, n) {
  const raw = range / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}
function barChart(c, labels, vals, unit, colors, hl) {
  const { x, w, h } = setupCanvas(c, 250);
  const L = 54, R = 14, T = 20, B = 40, pw = w - L - R, ph = h - T - B;
  const max = Math.max(...vals, 1e-9) * 1.15, step = niceStep(max, 5);
  x.clearRect(0, 0, w, h); x.font = '12px system-ui'; x.fillStyle = '#5b6b82'; x.strokeStyle = '#e5ebf5'; x.textAlign = 'right';
  for (let v = 0; v <= max; v += step) {
    const y = T + ph - v / max * ph;
    x.beginPath(); x.moveTo(L, y); x.lineTo(w - R, y); x.stroke(); x.fillText(+v.toPrecision(4), L - 6, y + 4);
  }
  x.save(); x.translate(12, T + ph / 2); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.fillText(unit, 0, 0); x.restore();
  const bw = Math.min(70, pw / vals.length * 0.6);
  vals.forEach((v, i) => {
    const cx = L + pw / vals.length * (i + .5), bh = v / max * ph;
    x.fillStyle = colors[i % colors.length]; x.globalAlpha = (hl === undefined || hl.includes(i)) ? 1 : .35;
    x.fillRect(cx - bw / 2, T + ph - bh, bw, bh); x.globalAlpha = 1;
    x.fillStyle = '#0f172a'; x.textAlign = 'center'; x.font = 'bold 12px system-ui';
    x.fillText(+v.toPrecision(4), cx, T + ph - bh - 5);
    x.font = '12px system-ui'; x.fillStyle = '#5b6b82'; x.fillText(labels[i], cx, h - 18);
  });
}

/* ---- quiz ---- */
function initQuiz(host, qs) {
  let score = 0, done = 0;
  host.innerHTML = '';
  const sc = document.createElement('div'); sc.className = 'score';
  const upd = () => sc.textContent = `Score: ${score} / ${qs.length}` + (done === qs.length ? (score === qs.length ? '  — Excellent!' : '  — Review the explanations and try again.') : '');
  qs.forEach((q, qi) => {
    const d = document.createElement('div'); d.className = 'q';
    d.innerHTML = `<p>Q${qi + 1}. ${q.q}</p>`;
    const fb = document.createElement('div');
    const btns = q.o.map((t, oi) => {
      const b = document.createElement('button'); b.className = 'opt'; b.type = 'button';
      b.textContent = String.fromCharCode(65 + oi) + '. ' + t;
      b.onclick = () => {
        btns.forEach(x => x.disabled = true);
        btns[q.a].classList.add('right');
        const ok = oi === q.a;
        if (!ok) b.classList.add('wrong'); else score++;
        done++;
        fb.className = 'fb ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + q.e;
        upd();
      };
      d.appendChild(b); return b;
    });
    d.appendChild(fb); host.appendChild(d);
  });
  const rb = document.createElement('button'); rb.className = 'sec'; rb.textContent = 'Reset quiz';
  rb.onclick = () => initQuiz(host, qs);
  host.appendChild(sc); host.appendChild(document.createElement('br')); host.appendChild(rb); upd();
}
function toast(el_, msg) { el_.textContent = msg; el_.style.display = 'block'; clearTimeout(el_._t); el_._t = setTimeout(() => el_.style.display = 'none', 4500); }
