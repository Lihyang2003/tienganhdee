// Kiểm tra đi tự do: bản lưu mới (chưa đỗ thi vùng nào), mở bản đồ, bấm sang Vùng 10, rồi dùng xe buýt mở bản đồ.
// node tools/serve.mjs 8731 ; OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/freego.mjs 844 390
import { drive } from './bot.mjs';
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev', errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); }); page.on('pageerror', e => errs.push('PAGE ' + e.message));
  await page.goto(U);
  await page.evaluate(() => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: 'street', topics: {}, explore: {}, words: {}, road: {}, tests: {}, pos: {}, opts: { vi: true, music: false }, cur: null })));
  await page.goto(U);
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  await page.click('#bStart'); await page.waitForTimeout(800); await drive(page);
  await page.click('#bMap'); await page.waitForTimeout(600); await shot('map');
  const go = await page.$$eval('[data-go]', a => a.map(e => e.dataset.go)); console.log('map can go', JSON.stringify(go));
  await page.click('[data-go="office"]');
  await page.waitForFunction(() => window.__mb.R === 'office', null, { timeout: 60000 }); await page.waitForTimeout(4000); await drive(page);
  console.log('now in', await page.evaluate(() => window.__mb.R)); await shot('office');
  await page.evaluate(() => { const m = window.__mb, e = m.W.ias.find(e => e.id === 'gate_bus'); m.P.x = e.x; m.P.z = e.z + 1.6; m.P.face(e.x, e.z); setTimeout(() => m.interact(e), 0); });
  await page.waitForTimeout(900); await shot('bus');
  console.log('bus buttons', JSON.stringify(await page.$$eval('#dlg button, .dlg button, [data-v]', a => a.map(e => e.textContent.trim()).filter(Boolean))));
  await page.click('[data-v="map"]'); await page.waitForTimeout(600); await shot('bus_map');
  await page.click('[data-go="harbor"]');
  await page.waitForFunction(() => window.__mb.R === 'harbor', null, { timeout: 60000 }); await page.waitForTimeout(1200);
  console.log('now in', await page.evaluate(() => window.__mb.R));
  await page.reload(); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  console.log('after reload region', await page.evaluate(() => JSON.parse(localStorage.getItem('maplebay.v1')).region));
  console.log('console', JSON.stringify(errs));
};
