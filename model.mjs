import { assumptions, options, snapshots } from './data/case.mjs';

const weekMillis = 7 * 24 * 60 * 60 * 1000;

export function settings(overrides = {}) {
  const input = { ...assumptions, ...overrides };
  for (const key of ['opening', 'burn', 'floor', 'delay', 'pool']) {
    if (!Number.isSafeInteger(input[key]) || input[key] < 0 || input[key] > 1000000) {
      throw new RangeError(key + ' must be a non-negative integer within the model bounds.');
    }
  }
  if (input.delay > input.weeks || typeof input.waiver !== 'boolean') {
    throw new RangeError('Delay or waiver is outside the model bounds.');
  }
  return input;
}

function simulate(snapshot, option, input, delay) {
  const close = option.lead + delay;
  const couponWeek = Math.ceil((Date.parse(input.couponDate) - Date.parse(snapshot.date)) / weekMillis);
  const debt = snapshot.acceleration;
  const immediate = debt && !input.waiver ? debt.abl + debt.filo + debt.lettersOfCredit : 0;
  const closingTime = Date.parse(snapshot.date) + (close - 1) * weekMillis;
  let restriction = null;
  if (option.id === 'exchange' && !snapshot.exchangeOpen) restriction = 'Exchange terminated';
  else if (option.id === 'exchange' && closingTime > Date.parse(snapshot.exchangeDeadline)) restriction = 'Exchange deadline passed';
  else if (option.id !== 'none' && immediate) restriction = 'Needs lender forbearance';
  else if (option.id !== 'none' && close > input.weeks) restriction = 'Closing falls outside the horizon';

  let cash = input.opening;
  let executed = false;
  let missedClose = false;
  const rows = [{ week: 0, opening: cash, movement: 0, cash }];

  for (let week = 1; week <= input.weeks; week++) {
    let transaction = 0;
    if (option.id !== 'none' && !restriction && close === week) {
      if (cash < input.floor || (option.id === 'exchange' && cash + option.proceeds < input.floor)) {
        missedClose = true;
      } else {
        transaction = option.proceeds;
        executed = true;
      }
    }
    const operating = -input.burn - (executed ? option.extraBurn : 0);
    const coupon = week === couponWeek && !(option.id === 'exchange' && executed) ? -input.coupon : 0;
    const acceleration = week === 1 ? 0 - immediate : 0;
    const movement = transaction + operating + coupon + acceleration;
    rows.push({ week, opening: cash, transaction, operating, coupon, acceleration, movement, cash: cash + movement });
    cash += movement;
  }

  const floorBreach = rows.find(row => row.cash < input.floor)?.week ?? null;
  const shortfall = rows.find(row => row.cash < 0)?.week ?? null;
  return { id: option.id, name: option.name, close: executed ? close : null,
    reason: restriction ?? (missedClose ? 'Cash floor prevents closing' : null),
    floorBreach, shortfall, low: Math.min(...rows.map(row => row.cash)), rows };
}

export function compare(snapshot, overrides = {}) {
  const input = settings(overrides);
  return options.map(option => {
    const result = simulate(snapshot, option, input, input.delay);
    if (option.id === 'none') return result;
    const viable = [];
    for (let delay = 0; delay <= input.weeks - option.lead; delay++) {
      const candidate = simulate(snapshot, option, input, delay);
      if (candidate.close !== null && candidate.floorBreach === null) viable.push(candidate.close);
    }
    return { ...result, lastViableClose: viable.at(-1) ?? null };
  });
}

export function waterfall(debt, pool) {
  if (!debt) return null;
  const claims = [
    { name: 'ABL principal', claim: debt.abl },
    { name: 'FILO principal', claim: debt.filo },
    { name: 'Other unsecured claims (assumed)', claim: 10000 }
  ];
  let remaining = pool;
  const rows = claims.map(row => {
    const paid = Math.min(remaining, row.claim);
    remaining -= paid;
    return { ...row, paid };
  });
  return { rows, residual: remaining };
}

export function snapshotFor(date) {
  const snapshot = snapshots.find(item => item.date === date);
  if (!snapshot) throw new Error('Select one of the four source dates.');
  return snapshot;
}
