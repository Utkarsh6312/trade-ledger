import { expect, test } from '@playwright/test';

test('BSE fee and demat holder inputs update fees and the broker comparison', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const bseFee = page.getByLabel('BSE fee (%)');
  const exchange = page.getByLabel('Exchange');
  const holder = page.getByLabel('First demat holder');
  await expect(bseFee).toBeHidden();
  await page.getByLabel('Buy price (₹)').fill('100');
  await page.getByLabel('Quantity').fill('100');
  await holder.selectOption('female');
  await expect(page.getByRole('row', { name: /DP charge/ })).toContainText('₹19.75');
  await exchange.selectOption('BSE');
  const exchangeCharge = page.getByRole('row', { name: /Exchange transaction charge/ });
  await expect(exchangeCharge.getByRole('cell').first()).toHaveText('₹0.38');
  const defaultBreakEven = await page.locator('#break-even').textContent();
  await bseFee.fill('0.1');
  await expect(exchangeCharge.getByRole('cell').first()).toHaveText('₹10.00');
  await expect(exchangeCharge.getByRole('cell').last()).toHaveText('₹10.00');
  await expect(page.locator('#break-even')).not.toHaveText(defaultBreakEven!);
  await expect(page.locator('#comparison-lines tr[data-selected=true] td').nth(1)).toHaveText((await page.locator('#sell-total').textContent())!);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await bseFee.fill('1.1');
  await expect(bseFee).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#profit')).toHaveText('—');
  await exchange.selectOption('NSE');
  await expect(bseFee).toBeHidden();
  await expect(exchangeCharge.getByRole('cell').first()).toHaveText('₹0.31');
});

test('sell-first intraday uses the sell entry and buy exit with intraday charges', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  await expect(page.getByLabel('Sell trading mode')).toHaveCount(0);
  await page.getByText('Intraday · Sell first', { exact: true }).click();
  const entry = page.getByLabel('Sell entry price (₹)');
  const exit = page.getByLabel('Buy exit price (₹)');
  await entry.fill('110');
  await page.getByLabel('Quantity').fill('100');
  await expect(page.locator('#profit')).toHaveText('—');
  await exit.fill('100');
  await expect(page.locator('#result-context')).toHaveText('GROWW / INTRADAY / SELL FIRST');
  await expect(page.locator('#sell-total')).toHaveText('₹10,983.60');
  await expect(page.locator('#buy-total')).toHaveText('₹10,012.49');
  await expect(page.locator('#profit')).toHaveText('₹971.11');
  await expect(page.locator('#return')).toHaveText('+8.83% of entry value');
  await expect(page.locator('#break-even')).toHaveText('₹109.69');
  await expect(page.locator('#comparison-lines tr[data-selected=true] td').nth(1)).toHaveText('₹10,983.60');
  await exit.fill('109.69');
  await expect(page.locator('#profit-label')).toHaveText('Net profit');
  await exit.fill('109.70');
  await expect(page.locator('#profit-label')).toHaveText('Net loss');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByText('Delivery', { exact: true }).click();
  await expect(page.getByLabel('Buy price (₹)')).toHaveValue('109.70');
  await expect(page.getByLabel('Sell price (₹)')).toHaveValue('110');
});

test('dark mode styles the calculator and persists across reloads', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Dark mode' });
  const root = page.locator('html');
  const exchange = page.getByLabel('Exchange');

  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(root).toHaveCSS('color-scheme', 'dark');
  await expect(exchange).toHaveCSS('background-color', 'rgb(24, 31, 43)');
  await page.getByLabel('Buy price (₹)').fill('250');
  await expect(page.locator('#profit-label')).toHaveText('Net loss');
  await expect(page.locator('#profit-card')).toHaveCSS('background-color', 'rgb(56, 36, 47)');
  expect(await root.evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(320);

  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(root).toHaveCSS('color-scheme', 'light');
});

