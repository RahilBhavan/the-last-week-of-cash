import { snapshots, sources } from './data/case.mjs';
import { compare, waterfall } from './model.mjs';

const el = id => document.getElementById(id);
const dateText = date => new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
}).format(new Date(date));
const money = value => (value < 0 ? '−' : '') + '$' + (Math.abs(value) / 10).toLocaleString('en-US') + 'm';
const week = value => value === null ? 'None in 13 weeks' : 'Week ' + value;
const sourceLink = key => '<a href="' + sources[key].url + '">' + sources[key].title + '</a>';
const numeric = ['opening', 'burn', 'floor', 'delay'];
let snapshot = snapshots[0];
let selected = 'sale';
let view = null;

function addButtons(container, items, selectedId, label, choose, key = 'id') {
  const active = container.contains(document.activeElement);
  container.replaceChildren(...items.map(item => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = label(item);
    button.setAttribute('aria-pressed', item[key] === selectedId);
    button.addEventListener('click', () => choose(item[key]));
    return button;
  }));
  if (active) container.querySelector('[aria-pressed="true"]').focus();
}

function draw() {
  if (!view) return;
  const { input, choice, baseline } = view;
  const canvas = el('chart');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = '13px Plex, sans-serif';
  ctx.fillStyle = '#142e28';
  const xLeft = 66;
  const xRight = width - 18;
  const x = week => xLeft + week / 13 * (xRight - xLeft);
  const low = Math.min(choice.low, baseline.low, 0);
  const max = Math.max(input.floor, ...choice.rows.map(row => row.cash), ...baseline.rows.map(row => row.cash));
  const separated = low < -2000;
  const high = Math.max(500, Math.ceil(max / 500) * 500);
  const top = 31, bottom = separated ? height - 91 : height - 28;
  const upperLow = separated ? -2000 : Math.floor(low / 500) * 500;
  const y = cash => top + (high - cash) / (high - upperLow) * (bottom - top);
  ctx.fillText(choice.id === 'none' ? choice.name : choice.name + '  /  Dashed: no new action', 5, 16);
  function rule(value, pixel) {
    ctx.strokeStyle = 'rgba(20,46,40,.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xLeft, pixel);
    ctx.lineTo(xRight, pixel);
    ctx.stroke();
    ctx.fillText(money(value), 4, pixel + 4);
  }
  function plot(series, yScale, topBound, bottomBound, dashed) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(xLeft - 1, topBound - 1, xRight - xLeft + 3, bottomBound - topBound + 2);
    ctx.clip();
    ctx.strokeStyle = dashed ? '#466357' : '#142e28';
    ctx.lineWidth = dashed ? 1.5 : 3;
    ctx.setLineDash(dashed ? [5, 5] : []);
    ctx.beginPath();
    series.rows.forEach(row => {
      if (row.week === 0) ctx.moveTo(x(row.week), yScale(row.cash));
      else ctx.lineTo(x(row.week), yScale(row.cash));
    });
    ctx.stroke();
    ctx.restore();
  }
  for (const level of [...new Set([upperLow, 0, high])]) rule(level, y(level));
  if (input.floor > 0) {
    ctx.save();
    ctx.strokeStyle = '#466357';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([1, 4]);
    ctx.beginPath();
    ctx.moveTo(xLeft, y(input.floor));
    ctx.lineTo(xRight, y(input.floor));
    ctx.stroke();
    ctx.restore();
  }
  if (choice.id !== 'none') plot(baseline, y, top, bottom, true);
  plot(choice, y, top, bottom, false);
  if (separated) {
    const final = Math.floor(low / 500) * 500;
    const lowerTop = bottom + 22;
    const lowerBottom = height - 28;
    const yLower = cash => lowerTop + (-2000 - cash) / (-2000 - final) * (lowerBottom - lowerTop);
    rule(final, lowerBottom);
    if (choice.id !== 'none') plot(baseline, yLower, lowerTop, lowerBottom, true);
    plot(choice, yLower, lowerTop, lowerBottom, false);
  }
  for (const tick of [0, 3, 6, 9, 13]) ctx.fillText(String(tick), x(tick) - 4, height - 6);
  ctx.fillText('Week', 6, height - 6);
}

