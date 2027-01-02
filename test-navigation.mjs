import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE_URL || 'http://127.0.0.1:8768/';
const cv = new URL('./resume.html', base).href;
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
const errors = [];
await mkdir('test-results', { recursive: true });
try {
  for (const [width, height] of [[1440, 900], [393, 851], [320, 568], [568, 320]]) {
    const page = await browser.newPage({
      viewport: { width, height }, reducedMotion: 'reduce', isMobile: width < 600, hasTouch: width < 600
    });
    page.setDefaultTimeout(5000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    const nav = page.locator('nav');
    const labels = ['Beranda', 'CV', 'Kontak'];
    const click = name => nav.getByRole('link', { name, exact: true }).click();
    const active = name => nav.locator('[aria-current]').filter({ hasText: name }).waitFor();
    let bounds;
    for (const url of [base, cv]) {
      await page.goto(url);
      const onCV = url === cv;
      await active(onCV ? 'CV' : 'Beranda');
      assert.deepEqual((await nav.locator('a').allTextContents()).map(s => s.trim()), labels);
      const actions = await page.locator('header .actions').boundingBox();
      assert.ok(actions.y + actions.height <= height);
      const box = await nav.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= width);
      if (bounds) assert.deepEqual(box, bounds);
      bounds = box;
      assert.ok(await nav.locator('a').evaluateAll(links => links.every(a => a.offsetHeight >= 44 && a.offsetWidth >= 44)));
      await page.screenshot({path: 'test-results/nav-' + (onCV ? 'cv-' : 'home-') + width + '.png'});
      for (const [i, name] of labels.entries()) {
        await page.goto(url);
        await click(name);
        await active(name);
        assert.equal(await nav.locator('[aria-current]').count(), 1);
        const dest = new URL(page.url());
        if (i === 1) assert.ok(dest.pathname.endsWith('/resume.html'));
        else {
          assert.equal(dest.hash, ['#home','','#contact'][i]);
          assert.ok(!dest.pathname.endsWith('/resume.html'));
          assert.ok(await page.locator(dest.hash).evaluate(el => el.getBoundingClientRect().top < innerHeight));
        }
      }
    }
    await page.goto(base);
    await click('CV');
    await active('CV');
    await click('Beranda');
    await active('Beranda');
    await page.goBack();
    await active('CV');
    await page.goForward();
    await active('Beranda');
    await page.locator('header a[href="#work"]').click();
    await page.waitForURL(url => url.hash === '#work');
    await active('Beranda');
    await page.goto(cv + '#proyek');
    assert.ok(await page.locator('#projects').isVisible());
    await page.close();
    console.log('Navigation OK', width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
