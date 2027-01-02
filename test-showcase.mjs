import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
try {
  const page = await browser.newPage({ reducedMotion:'reduce', permissions:['clipboard-read','clipboard-write'] });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:8768/');
  assert.equal(await page.locator('header + #work').count(), 1);
  assert.deepEqual(await page.locator('#work article a[href^="https"]').evaluateAll(
    links => links.map(a => a.href)), ['edge-detection','chatbot-ai','encode'].map(name => 'https://github.com/ricofirman/' + name));
  for (const href of ['#work','#work','#cv','#contact']) {
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus-visible').getAttribute('href'), href);
  }
  await page.keyboard.press('Enter');
  await page.waitForURL(url => url.hash === '#contact');
  await page.click('a[href="#home"]');
  await page.click('header a[href="#work"]');
  await page.click('#next');
  await page.click('.more');
  await page.waitForURL(url => url.hash === '#pengalaman');
  assert.ok(await page.locator('#experience').isVisible());
  await page.click('header a[href="#contact"]');
  await page.locator('footer button').click();
  await page.getByText('Alamat email disalin.').waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await page.locator('#email').textContent());
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw new Error('Permission denied'); };
  });
  await page.locator('footer button').click();
  assert.equal(await page.evaluate(() => getSelection().toString()), await page.locator('#email').textContent());
  assert.deepEqual(errors, []);
  console.log('Navigasi, keyboard, proyek, CV, dan salin email berhasil.');
} finally {
  await browser.close();
}