function ledger(choice) {
  const moves = ['operating', 'transaction', 'coupon', 'acceleration'];
  return '<table><caption>USD millions · ' + choice.name + '</caption><thead><tr>' +
    ['Week', 'Opening', 'Operations', 'Deal', 'Coupon', 'Accelerated', 'Ending'].map(value => '<th scope="col">' + value + '</th>').join('') +
    '</tr></thead><tbody>' + choice.rows.map(row => '<tr><th scope="row">' + row.week + '</th>' +
      [row.opening, ...moves.map(key => row[key] ?? 0), row.cash].map(value => '<td>' + money(value) + '</td>').join('') +
      '</tr>').join('') + '</tbody></table>';
}

function render() {
  if (!numeric.every(id => el(id).validity.valid)) {
    el('input-error').textContent = 'Enter a value in the allowed range for each cash assumption.';
    return;
  }
  el('input-error').textContent = '';
  const input = Object.fromEntries(numeric.map(id => [id, Math.round(el(id).valueAsNumber * (id === 'delay' ? 1 : 10))]));
  input.waiver = el('waiver').checked;
  input.pool = Number(el('pool').value) * 10;
  const results = compare(snapshot, input);
  const choice = results.find(result => result.id === selected);
  view = { input, choice, baseline: results[0] };
  el('evidence').innerHTML = '<div><h2>' + snapshot.headline + '</h2><p>' + snapshot.disclosure +
    '</p><small>' + sourceLink(snapshot.source) + '</small></div><div class="cash"><small>Last reported cash · ' +
    dateText(snapshot.cash.date) + '</small><br><strong>$' + snapshot.cash.amount + 'm</strong><br><small>' +
    sourceLink(snapshot.cash.source) + '</small></div>';
  el('chart-note').textContent = 'USD millions. ' +
    (input.floor > 0 ? 'Dotted line: ' + money(input.floor) + ' minimum. ' : 'Minimum cash is zero. ') +
    'Deals close at week start and cash is tested at week end. Negative cash shows a funding gap.' +
    (Math.min(choice.low, results[0].low) < -2000 ? ' The lower strip continues below −$200m on a separate scale.' : '');
  const timing = choice.reason ??
    (choice.close === null ? 'No closing event' : 'Closes in week ' + choice.close);
  const viable = choice.id === 'none' ? '' :
    choice.lastViableClose === null ? '. No modeled closing week preserves the floor' :
      '. Latest closing week that preserves the floor: ' + choice.lastViableClose;
  el('summary').textContent = timing + '. First cash-floor breach: ' + week(choice.floorBreach) +
    '. First cash shortfall: ' + week(choice.shortfall) + viable + '.';
  addButtons(el('options'), results, selected,
    result => '<span>' + result.name + '</span><small>' +
      (result.reason ?? (result.floorBreach === null ? 'Maintains cash floor' : 'Below cash floor in week ' + result.floorBreach)) + '</small>',
    id => { selected = id; render(); el('options').querySelector('[aria-pressed="true"]').focus(); });
  el('ledger-data').innerHTML = ledger(choice);
  el('waiver-row').hidden = !snapshot.acceleration;
  el('recoveries').hidden = !snapshot.acceleration;
  if (snapshot.acceleration) {
    const recovery = waterfall(snapshot.acceleration, input.pool);
    el('pool-value').textContent = money(input.pool);
    el('waterfall').innerHTML = '<div class="table-scroll"><table><caption>Illustrative pool allocation · USD millions</caption>' +
      '<thead><tr><th scope="col">Priority</th><th scope="col">Claim</th><th scope="col">Paid</th></tr></thead><tbody>' +
      recovery.rows.map(row => '<tr><th scope="row">' + row.name + '</th><td>' +
        money(row.claim) + '</td><td>' + money(row.paid) + '</td></tr>').join('') +
      '</tbody></table></div><p>Unallocated residual ' + money(recovery.residual) + '.</p>';
  }
  draw();
}

function pick(date) {
  snapshot = snapshots.find(entry => entry.date === date);
  addButtons(el('dates'), snapshots, date,
    item => '<time datetime="' + item.date + '">' + dateText(item.date) + '</time><strong>' + item.label + '</strong>',
    pick, 'date');
  render();
}

for (const id of [...numeric, 'waiver', 'pool']) el(id).addEventListener('input', render);
el('controls').addEventListener('submit', event => event.preventDefault());
el('controls').addEventListener('reset', () => requestAnimationFrame(render));
new ResizeObserver(draw).observe(el('chart'));
document.fonts.ready.then(draw);
pick(snapshot.date);
