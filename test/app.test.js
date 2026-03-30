const test = require('node:test');
const assert = require('node:assert/strict');
const stations = require('../public/stations.json');

test('stations dataset contains at least 5 rows', () => {
  assert.ok(stations.length >= 5);
});

test('budget barrel is cheapest regular option in seed data', () => {
  const cheapest = [...stations].sort((a, b) => a.fuels.Regular - b.fuels.Regular)[0];
  assert.equal(cheapest.name, 'Budget Barrel');
});
