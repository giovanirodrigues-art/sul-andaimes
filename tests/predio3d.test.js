const test = require('node:test'), assert = require('node:assert');
const { escolheEquip: e, alturaPx, cena } = require('../assets/predio3d.js');
test('indicação por serviço e altura', () => {
  assert.equal(e('fachada', 30), 'balancim'); assert.equal(e('fachada', 33), 'eletrico'); assert.equal(e('vidro', 6), 'eletrico');
  assert.equal(e('material', 100), 'mini'); assert.equal(e('material', 102), 'grua'); assert.equal(e('carga', 9), 'grua');
});
test('prédio cresce com a altura e para no máximo', () => {
  assert.ok(alturaPx(60) > alturaPx(30)); assert.equal(alturaPx(120), alturaPx(500));
});
test('cena desenha sem NaN em todas as combinações', () => {
  for (const t of ['balancim', 'eletrico', 'mini', 'grua']) for (const m of [3, 30, 120]) assert.ok(!cena(m, t).includes('NaN'), t + m);
});
