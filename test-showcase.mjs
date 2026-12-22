import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:8769');await page.waitForTimeout(1500);
// Verify 5 3D shape chips in hero
assert.equal(await page.locator('.shape-chip').count(),5);
await page.locator('.shape-chip').nth(3).click();
await page.waitForTimeout(200);
assert.match(await page.locator('.orbital-label').innerText(),/HEXAPOD KINEMATICS/);
// Verify showcase carousel & interactive card HUDs
const visible=()=>page.locator('.project-card:visible');assert.equal(await visible().count(),1);
await page.locator('.vision-hud .sim-pill').nth(1).click();
assert.match(await page.locator('.vision-hud .sim-readout').innerText(),/YOLO BBOX/);
await page.locator('.slide-next').click();assert.match(await visible().innerText(),/Chatbot AI/);
await page.locator('.chat-hud .sim-pill').nth(1).click();
assert.match(await page.locator('.chat-message').innerText(),/ROS2 \+ YOLO/);
await page.locator('.slide-next').click();await page.locator('.slide-next').click();assert.match(await visible().innerText(),/Edge Detection/);
await page.locator('.project-grid').focus();await page.keyboard.press('ArrowLeft');assert.match(await visible().innerText(),/Encode/);
await page.locator('.slide-prev').click();await page.waitForTimeout(950);await page.screenshot({path:'test-results/showcase-desktop.png'});
// Verify About portrait & interactive experience accordion
await page.locator('#about').scrollIntoViewIfNeeded();await page.waitForTimeout(800);assert.equal(await page.locator('.profile-portrait img').evaluate(e=>e.complete&&e.naturalWidth>0),true);
await page.locator('.experience-list > div').nth(1).click();
assert.equal(await page.locator('.experience-list > div').nth(1).getAttribute('aria-expanded'),'true');
await page.screenshot({path:'test-results/portrait.png'});
// Verify Lab Skill Inspector & Cybernetic Algorithmic Art Studio
await page.locator('.cyber-studio').scrollIntoViewIfNeeded();await page.waitForTimeout(700);
await page.locator('.tags span', { hasText: 'ROS2' }).click();
assert.match(await page.locator('.toolkit-inspector').innerText(),/ROS2/);
await page.locator('.cyber-mode-btn[data-alg="swarm"]').click();
assert.match(await page.locator('.cyber-seed-badge').innerText(),/SWARM/);
await page.locator('[data-seed-act="next"]').click();
assert.match(await page.locator('.cyber-seed-badge').innerText(),/12346/);
await page.screenshot({path:'test-results/cyber-studio.png'});
// Verify Mobile 375x812 responsiveness & swipe
await page.setViewportSize({width:375,height:812});await page.locator('.project-grid').scrollIntoViewIfNeeded();await page.waitForTimeout(700);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
const box=await page.locator('.project-grid').boundingBox();await page.mouse.move(box.x+280,box.y+120);await page.mouse.down();await page.mouse.move(box.x+80,box.y+125,{steps:10});await page.mouse.up();await page.waitForTimeout(800);assert.match(await visible().innerText(),/Encode/);await page.screenshot({path:'test-results/showcase-mobile.png'});
await page.emulateMedia({reducedMotion:'reduce'});await page.locator('.slide-next').click();assert.match(await visible().innerText(),/Edge Detection/);assert.equal(errors.length,0,errors.join('\n'));console.log('PASS: 5 3D shapes, card simulations, navigation, wrap, keyboard, drag, portrait, experience accordion, skill inspector, cyber studio, mobile overflow, reduced motion, no runtime errors');await browser.close();
