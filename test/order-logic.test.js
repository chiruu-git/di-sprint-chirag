import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptOrder, isBeforeCutoff, kitchenTotals, totalBoxes, DAILY_CAPACITY, replaceDayOrders } from '../src/order-logic.js';

const baseOrder = { office: 'Hebbal software office', kitchen: 'Kitchen A', veg: 40, nonVeg: 20, jain: 0 };

// Write test instants in Mysuru time with the +05:30 offset, so no UTC conversion is needed.
// If the cutoff changes, keep these examples one minute before, exactly at, and after it.
test('accepts an order one minute before the 1 PM cutoff', () => {
  const result = acceptOrder(baseOrder, new Date('2026-01-01T12:59:00+05:30'));
  assert.equal(result.ok, true);
  assert.equal(result.order.veg, 40);
});
// time
test('rejects orders at and after 1 PM', () => {
  for (const time of [new Date('2026-01-01T13:00:00+05:30'), new Date('2026-01-01T13:04:00+05:30')]) { // time
    const result = acceptOrder(baseOrder, time);
    assert.equal(result.ok, false);
    assert.match(result.message, /closed at 1:00 PM/); //time
  }
});

test('accepts Jain-only orders and counts them toward the daily capacity', () => {
  const existing = [{ kitchen: 'Kitchen A', veg: 0, nonVeg: 0, jain: DAILY_CAPACITY - 1 }];
  const result = acceptOrder({ ...baseOrder, veg: 0, nonVeg: 0, jain: 1 }, new Date('2026-01-01T04:00:00Z'), existing);
  assert.equal(result.ok, true);
  assert.equal(totalBoxes([...existing, result.order]), DAILY_CAPACITY);
});

test('adds veg and non-veg counts separately for each kitchen', () => {
  const totals = kitchenTotals([
    { kitchen: 'Kitchen A', veg: 40, nonVeg: 20, jain: 5 },
    { kitchen: 'Kitchen B', veg: 15, nonVeg: 0 },
    { kitchen: 'Kitchen A', veg: 30, nonVeg: 0 }
  ]);
  assert.deepEqual(totals, {
    'Kitchen A': { veg: 70, nonVeg: 20, jain: 5 },
    'Kitchen B': { veg: 15, nonVeg: 0, jain: 0 }
  });
});

test('allows orders up to the shared 250-box cap across both kitchens', () => {
  const existing = [
    { kitchen: 'Kitchen A', veg: 100, nonVeg: 20 },
    { kitchen: 'Kitchen B', veg: 100, nonVeg: 10 }
  ];
  assert.equal(totalBoxes(existing), 230);
  const result = acceptOrder({ ...baseOrder, veg: 10, nonVeg: 10 }, new Date('2026-01-01T04:00:00Z'), existing);
  assert.equal(result.ok, true);
  assert.equal(totalBoxes([...existing, result.order]), DAILY_CAPACITY);
});

test('rejects an order that would exceed capacity and reports remaining boxes', () => {
  const existing = [
    { kitchen: 'Kitchen A', veg: 100, nonVeg: 20 },
    { kitchen: 'Kitchen B', veg: 100, nonVeg: 20 }
  ];
  const result = acceptOrder({ ...baseOrder, veg: 9, nonVeg: 2 }, new Date('2026-01-01T04:00:00Z'), existing);
  assert.equal(result.ok, false);
  assert.match(result.message, /Only 10 boxes remain/);
  assert.equal(totalBoxes(existing), 240);
});

test('closes ordering when all 250 boxes are allocated', () => {
  const existing = [{ kitchen: 'Kitchen A', veg: 180, nonVeg: 70 }];
  const result = acceptOrder(baseOrder, new Date('2026-01-01T04:00:00Z'), existing);
  assert.equal(result.ok, false);
  assert.match(result.message, /250-box capacity is full/);
});

test('validates office, kitchen, and positive whole-box quantities', () => {
  const beforeCutoff = new Date('2026-01-01T04:00:00Z');
  assert.equal(acceptOrder({ ...baseOrder, office: '  ' }, beforeCutoff).ok, false);
  assert.equal(acceptOrder({ ...baseOrder, kitchen: 'Unknown' }, beforeCutoff).ok, false);
  assert.equal(acceptOrder({ ...baseOrder, veg: 0, nonVeg: 0 }, beforeCutoff).ok, false);
  assert.equal(acceptOrder({ ...baseOrder, veg: 1.5 }, beforeCutoff).ok, false);
  assert.equal(acceptOrder({ ...baseOrder, jain: -1 }, beforeCutoff).ok, false);
  assert.equal(acceptOrder({ ...baseOrder, jain: 1.5 }, beforeCutoff).ok, false);
});
// time
test('cutoff check uses Mysuru time regardless of the device timezone', () => {
  assert.equal(isBeforeCutoff(new Date('2026-01-01T12:59:00+05:30')), true); // time
  assert.equal(isBeforeCutoff(new Date('2026-01-01T13:00:00+05:30')), false); // time
});

test('replacing a day clears only that day and preserves orders from other days', () => {
  const stored = [
    { office: 'Yesterday office', day: '2026-12-10' },
    { office: 'Today office', day: '2026-12-11' }
  ];
  assert.deepEqual(replaceDayOrders(stored, '2026-12-11', []), [stored[0]]);
  assert.deepEqual(replaceDayOrders(stored, '2026-12-11', [{ office: 'New order', day: '2026-12-11' }]), [stored[0], { office: 'New order', day: '2026-12-11' }]);
});
