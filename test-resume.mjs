import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
const errors = [];
await mkdir('test-results', { recursive: true });
try {
  for (const width of [1440, 1024, 768, 393, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 }, isMobile: width < 600, hasTouch: width < 600
    });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(process.env.BASE_URL || 'http://127.0.0.1:8768/');
    await page.locator('header a[href="./resume.html"]').click();
    await page.waitForURL('**/resume.html');
    const panels = page.locator('section > [id]:visible');
    assert.equal(await panels.count(), 1);
    await page.screenshot({ path: 'test-results/cv-' + width + '.png', fullPage: true });
    for (const button of await page.locator('h2 button').all()) {
      await button.focus();
      await page.keyboard.press('Enter');
      const panel = page.locator('#' + await button.getAttribute('aria-controls'));
      assert.equal(await panel.isVisible(), await button.getAttribute('aria-expanded') === 'true');
      await page.keyboard.press('Space');
    }
    await page.locator('#toggle').click();
    assert.equal(await panels.count(), 5);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: 'test-results/cv-all-' + width + '.png', fullPage: true });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('#toggle').click();
    assert.equal(await panels.count(), 0);
    if (width === 1440) {
      await page.emulateMedia({ media: 'print' });
      assert.equal(await panels.count(), 5);
      await page.pdf({ path: 'test-results/cv.pdf', preferCSSPageSize: true });
      await page.emulateMedia({ media: 'screen' });
      assert.equal(await panels.count(), 0);
    }
    await page.locator('nav a').click();
    await page.waitForURL('**/index.html');
    await page.close();
    console.log(width, 'OK');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
