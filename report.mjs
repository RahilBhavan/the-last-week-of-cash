import { assumptions, snapshots } from './data/case.mjs';
import { compare, waterfall } from './model.mjs';

const report = snapshots.map(snapshot => ({
  date: snapshot.date,
  cases: [assumptions.burn, 240].map(burn => ({
    burnUSDm: burn / 10,
    options: compare(snapshot, { burn }).map(({ id, close, reason, floorBreach, shortfall, low, lastViableClose }) =>
      ({ id, close, reason, floorBreach, shortfall, lowUSDm: low / 10, lastViableClose }))
  })),
  waterfall: waterfall(snapshot.acceleration, assumptions.pool)
}));
console.log(JSON.stringify(report, null, 2));
