/* Utilidades: azar con semilla, formato matemático y armado de opciones */
(function (G) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seed) {
    const r = mulberry32(seed);
    const R = {
      f: r,
      int(a, b) { return a + Math.floor(r() * (b - a + 1)); },
      pick(arr) { return arr[Math.floor(r() * arr.length)]; },
      nz(a, b) { let v; do { v = R.int(a, b); } while (v === 0); return v; },
      sign() { return r() < 0.5 ? -1 : 1; },
      bool(p) { return r() < (p == null ? 0.5 : p); },
      shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(r() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      },
      sample(arr, k) { return R.shuffle(arr).slice(0, k); }
    };
    return R;
  }

  const MINUS = '−';

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }

  /* Números con formato: signo menos tipográfico, separador de miles con coma, punto decimal */
  function num(v, dec) {
    if (typeof v !== 'number' || !isFinite(v)) return String(v);
    let s;
    if (dec != null) s = Math.abs(v).toFixed(dec);
    else {
      const r = Math.round(v * 1e6) / 1e6;
      s = String(Math.abs(r));
    }
    let [i, d] = s.split('.');
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const out = d ? i + '.' + d : i;
    return (v < 0 && Number(s) !== 0 ? MINUS : '') + out;
  }

  /* Fracción en HTML (apilada) */
  function fracH(n, d, opts) {
    opts = opts || {};
    if (d < 0) { n = -n; d = -d; }
    if (opts.simplify !== false) { const g = gcd(n, d); n /= g; d /= g; }
    if (d === 1 && !opts.keep) return num(n);
    const neg = n < 0;
    return (neg ? MINUS : '') + '<span class="frac"><span class="fn">' + num(Math.abs(n)) +
      '</span><span class="fd">' + num(d) + '</span></span>';
  }
  function fracRaw(top, bottom) {
    return '<span class="frac"><span class="fn">' + top + '</span><span class="fd">' + bottom + '</span></span>';
  }
  function fracOpt(n, d) { return { h: fracH(n, d), v: n / d }; }

  function sup(x) { return '<sup>' + x + '</sup>'; }
  function v(x) { return '<i>' + x + '</i>'; }

  /* Término y polinomio: coefs de mayor a menor grado */
  function poly(coefs, x) {
    x = x || 'x';
    const n = coefs.length - 1;
    let out = '';
    coefs.forEach((c, i) => {
      if (c === 0) return;
      const p = n - i;
      const a = Math.abs(c);
      let t = '';
      if (p === 0) t = num(a);
      else {
        t = (a === 1 ? '' : num(a)) + v(x) + (p > 1 ? sup(p) : '');
      }
      if (out === '') out = (c < 0 ? MINUS : '') + t;
      else out += (c < 0 ? ' ' + MINUS + ' ' : ' + ') + t;
    });
    return out || '0';
  }
  /* (x + a) */
  function bin(a, x, coef) {
    x = x || 'x';
    const lead = coef && coef !== 1 ? num(coef) : '';
    if (a === 0) return lead + v(x);
    return '(' + lead + v(x) + (a < 0 ? ' ' + MINUS + ' ' : ' + ') + num(Math.abs(a)) + ')';
  }
  function signed(a) { return a < 0 ? ' ' + MINUS + ' ' + num(-a) : ' + ' + num(a); }
  function paren(a) { return a < 0 ? '(' + num(a) + ')' : num(a); }

  function rad(k, m) {
    // k√m
    if (m === 1) return num(k);
    return (k === 1 ? '' : num(k)) + '<span class="sqrt">√<span class="rad">' + m + '</span></span>';
  }
  function sqrtH(x) { return '<span class="sqrt">√<span class="rad">' + x + '</span></span>'; }

  /* Armado de opciones: correcta + distractores, 4 distintas, ordenadas de menor a mayor */
  function toOpt(x, fmt) {
    if (x && typeof x === 'object') return x;
    return { h: fmt ? fmt(x) : num(x), v: x };
  }
  function buildOptions(spec, R) {
    const fmt = spec.fmt || null;
    const correct = toOpt(spec.ans, fmt);
    const seenH = new Set([strip(correct.h)]);
    const seenV = new Set(correct.v != null ? [key(correct.v)] : []);
    const opts = [correct];
    const pool = (spec.ds || []).map(d => toOpt(d, fmt));
    for (const o of pool) {
      if (opts.length >= 4) break;
      if (o.v != null && (!isFinite(o.v))) continue;
      const kh = strip(o.h);
      if (seenH.has(kh)) continue;
      if (o.v != null && correct.v != null && seenV.has(key(o.v))) continue;
      seenH.add(kh); if (o.v != null) seenV.add(key(o.v));
      opts.push(o);
    }
    // Relleno numérico si faltan distractores
    if (opts.length < 4 && typeof spec.ans === 'number' && !spec.noFill) {
      const step = spec.fillStep || (Number.isInteger(correct.v) ? 1 : 0.5);
      let k = 1;
      while (opts.length < 4 && k < 50) {
        for (const s of [k, -k]) {
          if (opts.length >= 4) break;
          const val = Math.round((correct.v + s * step) * 1e6) / 1e6;
          if (spec.positive && val <= 0) continue;
          const o = toOpt(val, fmt);
          if (seenV.has(key(val)) || seenH.has(strip(o.h))) continue;
          seenV.add(key(val)); seenH.add(strip(o.h));
          opts.push(o);
        }
        k++;
      }
    }
    if (opts.length < 4) throw new Error('Opciones insuficientes en ' + (spec._id || '?'));
    let ordered;
    const allNum = opts.every(o => typeof o.v === 'number' && isFinite(o.v));
    if (spec.order === 'fixed') ordered = opts.slice().sort((a, b) => (a.ord || 0) - (b.ord || 0));
    else if (allNum && spec.order !== 'shuffle') ordered = opts.slice().sort((a, b) => a.v - b.v);
    else ordered = R.shuffle(opts);
    return { options: ordered.map(o => o.h), answer: ordered.indexOf(correct) };
  }
  function key(x) { return Math.round(x * 1e6) / 1e6; }
  function strip(h) { return String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ''); }

  G.U = { makeRng, gcd, lcm, num, fracH, fracRaw, fracOpt, sup, v, poly, bin, signed, paren, rad, sqrtH, buildOptions, MINUS, strip };
})(typeof window !== 'undefined' ? window : globalThis);
