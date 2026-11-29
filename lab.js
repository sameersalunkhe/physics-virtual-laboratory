/* Shared lab toolkit for experiments 1, 2 and 6-10: modes, editable observation tables,
   numerical questions, plots, dragging, zoom windows and common SVG gradients. */
const Lab = (() => {
  const L = { mode: 'guided' };
  const NSV = 'http://www.w3.org/2000/svg';

  /* ---------- global SVG gradients (ids are shared by every svg on the page) ---------- */
  L.defs = () => {
    if (document.getElementById('labDefs')) return;
    const s = document.createElementNS(NSV, 'svg');
    s.setAttribute('width', 0); s.setAttribute('height', 0); s.style.position = 'absolute'; s.id = 'labDefs';
    const lg = (id, stops, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    s.innerHTML = '<defs>' +
      lg('lgSteel', ['#f8fafc', '#cbd5e1', '#94a3b8', '#64748b'], 1) +
      lg('lgSteelH', ['#64748b', '#e2e8f0', '#94a3b8', '#475569']) +
      lg('lgChrome', ['#475569', '#f1f5f9', '#94a3b8', '#e2e8f0', '#334155'], 1) +
      lg('lgBrass', ['#fde68a', '#e0a93b', '#a16207', '#fcd34d'], 1) +
      lg('lgBrassH', ['#92610f', '#fde68a', '#d9a441', '#7c4a03']) +
      lg('lgWood', ['#c79a66', '#a97b49', '#8d6238'], 1) +
      lg('lgBake', ['#52525b', '#18181b', '#0f0f12'], 1) +
      lg('lgGlass', ['#e0f2fe', '#bae6fd', '#7dd3fc'], 1) +
      lg('lgPaper', ['#ffffff', '#f1f5f9']) +
      lg('lgGreen', ['#1d6b45', '#14532d'], 1) +
      lg('lgLcd', ['#06180e', '#0b2a1a'], 1) +
      '<radialGradient id="lgKnob" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#f8fafc"/><stop offset=".45" stop-color="#94a3b8"/><stop offset="1" stop-color="#334155"/></radialGradient>' +
      '<linearGradient id="lgShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f172a" stop-opacity=".45"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0f172a" stop-opacity=".45"/></linearGradient>' +
      '<radialGradient id="lgRedK" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fecaca"/><stop offset=".5" stop-color="#dc2626"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient>' +
      '<radialGradient id="lgBall" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#cbd5e1"/><stop offset="1" stop-color="#475569"/></radialGradient>' +
      '<radialGradient id="lgGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff6a5a" stop-opacity=".95"/><stop offset=".8" stop-color="#ff3b30" stop-opacity=".75"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    document.body.prepend(s);
  };

  /* ---------- svg helpers ---------- */
  L.svgPoint = (svg, ev) => {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const m = svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  };
  /* make an svg element draggable; cb(x, y, ev, phase) in svg user units */
  L.drag = (svg, node, cb) => {
    node.style.cursor = 'grab'; node.style.touchAction = 'none';
    node.addEventListener('pointerdown', e => {
      e.preventDefault(); node.setPointerCapture(e.pointerId); node.style.cursor = 'grabbing';
      const p0 = L.svgPoint(svg, e); cb(p0.x, p0.y, e, 'start');
      const mv = ev => { const p = L.svgPoint(svg, ev); cb(p.x, p.y, ev, 'move'); };
      const up = ev => { node.releasePointerCapture(e.pointerId); node.style.cursor = 'grab'; node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up); const p = L.svgPoint(svg, ev); cb(p.x, p.y, ev, 'end'); };
      node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
    });
  };
  /* magnifier: shows part of the instrument group `srcId` in svg `zsvg` at the given zoom */
  L.zoomView = (zsvg, srcId, W, H) => {
    zsvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    zsvg.innerHTML = `<rect x="-5000" y="-5000" width="10000" height="10000" fill="#fff"/><use href="#${srcId}"/>`;
    return (cx, cy, z) => zsvg.setAttribute('viewBox', `${cx - W / z / 2} ${cy - H / z / 2} ${W / z} ${H / z}`);
  };

  /* ---------- guided / independent mode ---------- */
  L.initMode = onChange => {
    const g = document.getElementById('mG'), i = document.getElementById('mI');
    if (!g) return;
    const set = m => {
      L.mode = m; document.body.classList.toggle('indep', m === 'indep');
      g.classList.toggle('on', m === 'guided'); i.classList.toggle('on', m === 'indep');
      if (onChange) onChange(m);
    };
    g.onclick = () => set('guided'); i.onclick = () => set('indep'); set('guided');
  };
  L.hint = txt => { const h = document.getElementById('hint'); if (h) h.innerHTML = txt; };

  /* ---------- editable observation table ---------- */
  /* cols: {k, h, kind:'in'|'pre'|'calc'|'chk', fn(row, rows) for calc/chk, step, w}. Rows: {v:{k:string}, snap:{...}} */
  L.Table = function (host, cols, opts) {
    opts = opts || {};
    const T = this; T.rows = []; T.cols = cols;
    const num = (r, k) => { const x = parseFloat(r.v[k]); return isFinite(x) ? x : NaN; };
    T.num = num;
    function calcCells() {
      host.querySelectorAll('[data-c]').forEach(td => {
        const r = T.rows[+td.dataset.r], c = cols.find(c => c.k === td.dataset.c);
        td.innerHTML = c.fn(r, T.rows);
      });
    }
    function render() {
      let h = '<div class="tbl"><table><thead><tr><th>S.No.</th>' + cols.map(c => `<th>${c.h}</th>`).join('') + '<th></th></tr></thead><tbody>';
      if (!T.rows.length) h += `<tr><td class="empty" colspan="${cols.length + 2}">${opts.empty || 'No readings yet.'}</td></tr>`;
      T.rows.forEach((r, i) => {
        h += `<tr><td>${i + 1}</td>` + cols.map(c => {
          if (c.kind === 'in') return `<td><input class="cell" type="number" step="${c.step || 'any'}" inputmode="decimal" data-r="${i}" data-k="${c.k}" value="${r.v[c.k] === undefined ? '' : r.v[c.k]}" aria-label="${c.h.replace(/<[^>]*>/g, '')}"></td>`;
          if (c.kind === 'sel') return `<td><select class="cell" data-r="${i}" data-k="${c.k}">${c.opts.map(o => `<option value="${o[0]}"${(r.v[c.k] || c.opts[0][0]) === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></td>`;
          if (c.kind === 'pre') return `<td>${r.v[c.k] === undefined ? '' : r.v[c.k]}</td>`;
          return `<td data-c="${c.k}" data-r="${i}"></td>`;
        }).join('') + `<td><button class="sec" data-del="${i}" title="Delete row">✕</button></td></tr>`;
      });
      h += '</tbody></table></div>';
      host.innerHTML = h;
      host.querySelectorAll('input.cell,select.cell').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
        T.rows[+inp.dataset.r].v[inp.dataset.k] = inp.value; calcCells(); if (opts.onChange) opts.onChange();
      }));
      host.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { T.rows.splice(+b.dataset.del, 1); render(); if (opts.onChange) opts.onChange(); });
      calcCells();
    }
    T.render = render;
    T.add = r => { r.v = r.v || {}; cols.forEach(c => { if (c.kind === 'sel' && r.v[c.k] === undefined) r.v[c.k] = c.opts[0][0]; }); T.rows.push(r); render(); if (opts.onChange) opts.onChange(); };
    T.clear = () => { T.rows.length = 0; render(); if (opts.onChange) opts.onChange(); };
    T.refresh = calcCells;
    render();
  };

  /* ---------- numerical questions ---------- */
  L.numq = (host, items) => {
    host.innerHTML = '';
    items.forEach((it, i) => {
      const d = document.createElement('div'); d.className = 'q nq';
      d.innerHTML = `<p>N${i + 1}. ${it.q}</p><div class="nqrow"><input type="number" step="any" class="cell wide" aria-label="Answer to numerical question ${i + 1}"> <span>${it.unit || ''}</span> <button type="button">Check</button> <button type="button" class="sec">Show solution</button></div><div class="fb"></div>`;
      const inp = d.querySelector('input'), fb = d.querySelector('.fb'), [bc, bs] = d.querySelectorAll('button');
      bc.onclick = () => {
        const v = parseFloat(inp.value); if (!isFinite(v)) { fb.className = 'fb no'; fb.textContent = 'Enter a number first.'; return; }
        const ok = Math.abs(v - it.ans) <= Math.abs(it.ans) * (it.tol || 0.02) + (it.abs || 0);
        fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = ok ? 'Correct. ' + it.sol : 'Not quite. Check the formula and the units, then try again.';
      };
      bs.onclick = () => { fb.className = 'fb ok'; fb.innerHTML = `Answer: <b>${+it.ans.toPrecision(4)} ${it.unit || ''}</b>. ${it.sol}`; };
      host.appendChild(d);
    });
  };

  /* ---------- scatter / line plot on a canvas ---------- */
  L.plot = (cv, o) => {
    const { x, w, h } = setupCanvas(cv, o.h || 290);
    const Lm = 60, R = 16, T = 18, B = 46, pw = w - Lm - R, ph = h - T - B;
    const all = []; (o.series || []).forEach(s => (s.pts || []).forEach(p => all.push(p)));
    let xmin = o.xmin, xmax = o.xmax, ymin = o.ymin, ymax = o.ymax;
    const ext = (a, k) => { const v = a.map(p => p[k]); return [Math.min(...v), Math.max(...v)]; };
    if (xmin === undefined || xmax === undefined) { if (all.length) { const e = ext(all, 0); xmin = xmin ?? Math.min(e[0], 0); xmax = xmax ?? e[1] * 1.08 + 1e-9; } else { xmin = 0; xmax = 1; } }
    if (ymin === undefined || ymax === undefined) { if (all.length) { const e = ext(all, 1); ymin = ymin ?? Math.min(e[0], 0); ymax = ymax ?? Math.max(e[1], 1e-9) * 1.08; } else { ymin = 0; ymax = 1; } }
    if (xmax - xmin < 1e-12) xmax = xmin + 1; if (ymax - ymin < 1e-12) ymax = ymin + 1;
    const sx = v => Lm + (v - xmin) / (xmax - xmin) * pw, sy = v => T + ph - (v - ymin) / (ymax - ymin) * ph;
    x.clearRect(0, 0, w, h); x.font = '12px system-ui'; x.fillStyle = '#5b6b82'; x.strokeStyle = '#e5ebf5'; x.lineWidth = 1;
    const xs = niceStep(xmax - xmin, 7), ys = niceStep(ymax - ymin, 5);
    x.textAlign = 'center';
    for (let v = Math.ceil(xmin / xs) * xs; v <= xmax + 1e-9; v += xs) { x.beginPath(); x.moveTo(sx(v), T); x.lineTo(sx(v), T + ph); x.stroke(); x.fillText(Math.abs(v) < xs * 1e-6 ? 0 : +v.toPrecision(4), sx(v), T + ph + 16); }
    x.textAlign = 'right';
    for (let v = Math.ceil(ymin / ys) * ys; v <= ymax + 1e-9; v += ys) { x.beginPath(); x.moveTo(Lm, sy(v)); x.lineTo(w - R, sy(v)); x.stroke(); x.fillText(Math.abs(v) < ys * 1e-6 ? 0 : +v.toPrecision(4), Lm - 6, sy(v) + 4); }
    x.strokeStyle = '#334155'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(Lm, T); x.lineTo(Lm, T + ph); x.lineTo(w - R, T + ph); x.stroke();
    if (ymin < 0 && ymax > 0) { x.beginPath(); x.moveTo(Lm, sy(0)); x.lineTo(w - R, sy(0)); x.stroke(); }
    if (xmin < 0 && xmax > 0) { x.beginPath(); x.moveTo(sx(0), T); x.lineTo(sx(0), T + ph); x.stroke(); }
    x.fillStyle = '#0f172a'; x.font = 'bold 12.5px system-ui'; x.textAlign = 'center'; x.fillText(o.xl || '', Lm + pw / 2, h - 8);
    x.save(); x.translate(14, T + ph / 2); x.rotate(-Math.PI / 2); x.fillText(o.yl || '', 0, 0); x.restore();
    x.save(); x.beginPath(); x.rect(Lm, T - 4, pw, ph + 8); x.clip();
    (o.series || []).forEach(s => {
      const P = s.pts || []; if (!P.length) return;
      if (s.line !== false && P.length > 1) { x.strokeStyle = s.color || '#1d4ed8'; x.lineWidth = s.lw || 2; x.setLineDash(s.dash || []); x.beginPath(); P.forEach((p, i) => i ? x.lineTo(sx(p[0]), sy(p[1])) : x.moveTo(sx(p[0]), sy(p[1]))); x.stroke(); x.setLineDash([]); }
      if (s.dots) P.forEach((p, i) => { x.fillStyle = (s.hl && s.hl.includes(i)) ? '#f59e0b' : (s.color || '#1d4ed8'); x.beginPath(); x.arc(sx(p[0]), sy(p[1]), (s.hl && s.hl.includes(i)) ? 7 : (s.r || 4.5), 0, 7); x.fill(); if (s.hl && s.hl.includes(i)) { x.strokeStyle = '#7c2d12'; x.lineWidth = 1.5; x.stroke(); } });
    });
    (o.marks || []).forEach(m => {
      x.strokeStyle = m.color || '#f59e0b'; x.fillStyle = m.color || '#f59e0b'; x.lineWidth = 2;
      if (m.ring !== false) { x.beginPath(); x.arc(sx(m.x), sy(m.y), 7, 0, 7); x.stroke(); }
      if (m.label) { x.font = 'bold 12px system-ui'; x.textAlign = 'left'; x.fillText(m.label, sx(m.x) + 10, sy(m.y) - 8); }
      if (m.vline) { x.setLineDash([4, 4]); x.beginPath(); x.moveTo(sx(m.x), T); x.lineTo(sx(m.x), T + ph); x.stroke(); x.setLineDash([]); }
    });
    x.restore();
    cv._tx = { sx, sy, ix: px => xmin + (px - Lm) / pw * (xmax - xmin), iy: py => ymin + (T + ph - py) / ph * (ymax - ymin) };
    return cv._tx;
  };

  /* least squares y = a x + b */
  L.fit = pts => {
    const n = pts.length; if (n < 2) return null;
    const mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
    let sxx = 0, sxy = 0, syy = 0; pts.forEach(p => { sxx += (p[0] - mx) ** 2; sxy += (p[0] - mx) * (p[1] - my); syy += (p[1] - my) ** 2; });
    if (sxx < 1e-18) return null;
    const a = sxy / sxx; return { a, b: my - a * mx, r2: syy ? sxy * sxy / (sxx * syy) : 1 };
  };
  L.mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  L.sd = a => { if (a.length < 2) return 0; const m = L.mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  L.ok = '<span class="tick ok">✓</span>'; L.bad = '<span class="tick no">✗</span>';
  L.rnd = (a, b, step) => { const n = Math.round((b - a) / step); return +(a + step * Math.floor(Math.random() * (n + 1))).toFixed(6); };
  return L;
})();
