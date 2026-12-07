/* Banco paramétrico de reactivos — Prueba de Aprovechamiento en Matemáticas (PIENSE II)
   Áreas y contenidos tomados de la Guía de estudio PIENSE II. Cada generador produce
   un reactivo con valores nuevos en cada práctica. */
(function (G) {
  'use strict';
  const U = G.U, FIG = G.FIG;
  const { num, fracH, fracRaw, fracOpt, sup, v, poly, bin, signed, paren, rad, sqrtH, MINUS } = U;
  const deg = x => num(x) + '°';
  const pair = (a, b) => '(' + num(a) + ', ' + num(b) + ')';
  const pairOpt = (a, b) => ({ h: pair(a, b), v: a * 1000 + b });
  const money = x => '$' + num(x);
  const opt = (h, val) => ({ h, v: val });
  const isInt = x => Number.isInteger(x);
  const ints = arr => arr.filter(x => typeof x !== 'number' || isInt(x));

  const AREAS = [
    { id: 'num', name: 'Numeración y operación', short: 'Numeración', topics: [
      { id: 'n1', name: 'Números reales' },
      { id: 'n2', name: 'Potencias enteras positivas y leyes de exponentes' },
      { id: 'n3', name: 'Raíz cuadrada' },
      { id: 'n4', name: 'Operaciones' }] },
    { id: 'alg', name: 'Álgebra', short: 'Álgebra', topics: [
      { id: 'a1', name: 'Expresiones algebraicas, ecuaciones e inecuaciones en una variable' },
      { id: 'a2', name: 'Ecuaciones lineales en varias variables' },
      { id: 'a3', name: 'Polinomios' },
      { id: 'a4', name: 'Factorización de polinomios' },
      { id: 'a5', name: 'Expresiones algebraicas racionales' },
      { id: 'a6', name: 'Ecuaciones cuadráticas' },
      { id: 'a7', name: 'El plano cartesiano' },
      { id: 'a8', name: 'Funciones y sus gráficas' },
      { id: 'a9', name: 'Sistemas de ecuaciones lineales en dos variables' }] },
    { id: 'geo', name: 'Geometría y medición', short: 'Geometría', topics: [
      { id: 'g1', name: 'Ángulos y triángulos' },
      { id: 'g2', name: 'Rectas paralelas cortadas por una secante' },
      { id: 'g3', name: 'Congruencia y semejanza' },
      { id: 'g4', name: 'Teorema de Pitágoras y triángulos especiales' },
      { id: 'g5', name: 'Círculos' },
      { id: 'g6', name: 'Sólidos' },
      { id: 'g7', name: 'Perímetro, área y volumen' }] },
    { id: 'est', name: 'Estadística y probabilidad', short: 'Estadística', topics: [
      { id: 'e1', name: 'Tablas y gráficas' },
      { id: 'e2', name: 'Medidas de tendencia central' },
      { id: 'e3', name: 'Probabilidad de un evento' },
      { id: 'e4', name: 'Espacio muestral' }] }
  ];

  /* Distribución de la prueba completa: 35 ejercicios (8 + 10 + 10 + 7), como en la prueba de práctica */
  const BLUEPRINT = {
    n1: 3, n2: 2, n3: 1, n4: 2,
    a1: 2, a2: 1, a3: 1, a4: 1, a5: 1, a6: 1, a7: 1, a8: 1, a9: 1,
    g1: 2, g2: 1, g3: 1, g4: 1, g5: 1, g6: 1, g7: 3,
    e1: 2, e2: 2, e3: 2, e4: 1
  };

  const GENS = [];
  const add = (id, topic, diff, gen) => GENS.push({ id, topic, diff, gen });

  /* ================= NUMERACIÓN Y OPERACIÓN ================= */

  add('n1-temp', 'n1', 1, R => {
    const city = R.pick(['Alaska', 'Chihuahua', 'Ushuaia', 'Moscú', 'Toronto', 'Oslo']);
    const t0 = R.int(-6, 4), a = R.int(3, 12), b = R.int(5, 16), d1 = R.int(2, 9), d2 = R.int(3, 12);
    const f = t0 + a - b;
    return {
      stem: `Un día de invierno, la temperatura en ${city} fue de ${num(t0)} grados. Al cabo de ${d1} días aumentó ${a} grados. ${d2} días después disminuyó ${b} grados debido a un frente frío. ¿Cuál entero representa mejor la temperatura después del frente frío?`,
      ans: f, ds: [t0 - a + b, t0 + a + b, -f, t0 - a - b],
      exp: `${num(t0)} + ${a} ${MINUS} ${b} = ${num(f)}. Un aumento se suma y una disminución se resta.`
    };
  });

  add('n1-intops', 'n1', 1, R => {
    const a = R.int(3, 12), b = R.int(2, 9), c = R.int(2, 10);
    const r = -a + b - c;
    return {
      stem: `¿Cuál es el resultado de ${MINUS}${a} ${MINUS} (${MINUS}${b}) ${MINUS} ${c}?`,
      ans: r, ds: [-a - b - c, -a + b + c, a + b - c, -r],
      exp: `Restar un negativo equivale a sumar: ${MINUS}${a} + ${b} ${MINUS} ${c} = ${num(r)}.`
    };
  });

  add('n1-between', 'n1', 2, R => {
    const rep = [[1, 3], [2, 3], [1, 6], [5, 6], [2, 9], [4, 9], [5, 9], [7, 9], [1, 7], [2, 7], [3, 7], [4, 7]];
    const [n, d] = R.pick(rep);
    const val = n / d;
    if (R.bool()) {
      // Cota inferior periódica
      const ups = [[1, 2], [3, 4], [4, 5], [9, 10], [7, 8], [3, 5], [2, 5], [1, 4]].filter(([a, b]) => a / b > val + 0.04);
      const [un, ud] = ups.length ? R.pick(ups) : [1, 1];
      const c = Math.ceil(val * 1000) / 1000, f = Math.floor(val * 1000) / 1000;
      return {
        stem: `Si ${fracH(n, d)} &lt; ${v('k')} &lt; ${fracH(un, ud)}, ¿cuál de los siguientes es un posible valor para ${v('k')}?`,
        ans: c, ds: [f, f - 0.001, f - 0.005], fmt: x => num(x, 3), noFill: true,
        exp: `${fracH(n, d)} = ${num(val, 6).slice(0, 7)}… Solo ${num(c, 3)} es mayor que ${fracH(n, d)} y menor que ${fracH(un, ud)}.`
      };
    }
    const lows = [[1, 10], [1, 5], [1, 4], [1, 2], [3, 10]].filter(([a, b]) => a / b < val - 0.04);
    const [ln, ld] = lows.length ? R.pick(lows) : [0, 1];
    const c = Math.floor(val * 1000) / 1000, up = Math.ceil(val * 1000) / 1000;
    return {
      stem: `Si ${ln === 0 ? '0' : fracH(ln, ld)} &lt; ${v('k')} &lt; ${fracH(n, d)}, ¿cuál de los siguientes es un posible valor para ${v('k')}?`,
      ans: c, ds: [up, up + 0.001, up + 0.005], fmt: x => num(x, 3), noFill: true,
      exp: `${fracH(n, d)} = ${num(val, 6).slice(0, 7)}… El único valor menor que ${fracH(n, d)} es ${num(c, 3)}.`
    };
  });

  add('n1-fracfrac', 'n1', 1, R => {
    const [a, b] = R.pick([[3, 4], [2, 3], [4, 5], [5, 6], [3, 5], [7, 8], [5, 8]]);
    const m = R.pick([2, 3, 4]);
    const name = R.pick(['Pedro', 'Lucía', 'Andrés', 'Valeria', 'Diego']);
    const part = m === 2 ? 'la mitad' : m === 3 ? 'la tercera parte' : 'la cuarta parte';
    return {
      stem: `${name} tenía ${fracH(a, b)} de litro de jugo en una jarra. En el desayuno tomó ${part} del jugo. ¿Qué parte de litro sobró?`,
      ans: fracOpt(a * (m - 1), b * m),
      ds: [fracOpt(a, b * m), fracOpt(a * m - b, b * m), fracOpt(a - 1, b), fracOpt(1, m)],
      exp: `Sobra ${m === 2 ? 'la mitad' : fracH(m - 1, m)} de ${fracH(a, b)}: ${fracH(m - 1, m, { keep: true })} × ${fracH(a, b)} = ${fracH(a * (m - 1), b * m)}.`
    };
  });

  add('n1-fracqty', 'n1', 1, R => {
    const [a, b] = R.pick([[3, 4], [2, 3], [3, 5], [5, 8], [4, 7], [2, 5], [5, 6]]);
    const N = b * R.int(Math.ceil(40 / b), Math.floor(180 / b));
    const [obj, sub] = R.pick([['insectos', 'mariposas'], ['libros', 'novelas'], ['estudiantes', 'mujeres'], ['canicas', 'azules'], ['árboles', 'pinos']]);
    const ans = a * N / b;
    return {
      stem: `Una colección tiene ${N} ${obj} y ${fracH(a, b)} de ellos son ${sub}. ¿Cuántos son ${sub}?`,
      ans, ds: [N / b, N - ans, ans + N / b, N - N / b - 1],
      exp: `${fracH(a, b)} de ${N} = ${N} ÷ ${b} × ${a} = ${ans}.`
    };
  });

  add('n1-numline', 'n1', 2, R => {
    const k = R.pick([3, 4, 5, 6]);
    const total = R.int(2 * k + 2, 3 * k + 1);
    const pIdx = R.int(3, Math.min(total - 2, 2 * k + 1));
    const labels = { [pIdx]: 'P' };
    const others = ['Q', 'R', 'S'];
    let used = 0;
    for (let i = pIdx + R.int(1, 3); i <= total && used < 3; i += R.int(2, 4)) { labels[i] = others[used++]; }
    const val = pIdx - 1;
    return {
      stem: `En la figura anterior, los puntos están igualmente espaciados. ¿Cuál es el valor de ${v('P')}?`,
      fig: FIG.numberLine(k, total, labels),
      ans: fracOpt(val, k),
      ds: [fracOpt(val + 1, k), fracOpt(val - 1, k), opt(num(val), val), fracOpt(val, k + 1)],
      exp: `Entre ${MINUS}${fracH(1, k)} y 0 hay una separación, así que cada separación mide ${fracH(1, k)}. ${v('P')} está ${val} separaciones a la derecha de 0: ${val} × ${fracH(1, k)} = ${fracH(val, k)}.`
    };
  });

  add('n1-abs', 'n1', 1, R => {
    const a = R.int(2, 9), b = R.int(a + 2, 15), c = R.int(2, 9);
    const r = (b - a) - c;
    return {
      stem: `¿Cuál es el valor de |${a} ${MINUS} ${b}| ${MINUS} |${MINUS}${c}| ?`,
      ans: r, ds: [a - b - c, b - a + c, a - b + c, -r],
      exp: `|${a} ${MINUS} ${b}| = ${b - a} y |${MINUS}${c}| = ${c}; entonces ${b - a} ${MINUS} ${c} = ${num(r)}.`
    };
  });

  add('n2-negpow', 'n2', 1, R => {
    const [a, n] = R.pick([[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [4, 3], [5, 3], [3, 2], [5, 2], [6, 2]]);
    const r = Math.pow(-a, n);
    return {
      stem: `¿Cuál es el valor de la expresión (${MINUS}${a})${sup(n)} ?`,
      ans: r, ds: [-r, a * n, -a * n, Math.pow(a, n + 1)],
      exp: `(${MINUS}${a})${sup(n)} multiplica ${n} veces ${MINUS}${a}. Con exponente ${n % 2 ? 'impar el resultado es negativo' : 'par el resultado es positivo'}: ${num(r)}.`
    };
  });

  add('n2-missing', 'n2', 1, R => {
    const b = R.pick(['a', 'x', 'm', 'y']);
    if (R.bool(0.6)) {
      const m = R.int(2, 5), n = m + R.int(2, 6);
      return {
        stem: `En la ecuación ${v(b)}${sup(m)}${v(b)}<sup>□</sup> = ${v(b)}${sup(n)}, ¿con qué número se tiene que rellenar el espacio □ para que la ecuación sea verdadera?`,
        ans: n - m, ds: [n + m, n, m * (n - m) === n - m ? n * m : m * (n - m), n * m],
        exp: `Al multiplicar potencias de igual base se suman los exponentes: ${m} + □ = ${n}, así que □ = ${n - m}.`
      };
    }
    const m = R.int(2, 4), k = R.int(2, 5);
    return {
      stem: `En la ecuación (${v(b)}${sup(m)})<sup>□</sup> = ${v(b)}${sup(m * k)}, ¿con qué número se tiene que rellenar el espacio □ para que la ecuación sea verdadera?`,
      ans: k, ds: [m * k - m, m * k, m * k + m, m + k],
      exp: `En una potencia de potencia se multiplican los exponentes: ${m} × □ = ${m * k}, así que □ = ${k}.`
    };
  });

  add('n2-prodpow', 'n2', 1, R => {
    const p = R.int(2, 4), q = R.int(1, 3);
    const r = Math.pow(2, p) * Math.pow(3, q);
    return {
      stem: `¿Cuál es el valor de (2${sup(p)})(3${sup(q)}) ?`,
      ans: r, ds: [Math.pow(2, p) + Math.pow(3, q), 2 * p * 3 * q, Math.pow(2, q) * Math.pow(3, p), Math.pow(6, p + q)],
      exp: `2${sup(p)} = ${Math.pow(2, p)} y 3${sup(q)} = ${Math.pow(3, q)}; ${Math.pow(2, p)} × ${Math.pow(3, q)} = ${r}.`
    };
  });

  add('n2-sci', 'n2', 1, R => {
    const c100 = R.int(101, 999);
    const c = c100 / 100;
    const neg = R.bool(0.35);
    const k = neg ? R.int(2, 3) : R.int(2, 5);
    const val = e => (e >= 2 ? c100 * Math.pow(10, e - 2) : c100 / Math.pow(10, 2 - e));
    const e = neg ? -k : k;
    const fmt = x => num(x);
    return {
      stem: `¿Cuál es el valor de ${num(c, 2)} × 10<sup>${neg ? MINUS + k : k}</sup> ?`,
      ans: val(e), ds: [val(e - 1), val(e + 1), val(e + 2), val(e - 2)], fmt, noFill: true,
      exp: `Multiplicar por 10<sup>${neg ? MINUS + k : k}</sup> recorre el punto decimal ${k} lugares a la ${neg ? 'izquierda' : 'derecha'}: ${num(val(e))}.`
    };
  });

  add('n2-double', 'n2', 2, R => {
    const n0 = R.int(2, 6), h0 = R.int(5, 9);
    const tri = R.bool(0.3);
    const f = tri ? 3 : 2, t = tri ? R.int(2, 3) : R.int(3, 5);
    const ans = n0 * Math.pow(f, t);
    const ctx = R.pick([['La matrícula de una universidad se hace por internet. La cantidad de estudiantes matriculados', 'estudiantes matriculados', 'estudiantes'],
      ['Un video se compartió en redes sociales. La cantidad de personas que lo habían visto', 'personas', 'personas'],
      ['En un cultivo de laboratorio, la cantidad de bacterias', 'bacterias', 'bacterias']]);
    return {
      stem: `${ctx[0]} se ${tri ? 'triplicó' : 'duplicó'} cada hora. Si a las ${h0}:00 a. m. había ${n0} ${ctx[1]}, ¿cuántos ${ctx[2]} había a las ${h0 + t}:00 a. m.?`,
      ans, ds: [n0 * Math.pow(f, t - 1), n0 * Math.pow(f, t + 1), n0 * f * t, n0 + f * t],
      exp: `Pasan ${t} horas: ${n0} × ${f}${sup(t)} = ${n0} × ${Math.pow(f, t)} = ${ans}.`
    };
  });

  add('n2-laws', 'n2', 2, R => {
    const a = R.int(2, 7), b = R.int(2, 6), c = R.int(2, a + b - 2);
    const k = a + b - c;
    const x = R.pick(['x', 'a', 'n']);
    const p = e => opt(v(x) + sup(e), e);
    const ds = [p(a * b - c), p(a + b + c), p(a * b + c)];
    if ((a + b) % c === 0) ds.unshift(p((a + b) / c));
    return {
      stem: `¿Cuál es el resultado de simplificar ${fracRaw(v(x) + sup(a) + ' · ' + v(x) + sup(b), v(x) + sup(c))} ?`,
      ans: p(k), ds: ds.filter(o => o.v > 0),
      exp: `En el numerador se suman exponentes (${a} + ${b} = ${a + b}) y al dividir se restan: ${a + b} ${MINUS} ${c} = ${k}.`
    };
  });

  add('n3-sqrtops', 'n3', 1, R => {
    const a = R.int(5, 15), b = R.int(2, a - 1);
    const A = a * a, B = b * b;
    const plus = R.bool();
    const r = plus ? a + b : a - b;
    return {
      stem: `¿Cuál es el valor de ${sqrtH(A)} ${plus ? '+' : MINUS} ${sqrtH(B)} ?`,
      ans: r, ds: ints([plus ? a - b : a + b, Math.round(Math.sqrt(plus ? A + B : A - B)), plus ? (A + B) / 2 : (A - B) / 2, a * b]),
      exp: `${sqrtH(A)} = ${a} y ${sqrtH(B)} = ${b}; ${a} ${plus ? '+' : MINUS} ${b} = ${r}. Ojo: ${sqrtH(A)} ${plus ? '+' : MINUS} ${sqrtH(B)} no es igual a ${sqrtH((plus ? A + B : A - B))}.`
    };
  });

  add('n3-between', 'n3', 1, R => {
    let N; do { N = R.int(10, 220); } while (Number.isInteger(Math.sqrt(N)));
    const s = Math.floor(Math.sqrt(N));
    const o = k => opt(`Entre ${k} y ${k + 1}`, k);
    return {
      stem: `¿Entre qué par de números enteros consecutivos se encuentra ${sqrtH(N)} ?`,
      ans: o(s), ds: [o(s - 1), o(s + 1), o(s + 2), o(s - 2)],
      exp: `${s}${sup(2)} = ${s * s} y ${s + 1}${sup(2)} = ${(s + 1) * (s + 1)}. Como ${s * s} &lt; ${N} &lt; ${(s + 1) * (s + 1)}, ${sqrtH(N)} está entre ${s} y ${s + 1}.`
    };
  });

  add('n3-simplify', 'n3', 2, R => {
    const k = R.int(2, 6);
    const m = R.pick([2, 3, 5, 6, 7].filter(x => x !== k));
    const r = (a, b) => opt(rad(a, b), a * Math.sqrt(b));
    return {
      stem: `¿Cuál es la forma simplificada de ${sqrtH(k * k * m)} ?`,
      ans: r(k, m), ds: [r(m, k), r(k * k, m), r(2 * k, m), r(k, 2 * m)],
      exp: `${k * k * m} = ${k * k} × ${m}, y ${sqrtH(k * k)} = ${k}; por lo tanto ${sqrtH(k * k * m)} = ${rad(k, m)}.`
    };
  });

  add('n3-fall', 'n3', 3, R => {
    const d = R.pick([8, 16, 18, 24, 32, 50, 54]);
    const t2 = 2 * d; // = k^2 m
    let k = 1, m = t2;
    for (let f = Math.floor(Math.sqrt(t2)); f >= 2; f--) if (t2 % (f * f) === 0) { k = f; m = t2 / (f * f); break; }
    const form = (kk, mm, den) => {
      const g = U.gcd(kk, den);
      const top = rad(kk / g, mm), bot = den / g;
      return opt(bot === 1 ? top : fracRaw(top, bot), kk * Math.sqrt(mm) / den);
    };
    return {
      stem: `La ecuación ${v('t')} = ${sqrtH(fracRaw('2' + v('d'), '9'))} representa el tiempo aproximado ${v('t')}, en segundos, que tarda un objeto en caer una distancia ${v('d')}, en metros. Si se deja caer un objeto desde una altura de ${d} metros, ¿cuántos segundos tardará en llegar al suelo?`,
      ans: form(k, m, 3), ds: [fracOpt(t2, 9), form(k, m, 9), form(k, m, 1), form(k, m, 6)],
      exp: `${v('t')} = ${sqrtH(fracRaw(String(t2), '9'))} = ${fracRaw(sqrtH(t2), '3')} = ${form(k, m, 3).h}.`
    };
  });

  add('n4-orderops', 'n4', 1, R => {
    if (R.bool()) {
      const a = R.int(2, 9), b = R.int(2, 6), c = R.int(2, 6), e = R.int(2, 5), q = R.int(2, 6), d = e * q;
      const r = a + b * c - q;
      return {
        stem: `¿Cuál es el valor de ${a} + ${b} × ${c} ${MINUS} ${d} ÷ ${e} ?`,
        ans: r, ds: ints([(a + b) * c - q, ((a + b) * c - d) / e, a + b * (c - d) / e, a + b * c - d + e, r + 2 * q]),
        exp: `Primero multiplicaciones y divisiones: ${b} × ${c} = ${b * c} y ${d} ÷ ${e} = ${q}. Luego ${a} + ${b * c} ${MINUS} ${q} = ${r}.`
      };
    }
    const a = R.int(2, 5), b = R.int(5, 9), c = R.int(1, b - 2), d = R.int(1, 9);
    const r = a * (b - c) * (b - c) - d;
    return {
      stem: `¿Cuál es el valor de ${a}(${b} ${MINUS} ${c})${sup(2)} ${MINUS} ${d} ?`,
      ans: r, ds: [Math.pow(a * (b - c), 2) - d, a * 2 * (b - c) - d, a * (b * b - c * c) - d, r + 2 * d],
      exp: `Primero el paréntesis: ${b} ${MINUS} ${c} = ${b - c}; luego la potencia: ${(b - c) * (b - c)}; después ${a} × ${(b - c) * (b - c)} = ${a * (b - c) * (b - c)} y al final ${MINUS} ${d}: ${r}.`
    };
  });

  add('n4-percent', 'n4', 1, R => {
    const p = R.pick([10, 15, 20, 25, 30, 40, 60, 75]);
    let N; do { N = 20 * R.int(2, 20); } while ((p * N) % 100 !== 0);
    const r = p * N / 100;
    return {
      stem: `En una escuela hay ${N} estudiantes de décimo grado y el ${p} % de ellos practica algún deporte. ¿Cuántos estudiantes practican algún deporte?`,
      ans: r, ds: ints([N - r, r / 10, 2 * r, N / p]),
      exp: `${p} % de ${N} = ${fracH(p, 100, { simplify: false })} × ${N} = ${r}.`
    };
  });

  add('n4-discount', 'n4', 2, R => {
    const p = R.pick([10, 15, 20, 25, 30, 40]);
    let P; do { P = 50 * R.int(4, 40); } while ((P * p) % 100 !== 0);
    const d = P * p / 100;
    const item = R.pick(['una bicicleta', 'unos tenis', 'una mochila', 'unos audífonos', 'una chamarra']);
    return {
      stem: `El precio de ${item} es ${money(P)}. Si tiene un descuento del ${p} %, ¿cuánto se paga?`,
      ans: P - d, ds: [d, P - p, P + d, P - 2 * d], fmt: money,
      exp: `Descuento: ${p} % de ${money(P)} = ${money(d)}. Se paga ${money(P)} ${MINUS} ${money(d)} = ${money(P - d)}.`
    };
  });

  add('n4-areapct', 'n4', 3, R => {
    const pairs = [[20, 60], [10, 50], [50, 20], [20, 50], [25, 20], [40, 50], [10, 20], [30, 50], [50, 50], [20, 25]];
    const [a, b] = R.pick(pairs);
    const inc = a + b + a * b / 100;
    const fmt = x => num(x) + ' %';
    return {
      stem: `Si el largo de un rectángulo aumenta un ${a} % y su ancho aumenta un ${b} %, ¿de cuánto es el aumento en el área?`,
      ans: inc, ds: [a + b, a + b + 2 * a * b / 100, a * b / 10, inc + 100], fmt, fillStep: 5, positive: true,
      exp: `El área nueva es (1 + ${num(a / 100)})(1 + ${num(b / 100)}) = ${num((1 + a / 100) * (1 + b / 100))} veces la original, es decir, aumenta ${num(inc)} %.`
    };
  });

  add('n4-proportion', 'n4', 1, R => {
    const u = R.pick([12, 15, 18, 24, 25, 35, 45]);
    const k = R.int(2, 6); let m; do { m = R.int(3, 12); } while (m === k);
    const item = R.pick(['cuadernos', 'lápices de colores', 'boletos', 'paquetes de galletas']);
    return {
      stem: `Si ${k} ${item} cuestan ${money(k * u)}, ¿cuánto cuestan ${m} ${item} del mismo precio?`,
      ans: m * u, ds: [k * u + (m - k), m * u + u, k * u * m, m * u - u], fmt: money, fillStep: 5,
      exp: `Cada uno cuesta ${money(k * u)} ÷ ${k} = ${money(u)}; entonces ${m} × ${money(u)} = ${money(m * u)}.`
    };
  });

  add('n4-ratio', 'n4', 2, R => {
    const [a, b] = R.pick([[2, 3], [3, 5], [1, 3], [3, 4], [2, 5], [4, 5]]);
    const t = R.int(3, 15), N = (a + b) * t;
    return {
      stem: `Dos hermanos se reparten ${money(N)} en la razón ${a} : ${b}. ¿Cuánto le toca al que recibe la parte mayor?`,
      ans: b * t, ds: ints([a * t, N / 2, N - a, N / b]), fmt: money,
      exp: `Hay ${a} + ${b} = ${a + b} partes de ${money(N)} ÷ ${a + b} = ${money(t)}; la parte mayor es ${b} × ${money(t)} = ${money(b * t)}.`
    };
  });

  /* ================= ÁLGEBRA ================= */

  add('a1-meaning', 'a1', 1, R => {
    const name = R.pick(['Julio', 'Ana', 'Mateo', 'Sofía', 'Emilio']);
    const n = R.int(2, 9), x = R.pick(['k', 'n', 'm', 'p']);
    const variants = [
      { e: `${v(x)} ${MINUS} ${n}`, t: `La edad de ${name} hace ${n} años` },
      { e: `${v(x)} + ${n}`, t: `La edad de ${name} dentro de ${n} años` },
      { e: `${n}${v(x)}`, t: `${['', '', 'El doble', 'El triple'][n] || n + ' veces'}${n <= 3 ? ' de la edad de ' + name : ' la edad de ' + name}` },
      { e: fracRaw(v(x), n), t: `${n === 2 ? 'La mitad' : n === 3 ? 'Un tercio' : n === 4 ? 'Un cuarto' : 'La ' + ['', '', '', '', '', 'quinta', 'sexta', 'séptima', 'octava', 'novena'][n] + ' parte'} de la edad de ${name}` }
    ];
    const i = R.int(0, 3);
    return {
      stem: `Si ${v(x)} representa la edad de ${name} en años, ¿qué representa ${variants[i].e} ?`,
      ans: { h: variants[i].t, ord: i }, ds: variants.filter((_, j) => j !== i).map(o => ({ h: o.t, ord: variants.indexOf(o) })),
      order: 'fixed',
      exp: `${variants[i].e} significa: ${variants[i].t.charAt(0).toLowerCase() + variants[i].t.slice(1)}.`
    };
  });

  add('a1-eval', 'a1', 1, R => {
    const a = R.int(2, 5), b = R.int(1, 7), c = R.int(2, 4);
    const r = a * c * c + b * c;
    const x = R.pick(['n', 'x', 't']);
    return {
      stem: `Evalúe ${poly([a, b, 0], x)} para ${v(x)} = ${c}.`,
      ans: r, ds: [a * 2 * c + b * c, (a * c) * (a * c) + b * c, a * c * c + b, r + b * c],
      exp: `${a}(${c})${sup(2)} + ${b}(${c}) = ${a} × ${c * c} + ${b * c} = ${r}.`
    };
  });

  add('a1-lineq', 'a1', 2, R => {
    let a, b, c, d, e, x;
    do {
      x = R.int(-4, 8); a = R.int(2, 5); b = R.int(1, 3); c = R.int(1, 5); d = R.int(1, a * b - 1);
      e = a * (b * x - c) - d * x;
    } while (e === 0 || x === 0);
    const lhs = `${a}(${b === 1 ? '' : b}${v('x')} ${MINUS} ${c})`;
    const rhs = `${d === 1 ? '' : d}${v('x')}${signed(e)}`;
    return {
      stem: `Si ${lhs} = ${rhs}, ¿cuál es el valor de ${v('x')}?`,
      ans: x, ds: ints([(e - a * c) / (a * b - d), (c + e) / (a * b - d), -x, (a * c + e) / (a * b + d)]),
      exp: `${a * b}${v('x')} ${MINUS} ${a * c} = ${rhs} → ${a * b - d}${v('x')} = ${e + a * c} → ${v('x')} = ${x}.`
    };
  });

  add('a1-ineq', 'a1', 2, R => {
    let a, b, c, k, d;
    do { a = R.int(3, 6); c = R.int(1, a - 1); b = R.int(1, 5); k = R.int(-3, 9); d = a * b - (a - c) * k; } while (d === 0);
    const fmt = x => v('x') + ' &lt; ' + num(x);
    const lhs = `${a}(${v('x')} ${MINUS} ${b})`, rhs = `${c === 1 ? '' : c}${v('x')}${signed(-d)}`;
    return {
      stem: `¿Cuál es la solución de ${lhs} &lt; ${rhs} ?`,
      ans: k, ds: ints([(a * b + d) / (a - c), (a * b - d) / (a + c), (b - d) / (a - c), k + 2, k - 2]), fmt,
      exp: `${a}${v('x')} ${MINUS} ${a * b} &lt; ${rhs} → ${a - c}${v('x')} &lt; ${num(a * b - d)} → ${v('x')} &lt; ${num(k)}.`
    };
  });

  add('a1-consec', 'a1', 2, R => {
    const even = R.bool(0.4);
    const n = even ? 2 * R.int(5, 30) : R.int(8, 60);
    const s = even ? 3 * n + 6 : 3 * n + 3;
    const step = even ? 2 : 1;
    return {
      stem: `La suma de tres números enteros ${even ? 'pares ' : ''}consecutivos es ${s}. ¿Cuál es el mayor de ellos?`,
      ans: n + 2 * step, ds: [n, n + step, n + 3 * step, s / 3 + 3 * step],
      exp: `${v('n')} + (${v('n')} + ${step}) + (${v('n')} + ${2 * step}) = ${s} → 3${v('n')} + ${3 * step} = ${s} → ${v('n')} = ${n}. El mayor es ${n + 2 * step}.`
    };
  });

  add('a1-cars', 'a1', 3, R => {
    const s = R.int(4, 12) * 5, d = R.pick([4, 6, 8, 10]), t = R.int(2, 5);
    const D = (2 * s + d) * t;
    const p = (a) => opt(`${num(a)} y ${num(a + d)}`, a);
    const w = (D - d) / 2;
    const ds = [p(s + 3), p(s - 3), p(s + d)];
    if (isInt(w) && w > 0 && w !== s) ds.unshift(p(w));
    return {
      stem: `Dos carros salen a la misma hora desde el mismo lugar y viajan en direcciones opuestas. Después de ${t} horas están a ${D} millas de distancia. Si uno de los carros viaja ${d} millas por hora más rápido que el otro, ¿a qué velocidades, en millas por hora, van los carros?`,
      ans: p(s), ds,
      exp: `Se alejan a ${D} ÷ ${t} = ${D / t} mi/h en total: ${v('v')} + (${v('v')} + ${d}) = ${D / t} → ${v('v')} = ${s}. Velocidades: ${s} y ${s + d}.`
    };
  });

  add('a2-sub', 'a2', 1, R => {
    let a, b, p, y; do { a = R.int(2, 6); b = R.int(2, 5); p = R.int(-3, 6); y = R.int(-4, 7); } while (y === 0 || p === 0 || a === b);
    const c = a * p + b * y;
    return {
      stem: `Si ${a}${v('x')} + ${b}${v('y')} = ${num(c)} y ${v('x')} = ${num(p)}, ¿cuál es el valor de ${v('y')}?`,
      ans: y, ds: ints([(c + a * p) / b, -y, c - a * p, (c - a) / b]),
      exp: `${a}(${num(p)}) + ${b}${v('y')} = ${num(c)} → ${b}${v('y')} = ${num(c - a * p)} → ${v('y')} = ${y}.`
    };
  });

  add('a2-formula', 'a2', 1, R => {
    if (R.bool()) {
      const a = R.int(3, 15), l = R.int(a + 1, 30), P = 2 * l + 2 * a;
      return {
        stem: `El perímetro de un rectángulo está dado por ${v('P')} = 2${v('l')} + 2${v('a')}. Si ${v('P')} = ${P} cm y ${v('a')} = ${a} cm, ¿cuántos centímetros mide ${v('l')}?`,
        ans: l, ds: ints([P - 2 * a, (P - a) / 2, P / 2 + a, P / 4]),
        exp: `${P} = 2${v('l')} + ${2 * a} → 2${v('l')} = ${P - 2 * a} → ${v('l')} = ${l}.`
      };
    }
    const b = R.int(3, 12), h = R.int(2, 12), A = b * h / 2;
    if (!isInt(A)) return null;
    return {
      stem: `El área de un triángulo es ${v('A')} = ${fracRaw(v('b') + v('h'), '2')}. Si ${v('A')} = ${A} cm${sup(2)} y ${v('b')} = ${b} cm, ¿cuántos centímetros mide la altura ${v('h')}?`,
      ans: h, ds: ints([A / b, 2 * A * b, A - b, 2 * A - b, h * 2]),
      exp: `${A} = ${fracRaw(b + v('h'), '2')} → ${b}${v('h')} = ${2 * A} → ${v('h')} = ${h}.`
    };
  });

  add('a2-combo', 'a2', 2, R => {
    const p = R.int(2, 5), q = R.int(1, 4), r = R.int(-6, 9), k = R.int(2, 4), s = R.int(1, 9);
    if (r === 0) return null;
    return {
      stem: `Si ${p}${v('a')} ${MINUS} ${q === 1 ? '' : q}${v('b')} = ${num(r)}, ¿cuál es el valor de ${k * p}${v('a')} ${MINUS} ${k * q}${v('b')} + ${s} ?`,
      ans: k * r + s, ds: [r + s, k * r, k * r - s, k * (r + s)],
      exp: `${k * p}${v('a')} ${MINUS} ${k * q}${v('b')} = ${k}(${p}${v('a')} ${MINUS} ${q === 1 ? '' : q}${v('b')}) = ${k} × ${paren(r)} = ${num(k * r)}; más ${s} da ${num(k * r + s)}.`
    };
  });

  add('a3-sum', 'a3', 1, R => {
    const a = R.nz(-6, 6), b = R.nz(-5, 6), c = R.int(2, 5), d = R.nz(-6, 7), e = R.nz(-6, 6);
    if (a + d === 0 || b + e === 0 || a - d === 0 || b - e === 0) return null;
    const P1 = poly([1, 0, a, b]), P2 = poly([c, d, e]);
    const o = coefs => ({ h: poly(coefs) });
    return {
      stem: `¿Cuál es el resultado de (${P1}) + (${P2}) ?`,
      ans: o([1, c, a + d, b + e]), ds: [o([1, c, a - d, b + e]), o([1, c, a + d, b - e]), { h: num(c + 1) + v('x') + sup(5) + ' ' + (a + d < 0 ? MINUS + ' ' + num(-(a + d)) : '+ ' + num(a + d)) + v('x') + ' ' + (b + e < 0 ? MINUS + ' ' + num(-(b + e)) : '+ ' + num(b + e)) }],
      exp: `Se suman solo los términos semejantes: ${v('x')}${sup(3)} + ${c}${v('x')}${sup(2)} + (${num(a)} + ${num(d)})${v('x')} + (${num(b)} + ${num(e)}) = ${poly([1, c, a + d, b + e])}.`
    };
  });

  add('a3-product', 'a3', 2, R => {
    let p, q; do { p = R.int(1, 9); q = R.int(1, 9); } while (p === q);
    const o = c => ({ h: poly(c) });
    return {
      stem: `¿Cuál es el producto de ${bin(p)}${bin(-q)} ?`,
      ans: o([1, p - q, -p * q]), ds: [o([1, -p * q]), o([1, p + q, -p * q]), o([1, p - q, p * q]), o([1, q - p, -p * q])],
      exp: `${v('x')}·${v('x')} + ${v('x')}(${MINUS}${q}) + ${p}${v('x')} + ${p}(${MINUS}${q}) = ${poly([1, p - q, -p * q])}.`
    };
  });

  add('a3-fshift', 'a3', 3, R => {
    const c = R.int(1, 9), a = R.int(2, 4);
    const k0 = c - a * a;
    const asc = (c0, c1, c2) => {
      let s = num(c0);
      s += (c1 < 0 ? ' ' + MINUS + ' ' : ' + ') + (Math.abs(c1) === 1 ? '' : num(Math.abs(c1))) + v('k');
      s += (c2 < 0 ? ' ' + MINUS + ' ' : ' + ') + v('k') + sup(2);
      return { h: s };
    };
    return {
      stem: `Si ${v('f')}(${v('x')}) = ${c} ${MINUS} ${v('x')}${sup(2)}, halle ${v('f')}(${a} + ${v('k')}).`,
      ans: asc(k0, -2 * a, -1), ds: [asc(k0, 2 * a, -1), asc(k0, -2 * a, 1), asc(k0, 2 * a, 1)],
      exp: `${v('f')}(${a} + ${v('k')}) = ${c} ${MINUS} (${a} + ${v('k')})${sup(2)} = ${c} ${MINUS} (${a * a} + ${2 * a}${v('k')} + ${v('k')}${sup(2)}) = ${asc(k0, -2 * a, -1).h}.`
    };
  });

  add('a3-rectarea', 'a3', 1, R => {
    const p = R.int(1, 6), x = R.pick(['b', 'n', 'a', 'x']);
    const o = s => ({ h: s });
    const sq = v(x) + sup(2);
    return {
      stem: `¿Qué expresión representa el área de un rectángulo de largo (${v(x)} + ${p}) y ancho (${v(x)} ${MINUS} ${p})?`,
      ans: o(`${sq} ${MINUS} ${p * p}`), ds: [o(`${sq} + ${p * p}`), o(`2${v(x)}`), o(`${sq} ${MINUS} ${2 * p}${v(x)} + ${p * p}`), o(`4${v(x)}`)],
      exp: `(${v(x)} + ${p})(${v(x)} ${MINUS} ${p}) es una diferencia de cuadrados: ${sq} ${MINUS} ${p * p}.`
    };
  });

  add('a3-circles', 'a3', 3, R => {
    const r = R.int(1, 3);
    const P = c => ({ h: 'π(' + poly(c) + ')' });
    const words = ['', 'uno', 'dos', 'tres'][r];
    return {
      stem: `En la figura anterior, el radio ${v('x')} del círculo más pequeño es ${words} menos que el radio del círculo más grande. ¿Cuál de las siguientes expresiones representa la diferencia en áreas entre ambos círculos?`,
      fig: FIG.circlesPair(),
      ans: P([2 * r, r * r]), ds: [P([1, 2 * r, r * r]), P([1, 0, r * r]), P([1, r]), P([2 * r, 2 * r])],
      exp: `π(${v('x')} + ${r})${sup(2)} ${MINUS} π${v('x')}${sup(2)} = π(${v('x')}${sup(2)} + ${2 * r}${v('x')} + ${r * r} ${MINUS} ${v('x')}${sup(2)}) = ${P([2 * r, r * r]).h}.`
    };
  });

  add('a4-trinomial', 'a4', 2, R => {
    let p, q; do { p = R.nz(-9, 9); q = R.nz(-9, 9); } while (p === q || p === -q);
    const B = -(p + q), C = p * q;
    const o = (a, b) => ({ h: bin(-a) + bin(-b) });
    return {
      stem: `¿Cuál es la factorización del polinomio ${poly([1, B, C])} ?`,
      ans: o(p, q), ds: [o(-p, -q), o(p, -q), o(-p, q), { h: bin(B) + bin(C) }],
      exp: `Se buscan dos números cuyo producto sea ${num(C)} y cuya suma sea ${num(B)}: ${num(-p)} y ${num(-q)}. Entonces ${poly([1, B, C])} = ${o(p, q).h}.`
    };
  });

  add('a4-common', 'a4', 1, R => {
    const b = R.int(2, 9), x = R.pick(['x', 'a', 'y']);
    const X = v(x);
    const mk = s => ({ h: s });
    return {
      stem: `¿Cuál es la factorización de ${X}${sup(2)} + ${b}${X} ?`,
      ans: mk(`${X}(${X} + ${b})`), ds: [mk(`${X}${sup(2)}(${b}${X})`), mk(`${X}(${X} + ${b}${X})`), mk(`${X}${sup(2)}(1 + ${b}${X})`)],
      exp: `El factor común es ${X}: ${X}${sup(2)} + ${b}${X} = ${X}(${X} + ${b}).`
    };
  });

  add('a4-diffsq', 'a4', 1, R => {
    const c = R.pick([1, 1, 2, 3]), d = R.int(2, 9);
    if (c > 1 && U.gcd(c, d) > 1) return null;
    const cx = (c === 1 ? '' : c) + v('x');
    const mk = s => ({ h: s });
    const ds = [mk(`(${cx} ${MINUS} ${d})${sup(2)}`), mk(`(${cx} + ${d})${sup(2)}`)];
    ds.push(c > 1 ? mk(`(${v('x')} + ${d})(${v('x')} ${MINUS} ${d})`) : mk(`(${d} + ${v('x')})(${d} ${MINUS} ${v('x')})`));
    return {
      stem: `¿Cuál es la factorización de ${c > 1 ? c * c : ''}${v('x')}${sup(2)} ${MINUS} ${d * d} ?`,
      ans: mk(`(${cx} + ${d})(${cx} ${MINUS} ${d})`), ds,
      exp: `Es una diferencia de cuadrados: (${cx})${sup(2)} ${MINUS} ${d}${sup(2)} = (${cx} + ${d})(${cx} ${MINUS} ${d}).`
    };
  });

  add('a5-diffsq', 'a5', 2, R => {
    const a = R.int(2, 9);
    const mk = s => ({ h: s });
    return {
      stem: `Si ${v('x')} ≠ ${MINUS}${a}, ¿a qué es igual ${fracRaw(v('x') + sup(2) + ' ' + MINUS + ' ' + a * a, v('x') + ' + ' + a)} ?`,
      ans: mk(`${v('x')} ${MINUS} ${a}`), ds: [mk(`${v('x')} + ${a}`), mk(`${v('x')} ${MINUS} ${a * a}`), mk(`${v('x')}${sup(2)} ${MINUS} ${a}`)],
      exp: `${v('x')}${sup(2)} ${MINUS} ${a * a} = (${v('x')} + ${a})(${v('x')} ${MINUS} ${a}); al simplificar el factor (${v('x')} + ${a}) queda ${v('x')} ${MINUS} ${a}.`
    };
  });

  add('a5-trinom', 'a5', 2, R => {
    let p, q; do { p = R.nz(-7, 7); q = R.nz(-7, 7); } while (p === q || p + q === 0);
    const mk = s => ({ h: s });
    const b = x => `${v('x')}${signed(x)}`;
    return {
      stem: `Simplifique ${fracRaw(poly([1, p + q, p * q]), b(p))}.`,
      ans: mk(b(q)), ds: [mk(b(p)), mk(b(p * q)), mk(b(p + q)), mk(b(-q))],
      exp: `${poly([1, p + q, p * q])} = (${b(p)})(${b(q)}); al cancelar (${b(p)}) queda ${b(q)}.`
    };
  });

  add('a5-sum', 'a5', 3, R => {
    let a, b; do { a = R.int(1, 7); b = R.int(1, 7); } while (U.gcd(3 * a + 2 * b, 6) !== 1);
    const X = v('x');
    const f = (n, d) => ({ h: fracRaw(String(n), d === 1 ? X : d + X) });
    return {
      stem: `¿Cuál es el resultado de ${fracRaw(String(a), '2' + X)} + ${fracRaw(String(b), '3' + X)} ?`,
      ans: f(3 * a + 2 * b, 6), ds: [f(a + b, 5), f(a + b, 6), f(3 * a + 2 * b, 5), f(2 * a + 3 * b, 6)],
      exp: `El denominador común es 6${X}: ${fracRaw(3 * a, '6' + X)} + ${fracRaw(2 * b, '6' + X)} = ${fracRaw(3 * a + 2 * b, '6' + X)}.`
    };
  });

  add('a5-eqfrac', 'a5', 3, R => {
    const [a, b] = R.pick([[2, 3], [3, 4], [2, 5], [3, 6], [4, 6], [2, 6], [4, 5]]);
    const x = U.lcm(a, b) * R.int(1, 4);
    const c = x / a + x / b;
    return {
      stem: `Si ${fracRaw(v('x'), a)} + ${fracRaw(v('x'), b)} = ${c}, ¿cuál es el valor de ${v('x')}?`,
      ans: x, ds: ints([c * (a + b), c * a * b, c, (a + b) * c / 2]),
      exp: `Multiplicando por ${U.lcm(a, b)}: ${U.lcm(a, b) / a}${v('x')} + ${U.lcm(a, b) / b}${v('x')} = ${c * U.lcm(a, b)} → ${U.lcm(a, b) / a + U.lcm(a, b) / b}${v('x')} = ${c * U.lcm(a, b)} → ${v('x')} = ${x}.`
    };
  });

  add('a6-xsq', 'a6', 1, R => {
    const r = R.int(2, 12), a = R.int(1, r * r - 1), b = r * r - a;
    const s = (vals, key) => ({ h: '{' + vals.map(x => num(x)).join(', ') + '}', v: key });
    return {
      stem: `¿Cuál es el conjunto solución de la ecuación ${v('x')}${sup(2)} ${MINUS} ${a} = ${b} ?`,
      ans: s([-r, r], r + 0.5), ds: [s([r], r), s([r * r], r * r), s([-r * r, r * r], r * r + 0.5)],
      exp: `${v('x')}${sup(2)} = ${r * r}, así que ${v('x')} = ${r} o ${v('x')} = ${MINUS}${r}.`
    };
  });

  add('a6-roots', 'a6', 2, R => {
    let p, q; do { p = R.nz(-8, 8); q = R.nz(-8, 8); } while (p === q || p === -q);
    const s = (x, y) => { const arr = [x, y].sort((m, n) => m - n); return { h: '{' + arr.map(x => num(x)).join(', ') + '}', v: arr[1] * 100 + arr[0] }; };
    return {
      stem: `¿Cuáles son las soluciones de ${poly([1, -(p + q), p * q])} = 0 ?`,
      ans: s(p, q), ds: [s(-p, -q), s(p, -q), s(-p, q)],
      exp: `${poly([1, -(p + q), p * q])} = ${bin(-p)}${bin(-q)} = 0, entonces ${v('x')} = ${num(p)} o ${v('x')} = ${num(q)}.`
    };
  });

  add('a6-consec', 'a6', 2, R => {
    const n = R.int(5, 20), P = n * (n + 1);
    return {
      stem: `El producto de dos números enteros positivos consecutivos es ${P}. ¿Cuál es el menor de ellos?`,
      ans: n, ds: [n + 1, n - 1, P / 2, Math.round(P / 10)],
      exp: `${v('n')}(${v('n')} + 1) = ${P} → ${v('n')}${sup(2)} + ${v('n')} ${MINUS} ${P} = 0 → (${v('n')} ${MINUS} ${n})(${v('n')} + ${n + 1}) = 0. El positivo es ${n}.`
    };
  });

  add('a6-squares', 'a6', 3, R => {
    const a = R.int(2, 7), b = a + R.int(1, 5), L = a + b, D = b * b - a * a;
    const p = x => opt(`${num(x)} y ${num(L - x)}`, x);
    const ds = [p(a - 1), p(a + 1), p(a - 2), p(a + 2), p(a + 3)].filter(o => o.v > 0 && o.v < L - o.v);
    if (L % 2 === 0) ds.push(p(L / 2));
    return {
      stem: `En la figura anterior, el área del cuadrado grande es ${D} cm${sup(2)} más que la del cuadrado pequeño. Halle las longitudes de los lados de ambos cuadrados.`,
      fig: FIG.twoSquares(L, String(L)),
      ans: p(a), ds,
      exp: `Si los lados son ${v('a')} y ${v('b')}: ${v('a')} + ${v('b')} = ${L} y ${v('b')}${sup(2)} ${MINUS} ${v('a')}${sup(2)} = ${D}. Como ${v('b')}${sup(2)} ${MINUS} ${v('a')}${sup(2)} = (${v('b')} ${MINUS} ${v('a')})(${v('b')} + ${v('a')}), resulta ${v('b')} ${MINUS} ${v('a')} = ${D / L}. Lados: ${a} y ${b}.`
    };
  });

  add('a7-midpoint', 'a7', 1, R => {
    const x1 = R.int(-8, 8), y1 = R.int(-8, 8);
    const x2 = x1 + 2 * R.nz(-5, 5), y2 = y1 + 2 * R.nz(-5, 5);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    if (mx === my) return null;
    return {
      stem: `¿Cuáles son las coordenadas del punto medio del segmento que une A${pair(x1, y1)} y B${pair(x2, y2)} ?`,
      ans: pairOpt(mx, my), ds: [pairOpt(my, mx), pairOpt((x2 - x1) / 2, (y2 - y1) / 2), pairOpt(x1 + x2, y1 + y2), pairOpt(-mx, my)],
      exp: `Punto medio = (${fracRaw(num(x1) + ' + ' + paren(x2), 2)}, ${fracRaw(num(y1) + ' + ' + paren(y2), 2)}) = ${pair(mx, my)}.`
    };
  });

  add('a7-distance', 'a7', 2, R => {
    const [a, b, c] = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13], [9, 12, 15]]);
    const x1 = R.int(-5, 3), y1 = R.int(-5, 3);
    const x2 = x1 + a * R.sign(), y2 = y1 + b * R.sign();
    return {
      stem: `¿Cuál es la distancia entre los puntos ${pair(x1, y1)} y ${pair(x2, y2)} ?`,
      ans: c, ds: [a + b, c + 2, Math.abs(a - b) + c, c - 2],
      exp: `Diferencias: ${a} en ${v('x')} y ${b} en ${v('y')}. Distancia = ${sqrtH(a * a + ' + ' + b * b)} = ${sqrtH(c * c)} = ${c}.`
    };
  });

  add('a7-quadrant', 'a7', 1, R => {
    const a = R.nz(-9, 9), b = R.nz(-9, 9);
    const q = a > 0 ? (b > 0 ? 0 : 3) : (b > 0 ? 1 : 2);
    const names = ['I', 'II', 'III', 'IV'];
    const all = names.map((n, i) => ({ h: 'Cuadrante ' + n, ord: i }));
    return {
      stem: `¿En qué cuadrante del plano cartesiano se encuentra el punto ${pair(a, b)} ?`,
      ans: all[q], ds: all.filter((_, i) => i !== q), order: 'fixed',
      exp: `${v('x')} ${a > 0 ? '&gt;' : '&lt;'} 0 y ${v('y')} ${b > 0 ? '&gt;' : '&lt;'} 0, así que el punto está en el cuadrante ${names[q]}.`
    };
  });

  add('a7-readpoint', 'a7', 1, R => {
    let a, b; do { a = R.nz(-5, 5); b = R.nz(-5, 5); } while (Math.abs(a) === Math.abs(b));
    return {
      stem: `En la figura anterior, ¿cuáles son las coordenadas del punto ${v('P')}?`,
      fig: FIG.grid({ n: 6, points: [{ x: a, y: b, label: 'P' }] }),
      ans: pairOpt(a, b), ds: [pairOpt(b, a), pairOpt(-a, b), pairOpt(a, -b)],
      exp: `Desde el origen se avanzan ${Math.abs(a)} unidades a la ${a > 0 ? 'derecha' : 'izquierda'} y ${Math.abs(b)} hacia ${b > 0 ? 'arriba' : 'abajo'}: ${v('P')} = ${pair(a, b)}.`
    };
  });

  add('a7-transform', 'a7', 1, R => {
    const a = R.nz(-8, 8), b = R.nz(-8, 8);
    if (Math.abs(a) === Math.abs(b)) return null;
    const t = R.int(0, 2);
    if (t === 0) return {
      stem: `¿Cuáles son las coordenadas del reflejo del punto ${pair(a, b)} con respecto al eje de ${v('x')}?`,
      ans: pairOpt(a, -b), ds: [pairOpt(-a, b), pairOpt(-a, -b), pairOpt(b, a)],
      exp: `Al reflejar sobre el eje de ${v('x')}, la coordenada ${v('x')} se conserva y la ${v('y')} cambia de signo: ${pair(a, -b)}.`
    };
    if (t === 1) return {
      stem: `¿Cuáles son las coordenadas del reflejo del punto ${pair(a, b)} con respecto al eje de ${v('y')}?`,
      ans: pairOpt(-a, b), ds: [pairOpt(a, -b), pairOpt(-a, -b), pairOpt(b, a)],
      exp: `Al reflejar sobre el eje de ${v('y')}, la coordenada ${v('y')} se conserva y la ${v('x')} cambia de signo: ${pair(-a, b)}.`
    };
    const h = R.nz(-5, 5), k = R.nz(-5, 5);
    return {
      stem: `El punto ${pair(a, b)} se traslada ${Math.abs(h)} unidades hacia la ${h > 0 ? 'derecha' : 'izquierda'} y ${Math.abs(k)} unidades hacia ${k > 0 ? 'arriba' : 'abajo'}. ¿Cuáles son sus nuevas coordenadas?`,
      ans: pairOpt(a + h, b + k), ds: [pairOpt(a + k, b + h), pairOpt(a - h, b - k), pairOpt(a + h, b - k), pairOpt(a - h, b + k)],
      exp: `Se suma ${num(h)} a ${v('x')} y ${num(k)} a ${v('y')}: ${pair(a + h, b + k)}.`
    };
  });

  add('a8-evalf', 'a8', 1, R => {
    const a = R.nz(-3, 4), b = R.int(-6, 6), c = R.int(-9, 9), k = R.nz(-3, 3);
    const r = a * k * k + b * k + c;
    return {
      stem: `Si ${v('f')}(${v('x')}) = ${poly([a, b, c])}, ¿cuál es el valor de ${v('f')}(${num(k)})?`,
      ans: r, ds: [-a * k * k + b * k + c, a * k * k - b * k + c, a * 2 * k + b * k + c, r - 2 * c],
      exp: `${v('f')}(${num(k)}) = ${num(a)}${paren(k) === num(k) && k > 0 ? '(' + k + ')' : '(' + num(k) + ')'}${sup(2)} ${b < 0 ? MINUS + ' ' + num(-b) : '+ ' + b}(${num(k)}) ${c < 0 ? MINUS + ' ' + num(-c) : '+ ' + c} = ${num(r)}.`
    };
  });

  add('a8-slope', 'a8', 2, R => {
    let x1, y1, x2, y2, dx, dy;
    do { x1 = R.int(-6, 6); y1 = R.int(-6, 6); x2 = R.int(-6, 6); y2 = R.int(-6, 6); dx = x2 - x1; dy = y2 - y1; }
    while (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy));
    return {
      stem: `¿Cuál es la pendiente de la recta que pasa por los puntos ${pair(x1, y1)} y ${pair(x2, y2)} ?`,
      ans: fracOpt(dy, dx), ds: [fracOpt(dx, dy), fracOpt(-dy, dx), fracOpt(-dx, dy)],
      exp: `${v('m')} = ${fracRaw(num(y2) + ' ' + MINUS + ' ' + paren(y1), num(x2) + ' ' + MINUS + ' ' + paren(x1))} = ${fracRaw(num(dy), num(dx))} = ${fracH(dy, dx)}.`
    };
  });

  add('a8-graphline', 'a8', 2, R => {
    const m = R.pick([-3, -2, -1, 1, 2, 3]), q = R.int(-3, 3);
    const eq = b => opt(v('y') + ' = ' + poly([m, b]), b);
    return {
      stem: `En la figura anterior se muestra la gráfica de una recta. ¿Cuál es su ecuación?`,
      fig: FIG.grid({ n: 5, line: [m, q] }),
      ans: eq(q), ds: [eq(q + 1), eq(q - 1), eq(q + 2), eq(q - 2), eq(-q)],
      exp: `La recta corta al eje de ${v('y')} en ${num(q)} y por cada unidad a la derecha ${m > 0 ? 'sube' : 'baja'} ${Math.abs(m)}; su ecuación es ${v('y')} = ${poly([m, q])}.`
    };
  });

  add('a8-solvef', 'a8', 2, R => {
    const m = R.nz(-5, 6), b = R.int(-9, 9), x = R.nz(-6, 8), k = m * x + b;
    return {
      stem: `Si ${v('f')}(${v('x')}) = ${poly([m, b])}, ¿para qué valor de ${v('x')} se cumple que ${v('f')}(${v('x')}) = ${num(k)}?`,
      ans: x, ds: ints([(k + b) / m, m * k + b, -x, (k - b) * m]),
      exp: `${poly([m, b])} = ${num(k)} → ${num(m)}${v('x')} = ${num(k - b)} → ${v('x')} = ${num(x)}.`
    };
  });

  add('a8-intercept', 'a8', 2, R => {
    let a, b, c; do { a = R.int(2, 6); b = R.int(2, 6); c = a * b * R.int(1, 3) * R.sign(); } while (a === b);
    const yi = c / b, xi = c / a;
    if (R.bool()) return {
      stem: `¿En qué punto corta al eje de ${v('y')} la recta ${a}${v('x')} + ${b}${v('y')} = ${num(c)} ?`,
      ans: pairOpt(0, yi), ds: [pairOpt(yi, 0), pairOpt(0, xi), pairOpt(xi, 0)],
      exp: `En el eje de ${v('y')}, ${v('x')} = 0: ${b}${v('y')} = ${num(c)} → ${v('y')} = ${num(yi)}. El punto es ${pair(0, yi)}.`
    };
    return {
      stem: `¿En qué punto corta al eje de ${v('x')} la recta ${a}${v('x')} + ${b}${v('y')} = ${num(c)} ?`,
      ans: pairOpt(xi, 0), ds: [pairOpt(0, xi), pairOpt(yi, 0), pairOpt(0, yi)],
      exp: `En el eje de ${v('x')}, ${v('y')} = 0: ${a}${v('x')} = ${num(c)} → ${v('x')} = ${num(xi)}. El punto es ${pair(xi, 0)}.`
    };
  });

  function sysLine(a, b, c) {
    const t1 = (a === 1 ? '' : a === -1 ? MINUS : num(a)) + v('x');
    const t2 = b < 0 ? ' ' + MINUS + ' ' + (b === -1 ? '' : num(-b)) + v('y') : ' + ' + (b === 1 ? '' : num(b)) + v('y');
    return t1 + t2 + ' = ' + num(c);
  }
  function sysHtml(e1, e2) { return `<span class="sys"><span>${sysLine(...e1)}</span><span>${sysLine(...e2)}</span></span>`; }

  add('a9-solve', 'a9', 2, R => {
    let a, b, d, e, x, y;
    do { a = R.nz(-4, 5); b = R.nz(-4, 5); d = R.nz(-4, 5); e = R.nz(-4, 5); x = R.nz(-6, 7); y = R.nz(-6, 7); }
    while (a * e - b * d === 0 || Math.abs(x) === Math.abs(y));
    const c = a * x + b * y, f = d * x + e * y;
    return {
      stem: `¿Cuál es la solución del siguiente sistema?${sysHtml([a, b, c], [d, e, f])}`,
      ans: opt(`${v('x')} = ${num(x)}; ${v('y')} = ${num(y)}`, x * 1000 + y),
      ds: [[-x, y], [y, x], [x, -y], [-x, -y]].map(([p, q]) => opt(`${v('x')} = ${num(p)}; ${v('y')} = ${num(q)}`, p * 1000 + q)),
      exp: `Al sustituir ${v('x')} = ${num(x)} y ${v('y')} = ${num(y)}: ${num(a)}(${num(x)}) + ${paren(b)}(${num(y)}) = ${num(c)} y ${num(d)}(${num(x)}) + ${paren(e)}(${num(y)}) = ${num(f)}. Se cumplen ambas ecuaciones.`
    };
  });

  add('a9-tickets', 'a9', 3, R => {
    const pa = R.pick([40, 50, 60, 80, 90]), pk = R.pick([20, 25, 30, 35].filter(x => x < pa));
    const A = R.int(5, 30), K = R.int(5, 30), N = A + K, M = A * pa + K * pk;
    return {
      stem: `Para una función de teatro se vendieron ${N} boletos y se recaudaron ${money(M)}. Los boletos de adulto cuestan ${money(pa)} y los de niño ${money(pk)}. ¿Cuántos boletos de adulto se vendieron?`,
      ans: A, ds: ints([K, Math.round(M / pa), N - Math.round(M / pa), A + 2, A - 2]).filter(x => x > 0 && x !== A),
      exp: `${v('a')} + ${v('n')} = ${N} y ${pa}${v('a')} + ${pk}${v('n')} = ${M}. Sustituyendo ${v('n')} = ${N} ${MINUS} ${v('a')}: ${pa - pk}${v('a')} = ${M - pk * N}, así que ${v('a')} = ${A}.`
    };
  });

  add('a9-sum', 'a9', 2, R => {
    const x = R.int(-5, 8), y = R.int(-5, 8);
    const a = R.int(1, 4), b = R.int(1, 4);
    const d = R.int(1, 5); const e = (a + d) - b; // a+d = b+e para que sumar dé k(x+y)
    if (e <= 0 || a * e - b * d === 0) return null;
    const c = a * x + b * y, f = d * x + e * y;
    const k = a + d;
    return {
      stem: `Si se cumplen las ecuaciones${sysHtml([a, b, c], [d, e, f])}¿cuál es el valor de ${v('x')} + ${v('y')}?`,
      ans: x + y, ds: [c + f, x - y, (c + f) / 2, x * y, x + y + k].filter(isInt),
      exp: `Al sumar las ecuaciones: ${k}${v('x')} + ${k}${v('y')} = ${num(c + f)}, es decir, ${v('x')} + ${v('y')} = ${num(x + y)}.`
    };
  });

  /* ================= GEOMETRÍA Y MEDICIÓN ================= */

  add('g1-third', 'g1', 1, R => {
    const A = R.int(25, 95), B = R.int(20, 150 - A), C = 180 - A - B;
    return {
      stem: `Dos ángulos de un triángulo miden ${A}° y ${B}°. ¿Cuántos grados mide el tercer ángulo?`,
      ans: C, ds: [A + B, 360 - A - B, 90 - Math.abs(A - B), 180 - A].filter(x => x > 0), fmt: deg, fillStep: 5, positive: true,
      exp: `Los ángulos de un triángulo suman 180°: 180 ${MINUS} ${A} ${MINUS} ${B} = ${C}.`
    };
  });

  add('g1-iso', 'g1', 1, R => {
    const vtx = 2 * R.int(10, 70);
    const base = (180 - vtx) / 2;
    return {
      stem: `En un triángulo isósceles, el ángulo desigual mide ${vtx}°. ¿Cuánto mide cada uno de los otros dos ángulos?`,
      ans: base, ds: [180 - vtx, vtx, vtx / 2, base + 10], fmt: deg, fillStep: 5, positive: true,
      exp: `Los dos ángulos iguales suman 180 ${MINUS} ${vtx} = ${180 - vtx}; cada uno mide ${base}°.`
    };
  });

  add('g1-clock', 'g1', 1, R => {
    const h = R.int(1, 5);
    const word = ['', 'la 1', 'las 2', 'las 3', 'las 4', 'las 5'][h];
    return {
      stem: `Las manecillas de un reloj marcan exactamente ${word}:00 (una apunta al ${h} y la otra al 12). Si los números que indican las horas están igualmente espaciados, ¿cuántos grados mide el ángulo menor formado por las manecillas?`,
      ans: 30 * h, ds: [6 * h * 5 === 30 * h ? 15 * h : 6 * h, 360 - 30 * h > 180 ? 30 * h + 30 : 360 - 30 * h, 30 * h + 15, 30 * h - 15, 45 * h], fmt: deg, fillStep: 15, positive: true,
      exp: `Cada hora corresponde a 360° ÷ 12 = 30°. Entre el 12 y el ${h} hay ${h} espacios: ${h} × 30° = ${30 * h}°.`
    };
  });

  add('g1-avg', 'g1', 2, R => {
    const n = R.pick([3, 4, 5, 6, 8, 9, 10, 12]);
    const nm = { 3: 'un triángulo', 4: 'un cuadrilátero', 5: 'un pentágono', 6: 'un hexágono', 8: 'un octágono', 9: 'un eneágono', 10: 'un decágono', 12: 'un dodecágono' }[n];
    const S = (n - 2) * 180, avg = S / n;
    return {
      stem: `¿Cuál es el promedio, en grados, de las medidas de los ángulos interiores de ${nm}?`,
      ans: avg, ds: [360 / n, 180 / n * 2 === avg ? 180 : 180, S, avg / 2].filter(isInt), fmt: deg, fillStep: 10, positive: true,
      exp: `La suma de los ángulos interiores es (${n} ${MINUS} 2) × 180° = ${S}°. El promedio es ${S}° ÷ ${n} = ${avg}°.`
    };
  });

  add('g1-ext', 'g1', 2, R => {
    const a = R.int(30, 75), b = R.int(30, 80);
    return {
      stem: `En la figura anterior, ¿cuántos grados mide el ángulo exterior ${v('x')}?`,
      fig: FIG.exteriorAngle(a, b, 'x'),
      ans: a + b, ds: [180 - a - b, 180 - a, 180 - b, Math.abs(a - b)].filter(x => x > 0), fmt: deg, fillStep: 5, positive: true,
      exp: `Un ángulo exterior es igual a la suma de los dos ángulos interiores no adyacentes: ${a}° + ${b}° = ${a + b}°.`
    };
  });

  add('g1-comp', 'g1', 1, R => {
    const a = R.int(12, 78);
    if (R.bool()) return {
      stem: `¿Cuántos grados mide el complemento de un ángulo de ${a}°?`,
      ans: 90 - a, ds: [180 - a, a, 360 - a, 90 + a], fmt: deg, fillStep: 5, positive: true,
      exp: `Dos ángulos complementarios suman 90°: 90 ${MINUS} ${a} = ${90 - a}.`
    };
    const b = R.int(20, 160);
    return {
      stem: `¿Cuántos grados mide el suplemento de un ángulo de ${b}°?`,
      ans: 180 - b, ds: [Math.abs(90 - b), b, 360 - b, 180 + b].filter(x => x > 0), fmt: deg, fillStep: 5, positive: true,
      exp: `Dos ángulos suplementarios suman 180°: 180 ${MINUS} ${b} = ${180 - b}.`
    };
  });

  add('g1-sum', 'g1', 2, R => {
    const n = R.int(5, 12);
    const names = { 5: 'pentágono', 6: 'hexágono', 7: 'heptágono', 8: 'octágono', 9: 'eneágono', 10: 'decágono', 11: 'endecágono', 12: 'dodecágono' };
    return {
      stem: `¿Cuál es la suma, en grados, de los ángulos interiores de un ${names[n]}?`,
      ans: (n - 2) * 180, ds: [n * 180, (n - 1) * 180, 360, (n - 3) * 180], fmt: deg, fillStep: 180, positive: true,
      exp: `Un polígono de ${n} lados se divide en ${n - 2} triángulos: (${n} ${MINUS} 2) × 180° = ${(n - 2) * 180}°.`
    };
  });

  add('g2-find', 'g2', 1, R => {
    const pos = ['ul', 'ur', 'll', 'lr'];
    const acute = p => p === 'ur' || p === 'll';
    const p1 = R.pick(pos), p2 = R.pick(pos);
    const ac = R.int(4, 8) * 10 - R.pick([0, 5]);
    const alpha = acute(p1) ? ac : 180 - ac;
    const beta = acute(p2) ? ac : 180 - ac;
    return {
      stem: `En la figura anterior, la recta ${v('l')}<sub>1</sub> corta las rectas paralelas ${v('l')}<sub>2</sub> y ${v('l')}<sub>3</sub>. ¿Cuál es la medida, en grados, del ángulo β?`,
      fig: FIG.parallels([{ at: 1, pos: p1, label: alpha + '°', italic: false }, { at: 2, pos: p2, label: 'β' }]),
      ans: beta, ds: [180 - beta, Math.abs(90 - ac) || 45, beta / 2, 90].filter(x => x > 0 && isInt(x) && x !== beta), fillStep: 10, positive: true,
      exp: acute(p1) === acute(p2) ? `β y el ángulo de ${alpha}° son congruentes (correspondientes, alternos u opuestos por el vértice), así que β = ${beta}°.` : `β y el ángulo de ${alpha}° son suplementarios respecto a la paralela: β = 180 ${MINUS} ${alpha} = ${beta}°.`
    };
  });

  add('g2-name', 'g2', 2, R => {
    const names = ['correspondientes', 'opuestos por el vértice', 'alternos internos', 'alternos externos'];
    const cases = [
      [0, { at: 1, pos: 'ul' }, { at: 2, pos: 'ul' }], [0, { at: 1, pos: 'lr' }, { at: 2, pos: 'lr' }], [0, { at: 1, pos: 'ur' }, { at: 2, pos: 'ur' }],
      [1, { at: 1, pos: 'ul' }, { at: 1, pos: 'lr' }], [1, { at: 2, pos: 'ur' }, { at: 2, pos: 'll' }],
      [2, { at: 1, pos: 'lr' }, { at: 2, pos: 'ul' }], [2, { at: 1, pos: 'll' }, { at: 2, pos: 'ur' }],
      [3, { at: 1, pos: 'ul' }, { at: 2, pos: 'lr' }], [3, { at: 1, pos: 'ur' }, { at: 2, pos: 'll' }]
    ];
    const [k, m1, m2] = R.pick(cases);
    const all = names.map((n, i) => ({ h: n.charAt(0).toUpperCase() + n.slice(1) + '.', ord: i }));
    return {
      stem: `En la figura anterior, las rectas ${v('l')}<sub>2</sub> y ${v('l')}<sub>3</sub> son paralelas. Los ángulos 1 y 2 son`,
      fig: FIG.parallels([Object.assign({ label: '1', italic: false }, m1), Object.assign({ label: '2', italic: false }, m2)]),
      ans: all[k], ds: all.filter((_, i) => i !== k), order: 'fixed',
      exp: ['Ocupan la misma posición en cada intersección: son correspondientes.', 'Están en la misma intersección y son opuestos: son opuestos por el vértice.', 'Están entre las paralelas y en lados opuestos de la secante: son alternos internos.', 'Están fuera de las paralelas y en lados opuestos de la secante: son alternos externos.'][k]
    };
  });

  add('g2-alg', 'g2', 3, R => {
    const x = R.int(5, 20), a = R.int(2, 5), c = a + R.int(1, 3), b = R.int(5, 40);
    const ang = a * x + b, d = ang - c * x;
    if (ang <= 20 || ang >= 160) return null;
    return {
      stem: `Dos rectas paralelas son cortadas por una secante. Dos ángulos alternos internos miden (${a}${v('x')} + ${b})° y (${c}${v('x')}${signed(d)})°. ¿Cuál es el valor de ${v('x')}?`,
      ans: x, ds: ints([ang, (b + d) / (c - a), (180 - b - d) / (a + c), x + 5, x - 3]).filter(z => z > 0 && z !== x),
      exp: `Los alternos internos son congruentes: ${a}${v('x')} + ${b} = ${c}${v('x')}${signed(d)} → ${b - d} = ${c - a}${v('x')} → ${v('x')} = ${x}.`
    };
  });

  add('g3-similar', 'g3', 2, R => {
    const tris = [[4, 5, 6], [5, 6, 7], [4, 6, 7], [3, 5, 6], [5, 7, 8], [6, 7, 9], [4, 5, 7]];
    const [c, r, s] = R.shuffle(R.pick(tris));
    const k = R.pick([2, 3]);
    const p = (x, y) => opt(`${num(x)}, ${num(y)}`, x * 1000 + y);
    return {
      stem: `En la figura anterior, ΔABC es semejante a ΔDEF. ¿Cuánto miden, respectivamente, los lados ${v('r')} y ${v('s')} del ΔABC?`,
      fig: FIG.similarTriangles([String(c), 'r', 's'], [String(k * c), String(k * r), String(k * s)], ['A', 'B', 'C'], ['D', 'E', 'F']),
      ans: p(r, s), ds: [p(s, r), p(r + 1, s), p(r, s + 1), p(r - 1, s)].filter(o => !o.h.match(/^0|, 0$/)),
      exp: `La razón de semejanza es ${k * c} ÷ ${c} = ${k}. Entonces ${v('r')} = ${k * r} ÷ ${k} = ${r} y ${v('s')} = ${k * s} ÷ ${k} = ${s}.`
    };
  });

  add('g3-shadow', 'g3', 2, R => {
    const h = R.int(2, 6), s = R.int(2, 5), t = R.int(3, 10);
    if (h === s) return null;
    const S = s * t, H = h * t;
    return {
      stem: `A cierta hora, un poste de ${h} m de altura proyecta una sombra de ${s} m. A la misma hora, un edificio proyecta una sombra de ${S} m. ¿Cuál es la altura del edificio, en metros?`,
      ans: H, ds: ints([S * s / h, S + h - s, S, H + h]),
      exp: `Los triángulos son semejantes: ${fracRaw(v('H'), S)} = ${fracRaw(h, s)} → ${v('H')} = ${S} × ${h} ÷ ${s} = ${H}.`
    };
  });

  add('g3-scale', 'g3', 1, R => {
    const k = R.pick([5, 10, 20, 25, 50]), d = R.int(3, 12) + R.pick([0, 0, 0.5]);
    const fmt = x => num(x) + ' km';
    return {
      stem: `En un mapa, 1 cm representa ${k} km. Si la distancia entre dos ciudades en el mapa es de ${num(d)} cm, ¿cuál es la distancia real?`,
      ans: d * k, ds: [d + k, d * k * 10, k / d > 1 ? Math.round(k / d * 10) / 10 : d * k / 10, d * k + k], fmt, fillStep: k,
      exp: `${num(d)} cm × ${k} km por cm = ${num(d * k)} km.`
    };
  });

  add('g3-congr', 'g3', 1, R => {
    const a = R.int(4, 15), b = R.int(4, 15), c = R.int(Math.abs(a - b) + 1, a + b - 1);
    if (new Set([a, b, c]).size < 3) return null;
    const ask = R.int(0, 2);
    const sides = [['AB', 'PQ', a], ['BC', 'QR', b], ['AC', 'PR', c]];
    return {
      stem: `Si ΔABC ≅ ΔPQR, con AB = ${a}, BC = ${b} y AC = ${c}, ¿cuánto mide ${sides[ask][1]}?`,
      ans: sides[ask][2], ds: sides.filter((_, i) => i !== ask).map(s => s[2]).concat([a + b + c]),
      exp: `En triángulos congruentes, los lados correspondientes miden lo mismo: ${sides[ask][1]} corresponde a ${sides[ask][0]} = ${sides[ask][2]}.`
    };
  });

  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [15, 20, 25]];

  add('g4-hyp', 'g4', 1, R => {
    const [a, b, c] = R.pick(TRIPLES);
    return {
      stem: `En el triángulo rectángulo de la figura, los catetos miden ${a} y ${b}. ¿Cuánto mide la hipotenusa?`,
      fig: FIG.triangle([[30, 160], [30 + 220 * Math.min(1, b / a * 0.6), 160], [30, 160 - 130 * Math.min(1, a / b * 1.2)]].map(p => p.map(Math.round)), { w: 300, h: 185, slabels: [String(b), '', String(a)], right: 0 }),
      ans: c, ds: [a + b, c + 1, c - 1, Math.round((a + b) / 2) + c / 5 | 0],
      exp: `${v('c')}${sup(2)} = ${a}${sup(2)} + ${b}${sup(2)} = ${a * a} + ${b * b} = ${c * c}, así que ${v('c')} = ${c}.`
    };
  });

  add('g4-leg', 'g4', 2, R => {
    const [a, b, c] = R.pick(TRIPLES);
    return {
      stem: `La hipotenusa de un triángulo rectángulo mide ${c} cm y uno de sus catetos mide ${a} cm. ¿Cuánto mide el otro cateto, en centímetros?`,
      ans: b, ds: [c - a, c + a > 40 ? b + 2 : c + a, b + 1, b - 2],
      exp: `${v('b')}${sup(2)} = ${c}${sup(2)} ${MINUS} ${a}${sup(2)} = ${c * c} ${MINUS} ${a * a} = ${b * b}, así que ${v('b')} = ${b}.`
    };
  });

  add('g4-ladder', 'g4', 2, R => {
    const [a, b, c] = R.pick(TRIPLES.filter(t => t[2] <= 25));
    return {
      stem: `Una escalera de ${c} m está apoyada en una pared. El pie de la escalera está a ${a} m de la base de la pared. ¿A qué altura de la pared llega la escalera, en metros?`,
      ans: b, ds: [c - a, b + 1, b + 2, b - 1],
      exp: `La escalera es la hipotenusa: ${v('h')} = ${sqrtH(c * c + ' ' + MINUS + ' ' + a * a)} = ${sqrtH(b * b)} = ${b}.`
    };
  });

  add('g4-special', 'g4', 3, R => {
    const r = (k, m) => opt(rad(k, m), k * Math.sqrt(m));
    if (R.bool()) {
      const s = R.int(2, 9);
      return {
        stem: `Cada cateto de un triángulo rectángulo isósceles (45°-45°-90°) mide ${s} cm. ¿Cuánto mide la hipotenusa, en centímetros?`,
        ans: r(s, 2), ds: [r(s, 3), r(2 * s, 1), opt(fracRaw(rad(s, 2), 2), s * Math.SQRT2 / 2)],
        exp: `En un triángulo 45°-45°-90° la hipotenusa mide el cateto por ${sqrtH(2)}: ${rad(s, 2)}.`
      };
    }
    const a = R.int(2, 9);
    if (R.bool()) return {
      stem: `En un triángulo rectángulo con ángulos de 30° y 60°, la hipotenusa mide ${2 * a} cm. ¿Cuánto mide el cateto opuesto al ángulo de 30°?`,
      ans: a, ds: [2 * a, opt(rad(a, 3), a * Math.sqrt(3)), opt(rad(a, 2), a * Math.SQRT2)], noFill: true,
      exp: `En un triángulo 30°-60°-90° el cateto opuesto a 30° mide la mitad de la hipotenusa: ${2 * a} ÷ 2 = ${a}.`
    };
    return {
      stem: `En un triángulo rectángulo con ángulos de 30° y 60°, la hipotenusa mide ${2 * a} cm. ¿Cuánto mide el cateto opuesto al ángulo de 60°?`,
      ans: r(a, 3), ds: [r(a, 2), r(2 * a, 3), opt(num(a), a)],
      exp: `El cateto opuesto a 30° mide ${a}; el opuesto a 60° mide ${a}${sqrtH(3)} = ${rad(a, 3)}.`
    };
  });

  add('g5-circum', 'g5', 1, R => {
    const r = R.pick([1.5, 2.5, 3, 3.5, 4, 4.5, 5, 6]);
    const pi = 3.14;
    const fmt = x => num(x, 2);
    return {
      stem: `En la figura anterior se muestra un círculo cuyo radio es ${num(r)} cm. Use π ≈ 3.14 y halle la medida aproximada, en centímetros, de la circunferencia.`,
      fig: FIG.circleRadius(num(r) + ' cm'),
      ans: Math.round(2 * pi * r * 100) / 100, ds: [r * r, 2 * r, Math.round(pi * r * r * 100) / 100, Math.round(pi * r * 100) / 100], fmt, noFill: true,
      exp: `${v('C')} = 2π${v('r')} ≈ 2 × 3.14 × ${num(r)} = ${num(2 * pi * r, 2)} cm.`
    };
  });

  add('g5-area', 'g5', 1, R => {
    const d = R.pick([6, 8, 10, 12, 14, 16, 18]);
    const r = d / 2;
    const P = k => opt((k === 1 ? '' : num(k)) + 'π', k);
    return {
      stem: `El diámetro de un círculo mide ${d} cm. ¿Cuál es su área, en centímetros cuadrados?`,
      ans: P(r * r), ds: [P(d * d), P(d), P(2 * r * r), P(r)],
      exp: `El radio es ${d} ÷ 2 = ${r}; ${v('A')} = π${v('r')}${sup(2)} = π(${r})${sup(2)} = ${r * r}π cm${sup(2)}.`
    };
  });

  add('g5-thales', 'g5', 2, R => {
    const g = R.pick([20, 25, 30, 35, 40, 50, 55, 60, 65, 70]);
    return {
      stem: `En la figura anterior, ${v('Q')} es el centro del círculo y AB es un diámetro. Si el ángulo ABC mide ${g}°, ¿cuánto mide el ángulo CAB?`,
      fig: FIG.thales(g + '°'),
      ans: 90 - g, ds: [g, 180 - 2 * g, 90, 180 - g].filter(x => x > 0), fmt: deg, fillStep: 5, positive: true,
      exp: `Un ángulo inscrito en una semicircunferencia es recto, así que ∠ACB = 90°. Entonces ∠CAB = 180 ${MINUS} 90 ${MINUS} ${g} = ${90 - g}°.`
    };
  });

  add('g5-radius', 'g5', 2, R => {
    if (R.bool()) {
      const r = R.int(3, 15);
      return {
        stem: `La circunferencia de un círculo mide ${2 * r}π cm. ¿Cuánto mide su radio, en centímetros?`,
        ans: r, ds: [2 * r, r * r, r / 2, 4 * r].filter(isInt), positive: true,
        exp: `2π${v('r')} = ${2 * r}π → ${v('r')} = ${r}.`
      };
    }
    const r = R.int(3, 12);
    return {
      stem: `El área de un círculo es ${r * r}π cm${sup(2)}. ¿Cuánto mide su diámetro, en centímetros?`,
      ans: 2 * r, ds: [r, r * r / 2, 4 * r, r * r].filter(isInt), positive: true,
      exp: `π${v('r')}${sup(2)} = ${r * r}π → ${v('r')} = ${r}; el diámetro es 2 × ${r} = ${2 * r}.`
    };
  });

  add('g5-sector', 'g5', 3, R => {
    const th = R.pick([30, 45, 60, 90, 120, 180]);
    const opts = [2, 3, 4, 6, 8, 12].filter(r => (r * r * th) % 360 === 0);
    const r = R.pick(opts);
    const k = r * r * th / 360;
    const P = x => opt((x === 1 ? '' : num(x)) + 'π', x);
    return {
      stem: `Un sector circular tiene un ángulo central de ${th}° y radio ${r} cm. ¿Cuál es su área, en centímetros cuadrados?`,
      ans: P(k), ds: [P(r * r), P(2 * r * th / 360), P(k * 2), P(r * th / 360)].filter(o => o.v > 0 && isInt(o.v * 2)),
      exp: `El sector es ${fracH(th, 360)} del círculo: ${fracH(th, 360)} × π(${r})${sup(2)} = ${k}π cm${sup(2)}.`
    };
  });

  add('g6-names', 'g6', 1, R => {
    const qs = [
      ['¿Cuál de los siguientes sólidos puede tener una base triangular?', ['Cono', 'Cubo', 'Paralelepípedo', 'Prisma'], 3],
      ['¿Cuál de los siguientes sólidos tiene exactamente una base circular?', ['Cilindro', 'Cono', 'Cubo', 'Prisma'], 1],
      ['¿Cuál de los siguientes sólidos tiene todas sus caras cuadradas?', ['Cilindro', 'Cono', 'Cubo', 'Pirámide'], 2],
      ['¿Cuál de los siguientes sólidos tiene dos bases circulares paralelas?', ['Cilindro', 'Cono', 'Esfera', 'Pirámide'], 0],
      ['¿Cuál de los siguientes sólidos tiene caras laterales triangulares que se unen en un vértice?', ['Cilindro', 'Cubo', 'Pirámide', 'Prisma'], 2],
      ['¿Cuál de los siguientes sólidos no tiene caras planas?', ['Cilindro', 'Cono', 'Esfera', 'Prisma'], 2]
    ];
    const [q, opts, k] = R.pick(qs);
    const all = opts.map((o, i) => ({ h: o, ord: i }));
    const why = { Prisma: 'Un prisma puede tener cualquier polígono como base, incluido un triángulo.', Cono: 'El cono tiene una sola base circular y un vértice.', Cubo: 'Las seis caras del cubo son cuadrados.', Cilindro: 'El cilindro tiene dos bases circulares paralelas.', 'Pirámide': 'En la pirámide, las caras laterales son triángulos que se unen en el vértice.', Esfera: 'La esfera es una superficie curva sin caras planas.' };
    return { stem: q, ans: all[k], ds: all.filter((_, i) => i !== k), order: 'fixed', exp: why[opts[k]] };
  });

  add('g6-euler', 'g6', 2, R => {
    const n = R.int(3, 8);
    const base = { 3: 'triangular', 4: 'cuadrangular', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octagonal' }[n];
    const prism = R.bool();
    const F = prism ? n + 2 : n + 1, E = prism ? 3 * n : 2 * n, V = prism ? 2 * n : n + 1;
    const ask = R.int(0, 2);
    const what = ['caras', 'aristas', 'vértices'][ask];
    const ans = [F, E, V][ask];
    return {
      stem: `¿Cuántas ${what} tiene ${prism ? 'un prisma' : 'una pirámide'} de base ${base}?`,
      ans, ds: [F, E, V, n, 2 * n + 2].filter(x => x !== ans),
      exp: prism ? `Un prisma de base con ${n} lados tiene ${n + 2} caras (${n} laterales y 2 bases), ${3 * n} aristas y ${2 * n} vértices.` : `Una pirámide de base con ${n} lados tiene ${n + 1} caras (${n} laterales y 1 base), ${2 * n} aristas y ${n + 1} vértices.`
    };
  });

  add('g6-box', 'g6', 1, R => {
    const s = R.int(2, 7), h = R.int(s + 1, 12);
    return {
      stem: `Una caja rectangular tiene el fondo cuadrado, con lados que miden ${s} centímetros. La altura de la caja es ${h} centímetros. ¿Cuál es el volumen de la caja, en centímetros cúbicos?`,
      fig: FIG.box(s + ' cm', s + ' cm', h + ' cm'),
      ans: s * s * h, ds: [s * h, 2 * s * h, 2 * s + h, s * s + h],
      exp: `${v('V')} = largo × ancho × alto = ${s} × ${s} × ${h} = ${s * s * h} cm${sup(3)}.`
    };
  });

  add('g6-cyl', 'g6', 2, R => {
    const r = R.int(2, 6), h = R.int(3, 10);
    const P = k => opt((k === 1 ? '' : num(k)) + 'π', k);
    return {
      stem: `Un cilindro tiene radio ${r} cm y altura ${h} cm. ¿Cuál es su volumen, en centímetros cúbicos?`,
      fig: FIG.cylinder(r + ' cm', h + ' cm'),
      ans: P(r * r * h), ds: [P(2 * r * h), P(r * h), P(4 * r * r * h), P(r * r + h)],
      exp: `${v('V')} = π${v('r')}${sup(2)}${v('h')} = π(${r})${sup(2)}(${h}) = ${r * r * h}π cm${sup(3)}.`
    };
  });

  add('g6-cube', 'g6', 2, R => {
    const a = R.int(2, 8);
    return {
      stem: `El área total de la superficie de un cubo es ${6 * a * a} cm${sup(2)}. ¿Cuál es su volumen, en centímetros cúbicos?`,
      ans: a * a * a, ds: [a * a, 6 * a * a, a * a * a * 2, 3 * a * a],
      exp: `Cada cara mide ${6 * a * a} ÷ 6 = ${a * a} cm${sup(2)}, así que la arista mide ${a} cm. ${v('V')} = ${a}${sup(3)} = ${a * a * a} cm${sup(3)}.`
    };
  });

  add('g7-sqper', 'g7', 1, R => {
    const a = R.int(3, 40), P = 4 * a;
    return {
      stem: `El perímetro de un cuadrado es ${P} m. ¿Cuántos metros mide cada uno de sus lados?`,
      ans: a, ds: ints([P / 2, P / 10, P - 4, 2 * a + 1, a * a > P ? Math.round(Math.sqrt(P)) : a + 2]).filter(x => x > 0),
      exp: `Un cuadrado tiene 4 lados iguales: ${P} ÷ 4 = ${a}.`
    };
  });

  add('g7-rect', 'g7', 1, R => {
    const a = R.int(3, 12), b = R.int(a + 1, 20), P = 2 * (a + b);
    return {
      stem: `Un rectángulo tiene un perímetro de ${P} cm. Si uno de sus lados mide ${a} cm, ¿cuál es su área, en centímetros cuadrados?`,
      fig: FIG.rect('', a + ' cm'),
      ans: a * b, ds: [a * (P - a), a * (P / 2), a * b + a, (P - 2 * a) * a / 2 === a * b ? a * b * 2 : (P - 2 * a) * a / 2],
      exp: `El otro lado mide (${P} ${MINUS} 2 × ${a}) ÷ 2 = ${b}. Área = ${a} × ${b} = ${a * b} cm${sup(2)}.`
    };
  });

  add('g7-twosq', 'g7', 2, R => {
    const a = R.int(2, 8), P = 6 * a;
    return {
      stem: `El rectángulo de la figura consiste en dos cuadrados iguales unidos por un lado. Si el perímetro del rectángulo es ${P} cm, ¿cuál es el área del rectángulo, en cm${sup(2)}?`,
      fig: FIG.rectTwoSquares(),
      ans: 2 * a * a, ds: [a * a, P, 4 * a * a, P / 2],
      exp: `El perímetro equivale a 6 lados de cuadrado: ${P} ÷ 6 = ${a}. El rectángulo mide ${2 * a} × ${a}, con área ${2 * a * a} cm${sup(2)}.`
    };
  });

  add('g7-rhombus', 'g7', 1, R => {
    const s = R.int(5, 25);
    return {
      stem: `En la figura anterior, ABCD es un rombo y AB = ${s}. ¿Cuál es su perímetro?`,
      fig: FIG.rhombus(String(s)),
      ans: 4 * s, ds: [2 * s, 3 * s, s * s, 5 * s],
      exp: `Los cuatro lados de un rombo son iguales: 4 × ${s} = ${4 * s}.`
    };
  });

  add('g7-sumper', 'g7', 1, R => {
    const a = R.int(3, 9); let b; do { b = R.int(3, 9); } while (b === a);
    const mk = (h, val) => opt(h, val);
    const fig = (() => {
      const s1 = 18 * a / Math.max(a, b) * 4, s2 = 18 * b / Math.max(a, b) * 4;
      return `<svg class="fig" viewBox="0 0 ${s1 + s2 + 90} ${Math.max(s1, s2) + 40}" width="${s1 + s2 + 90}" height="${Math.max(s1, s2) + 40}"><rect x="20" y="${10 + Math.max(s1, s2) - s1}" width="${s1}" height="${s1}" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${20 + s1 / 2}" y="${Math.max(s1, s2) + 30}" text-anchor="middle" font-size="14" fill="currentColor" font-family="Georgia,serif">${a}</text><rect x="${s1 + 60}" y="${10 + Math.max(s1, s2) - s2}" width="${s2}" height="${s2}" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${s1 + 60 + s2 / 2}" y="${Math.max(s1, s2) + 30}" text-anchor="middle" font-size="14" fill="currentColor" font-family="Georgia,serif">${b}</text></svg>`;
    })();
    return {
      stem: `La figura muestra dos cuadrados. ¿Qué expresión representa la suma de los perímetros de ambas figuras?`,
      fig,
      ans: mk(`4(${a} + ${b})`, 4 * (a + b)), ds: [mk(`2(${a} + ${b})`, 2 * (a + b)), mk(`4(${a} × ${b})`, 4 * a * b), mk(`2(${a} × ${b})`, 2 * a * b)], order: 'fixed',
      exp: `Cada cuadrado tiene 4 lados iguales: 4 × ${a} + 4 × ${b} = 4(${a} + ${b}) = ${4 * (a + b)}.`
    };
  });

  add('g7-triarea', 'g7', 1, R => {
    const b = R.int(4, 16), h = R.int(3, 12);
    if ((b * h) % 2) return null;
    const sc = Math.min(230 / b, 120 / h);
    const P = [[30, 150], [30 + sc * b, 150], [30 + sc * b * R.pick([0.3, 0.45, 0.6]), 150 - sc * h]].map(p => p.map(Math.round));
    const hx = P[2][0];
    const extra = `<line x1="${hx}" y1="${P[2][1]}" x2="${hx}" y2="150" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3"/><text x="${hx + 6}" y="${(P[2][1] + 150) / 2 + 5}" font-size="13" fill="currentColor" font-family="Georgia,serif">${h}</text>`;
    return {
      stem: `En la figura anterior, la base del triángulo mide ${b} cm y su altura ${h} cm. ¿Cuál es su área, en centímetros cuadrados?`,
      fig: FIG.triangle(P, { w: 300, h: 175, slabels: [String(b), '', ''], extra }),
      ans: b * h / 2, ds: [b * h, b + h, 2 * (b + h), b * h / 4].filter(isInt),
      exp: `${v('A')} = ${fracRaw(v('b') + v('h'), 2)} = ${fracRaw(b + ' × ' + h, 2)} = ${b * h / 2} cm${sup(2)}.`
    };
  });

  add('g7-scale', 'g7', 2, R => {
    const k = R.int(2, 5);
    const fig = R.pick(['un cuadrado', 'un rectángulo', 'un triángulo']);
    const fmt = x => num(x) + ' veces';
    const words = ['', '', 'duplica', 'triplica', 'cuadruplica', 'quintuplica'][k];
    return {
      stem: `Si cada lado de ${fig} se ${words} (se multiplica por ${k}), ¿cuántas veces aumenta su área?`,
      ans: k * k, ds: [k, 2 * k, k * k * k, k + 2], fmt, positive: true,
      exp: `El área depende de dos longitudes, así que se multiplica por ${k} × ${k} = ${k * k}.`
    };
  });

  add('g7-ring', 'g7', 2, R => {
    const A = R.int(6, 14), B = R.int(2, A - 2);
    const s = 120, t = Math.round(s * B / A);
    const o = 20 + (s - t) / 2;
    const fig = `<svg class="fig" viewBox="0 0 220 175" width="220" height="175"><rect x="20" y="15" width="${s}" height="${s}" fill="var(--fig-fill,#5b6b86)" fill-opacity="0.55" stroke="currentColor" stroke-width="1.6"/><rect x="${o}" y="${o - 5}" width="${t}" height="${t}" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/><text x="80" y="160" text-anchor="middle" font-size="13" fill="currentColor" font-family="Georgia,serif">${A} cm</text><text x="${o + t / 2}" y="${o - 5 + t / 2 + 5}" text-anchor="middle" font-size="12" fill="currentColor" font-family="Georgia,serif">${B} cm</text></svg>`;
    return {
      stem: `En la figura anterior, un cuadrado de lado ${B} cm está dentro de un cuadrado de lado ${A} cm. ¿Cuál es el área de la región sombreada, en centímetros cuadrados?`,
      fig, ans: A * A - B * B, ds: [(A - B) * (A - B), A * A + B * B, 4 * (A - B), A * A - B].filter(x => x > 0),
      exp: `Área sombreada = ${A}${sup(2)} ${MINUS} ${B}${sup(2)} = ${A * A} ${MINUS} ${B * B} = ${A * A - B * B} cm${sup(2)}.`
    };
  });

  /* ================= ESTADÍSTICA Y PROBABILIDAD ================= */

  add('e1-bar', 'e1', 1, R => {
    const start = R.int(14, 18);
    const labels = [0, 1, 2, 3, 4].map(i => String(start + i));
    let vals; do { vals = labels.map(() => R.int(1, 8)); } while (vals.filter(x => x === Math.max(...vals)).length !== 1);
    const data = labels.map((l, i) => ({ label: l, value: vals[i] }));
    const fig = FIG.barChart(data, { max: 9, step: 1, xlabel: 'Edad (años)', ylabel: 'Número de miembros' });
    const t = R.int(0, 2);
    const grp = R.pick(['del coro de una escuela', 'de un club de ajedrez', 'de un equipo de atletismo']);
    if (t === 0) {
      const mi = vals.indexOf(Math.max(...vals));
      return {
        stem: `En la gráfica anterior se muestran las edades de los miembros ${grp}. ¿Cuál es la moda de las edades?`,
        fig, ans: start + mi, ds: labels.map(Number).filter(x => x !== start + mi),
        exp: `La moda es el valor que más se repite: la barra más alta corresponde a ${start + mi} años.`
      };
    }
    if (t === 1) {
      const tot = vals.reduce((s, x) => s + x, 0);
      return {
        stem: `En la gráfica anterior se muestran las edades de los miembros ${grp}. ¿Cuántos miembros hay en total?`,
        fig, ans: tot, ds: [tot - vals[0], Math.max(...vals) * 5, tot + 2, labels.length * 4, tot - 3].filter(x => x > 0),
        exp: `Se suman las alturas de las barras: ${vals.join(' + ')} = ${tot}.`
      };
    }
    let i, j; do { i = R.int(0, 4); j = R.int(0, 4); } while (vals[i] <= vals[j]);
    return {
      stem: `En la gráfica anterior se muestran las edades de los miembros ${grp}. ¿Cuántos miembros más tienen ${labels[i]} años que ${labels[j]} años?`,
      fig, ans: vals[i] - vals[j], ds: [vals[i] + vals[j], vals[i], vals[j]].filter(x => x !== vals[i] - vals[j]),
      exp: `Con ${labels[i]} años hay ${vals[i]} y con ${labels[j]} años hay ${vals[j]}: ${vals[i]} ${MINUS} ${vals[j]} = ${vals[i] - vals[j]}.`
    };
  });

  add('e1-pie', 'e1', 2, R => {
    const sets = [[20, 25, 15], [20, 30, 10], [20, 35, 5], [25, 15, 10], [25, 20, 5], [15, 40, 15].slice(0, 0)].filter(s => s.length);
    const [q, p1, p2] = R.pick(sets);
    const cats = R.shuffle(['Drama', 'Historia', 'Arte', 'Ciencia', 'Poesía']).slice(0, 3);
    const [c1, c2] = R.shuffle(['Detectives', 'Ficción', 'Aventura', 'Biografías']).slice(0, 2);
    const m = R.int(1, 4);
    const T = 20 * m;
    const sectors = [{ label: c1, pct: p1 }, { label: cats[0], pct: q }, { label: c2, pct: p2 }, { label: cats[1], pct: q }, { label: cats[2], pct: q }];
    const n1 = T * p1 / 100, n2 = T * p2 / 100, nq = T * q / 100;
    const name = R.pick(['Isaac', 'Mariana', 'Tomás', 'Renata']);
    if (R.bool(0.6)) return {
      stem: `La gráfica circular anterior muestra cómo están distribuidos los libros de la biblioteca de ${name}. Si tiene ${n1} libros de ${c1.toLowerCase()} y ${n2} de ${c2.toLowerCase()}, ¿cuántos libros de ${cats[0].toLowerCase()} tiene?`,
      fig: FIG.pieChart(sectors),
      ans: nq, ds: [n1 + n2, n2 * q / 5 === nq ? n1 * 2 : n1, q, nq * 2, nq + n2].filter(x => x !== nq && x > 0),
      exp: `${n1} libros son el ${p1} %, así que el total es ${n1} ÷ ${num(p1 / 100)} = ${T}. El ${q} % de ${T} es ${nq}.`
    };
    return {
      stem: `La gráfica circular anterior muestra cómo están distribuidos los libros de la biblioteca de ${name}. Si selecciona un libro al azar, ¿cuál es la probabilidad de que sea de ${cats[1].toLowerCase()}?`,
      fig: FIG.pieChart(sectors),
      ans: fracOpt(q, 100), ds: [fracOpt(1, 5 * 2 + 2), fracOpt(1, 3), fracOpt(1, 5), fracOpt(1, 8), fracOpt(1, 2)],
      exp: `La sección de ${cats[1].toLowerCase()} es el ${q} % del total: ${fracH(q, 100, { simplify: false })} = ${fracH(q, 100)}.`
    };
  });

  add('e1-picto', 'e1', 2, R => {
    const k = R.pick([10, 20, 50]);
    const rows = [1, 2, 3, 4].map(h => ({ label: `Hora ${h}`, icons: R.int(2, 7) + (R.bool(0.5) ? 0.5 : 0) }));
    const a = R.int(1, 2), b = R.int(a + 1, 4);
    const sumI = rows.slice(a - 1, b).reduce((s, r) => s + r.icons, 0);
    const name = R.pick(['Carlos', 'Daniela', 'Luis', 'Paola']);
    return {
      stem: `${name} hizo el pictograma anterior de los carros que pasaron frente a su casa en cierto período. Según el pictograma, ¿cuántos carros pasaron de la hora ${a} a la hora ${b}, inclusive?`,
      fig: FIG.pictogram(rows, `${k} carros`),
      ans: sumI * k, ds: [sumI, Math.ceil(sumI) * k === sumI * k ? sumI * k + k : Math.ceil(sumI) * k, Math.floor(sumI) * k === sumI * k ? sumI * k - k : Math.floor(sumI) * k, rows.reduce((s, r) => s + r.icons, 0) * k],
      exp: `Hay ${num(sumI)} símbolos entre la hora ${a} y la ${b}; cada uno vale ${k}: ${num(sumI)} × ${k} = ${num(sumI * k)}.`
    };
  });

  add('e1-table', 'e1', 1, R => {
    const cats = R.shuffle(['Fútbol', 'Básquetbol', 'Voleibol', 'Natación', 'Béisbol', 'Atletismo']).slice(0, 4);
    const vals = cats.map(() => R.int(4, 25));
    const tbl = `<table class="data"><thead><tr><th>Deporte favorito</th><th>Número de estudiantes</th></tr></thead><tbody>${cats.map((c, i) => `<tr><td>${c}</td><td>${vals[i]}</td></tr>`).join('')}</tbody></table>`;
    const tot = vals.reduce((s, x) => s + x, 0);
    if (R.bool()) {
      let i, j; do { i = R.int(0, 3); j = R.int(0, 3); } while (vals[i] <= vals[j]);
      return {
        stem: `La tabla muestra el deporte favorito de un grupo de estudiantes.${tbl}¿Cuántos estudiantes más prefieren ${cats[i].toLowerCase()} que ${cats[j].toLowerCase()}?`,
        ans: vals[i] - vals[j], ds: [vals[i] + vals[j], vals[i], vals[j], tot - vals[i]].filter(x => x !== vals[i] - vals[j]),
        exp: `${vals[i]} ${MINUS} ${vals[j]} = ${vals[i] - vals[j]}.`
      };
    }
    const i = R.int(0, 3);
    const pct = vals[i] / tot;
    return {
      stem: `La tabla muestra el deporte favorito de un grupo de estudiantes.${tbl}¿Qué fracción del total de estudiantes prefiere ${cats[i].toLowerCase()}?`,
      ans: fracOpt(vals[i], tot), ds: [fracOpt(vals[i], tot - vals[i]), fracOpt(1, 4), fracOpt(tot - vals[i], tot), fracOpt(vals[i], 100)],
      exp: `Total: ${vals.join(' + ')} = ${tot}. Fracción: ${fracH(vals[i], tot, { simplify: false })}${U.gcd(vals[i], tot) > 1 ? ' = ' + fracH(vals[i], tot) : ''}.`
    };
  });

  add('e2-missing', 'e2', 1, R => {
    const n = R.pick([4, 5]);
    const M = R.int(5, 20);
    const known = Array.from({ length: n - 1 }, () => R.int(Math.max(1, M - 8), M + 8));
    const m = n * M - known.reduce((s, x) => s + x, 0);
    if (m <= 0) return null;
    const set = known.slice(); set.splice(R.int(0, n - 1), 0, v('m'));
    return {
      stem: `Si el promedio (media aritmética) del conjunto de datos {${set.map(x => typeof x === 'number' ? num(x) : x).join(', ')}} es ${M}, ¿cuál es el valor de ${v('m')}?`,
      ans: m, ds: ints([M, (n - 1) * M - known.reduce((s, x) => s + x, 0), m + n, m - n]).filter(x => x > 0 && x !== m),
      exp: `La suma debe ser ${n} × ${M} = ${n * M}. Los datos conocidos suman ${known.reduce((s, x) => s + x, 0)}, así que ${v('m')} = ${m}.`
    };
  });

  add('e2-median', 'e2', 1, R => {
    const n = R.pick([5, 7]);
    let arr; do { arr = Array.from({ length: n }, () => 5 * R.int(12, 20)); } while (new Set(arr).size < n);
    const sorted = arr.slice().sort((a, b) => a - b);
    const med = sorted[(n - 1) / 2], mid = arr[(n - 1) / 2];
    const mean = arr.reduce((s, x) => s + x, 0) / n;
    const name = R.pick(['María', 'Iván', 'Camila', 'Rodrigo']);
    return {
      stem: `En un torneo, ${name} obtuvo las siguientes puntuaciones: ${arr.join(', ')}. ¿Cuál es la mediana de las puntuaciones?`,
      ans: med, ds: ints([mid, mean, sorted[(n - 1) / 2 + 1], sorted[(n - 1) / 2 - 1]]).filter(x => x !== med), fillStep: 5,
      exp: `Ordenadas: ${sorted.join(', ')}. El dato central es ${med}.`
    };
  });

  add('e2-mean', 'e2', 1, R => {
    const n = R.int(4, 6);
    let arr, s; do { arr = Array.from({ length: n }, () => R.int(2, 20)); s = arr.reduce((a, b) => a + b, 0); } while (s % n);
    const mean = s / n;
    const sorted = arr.slice().sort((a, b) => a - b);
    const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    return {
      stem: `¿Cuál es el promedio (media aritmética) de los datos ${arr.join(', ')}?`,
      ans: mean, ds: ints([s / (n - 1), med, s / (n + 1), mean + 2, mean - 1]).filter(x => x !== mean),
      exp: `Suma: ${s}. Hay ${n} datos: ${s} ÷ ${n} = ${mean}.`
    };
  });

  add('e2-mode', 'e2', 1, R => {
    const base = R.sample([3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 5);
    const mode = base[0];
    const arr = R.shuffle(base.concat([mode, mode, base[1]]));
    return {
      stem: `Los siguientes datos corresponden al número de libros que leyeron unos estudiantes durante el año: ${arr.join(', ')}. ¿Cuál es la moda?`,
      ans: mode, ds: [base[1], base[2], arr.length, Math.max(...arr)].filter(x => x !== mode),
      exp: `${mode} aparece 3 veces, más que cualquier otro dato.`
    };
  });

  add('e2-needed', 'e2', 2, R => {
    const T = R.int(80, 92);
    let s; do { s = [0, 1, 2, 3].map(() => R.int(T - 8, T + 6)); } while (5 * T - s.reduce((a, b) => a + b, 0) > 100 || 5 * T - s.reduce((a, b) => a + b, 0) < T - 10);
    const need = 5 * T - s.reduce((a, b) => a + b, 0);
    const name = R.pick(['Sara', 'Julián', 'Ximena', 'Bruno']);
    return {
      stem: `Las calificaciones de ${name} en cuatro exámenes de ciencias son ${s.join(', ')}. ¿Qué calificación mínima necesita en el examen final, cuyo valor máximo es 100, para tener un promedio de ${T}?`,
      ans: need, ds: [T, 4 * T - s.slice(0, 3).reduce((a, b) => a + b, 0), 100, need - 5, need + 3].filter(x => x !== need && x > 0 && x <= 100),
      exp: `Para promediar ${T} en 5 exámenes se necesitan ${5 * T} puntos. Ya tiene ${s.reduce((a, b) => a + b, 0)}; le faltan ${need}.`
    };
  });

  add('e2-range', 'e2', 1, R => {
    const arr = Array.from({ length: R.int(6, 8) }, () => R.int(-5, 30));
    const mx = Math.max(...arr), mn = Math.min(...arr);
    if (mx === mn) return null;
    return {
      stem: `Las temperaturas mínimas, en °C, de una semana fueron: ${arr.map(x => num(x)).join(', ')}. ¿Cuál es el rango de estos datos?`,
      ans: mx - mn, ds: [mx, mx + mn, Math.abs(mn), mx - Math.abs(mn)].filter(x => x !== mx - mn),
      exp: `Rango = mayor ${MINUS} menor = ${num(mx)} ${MINUS} ${paren(mn)} = ${mx - mn}.`
    };
  });

  add('e3-comp', 'e3', 1, R => {
    const N = R.pick([20, 25, 40, 50]);
    const k = R.int(2, N / 2 - 1);
    const p = (N - k) / N;
    return {
      stem: `En una reunión hay ${N} personas, de las cuales ${k} son niños. ¿Cuál es la probabilidad de que, al rifar un regalo, NO lo gane un niño?`,
      ans: p, ds: [k / N, k / 100, 1 - k / 100, (N - k) / 100], fmt: x => num(x, 2), noFill: false, fillStep: 0.01,
      exp: `Hay ${N - k} personas que no son niños: ${fracH(N - k, N, { simplify: false })} = ${num(p, 2)}.`
    };
  });

  add('e3-marbles', 'e3', 1, R => {
    const c = { rojas: R.int(2, 9), azules: R.int(2, 9), verdes: R.int(1, 8) };
    const keys = Object.keys(c);
    const ask = R.pick(keys);
    const T = c.rojas + c.azules + c.verdes;
    const others = T - c[ask];
    if (others === c[ask]) return null;
    return {
      stem: `Una bolsa contiene ${c.rojas} canicas rojas, ${c.azules} azules y ${c.verdes} verdes. Si se saca una canica al azar, ¿cuál es la probabilidad de que sea ${ask.slice(0, -1)}?`,
      ans: fracOpt(c[ask], T), ds: [fracOpt(c[ask], others), fracOpt(1, 3), fracOpt(others, T), fracOpt(1, c[ask] + 1)],
      exp: `Casos favorables: ${c[ask]}. Casos posibles: ${T}. P = ${fracH(c[ask], T, { simplify: false })}${U.gcd(c[ask], T) > 1 ? ' = ' + fracH(c[ask], T) : ''}.`
    };
  });

  add('e3-die', 'e3', 1, R => {
    const t = R.int(0, 3);
    let fav, desc;
    if (t === 0) { const k = R.int(2, 4); fav = 6 - k; desc = `un número mayor que ${k}`; }
    else if (t === 1) { fav = 3; desc = 'un número par'; }
    else if (t === 2) { fav = 3; desc = 'un número primo'; }
    else { const k = R.int(2, 5); fav = k; desc = `un número menor o igual que ${k}`; }
    return {
      stem: `Se lanza un dado normal de seis caras. ¿Cuál es la probabilidad de obtener ${desc}?`,
      ans: fracOpt(fav, 6), ds: [fracOpt(fav - 1, 6), fracOpt(fav + 1, 6), fracOpt(1, 6), fracOpt(fav, 5)].filter(o => o.v > 0 && o.v < 1),
      exp: `Resultados favorables: ${fav} de 6. P = ${fracH(fav, 6, { simplify: false })}${U.gcd(fav, 6) > 1 ? ' = ' + fracH(fav, 6) : ''}.${t === 2 ? ' Los primos del dado son 2, 3 y 5.' : ''}`
    };
  });

  add('e3-venn', 'e3', 3, R => {
    const N = R.int(14, 30), A = R.int(4, Math.floor(N / 2)), B = R.int(3, Math.floor(N / 2)), c = R.int(1, Math.min(A, B) - 1);
    const nn = N - (A + B - c);
    if (nn <= 0) return null;
    const f = n => ({ h: fracH(n, N, { simplify: false, keep: true }), v: n / N });
    const book = R.pick([['leyeron <i>El hobbit</i>', 'vieron la película'], ['juegan fútbol', 'juegan básquetbol'], ['estudian francés', 'estudian alemán']]);
    return {
      stem: `En un grupo de ${N} personas, ${A} ${book[0]} y ${B} ${book[1]}; ${c} de ellas hacen ambas cosas. ¿Cuál es la probabilidad de seleccionar al azar una persona que no haga ninguna de las dos cosas?`,
      ans: f(nn), ds: [f(N - A - B), f(c), f(A + B - c), f(nn + c), f(nn - 1)].filter(o => o.v > 0),
      exp: `Hacen al menos una: ${A} + ${B} ${MINUS} ${c} = ${A + B - c}. Ninguna: ${N} ${MINUS} ${A + B - c} = ${nn}. P = ${fracH(nn, N, { simplify: false })}.`
    };
  });

  add('e3-spinner', 'e3', 1, R => {
    const n = R.pick([4, 6, 8]), s = R.int(1, n - 1);
    if (2 * s === n && R.bool()) return null;
    const shaded = R.sample([...Array(n).keys()], s);
    return {
      stem: `En la figura anterior, la ruleta está dividida en partes iguales. ¿Cuál es la probabilidad de que, al girarla una sola vez, la flecha señale la región sombreada?`,
      fig: FIG.spinner(n, shaded),
      ans: fracOpt(s, n), ds: [fracOpt(n - s, n), fracOpt(1, n), fracOpt(s + 1, n), fracOpt(s, n + s), fracOpt(1, 2), fracOpt(s - 1, n)].filter(o => o.v > 0 && o.v < 1),
      exp: `${s} de las ${n} partes están sombreadas: P = ${fracH(s, n, { simplify: false })}${U.gcd(s, n) > 1 ? ' = ' + fracH(s, n) : ''}.`
    };
  });

  add('e4-count', 'e4', 1, R => {
    const t = R.int(0, 3);
    if (t === 0) return { stem: '¿Cuántos resultados posibles hay al lanzar una moneda y un dado de seis caras?', ans: 12, ds: [8, 6, 36, 2], exp: 'Por cada uno de los 2 resultados de la moneda hay 6 del dado: 2 × 6 = 12.' };
    if (t === 1) {
      const n = R.int(2, 4);
      return { stem: `¿Cuántos resultados posibles hay al lanzar ${['', '', 'dos', 'tres', 'cuatro'][n]} monedas?`, ans: Math.pow(2, n), ds: [2 * n, n + 1, Math.pow(2, n + 1), n * n], exp: `Cada moneda tiene 2 resultados: 2${sup(n)} = ${Math.pow(2, n)}.` };
    }
    if (t === 2) return { stem: '¿Cuántos resultados posibles hay al lanzar dos dados de seis caras?', ans: 36, ds: [12, 11, 6, 21], exp: 'Cada dado tiene 6 resultados: 6 × 6 = 36.' };
    const e = R.int(2, 4), p = R.int(2, 5), d = R.int(2, 4);
    return {
      stem: `Un restaurante ofrece un menú con ${e} entradas, ${p} platos fuertes y ${d} postres. Si cada comida incluye una entrada, un plato fuerte y un postre, ¿cuántas comidas distintas se pueden formar?`,
      ans: e * p * d, ds: [e + p + d, e * p + d, e * p, e * d + p], exp: `Principio de multiplicación: ${e} × ${p} × ${d} = ${e * p * d}.`
    };
  });

  add('e4-dice', 'e4', 2, R => {
    const s = R.int(3, 11);
    const ways = 6 - Math.abs(7 - s);
    return {
      stem: `Se lanzan dos dados de seis caras. ¿Cuál es la probabilidad de que la suma de los resultados sea ${s}?`,
      ans: fracOpt(ways, 36), ds: [fracOpt(1, 11), fracOpt(ways, 12), fracOpt(1, 6) , fracOpt(ways + 1, 36), fracOpt(ways - 1, 36)].filter(o => o.v > 0),
      exp: `De los 36 resultados, ${ways} suman ${s}. P = ${fracH(ways, 36, { simplify: false })}${U.gcd(ways, 36) > 1 ? ' = ' + fracH(ways, 36) : ''}.`
    };
  });

  add('e4-coins', 'e4', 2, R => {
    if (R.bool()) return {
      stem: 'Se lanzan dos monedas. ¿Cuál es la probabilidad de obtener exactamente un águila?',
      ans: fracOpt(1, 2), ds: [fracOpt(1, 4), fracOpt(1, 3), fracOpt(3, 4)],
      exp: 'Espacio muestral: {AA, AS, SA, SS}. Exactamente un águila: AS y SA, 2 de 4 = 1/2.'
    };
    const k = R.int(1, 2);
    return {
      stem: `Se lanzan tres monedas. ¿Cuál es la probabilidad de obtener exactamente ${k === 1 ? 'un águila' : 'dos águilas'}?`,
      ans: fracOpt(3, 8), ds: [fracOpt(1, 8), fracOpt(1, 3), fracOpt(1, 2), fracOpt(2, 3)],
      exp: `Hay 8 resultados; exactamente ${k === 1 ? 'un águila' : 'dos águilas'}: ${k === 1 ? 'ASS, SAS, SSA' : 'AAS, ASA, SAA'}. P = 3/8.`
    };
  });

  /* ================= Armado de pruebas ================= */
  const AREA_OF = {}; AREAS.forEach(a => a.topics.forEach(t => { AREA_OF[t.id] = a.id; }));
  const TOPIC_NAME = {}; AREAS.forEach(a => a.topics.forEach(t => { TOPIC_NAME[t.id] = t.name; }));
  const AREA_ORDER = { num: 0, alg: 1, geo: 2, est: 3 };
  const TOPIC_ORDER = {}; let ti = 0; AREAS.forEach(a => a.topics.forEach(t => { TOPIC_ORDER[t.id] = ti++; }));

  function makeItem(g, R) {
    for (let tries = 0; tries < 30; tries++) {
      const spec = g.gen(R);
      if (!spec) continue;
      spec._id = g.id;
      try {
        const built = U.buildOptions(spec, R);
        return {
          gid: g.id, topic: g.topic, area: AREA_OF[g.topic], diff: g.diff,
          stem: spec.stem, fig: spec.fig || null, options: built.options, answer: built.answer, exp: spec.exp
        };
      } catch (e) { if (tries === 29) throw e; }
    }
    throw new Error('No se pudo generar ' + g.id);
  }

  /* counts: {topicId: n}. Evita repetir el mismo generador dentro de una prueba cuando es posible. */
  function buildTest(counts, seed) {
    const R = U.makeRng(seed);
    const items = [];
    Object.keys(counts).forEach(tid => {
      const n = counts[tid];
      const gens = GENS.filter(g => g.topic === tid);
      let bag = [];
      for (let i = 0; i < n; i++) {
        if (!bag.length) bag = R.shuffle(gens);
        items.push(makeItem(bag.pop(), R));
      }
    });
    items.sort((a, b) => (AREA_ORDER[a.area] - AREA_ORDER[b.area]) || (a.diff - b.diff) || (TOPIC_ORDER[a.topic] - TOPIC_ORDER[b.topic]));
    return items;
  }

  /* Reparte n reactivos entre los contenidos elegidos de forma proporcional y equilibrada */
  function spread(topicIds, n, R) {
    const counts = {};
    topicIds.forEach(t => { counts[t] = 0; });
    const order = R.shuffle(topicIds);
    for (let i = 0; i < n; i++) counts[order[i % order.length]]++;
    Object.keys(counts).forEach(k => { if (!counts[k]) delete counts[k]; });
    return counts;
  }
  function blueprintFor(areaId) {
    const c = {};
    Object.keys(BLUEPRINT).forEach(t => { if (!areaId || AREA_OF[t] === areaId) c[t] = BLUEPRINT[t]; });
    return c;
  }

  G.BANK = { AREAS, BLUEPRINT, GENS, AREA_OF, TOPIC_NAME, makeItem, buildTest, spread, blueprintFor };
})(typeof window !== 'undefined' ? window : globalThis);
