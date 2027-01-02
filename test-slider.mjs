import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE_URL || 'http://127.0.0.1:8768/';
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
const errors = [];
await mkdir('test-results', { recursive: true });
try {
  for (const [width,height] of [[1440,900],[768,1024],[393,851],[320,568]]) {
    const mobile = width < 740;
    const page = await browser.newPage({ viewport:{width,height}, isMobile:mobile, hasTouch:mobile,
      reducedMotion:mobile ? 'reduce' : 'no-preference' });
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(base);
    await page.locator('header a[href="#work"]').click();
    await page.waitForFunction(() => Math.abs(document.querySelector('#work').getBoundingClientRect().top) < 2);
    const visible = page.locator('#work article:visible');
    const check = async n => {
      await page.waitForFunction(n => document.querySelector(".position").textContent === "0" + n + " / 04", n, { timeout: 2500 });
      assert.equal(await visible.count(), 1);
      assert.equal((await visible.locator('h3').textContent()).trim(),
        ['Edge Detection','Integrasi robot KRSRI','Chatbot AI','Encode'][n-1]);
      assert.equal(await page.locator('.position').textContent(), '0' + n + ' / 04');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    const snap = async n => {
      await visible.locator('img').evaluate(img => img.decode());
      await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
      await page.screenshot({path: 'test-results/slider-' + width + '-' + n + '.png'});
    };
    await check(1);
    await snap(1);
    if (mobile) {
      const cdp = await page.context().newCDPSession(page);
      const box = await visible.locator('.art').boundingBox();
      const y = box.y + box.height / 2;
      for (const [type,x] of [['touchStart',width*.8],['touchMove',width*.5],['touchMove',width*.2],['touchEnd',0]]) {
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x ? [{x,y}] : []});
      }
      await check(2);
      assert.equal(await visible.evaluate(el => el.getAnimations({subtree:true}).length), 0);
      await snap(2);
      await page.locator('#previous').tap();
    }
    await check(1);
    await page.locator('#next').click();
    await check(2);
    await snap(2);
    await page.keyboard.press('ArrowRight');
    await check(3);
    await snap(3);
    await page.keyboard.press('ArrowRight');
    await check(4);
    await snap(4);
    await page.keyboard.press('ArrowRight');
    await check(1);
    await page.keyboard.press('ArrowLeft');
    await check(4);
    await page.locator('#view-mode').click();
    assert.equal(await visible.count(), 4);
    assert.equal(await page.locator('.slide-tools').isVisible(),false);
    await page.locator('#view-mode').click();
    await check(4);
    await page.close();
    console.log(width, 'OK');
  }
  const plain = await browser.newPage({ javaScriptEnabled:false });
  await plain.goto(base);
  assert.equal(await plain.locator('#work article:visible').count(), 4);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
