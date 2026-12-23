// Chụp nhanh một vùng: vào thẳng vùng REGION (đã mở mọi vùng trước), chụp các góc trong LOOKS (JSON [[tên, x, z, yaw, pitch, y?], ...]).
// REGION=airport LOOKS='[["a",0,0,0,0]]' OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/peek.mjs 844 390
import { drive } from './bot.mjs';
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev', REG = process.env.REGION, LOOKS = JSON.parse(process.env.LOOKS || '[]');
  const errs = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 160)); }); page.on('pageerror', e => errs.push('PAGE ' + e.message));
  await page.goto(U);
  await page.evaluate(async REG => {
    const { REGIONS } = await import('./js/data_regions.js');
    const before = REGIONS.filter(r => r.n < REGIONS.find(x => x.id === REG).n).map(r => r.id);
    const topics = {}, tests = {};
    for (const id of before) { const M = await import(`./js/data_${id}.js`); M.TOPICS.forEach(t => (topics[t.id] = { stage: 'done', step: 0, stars: 3 })); tests[id] = { passed: true, best: 8 }; }
    localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: REG, topics, explore: {}, words: {}, road: {}, tests, pos: {}, opts: { vi: true, music: false }, cur: null }));
  }, REG);
  await page.goto(U);
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  await page.click('#bStart'); await page.waitForTimeout(800); await drive(page);
  for (const [name, x, z, yaw, pitch, y] of LOOKS) {
    await page.evaluate(([x, z, yaw, pitch, y]) => { const P = window.__mb.P; Object.assign(P, { x, z, yaw, pitch }); if (y !== undefined && P.cam) P.cam.position.y = y; }, [x, z, yaw, pitch, y]);
    await page.waitForTimeout(900); await shot(name);
  }
  if (process.env.CARD) { await page.evaluate(c => { window.__mb.L.wordCard(JSON.parse(c)); }, process.env.CARD); await page.waitForTimeout(800); await shot('card'); await page.evaluate(() => document.querySelector('#modal [data-ok]')?.click()); await page.waitForTimeout(300); }
  if (process.env.TALK) { await page.evaluate(id => { const m = window.__mb, e = m.W.ias.find(e => e.id === id); m.P.x = e.x; m.P.z = e.z + 1.6; m.P.face(e.x, e.z); setTimeout(() => m.interact(e), 0); }, process.env.TALK); await page.waitForTimeout(900); await shot('talk'); }
  console.log('console', JSON.stringify(errs));
};
