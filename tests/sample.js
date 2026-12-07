const path = require('path');
require(path.join(__dirname, '../js/util.js'));
require(path.join(__dirname, '../js/figures.js'));
require(path.join(__dirname, '../js/bank.js'));
const { BANK, U } = globalThis;
const clean = s => String(s).replace(/<span class="frac"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, '($1)/($2)').replace(/<sup>(.*?)<\/sup>/g,'^$1').replace(/<span class="sqrt">√<span class="rad">(.*?)<\/span><\/span>/g,'√($1)').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const seed = +process.argv[2] || 3;
for (const g of BANK.GENS) {
  const it = BANK.makeItem(g, U.makeRng(seed * 101 + g.id.length));
  console.log(`[${g.id}] ${clean(it.stem)}`);
  console.log('   ' + it.options.map((o,i)=> (i===it.answer?'*':' ') + 'ABCD'[i]+') '+clean(o)).join('  '));
  console.log('   → ' + clean(it.exp));
}
