const test = require('node:test');
const assert = require('node:assert/strict');
const {getDemoProfile} = require('../src/lib/tenant-fixtures.cjs');
test('three independent, deterministic public profiles, no booking or private fields', () => {
 const items = ['luiz','matheus','imperial'].map(getDemoProfile);
 assert.equal(new Set(items.map(x=>x.id)).size,3);
 assert.equal(new Set(items.map(x=>x.brand.accent)).size,3);
 assert.equal(new Set(items.map(x=>x.services[0].id)).size,3);
 for (const item of items) { assert.equal(item.bookingEnabled,false); assert.equal('ownerId' in item,false); assert.deepEqual(getDemoProfile(item.slug),item); }
 items[0].services[0].name='mutated';
 assert.equal(getDemoProfile('luiz').services[0].name,'Corte tradicional');
 assert.equal(getDemoProfile('unknown'),null);
});
