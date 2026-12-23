// Chụp nhanh các góc Chợ Nắng (vào thẳng vùng 2 bằng bản lưu giả).
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev';
  await page.goto(U); await page.evaluate(() => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: 'market', topics: {}, explore: {}, words: {}, tests: { street: { passed: true, best: 9 } }, pos: {}, opts: { vi: true, music: false }, cur: null })));
  await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  await page.click('#bStart'); await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('#dBtns [data-v]')?.click());
  const look = async (name, x, z, yaw, pitch = -.05) => { await page.evaluate(([x, z, yaw, pitch]) => Object.assign(window.__mb.P, { x, z, yaw, pitch }), [x, z, yaw, pitch]); await page.waitForTimeout(700); await shot(name); };
  await look('m1_owen', -11, -6.2, 0, -.12);
  await look('m2_nina', -12, 4.6, Math.PI, -.08);
  await look('m3_overview', 30, 20, .85, -.12);
};
