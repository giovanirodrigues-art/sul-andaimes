// node --test tests/
const test = require('node:test'), assert = require('node:assert');
const { classificaOrigem: o, telefoneOk } = require('../assets/lead.js');
const H = 'giovanirodrigues-art.github.io';

test('UTM vence o referrer', () => {
  const r = o('?utm_source=instagram&utm_medium=bio&utm_campaign=dez', 'https://www.google.com/', H);
  assert.equal(r.canal, 'instagram'); assert.equal(r.utm_medium, 'bio'); assert.equal(r.utm_campaign, 'dez');
});
test('clique de anúncio sem UTM', () => {
  assert.equal(o('?gclid=abc', '', H).canal, 'google ads');
  assert.equal(o('?fbclid=xyz', '', H).canal, 'facebook/instagram');
});
test('referrer vira canal', () => {
  assert.equal(o('', 'https://l.instagram.com/?u=x', H).canal, 'instagram');
  assert.equal(o('', 'https://m.facebook.com/', H).canal, 'facebook');
  assert.equal(o('', 'https://www.google.com.br/', H).canal, 'google (busca)');
  assert.equal(o('', 'https://www.bing.com/', H).canal, 'busca');
  assert.equal(o('', 'https://obras.com.br/lista', H).canal, 'obras.com.br');
});
test('sem sinal = direto, e navegação interna não conta como origem', () => {
  assert.equal(o('', '', H).canal, 'direto');
  assert.equal(o('', `https://${H}/sul-andaimes/obras.html`, H).canal, 'direto');
  assert.equal(o('', 'lixo', H).canal, 'direto');
});
test('UTM gigante é cortado', () => assert.equal(o('?utm_source=' + 'a'.repeat(500), '', H).utm_source.length, 120));
test('telefone com DDD', () => {
  assert.ok(telefoneOk('(51) 98146-7518')); assert.ok(telefoneOk('51 3356-1123')); assert.ok(telefoneOk('+55 51 98146-7518'));
  assert.ok(!telefoneOk('98146-7518')); assert.ok(!telefoneOk('')); assert.ok(!telefoneOk('123456789012345'));
});
