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
  for (const href of ['#main','#home','./resume.html','#contact','#work','./resume.html']) {
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus-visible').getAttribute('href'), href);
  }
  await page.keyboard.press('Enter');
  await page.waitForURL('**/resume.html');
  await page.getByRole('link', {name:'Beranda', exact:true}).click();
  await page.waitForURL('**/index.html#home');
  for (const id of ['work','about','contact','home']) {
    if (id === 'about') await page.locator('#next').click();
    await page.locator((id === 'about' ? '.more' : id === 'work' ? 'header a' : 'nav a') + '[href="#' + id + '"]').click();
    await page.waitForURL(url => url.hash === '#' + id);
    if (id === 'home') continue;
    const title = await page.locator('#' + id + ' h2').boundingBox();
    const nav = await page.locator('nav').boundingBox();
    assert.ok(title.y >= nav.y + nav.height && title.y < page.viewportSize().height);
  }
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
