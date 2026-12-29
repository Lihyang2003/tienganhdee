// Kiểm tra nút Đồ hoạ, Thời gian và tự hạ độ nét. OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/gfxset.mjs 1600 900
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev', errs = []; page.on('pageerror', e => errs.push('PAGE ' + e.message)); page.on('console', m => { if (/error|warning/.test(m.type())) errs.push(m.text().slice(0, 200)); });
  await page.goto(U); await page.evaluate(() => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: 'street', topics: {}, explore: {}, words: {}, road: {}, tests: {}, pos: {}, opts: { vi: true, music: false }, cur: null })));
  const t0 = Date.now(); await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 }); console.log('load ms', Date.now() - t0);
  await page.click('#bStart'); const st = async n => console.log(n, JSON.stringify(await page.evaluate(() => window.__mb.stats())));
  for (const s of [3, 5, 5, 5, 5]) { await page.waitForTimeout(s * 1000); await st('auto'); } await shot('auto');
  await page.reload(); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 }); await page.click('#bStart'); await page.waitForTimeout(1500); await st('auto sau tải lại');
  for (const [k, n] of [['tod', 4], ['gfx', 4]]) for (let i = 0; i < n; i++) {
    await page.click('#bSet'); await page.waitForTimeout(500); if (!i && k === 'tod') await shot('menu');
    await page.evaluate(k => document.querySelector(`#sheet [data-k="${k}"]`).click(), k); await page.waitForTimeout(400);
    const lab = await page.evaluate(k => document.querySelector(`#sheet [data-k="${k}"]`)?.textContent, k);
    await page.evaluate(() => document.querySelector('#sheet .x')?.click()); await page.waitForTimeout(k === 'gfx' ? 7000 : 1500); await st(lab); await shot(`${k}_${i}`);
  }
  console.log('errors', [...new Set(errs)].join('\n') || 'none');
};
