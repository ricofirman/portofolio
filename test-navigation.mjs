import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE_URL || 'http://127.0.0.1:8768/';
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
const errors = [];
await mkdir('test-results', { recursive: true });
try {
  for (const [width, height] of [[1440,900],[393,851],[320,568],[568,320],[844,390],[768,1024]]) {
    const page = await browser.newPage({
      viewport: { width, height }, reducedMotion: 'reduce', isMobile: width < 1000, hasTouch: width < 1000
    });
    page.setDefaultTimeout(5000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(base);
    assert.equal(await page.locator('nav').count(), 0);
    await page.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({path: 'test-results/flow-' + width + '.png', fullPage: true});
    await page.screenshot({path: 'test-results/cover-' + width + '.png'});
    const actions = await page.locator('header .actions').boundingBox();
    assert.ok(actions.y + actions.height <= height, JSON.stringify({width,actions}));
    for (const id of ['work','cv','contact']) {
      await page.locator('header a[href="#' + id + '"]').click();
      await page.waitForURL(url => url.hash === '#' + id);
      const box = await page.locator('#' + id + ' h2').boundingBox();
      assert.ok(box.y >= -1 && box.y < height);
      await page.locator('a[href="#home"]').click();
      await page.waitForURL(url => url.hash === '#home');
    }
    await page.goBack();
    assert.equal(new URL(page.url()).hash, '#contact');
    await page.goForward();
    assert.equal(new URL(page.url()).hash, '#home');
    for (const hash of ['', '#pengalaman', '#proyek', '#keahlian', '#pelatihan', '#pendidikan', '#contact']) {
      await page.goto(new URL('resume.html' + hash, base).href, { waitUntil: 'commit' });
      const target = hash || '#cv';
      await page.waitForURL(url => url.pathname.endsWith('/index.html') && url.hash === target);
      if (hash && hash !== '#contact') await page.locator(hash + ' button[aria-expanded=true]').waitFor();
      assert.ok((await page.locator(target).boundingBox()).y < height);
    }
    await page.goto(base);
    await page.goto(new URL('resume.html#keahlian', base).href, { waitUntil: 'commit' });
    await page.waitForURL('**/index.html#keahlian');
    await page.goBack();
    assert.equal(page.url(), base);
    await page.goForward();
    await page.locator('#skills').waitFor();
    await page.close();
    console.log('Navigation OK', width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
