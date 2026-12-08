import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.DEMO_URL || 'http://127.0.0.1:8765/';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--no-sandbox']
});
const screenshots = process.env.SCREENSHOT_DIR;

try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    const problems = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('response', response => { if (response.status() >= 400) problems.push(response.url()); });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.title(), 'The Last Week of Cash · Bed Bath & Beyond case study');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await page.evaluate(() => document.fonts.check('875 48px Archivo') && document.fonts.check('17px Plex')));
    if (screenshots && width !== 320) await page.screenshot({ path: resolve(screenshots, 'cash-' + width + '.png'), fullPage: true });
    await page.getByRole('button', { name: 'Jan 5, 2023 Offer terminated' }).focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-pressed')), 'true');
    assert.match(await page.locator('#evidence').innerText(), /135\.270/);
    await page.getByRole('button', { name: /Debt exchange/ }).click();
    assert.match(await page.locator('#summary').innerText(), /Exchange terminated/);
    await page.getByRole('button', { name: 'Jan 10, 2023 Results released' }).click();
    assert.match(await page.locator('#evidence').innerText(), /153\.521/);
    await page.getByRole('button', { name: 'Jan 26, 2023 Loans accelerated' }).click();
    await page.getByRole('button', { name: /Asset sale/ }).click();
    assert.match(await page.locator('#summary').innerText(), /Needs lender forbearance.*cash shortfall: Week 1/);
    await page.getByLabel('Assume lender forbearance').check();
    assert.match(await page.locator('#summary').innerText(), /Closes in week 4/);
    await page.getByLabel('Closing delay').fill('8');
    assert.match(await page.locator('#summary').innerText(), /Cash floor prevents closing/);
    await page.getByLabel('Closing delay').fill('');
    assert.match(await page.locator('#input-error').innerText(), /allowed range/);
    await page.getByRole('button', { name: 'Reset assumptions' }).click();
    await page.waitForFunction(() => document.querySelector('#summary').textContent.includes('Needs lender forbearance'));
    await page.locator('#pool').focus();
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#pool-value').innerText(), '$0m');
    await page.getByText('Show the selected option’s weekly ledger').click();
    assert.equal(await page.locator('#ledger-data tbody tr').count(), 14);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(problems, []);
    console.log(width + 'px: disclosure, keyboard focus, sale gating, delay, reset, waterfall, ledger, fonts, and viewport passed');
    await page.close();
  }
} finally {
  await browser.close();
}
