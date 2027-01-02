import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
const errors = [];
await mkdir('test-results', { recursive: true });
try {
  for (const [width, height] of [[1440,900], [768,1024], [393,851], [360,800], [320,568]]) {
    const mobile = width < 740;
    const page = await browser.newPage({
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference'
    });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('response', res => { if (!res.ok()) errors.push(res.url()); });
    await page.goto(process.env.BASE_URL || 'http://127.0.0.1:8768/');
    await page.locator('.art img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    const stats = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      bytes: performance.getEntriesByType('resource').reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      heading: document.querySelector('h1').getBoundingClientRect().bottom,
      intro: document.querySelector('.intro').getBoundingClientRect().top,
      bottom: document.querySelector('.actions').getBoundingClientRect().bottom
    }));
    console.log(width, stats);
    assert.equal(stats.overflow, 0);
    assert.ok(stats.heading < stats.intro && stats.bottom <= height);
    if (mobile) assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).scrollBehavior), 'auto');
    assert.ok(await page.locator('footer img').evaluate(img => img.clientWidth >= 36 && img.naturalWidth > 0));
    await page.screenshot({fullPage:true, path: 'test-results/rico-' + width + '.png', clip: {x:0,y:0,width,height:await page.locator('#about').evaluate(el=>el.offsetTop)}});
    await page.locator('.portrait').evaluate(img => { img.scrollIntoView({ behavior: 'instant' }); return img.decode(); });
    await page.evaluate(() => window.scrollTo({ top:0, behavior:'instant' }));
    await page.screenshot({path: 'test-results/full-' + width + '.png', fullPage:true});
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