test('mobile calculator changes broker and mode, shows losses, and expands fees', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByLabel('Buy price (₹)').fill('250');
  await expect(page.locator('#profit-label')).toHaveText('Net loss');
  const original = await page.locator('#buy-total').textContent();
  await page.locator('.segments.brokers').getByText('Zerodha', { exact: true }).click();
  await expect(page.locator('#buy-total')).not.toHaveText(original!);
  await expect(page.locator('#active-pricing')).toHaveAttribute('href', 'https://zerodha.com/charges/');
  await expect(page.locator('#rates-verified')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
  await expect(page.getByRole('row', { name: /DP charge/ })).toContainText('₹13.00');
  await page.getByText('Intraday', { exact: true }).click();
  await expect(page.getByRole('row', { name: /DP charge/ })).not.toContainText('₹13.00');
  await expect(page.locator('#profit-label')).toHaveText('Net loss');
  await expect(page.locator('#sell-fee-note')).toContainText('Sell charges: ₹');
  await page.getByText('Detailed charges', { exact: true }).click();
  await expect(page.locator('.breakdown table')).toBeHidden();
  await page.getByLabel('Quantity').fill('0');
  await expect(page.locator('#break-even')).toHaveText('—');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('production assets and calculator work under a Pages repository subpath', async ({ browser, baseURL }) => {
  // The route mocks asset URLs only. Service worker registration bypasses this interception.
  const page = await browser.newPage({ baseURL, serviceWorkers: 'block', viewport: { width: 1280, height: 900 } });
  try {
    const prefix = '/trade-ledger/';
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', async route => {
      const request = new URL(route.request().url());
      if (request.origin !== baseURL || !request.pathname.startsWith(prefix)) return route.abort();
      request.pathname = '/' + request.pathname.slice(prefix.length);
      await route.fulfill({ response: await route.fetch({ url: request.href }) });
    });
    await page.goto(prefix);
    await expect(page.locator('#profit')).toHaveText('—');
    await expect(page.locator('#profit-card')).toHaveCSS('background-color', 'rgb(163, 223, 255)');
    await expect(page.locator('#quote-status')).toHaveText('Manual quote');
    await page.getByLabel('Buy price (₹)').fill('240');
    await expect(page.locator('#profit-card')).toHaveCSS('background-color', 'rgb(255, 156, 133)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
});

test('a blank sell price uses the buy price across brokers', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#buy-total')).toHaveText('—');
  await page.getByLabel('Quantity').fill('10');
  await page.getByLabel('Buy price (₹)').fill('₹1,000');
  await expect(page.getByLabel('Sell price (₹)')).toHaveValue('');
  await expect(page.locator('#quote-status')).toHaveText('Manual quote');
  await expect(page.locator('#quote-time')).toContainText('IST');
  await expect(page.locator('#buy-total')).toHaveText('₹10,023.69');
  await expect(page.locator('#sell-total')).toHaveText('₹9,954.21');
  await expect(page.locator('#profit')).toHaveText('-₹69.48');
  const comparison = page.getByRole('region', { name: 'Compare brokers' });
  await expect(comparison.locator('tbody tr')).toHaveCount(6);
  for (const [broker, sell, fees] of [
    ['Angel One', '₹9,954.22', '₹69.46'],
    ['Upstox', '₹9,942.42', '₹93.06'],
    ['Paytm Money', '₹9,942.42', '₹93.06'],
    ['Dhan', '₹9,974.87', '₹37.51']
  ]) {
    await page.locator('.segments.brokers').getByText(broker, { exact: true }).click();
    await expect(page.locator('#sell-total')).toHaveText(sell);
    await expect(comparison.getByRole('row', { name: new RegExp(broker) })).toContainText(fees);
  }
  await expect(page.locator('#result-context')).toHaveText('DHAN / DELIVERY');
  await page.getByLabel('Exchange').selectOption('BSE');
  await expect(page.getByLabel('Buy price (₹)')).toHaveValue('₹1,000');
  await expect(page.locator('#charge-notice')).toContainText('BSE');
  await page.getByLabel('Buy price (₹)').clear();
  await expect(page.locator('#sell-total')).toHaveText('—');
});

test('an explicit sell price updates both estimates and can be replaced with the buy price', async ({ page }) => {
  await page.goto('/');
  const buyPrice = page.getByLabel('Buy price (₹)');
  const sellPrice = page.getByLabel('Sell price (₹)');
  const copyPrice = page.getByRole('button', { name: 'Same as buy' });
  const growwSell = page.locator('#comparison-lines tr[data-selected=true] td').nth(1);
  await expect(copyPrice).toBeDisabled();
  await buyPrice.fill('₹1,000');
  await page.getByLabel('Quantity').fill('10');
  const breakEven = await page.locator('#break-even').textContent();
  const timestamp = await page.locator('#quote-time').textContent();

  await sellPrice.fill('1100');
  await expect(page.locator('#profit-label')).toHaveText('Net profit');
  await expect(page.locator('#buy-total')).toHaveText('₹10,023.69');
  await expect(page.locator('#break-even')).toHaveText(breakEven!);
  await expect(page.locator('#quote-time')).toHaveText(timestamp!);
  await expect(page.locator('#sell-total')).toHaveText(/^₹10,9/);
  await expect(growwSell).toHaveText((await page.locator('#sell-total').textContent())!);

  await sellPrice.fill('0');
  await expect(sellPrice).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#sell-total')).toHaveText('—');
  await copyPrice.click();
  await expect(sellPrice).toHaveValue('₹1,000');
  await expect(sellPrice).toHaveAttribute('aria-invalid', 'false');
  await expect(page.locator('#sell-total')).toHaveText('₹9,954.21');
  await buyPrice.fill('900');
  await expect(sellPrice).toHaveValue('₹1,000');
  await sellPrice.clear();
  await expect(page.locator('#sell-total')).toHaveText(/^₹8,9/);
});

test('swapping two valid prices recalculates the trade and broker comparison', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const buyPrice = page.getByLabel('Buy price (₹)');
  const sellPrice = page.getByLabel('Sell price (₹)');
  const swapPrices = page.getByRole('button', { name: 'Swap prices' });
  await expect(swapPrices).toBeDisabled();
  await buyPrice.fill('₹1,000');
  await page.getByLabel('Quantity').fill('10');
  await expect(swapPrices).toBeDisabled();
  await sellPrice.fill('0');
  await expect(swapPrices).toBeDisabled();
  await sellPrice.fill('1100');
  await expect(page.locator('#profit-label')).toHaveText('Net profit');

  await swapPrices.press('Enter');
  await expect(buyPrice).toHaveValue('1100');
  await expect(sellPrice).toHaveValue('₹1,000');
  await expect(page.locator('#profit-label')).toHaveText('Net loss');
  await expect(page.locator('#sell-total')).toHaveText('₹9,954.21');
  await expect(page.locator('#comparison-lines tr[data-selected=true] td').nth(1)).toHaveText('₹9,954.21');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  await swapPrices.click();
  await expect(buyPrice).toHaveValue('₹1,000');
  await expect(sellPrice).toHaveValue('1100');
  await expect(page.locator('#profit-label')).toHaveText('Net profit');
});
