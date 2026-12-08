import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { snapshots, sources } from '../data/case.mjs';
import { compare, settings, waterfall } from '../model.mjs';

const option = (snapshot, id, input) => compare(snapshot, input).find(result => result.id === id);

test('disclosures and balances use sources available on the selected date', () => {
  for (const snapshot of snapshots) {
    assert.ok(sources[snapshot.source].date <= snapshot.date);
    assert.ok(sources[snapshot.cash.source].date <= snapshot.date);
    assert.ok(snapshot.cash.date <= sources[snapshot.cash.source].date);
  }
  assert.equal(snapshots[1].cash.amount, '135.270');
  assert.equal(snapshots[2].cash.amount, '153.521');
  assert.ok(snapshots.slice(0, 3).every(snapshot => !snapshot.acceleration));
});

test('week-end check agrees with independently calculated December base cases', () => {
  const [snapshot] = snapshots;
  const [none, exchange, sale, equity] = compare(snapshot);
  assert.equal(none.rows[13].cash, (160 - 13 * 12 - 25) * 10);
  assert.equal(exchange.rows[13].cash, (160 - 8 - 13 * 12) * 10);
  assert.equal(sale.rows[13].cash, (160 + 180 - 13 * 12 - 10 * 3 - 25) * 10);
  assert.equal(equity.rows[13].cash, 1290);
  assert.equal(none.rows.find(row => row.coupon).week, 7);
  assert.equal(none.floorBreach, 10);
  assert.equal(none.shortfall, 12);
});

test('one week crosses the sale feasibility threshold', () => {
  const [snapshot] = snapshots;
  const weekTen = option(snapshot, 'sale', { delay: 6 });
  const weekEleven = option(snapshot, 'sale', { delay: 7 });
  assert.equal(weekTen.close, 10);
  assert.equal(weekTen.floorBreach, null);
  assert.equal(weekTen.lastViableClose, 10);
  assert.equal(weekEleven.close, null);
  assert.equal(weekEleven.reason, 'Cash floor prevents closing');
});

test('exchange closes within the disclosed offer window only', () => {
  const [dec, jan] = snapshots;
  assert.equal(option(dec, 'exchange', { delay: 2 }).close, 3);
  assert.equal(option(dec, 'exchange', { delay: 3 }).reason, 'Exchange deadline passed');
  assert.equal(option(jan, 'exchange').reason, 'Exchange terminated');
});

test('acceleration is dated, reconciles and assumes forbearance only when selected', () => {
  const snapshot = snapshots.at(-1);
  const blocked = option(snapshot, 'sale');
  assert.equal(blocked.reason, 'Needs lender forbearance');
  assert.equal(blocked.rows[1].acceleration, -11112);
  assert.equal(blocked.rows[1].cash, 1600 - 120 - 11112 - 250);
  assert.equal(blocked.shortfall, 1);
  const allowed = option(snapshot, 'sale', { waiver: true });
  assert.equal(allowed.rows[1].acceleration, 0);
  assert.equal(allowed.close, 4);
  assert.equal(option(snapshot, 'exchange', { waiver: true }).reason, 'Exchange terminated');
});

test('opening, operating flows and recognized transaction cash reconcile in every sweep', () => {
  for (const snapshot of snapshots) {
    for (const burn of [0, 120, 240, 310]) {
      for (const delay of [0, 3, 6, 10, 13]) {
        for (const waiver of [false, true]) {
          for (const result of compare(snapshot, { burn, delay, waiver })) {
            const [initial, ...rows] = result.rows;
            assert.equal(initial.cash, 1600);
            let previous = initial.cash;
            for (const row of rows) {
              assert.equal(row.opening, previous);
              assert.equal(row.cash, previous + row.transaction + row.operating + row.coupon + row.acceleration);
              previous = row.cash;
            }
            assert.ok(rows.filter(row => row.transaction !== 0).length <= 1);
          }
        }
      }
    }
  }
});

test('waterfall conserves cash at both sides of each breakpoint', () => {
  const debt = snapshots.at(-1).acceleration;
  assert.equal(waterfall(undefined, 10000), null);
  for (const pool of [0, 5499, 5500, 5501, 9249, 9250, 9251, 10000, 22000]) {
    const { rows, residual } = waterfall(debt, pool);
    assert.equal(rows.reduce((sum, row) => sum + row.paid, residual), pool);
    assert.equal(rows[2].paid, Math.min(10000, Math.max(0, pool - 9250)));
  }
});

test('invalid input and cash-floor boundaries are explicit', () => {
  assert.throws(() => settings({ delay: -1 }), RangeError);
  assert.throws(() => settings({ burn: 0.1 }), RangeError);
  assert.throws(() => settings({ waiver: 'false' }), RangeError);
  assert.equal(option(snapshots[0], 'none', { opening: 250, burn: 0 }).floorBreach, 7);
  assert.equal(option(snapshots[0], 'none', { opening: 249, burn: 0 }).floorBreach, 0);
});

test('public CLI reproduces the checked-in report byte for byte', () => {
  const run = spawnSync(process.execPath, ['report.mjs'], { cwd: new URL('../', import.meta.url), encoding: 'utf-8' });
  assert.equal(run.status, 0);
  assert.equal(run.stdout, readFileSync(new URL('../data/results.json', import.meta.url), 'utf-8'));
});
