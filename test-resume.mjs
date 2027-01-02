import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
const errors = [];
await mkdir('test-results', { recursive: true });
try {
  for (const width of [1920, 1440, 1024, 768, 393, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 }, reducedMotion: 'reduce', isMobile: width < 600, hasTouch: width < 600
    });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(process.env.BASE_URL || 'http://127.0.0.1:8768/');
    await page.locator('header a[href="#cv"]').click();
    await page.waitForURL(url => url.hash === '#cv');
    assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).scrollBehavior), 'auto');
    const panels = page.locator('.sections section > [id]:visible');
    assert.equal(await panels.count(), 1);
    await page.screenshot({ path: 'test-results/cv-' + width + '.png', fullPage: true });
    for (const button of await page.locator('.sections h3 button').all()) {
      await button.focus();
      await page.keyboard.press('Enter');
      const panel = page.locator('#' + await button.getAttribute('aria-controls'));
      assert.equal(await panel.isVisible(), await button.getAttribute('aria-expanded') === 'true');
      await page.keyboard.press('Space');
    }
    await page.locator('#toggle').click();
    assert.equal(await panels.count(), 5);
    assert.equal(await page.locator('#projects article:visible').count(), 2);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: 'test-results/cv-all-' + width + '.png', fullPage: true });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('#toggle').click();
    assert.equal(await panels.count(), 0);
    if (width === 1440) {
      await page.emulateMedia({ media: 'print' });
      assert.equal(await panels.count(), 5);
      assert.equal(await page.locator('#projects article:visible').count(), 5);
      assert.ok(await page.locator('#work').isHidden());
      assert.ok(await page.locator('.portrait').isHidden());
      await page.pdf({ path: 'test-results/cv.pdf', preferCSSPageSize: true });
      await page.emulateMedia({ media: 'screen' });
      assert.equal(await panels.count(), 0);
    }
    await page.evaluate(() => { window.print = () => { window.printed = true; }; });
    await page.click('#print');
    assert.ok(await page.evaluate(() => window.printed));
    await page.close();
    console.log(width, 'OK');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
