// Prueba masiva del banco: node tests/stress.js [iteraciones]
const path = require('path');
global.window = undefined;
require(path.join(__dirname, '../js/util.js'));
require(path.join(__dirname, '../js/figures.js'));
require(path.join(__dirname, '../js/bank.js'));
const { BANK, U } = globalThis;
const N = +process.argv[2] || 500;
let errors = 0;
const stats = {};
const bad = s => /NaN|undefined|Infinity|\[object|null/.test(s);
for (const g of BANK.GENS) {
  const variety = new Set();
  for (let i = 0; i < N; i++) {
    const R = U.makeRng(i * 7919 + g.id.length * 13 + 1);
    let it;
    try { it = BANK.makeItem(g, R); } catch (e) { errors++; if (errors < 30) console.log('ERR', g.id, e.message); continue; }
    const txt = it.options.map(U.strip);
    variety.add(U.strip(it.stem) + '|' + txt.join('|'));
    if (it.options.length !== 4) { errors++; console.log('LEN', g.id); }
    if (!(it.answer >= 0 && it.answer < 4)) { errors++; console.log('ANS', g.id); }
    if (new Set(txt).size !== 4) { errors++; if (errors < 60) console.log('DUP', g.id, txt); }
    if (bad(it.stem) || bad(it.exp) || it.options.some(bad) || (it.fig && /NaN|undefined/.test(it.fig))) { errors++; if (errors < 60) console.log('BAD', g.id, U.strip(it.stem).slice(0, 80), txt, U.strip(it.exp).slice(0, 80)); }
  }
  stats[g.id] = variety.size;
}
// Pruebas completas
for (let s = 1; s <= 200; s++) {
  const t = BANK.buildTest(BANK.blueprintFor(null), s * 31);
  if (t.length !== 35) { errors++; console.log('TEST LEN', t.length); }
}
console.log('Generadores:', BANK.GENS.length, '| Contenidos:', new Set(BANK.GENS.map(g => g.topic)).size);
const low = Object.entries(stats).filter(([, n]) => n < 15);
console.log('Variantes distintas por generador (de ' + N + '):', 'mín', Math.min(...Object.values(stats)), 'mediana', Object.values(stats).sort((a, b) => a - b)[Math.floor(Object.values(stats).length / 2)]);
if (low.length) console.log('Poca variedad:', low);
console.log(errors ? 'ERRORES: ' + errors : 'OK sin errores');
