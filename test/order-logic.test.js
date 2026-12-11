import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptOrder, isBeforeCutoff, kitchenTotals } from '../src/order-logic.js';

const baseOrder = { office: 'Hebbal software office', kitchen: 'Kitchen A', veg: 40, nonVeg: 20 };

test('accepts an order one minute before the 10 AM cutoff', () => {
  const result = acceptOrder(baseOrder, new Date('2026-01-01T04:29:00Z'));
  assert.equal(result.ok, true);
  assert.equal(result.order.veg, 40);
});

test('rejects orders at and after 10 AM', () => {
  for (const time of [new Date('2026-01-01T04:30:00Z'), new Date('2026-01-01T04:34:00Z')]) {
    const result = acceptOrder(baseOrder, time);
    assert.equal(result.ok, false);
    assert.match(result.message, /closed at 10:00 AM/);
  }
});

test('adds veg and non-veg counts separately for each kitchen', () => {
  const totals = kitchenTotals([
    { kitchen: 'Kitchen A', veg: 40, nonVeg: 20 },
    { kitchen: 'Kitchen B', veg: 15, nonVeg: 0 },
    { kitchen: 'Kitchen A', veg: 30, nonVeg: 0 }
  ]);
  assert.deepEqual(totals, {
    'Kitchen A': { veg: 70, nonVeg: 20 },
    'Kitchen B': { veg: 15, nonVeg: 0 }
  });
});

test('validates office, kitchen, and positive whole-box quantities', () => {
  const beforeCutoff = new Date('2026-01-01T04:00:00Z');
  assert.equal(acceptOrder({ ...baseOrder, office: '  ' }, beforeCutoff).ok, false);
  assert.equal(acceptOrder({ ...baseOrder, kitchen: 'Unknown' }, beforeCutoff).ok, false);
  assert.equal(acceptOrder({ ...baseOrder, veg: 0, nonVeg: 0 }, beforeCutoff).ok, false);
  assert.equal(acceptOrder({ ...baseOrder, veg: 1.5 }, beforeCutoff).ok, false);
});

test('cutoff check uses Mysuru time regardless of the device timezone', () => {
  assert.equal(isBeforeCutoff(new Date('2026-01-01T04:29:00Z')), true);
  assert.equal(isBeforeCutoff(new Date('2026-01-01T04:30:00Z')), false);
});
