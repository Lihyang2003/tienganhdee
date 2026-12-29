// Đo và chụp đồ hoạ: REGIONS=harbor,park GFX=high TOD=day OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/gfx.mjs 844 390
// Mỗi vùng: chụp ở chỗ xuất phát (3 hướng nhìn), in số lệnh vẽ, tam giác, ms mỗi khung.
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev', { REGIONS = 'harbor', GFX = '', TOD = '', LOOKS = '' } = process.env;
  const errs = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { const x = m.text(); errs.push((x.match(/ERROR[^\n]*/g) || [x.slice(0, 260)]).join(' ; ').slice(0, 500)); } }); page.on('pageerror', e => errs.push('PAGE ' + e.message));
  for (const r of REGIONS.split(',')) {
    await page.goto(U);
    await page.evaluate(([r, g, d]) => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: r, topics: {}, explore: {}, words: {}, road: {}, tests: {}, pos: { [r]: null }, opts: { vi: true, music: false, ...(g ? { gfx: g } : {}), ...(d ? { tod: d } : {}) }, cur: null })), [r, GFX, TOD]);
    await page.goto(U);
    await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
    await page.evaluate(() => { document.getElementById('start').hidden = true; });
    const sp = await page.evaluate(() => { const m = window.__mb; m.freeze?.(true); return { x: m.W.spawn.x, z: m.W.spawn.z, yaw: m.W.spawn.yaw }; });
    const looks = LOOKS ? JSON.parse(LOOKS) : [['a', sp.x, sp.z, sp.yaw, -.03], ['b', sp.x, sp.z, sp.yaw + 1.6, -.03], ['c', sp.x, sp.z, sp.yaw - 1.6, -.03]];
    await page.evaluate(() => { const m = window.__mb, o = m.P.update; m.P.update = () => { }; window.__look = (x, z, y, p) => { Object.assign(m.P, { x, z, yaw: y, pitch: p }); }; });
    if (process.env.NPC) { // cận cảnh vài người dân
      const L = await page.evaluate(n => { const m = window.__mb; return Object.entries(m.W.npcs).slice(0, n).map(([id, o]) => { const a = o.obj.rotation.y; return ['npc_' + id, o.x + Math.sin(a) * 1.5, o.z + Math.cos(a) * 1.5, a, -.12]; }); }, +process.env.NPC);
      looks.push(...L);
    }
    for (const [n, x, z, y, p] of looks) {
      await page.evaluate(([x, z, y, p]) => window.__look(x, z, y, p), [x, z, y, p]);
      await page.waitForTimeout(1200); await shot(`${r}_${n}`);
      if (!n.startsWith('npc')) console.log(r, n, JSON.stringify(await page.evaluate(() => window.__mb.stats?.() ?? null)));
    }
  }
  console.log('gpu', await page.evaluate(() => { const g = window.__mb.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e && g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
  console.log('errors', [...new Set(errs)].slice(0, 12).join('\n'));
};
