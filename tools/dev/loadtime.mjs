// Đo thời gian dựng một vùng (ms). REGIONS=street,office GFX=high|mid|low
export default async page => {
  const U = 'http://127.0.0.1:8731/?dev';
  for (const r of (process.env.REGIONS || 'street,park,office,uni').split(',')) for (const g of (process.env.GFX || 'low,mid,high').split(',')) {
    await page.goto(U); await page.evaluate(([r, g]) => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: r, topics: {}, explore: {}, words: {}, road: {}, tests: {}, pos: {}, opts: { vi: true, music: false, gfx: g }, cur: null })), [r, g]);
    const t = Date.now(); await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 }); const a = Date.now() - t;
    console.log(r, g, 'tới nút Bắt đầu', a, 'khung đầu', await page.evaluate(() => new Promise(k => { const s = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => k(Math.round(performance.now() - s)))); })));
  }
};
