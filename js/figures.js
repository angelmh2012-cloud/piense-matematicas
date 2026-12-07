/* Figuras SVG para los reactivos */
(function (G) {
  'use strict';
  const U = G.U;
  const T = (x, y, s, o) => {
    o = o || {};
    return `<text x="${x}" y="${y}" font-size="${o.size || 14}" text-anchor="${o.anchor || 'middle'}"${o.italic ? ' font-style="italic"' : ''}${o.bold ? ' font-weight="600"' : ''} fill="currentColor" font-family="Georgia, 'Times New Roman', serif">${s}</text>`;
  };
  const L = (x1, y1, x2, y2, o) => {
    o = o || {};
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="${o.w || 1.6}"${o.dash ? ' stroke-dasharray="4 3"' : ''}/>`;
  };
  const wrap = (w, h, body, cls) => `<svg class="fig ${cls || ''}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Figura del ejercicio">${body}</svg>`;
  const arrowDefs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>`;

  /* Recta numérica: ticks cada 1/k desde -1/k; puntos etiquetados en índices */
  function numberLine(k, total, labels) {
    // labels: {index: 'P'} ; index 0 = -1/k, index 1 = 0
    const w = 460, h = 70, x0 = 25, x1 = 440;
    const dx = (x1 - x0 - 10) / total;
    let b = arrowDefs + `<line x1="${x0 - 15}" y1="30" x2="${x1 + 12}" y2="30" stroke="currentColor" stroke-width="1.6" marker-start="url(#ah)" marker-end="url(#ah)"/>`;
    for (let i = 0; i <= total; i++) {
      const x = x0 + i * dx;
      const lab = labels[i];
      const filled = i === 0 || i === 1 || lab;
      b += `<circle cx="${x}" cy="30" r="${filled ? 4 : 3.4}" fill="${filled ? 'currentColor' : 'var(--paper,#fff)'}" stroke="currentColor" stroke-width="1.3"/>`;
      if (i === 0) b += `<text x="${x}" y="54" font-size="13" text-anchor="middle" fill="currentColor" font-family="Georgia,serif">−</text><text x="${x + 9}" y="48" font-size="11" text-anchor="middle" fill="currentColor" font-family="Georgia,serif">1</text><line x1="${x + 4}" y1="52" x2="${x + 14}" y2="52" stroke="currentColor" stroke-width="1"/><text x="${x + 9}" y="64" font-size="11" text-anchor="middle" fill="currentColor" font-family="Georgia,serif">${k}</text>`;
      if (i === 1) b += T(x, 54, '0', { size: 13 });
      if (lab) b += T(x, 54, lab, { italic: true, size: 14 });
    }
    return wrap(w, h, b);
  }

  /* Dos paralelas cortadas por una secante. pos: posiciones de ángulos a marcar.
     Cada intersección tiene 4 ángulos: 'ul','ur','ll','lr' (arriba-izq, arriba-der, abajo-izq, abajo-der) */
  function parallels(marks, tilt) {
    const w = 360, h = 220;
    const y1 = 70, y2 = 150;
    const t = tilt || 0.55; // dx por unidad dy
    const cx1 = 180 + (110 - y1) * t, cx2 = 180 + (110 - y2) * t;
    let b = arrowDefs;
    b += `<line x1="20" y1="${y1}" x2="340" y2="${y1}" stroke="currentColor" stroke-width="1.6" marker-start="url(#ah)" marker-end="url(#ah)"/>`;
    b += `<line x1="20" y1="${y2}" x2="340" y2="${y2}" stroke="currentColor" stroke-width="1.6" marker-start="url(#ah)" marker-end="url(#ah)"/>`;
    const tx1 = 180 + (110 - 10) * t, tx2 = 180 + (110 - 210) * t;
    b += `<line x1="${tx1}" y1="10" x2="${tx2}" y2="210" stroke="currentColor" stroke-width="1.6" marker-start="url(#ah)" marker-end="url(#ah)"/>`;
    b += T(335, y1 - 8, 'l<tspan font-size="10" dy="3">2</tspan>', { italic: true, size: 14, anchor: 'end' });
    b += T(335, y2 - 8, 'l<tspan font-size="10" dy="3">3</tspan>', { italic: true, size: 14, anchor: 'end' });
    b += T(tx1 + 10, 22, 'l<tspan font-size="10" dy="3">1</tspan>', { italic: true, size: 14, anchor: 'start' });
    const off = { ul: [-26, -9], ur: [16, -9], ll: [-30, 20], lr: [14, 20] };
    (marks || []).forEach(m => {
      const cx = m.at === 1 ? cx1 : cx2, cy = m.at === 1 ? y1 : y2;
      const o = off[m.pos];
      b += T(cx + o[0], cy + o[1], m.label, { size: 14, italic: m.italic !== false, anchor: m.pos.endsWith('l') ? 'end' : 'start' });
    });
    return wrap(w, h, b);
  }

  /* Triángulo genérico con etiquetas de lados/vértices */
  function triangle(P, opts) {
    // P: [[x,y],[x,y],[x,y]] en coordenadas del svg
    opts = opts || {};
    const w = opts.w || 300, h = opts.h || 200;
    let b = `<polygon points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.7"/>`;
    (opts.vlabels || []).forEach((lab, i) => {
      if (!lab) return;
      const c = centroid(P);
      const [x, y] = P[i];
      const dx = x - c[0], dy = y - c[1], d = Math.hypot(dx, dy) || 1;
      b += T(x + dx / d * 14, y + dy / d * 14 + 5, lab, { italic: true });
    });
    (opts.slabels || []).forEach((lab, i) => {
      if (!lab) return;
      const A = P[i], B = P[(i + 1) % 3];
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      const c = centroid(P);
      const dx = mx - c[0], dy = my - c[1], d = Math.hypot(dx, dy) || 1;
      b += T(mx + dx / d * 15, my + dy / d * 15 + 5, lab, { italic: /^[a-z]$/.test(lab) });
    });
    if (opts.right != null) b += rightMark(P, opts.right);
    (opts.angles || []).forEach(a => {
      const [x, y] = P[a.at];
      const c = centroid(P);
      const dx = c[0] - x, dy = c[1] - y, d = Math.hypot(dx, dy) || 1;
      b += T(x + dx / d * (a.r || 28), y + dy / d * (a.r || 28) + 5, a.label, { size: 13 });
    });
    if (opts.extra) b += opts.extra;
    return wrap(w, h, b);
  }
  function centroid(P) { return [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3]; }
  function rightMark(P, i) {
    const V = P[i], A = P[(i + 1) % 3], B = P[(i + 2) % 3];
    const ua = unit(V, A), ub = unit(V, B), s = 11;
    const p1 = [V[0] + ua[0] * s, V[1] + ua[1] * s], p3 = [V[0] + ub[0] * s, V[1] + ub[1] * s];
    const p2 = [p1[0] + ub[0] * s, p1[1] + ub[1] * s];
    return `<polyline points="${p1.join(',')} ${p2.join(',')} ${p3.join(',')}" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
  }
  function unit(A, B) { const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy); return [dx / d, dy / d]; }

  /* Triángulo con ángulo exterior */
  function exteriorAngle(a, b, xLabel) {
    const P = [[60, 160], [230, 160], [140, 40]];
    let extra = L(230, 160, 320, 160);
    extra += T(260, 150, xLabel, { size: 14, italic: true });
    return triangle(P, { w: 340, h: 190, angles: [{ at: 0, label: a + '°', r: 30 }, { at: 2, label: b + '°', r: 34 }], extra });
  }

  /* Dos triángulos semejantes */
  function similarTriangles(s1, s2, lab1, lab2) {
    // s1: etiquetas de lados del pequeño (base, derecho, izquierdo), s2 del grande
    const k = 1.6;
    const A = [[20, 150], [130, 150], [55, 70]];
    const B = A.map(p => [190 + (p[0] - 20) * k, 160 - (150 - p[1]) * k + 0]);
    const B2 = B.map(p => [p[0], p[1] - 10 + 0]);
    const t1 = triangle(A, { slabels: [s1[0], s1[1], s1[2]], vlabels: lab1 });
    const t2 = triangle(B2, { slabels: [s2[0], s2[1], s2[2]], vlabels: lab2 });
    const strip = s => s.replace(/<svg[^>]*>|<\/svg>/g, '');
    return wrap(400, 190, strip(t1) + strip(t2));
  }

  /* Círculo con radio */
  function circleRadius(lab) {
    let b = `<circle cx="100" cy="85" r="70" fill="none" stroke="currentColor" stroke-width="1.7"/>`;
    b += `<circle cx="100" cy="85" r="3" fill="currentColor"/>` + L(100, 85, 170, 85);
    b += T(135, 78, lab, { size: 14 });
    return wrap(200, 170, b);
  }
  /* Triángulo inscrito en semicírculo (Tales) */
  function thales(angleLabel) {
    const cx = 150, cy = 100, r = 80;
    const A = [cx - r, cy], B = [cx + r, cy];
    const th = Math.PI * 0.68;
    const C = [cx + r * Math.cos(th), cy - r * Math.sin(th)];
    let b = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += `<polygon points="${A.join(',')} ${B.join(',')} ${C.join(',')}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += `<circle cx="${cx}" cy="${cy}" r="2.8" fill="currentColor"/>` + T(cx, cy + 18, 'Q', { italic: true });
    b += T(A[0] - 12, A[1] + 5, 'A', { italic: true }) + T(B[0] + 12, B[1] + 5, 'B', { italic: true }) + T(C[0] - 6, C[1] - 8, 'C', { italic: true });
    b += T(B[0] - 34, B[1] - 6, angleLabel, { size: 12 });
    return wrap(300, 195, b);
  }

  /* Barras: data [{label, value}] */
  function barChart(data, opts) {
    opts = opts || {};
    const w = 380, h = 230, x0 = 46, y0 = 190, top = 20;
    const maxV = opts.max || Math.max(...data.map(d => d.value));
    const step = opts.step || 1;
    const scale = (y0 - top) / maxV;
    const bw = Math.min(46, (w - x0 - 20) / data.length - 14);
    let b = '';
    for (let v = 0; v <= maxV; v += step) {
      const y = y0 - v * scale;
      b += `<line x1="${x0}" y1="${y}" x2="${w - 10}" y2="${y}" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>`;
      b += T(x0 - 8, y + 4, v, { size: 11, anchor: 'end' });
    }
    b += L(x0, top - 5, x0, y0) + L(x0, y0, w - 10, y0);
    data.forEach((d, i) => {
      const x = x0 + 14 + i * ((w - x0 - 20) / data.length);
      const bh = d.value * scale;
      b += `<rect x="${x}" y="${y0 - bh}" width="${bw}" height="${bh}" fill="var(--fig-fill,#5b6b86)" stroke="currentColor" stroke-width="1"/>`;
      b += T(x + bw / 2, y0 + 16, d.label, { size: 12 });
    });
    if (opts.xlabel) b += T((x0 + w) / 2, h - 4, opts.xlabel, { size: 12 });
    if (opts.ylabel) b += `<text x="12" y="${(top + y0) / 2}" font-size="12" text-anchor="middle" fill="currentColor" transform="rotate(-90 12 ${(top + y0) / 2})" font-family="Georgia,serif">${opts.ylabel}</text>`;
    return wrap(w, h, b);
  }

  /* Gráfica circular: sectors [{label, pct}] */
  function pieChart(sectors) {
    const cx = 120, cy = 110, r = 90;
    let a = -Math.PI / 2, b = '';
    const fills = ['#e7e9ee', '#c9cfdb', '#a9b3c6', '#8794ad', '#6a7894', '#d9dce4', '#b8c0d0'];
    sectors.forEach((s, i) => {
      const da = s.pct / 100 * Math.PI * 2;
      const a2 = a + da;
      const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a);
      const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      const large = da > Math.PI ? 1 : 0;
      b += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large} 1 ${x2.toFixed(1)},${y2.toFixed(1)} z" fill="${fills[i % fills.length]}" stroke="currentColor" stroke-width="1.3"/>`;
      const am = a + da / 2;
      const lx = cx + r * 0.62 * Math.cos(am), ly = cy + r * 0.62 * Math.sin(am);
      b += `<text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" font-size="11" text-anchor="middle" fill="#1b2130" font-family="Georgia,serif">${s.label}</text>`;
      b += `<text x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}" font-size="11" text-anchor="middle" fill="#1b2130" font-family="Georgia,serif">${s.pct}%</text>`;
      a = a2;
    });
    return wrap(240, 220, b);
  }

  /* Pictograma: rows [{label, icons}] icons puede tener .5 */
  function pictogram(rows, legend) {
    const w = 400, rowH = 34, h = rows.length * rowH + 52;
    let b = '';
    const car = (x, y, half) => {
      const id = 'c' + Math.round(x) + '_' + Math.round(y);
      const shape = `<g transform="translate(${x},${y})"><path d="M2,14 L5,7 Q6,5 9,5 L19,5 Q22,5 23,7 L26,14 L27,14 Q28,14 28,16 L28,19 L0,19 L0,16 Q0,14 2,14 z" fill="var(--fig-fill,#5b6b86)" stroke="currentColor" stroke-width="0.8"/><circle cx="7" cy="20" r="3" fill="currentColor"/><circle cx="21" cy="20" r="3" fill="currentColor"/></g>`;
      if (!half) return shape;
      return `<clipPath id="${id}"><rect x="${x - 1}" y="${y}" width="15" height="26"/></clipPath><g clip-path="url(#${id})">${shape}</g>`;
    };
    rows.forEach((r, i) => {
      const y = 10 + i * rowH;
      b += T(8, y + 19, r.label, { size: 12, anchor: 'start' });
      b += L(92, y - 4, 92, y + rowH - 4, { w: 1 });
      const full = Math.floor(r.icons), half = r.icons - full >= 0.5;
      for (let j = 0; j < full; j++) b += car(100 + j * 32, y, false);
      if (half) b += car(100 + full * 32, y, true);
    });
    b += L(0, rows.length * rowH + 10, w, rows.length * rowH + 10, { w: 1 });
    b += car(100, rows.length * rowH + 18, false) + T(136, rows.length * rowH + 36, '= ' + legend, { size: 13, anchor: 'start' });
    return wrap(w, h, b);
  }

  /* Plano cartesiano con puntos y/o recta */
  function grid(opts) {
    const n = opts.n || 6, cell = 22, size = cell * n * 2 + 40, c = size / 2;
    let b = arrowDefs;
    for (let i = -n; i <= n; i++) {
      b += `<line x1="${c + i * cell}" y1="${c - n * cell}" x2="${c + i * cell}" y2="${c + n * cell}" stroke="currentColor" stroke-opacity="0.13"/>`;
      b += `<line x1="${c - n * cell}" y1="${c + i * cell}" x2="${c + n * cell}" y2="${c + i * cell}" stroke="currentColor" stroke-opacity="0.13"/>`;
    }
    b += `<line x1="${c - n * cell - 8}" y1="${c}" x2="${c + n * cell + 10}" y2="${c}" stroke="currentColor" stroke-width="1.4" marker-end="url(#ah)"/>`;
    b += `<line x1="${c}" y1="${c + n * cell + 8}" x2="${c}" y2="${c - n * cell - 10}" stroke="currentColor" stroke-width="1.4" marker-end="url(#ah)"/>`;
    b += T(c + n * cell + 12, c + 16, 'x', { italic: true }) + T(c - 12, c - n * cell - 4, 'y', { italic: true });
    for (let i = -n; i <= n; i++) {
      if (i === 0 || i % (opts.labelEvery || 1)) continue;
      b += `<line x1="${c + i * cell}" y1="${c - 3}" x2="${c + i * cell}" y2="${c + 3}" stroke="currentColor"/>`;
      b += `<line x1="${c - 3}" y1="${c - i * cell}" x2="${c + 3}" y2="${c - i * cell}" stroke="currentColor"/>`;
      b += T(c + i * cell, c + 15, i, { size: 10 });
      b += T(c - 8, c - i * cell + 4, i, { size: 10, anchor: 'end' });
    }
    if (opts.line) {
      const [m, q] = opts.line; // y = m x + q
      const pts = [];
      for (const x of [-n - 0.5, n + 0.5]) pts.push([x, m * x + q]);
      // recortar al cuadro
      const clip = p => [c + p[0] * cell, c - p[1] * cell];
      let [p1, p2] = pts;
      const lim = n + 0.5;
      const fix = (p, other) => {
        if (Math.abs(p[1]) <= lim) return p;
        const yb = Math.sign(p[1]) * lim;
        const x = (yb - q) / m;
        return [x, yb];
      };
      p1 = fix(p1); p2 = fix(p2);
      const a = clip(p1), bb = clip(p2);
      b += `<line x1="${a[0]}" y1="${a[1]}" x2="${bb[0]}" y2="${bb[1]}" stroke="var(--accent,#9a6b1f)" stroke-width="2.2" marker-start="url(#ah)" marker-end="url(#ah)"/>`;
    }
    (opts.points || []).forEach(p => {
      b += `<circle cx="${c + p.x * cell}" cy="${c - p.y * cell}" r="4" fill="currentColor"/>`;
      b += T(c + p.x * cell + 10, c - p.y * cell - 7, p.label, { italic: true, anchor: 'start' });
    });
    return wrap(size, size, b);
  }

  /* Ruleta dividida en n sectores, sombreados los índices dados */
  function spinner(n, shaded) {
    const cx = 100, cy = 100, r = 80;
    let b = '';
    for (let i = 0; i < n; i++) {
      const a1 = -Math.PI / 2 + i * 2 * Math.PI / n, a2 = a1 + 2 * Math.PI / n;
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
      b += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} z" fill="${shaded.includes(i) ? 'var(--fig-fill,#5b6b86)' : 'none'}" stroke="currentColor" stroke-width="1.4"/>`;
    }
    b += `<line x1="${cx}" y1="${cy}" x2="${cx + 45}" y2="${cy - 40}" stroke="currentColor" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="5" fill="currentColor"/>`;
    return wrap(200, 200, b);
  }

  /* Rectángulo formado por dos cuadrados; o dos cuadrados lado a lado con base total */
  function twoSquares(total, labelBase) {
    let b = `<rect x="20" y="70" width="80" height="80" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += `<rect x="100" y="30" width="120" height="120" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += L(20, 165, 220, 165, { w: 1 }) + L(20, 159, 20, 171, { w: 1 }) + L(220, 159, 220, 171, { w: 1 });
    b += `<rect x="${120 - 14}" y="157" width="28" height="16" fill="var(--paper,#fff)"/>` + T(120, 170, labelBase, { size: 13 });
    return wrap(240, 180, b);
  }
  function rectTwoSquares() {
    let b = `<rect x="20" y="30" width="240" height="120" fill="none" stroke="currentColor" stroke-width="1.6"/>` + L(140, 30, 140, 150);
    return wrap(280, 170, b);
  }
  function rect(wl, hl, opts) {
    opts = opts || {};
    const W = opts.W || 200, H = opts.H || 110;
    let b = `<rect x="30" y="20" width="${W}" height="${H}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += T(30 + W / 2, 20 + H + 20, wl, { size: 14 });
    b += T(30 + W + 10, 20 + H / 2 + 5, hl, { size: 14, anchor: 'start' });
    if (opts.extra) b += opts.extra;
    return wrap(W + 90, H + 50, b);
  }
  function rhombus(lab) {
    const P = [[110, 20], [190, 90], [110, 160], [30, 90]];
    let b = `<polygon points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += T(110, 14, 'A', { italic: true }) + T(204, 95, 'B', { italic: true }) + T(110, 178, 'C', { italic: true }) + T(16, 95, 'D', { italic: true });
    b += T(162, 50, lab, { size: 13 });
    return wrap(220, 185, b);
  }
  function box(l, a, h) {
    let b = `<polygon points="30,70 170,70 170,170 30,170" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += `<polygon points="30,70 80,30 220,30 170,70" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += `<polygon points="170,70 220,30 220,130 170,170" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += T(100, 190, l, { size: 13 }) + T(205, 165, a, { size: 13, anchor: 'start' }) + T(232, 84, h, { size: 13, anchor: 'start' });
    return wrap(280, 200, b);
  }
  function cylinder(r, h) {
    let b = `<ellipse cx="100" cy="35" rx="60" ry="16" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += `<path d="M40,35 L40,150 A60,16 0 0 0 160,150 L160,35" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    b += `<path d="M40,150 A60,16 0 0 1 160,150" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    b += `<circle cx="100" cy="35" r="2.5" fill="currentColor"/>` + L(100, 35, 160, 35, { w: 1.2 }) + T(130, 29, r, { size: 13 });
    b += T(172, 98, h, { size: 13, anchor: 'start' });
    return wrap(230, 180, b);
  }
  /* Segmentos con marcas fraccionarias (estilo ejercicio 8) */
  function circlesPair() {
    let b = `<circle cx="70" cy="70" r="45" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="185" cy="65" r="57" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
    return wrap(260, 135, b);
  }

  G.FIG = { numberLine, parallels, triangle, exteriorAngle, similarTriangles, circleRadius, thales, barChart, pieChart, pictogram, grid, spinner, twoSquares, rectTwoSquares, rect, rhombus, box, cylinder, circlesPair };
})(typeof window !== 'undefined' ? window : globalThis);
