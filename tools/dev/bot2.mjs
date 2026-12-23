// Bot Vùng 2: đi xe buýt từ Maple Street sang Chợ Nắng, chơi trọn 4 chủ đề, thi, xem bản đồ và sổ từ.
// node tools/serve.mjs 8731 ; OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/bot2.mjs 844 390
import { drive } from './bot.mjs';
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev';
  await page.goto(U);
  // bản lưu cũ (v1) đã đỗ Vùng 1: kiểm tra chuyển đổi bản lưu
  await page.evaluate(() => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 1, name: 'Mai', topics: { greet: { stage: 'done' }, intro: { stage: 'done' }, family: { stage: 'done' }, home: { stage: 'done' } }, explore: {}, words: { hello: { en: 'hello', vi: 'xin chào', img: 'street:4', t: 'greet', box: 0 } }, test: { passed: true, best: 8 }, pos: { x: 52, z: -2.2, yaw: -1.57 }, opts: { vi: true, music: false }, cur: null })));
  await page.goto(U);
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  console.log('migrated', JSON.stringify(await page.evaluate(() => { const s = window.__mb.save(); return { v: s.v, region: s.region, tests: s.tests, pos: s.pos }; })));
  await page.click('#bStart'); await page.waitForTimeout(500);
  const go = async (id, dx = 0, dz = 2.2) => { await page.evaluate(([id, dx, dz]) => { const m = window.__mb, e = m.W.ias.find(e => e.id === id); m.P.x = e.x + dx; m.P.z = e.z + dz; m.P.face(e.x, e.z); setTimeout(() => m.interact(e), 0); }, [id, dx, dz]); await page.waitForTimeout(450); };
  // lên xe buýt
  await go('gate_bus', -2, 0); await page.waitForTimeout(300); await shot('20_bus');
  await page.evaluate(() => document.querySelector('#dBtns [data-v=market]').click());
  await page.waitForFunction(() => window.__mb.R === 'market' && document.getElementById('fade').hidden, null, { timeout: 90000 });
  await page.waitForTimeout(600); await shot('21_market_welcome');
  await drive(page);
  const look = async (name, x, z, yaw, pitch = -.05) => { await page.evaluate(([x, z, yaw, pitch]) => { const m = window.__mb; Object.assign(m.P, { x, z, yaw, pitch }); }, [x, z, yaw, pitch]); await page.waitForTimeout(700); await shot(name); };
  await look('22_gate', -36, 2.2, -Math.PI / 2);
  await look('23_plaza', -24, 2, -Math.PI / 2 + .25);
  await look('24_owen', -11, -5.0, 0, -.1);
  await look('25_ivy', 3, -5.0, 0, -.12);
  await look('26_fountain', -9, 9, -2.3, -.02);
  await look('27_nina', -12, 4.6, Math.PI, -.08);
  await look('28_cafe_out', 13, 1, -2.55, 0);
  await look('29_cafe_in', 19.4, 11.2, -2.3, -.05);
  // ---- chơi 4 chủ đề ----
  const topic = async (npc, dx, dz) => { await go(npc, dx, dz); return drive(page, 600); };
  console.log('money learn', await topic('owen', 0, 2.4));
  await page.waitForTimeout(300); await shot('30_money_quest');
  for (const id of ['ben', 'mia', 'ford']) { await go(id, 0, 1.6); if (id === 'ben') { await page.waitForTimeout(300); await shot('31_reply_ben'); } console.log(id, await drive(page)); }
  console.log('fruit learn', await topic('ivy', 0, 2.4));
  for (const id of ['carrots', 'lemons', 'watermelon']) { await go(id, 0, 1.4); console.log(id, await drive(page)); }
  await go('ivy', 0, 2.4); console.log('ivy back', await drive(page));
  console.log('clothes learn', await topic('nina', 0, -2.4));
  await go('ava', 0, -1.4); console.log('ava (wrong kid)', await drive(page));
  await go('lily', -1.6, 0); console.log('lily', await drive(page));
  await go('nina', 0, -2.4); console.log('nina back', await drive(page));
  console.log('cafe learn', await topic('lucas', -2.6, 0));
  await go('joe', 1.2, -1); console.log('joe', await drive(page));
  await go('lucas', -2.6, 0); console.log('lucas', await drive(page));
  await go('joe', 1.2, -1); console.log('joe back', await drive(page));
  await page.waitForTimeout(300); await shot('32_after_topics');
  console.log(JSON.stringify(await page.evaluate(() => { const s = window.__mb.save(); return { topics: Object.fromEntries(Object.entries(s.topics).map(([k, v]) => [k, v.stage + ':' + v.step])), words: Object.keys(s.words).length, lilyAt: [window.__mb.W.npcs.lily.x, window.__mb.W.npcs.lily.z] }; })));
  // khám phá một biển và một vật
  await go('m_menu', 0, -1.6); await page.waitForTimeout(500); await shot('33_menu_card'); await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  await go('m_fountain', 0, 4); await page.evaluate(() => document.querySelector('#modal [data-ok]').click()); await page.waitForTimeout(200);
  // thi
  await go('park', 0, 2); console.log('test', await drive(page, 800));
  console.log(JSON.stringify(await page.evaluate(() => window.__mb.save().tests)));
  await page.evaluate(() => document.getElementById('bMap').click()); await page.waitForTimeout(600); await shot('34_map');
  await page.evaluate(() => document.querySelector('#modal [data-close]').click());
  await page.evaluate(() => document.getElementById('bBook').click()); await page.waitForTimeout(600); await shot('35_book');
  await page.evaluate(() => document.querySelector('#modal [data-close]').click());
  // tải lại: còn ở chợ, Lily vẫn ở quầy Nina
  await page.goto(U); await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  console.log('reload', JSON.stringify(await page.evaluate(() => ({ R: window.__mb.R, lily: [window.__mb.W.npcs.lily.x, window.__mb.W.npcs.lily.z], carrots: window.__mb.W.ias.find(e => e.id === 'carrots').hidden }))));
  // quay về Maple Street bằng xe buýt
  await page.click('#bStart'); await page.waitForTimeout(400);
  await go('gate_bus', 2, 0); await page.evaluate(() => document.querySelector('#dBtns [data-v=street]')?.click());
  await page.waitForFunction(() => window.__mb.R === 'street' && document.getElementById('fade').hidden, null, { timeout: 90000 });
  await page.waitForTimeout(600); await shot('36_back_street');
};
