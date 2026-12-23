// Bot chơi trọn chủ đề Chào hỏi + thử thi (dùng giao diện thật, chọn đáp án đầu tiên).
export const drive = async (page, maxSteps = 400) => {
  for (let i = 0; i < maxSteps; i++) {
    const did = await page.evaluate(() => {
      const vis = el => el && !el.hidden && el.offsetParent !== null;
      const dlg = document.getElementById('dlg');
      if (!dlg.hidden) { const b = dlg.querySelector('[data-v]'); b.click(); return 'dlg'; }
      const m = document.getElementById('modal'); if (m.hidden) return null;
      const q = s => [...m.querySelectorAll(s)].find(vis);
      let b;
      if ((b = q('[data-n]'))) { b.click(); return 'next'; }
      if ((b = q('.bank .tile'))) { b.click(); return 'tile'; }
      if ((b = [...m.querySelectorAll('.opt')].find(o => !o.classList.contains('no') && !o.classList.contains('ok')))) { b.click(); return 'opt'; }
      if ((b = q('[data-self]'))) { b.click(); return 'self'; }
      if ((b = q('[data-m]')) && !b.classList.contains('rec')) { b.click(); return 'mic'; }
      if ((b = q('[data-ok]'))) { b.click(); return 'ok'; }
      return 'wait';
    });
    if (did === null) return i;
    await page.waitForTimeout(did === 'mic' ? 1500 : 120);
  }
  return -1;
};
export default async (page, shot) => {
  await page.goto('http://127.0.0.1:8731/?dev'); await page.evaluate(() => localStorage.clear()); await page.goto('http://127.0.0.1:8731/?dev');
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 60000 });
  await page.fill('#pName', 'Mai'); await page.click('#bStart'); await page.waitForTimeout(300); await drive(page);
  const go = async (id, dx = 0, dz = 2.2) => { await page.evaluate(([id, dx, dz]) => { const m = window.__mb, e = m.W.ias.find(e => e.id === id); m.P.x = e.x + dx; m.P.z = e.z + dz; m.P.face(e.x, e.z); setTimeout(() => m.interact(e), 0); }, [id, dx, dz]); await page.waitForTimeout(400); };
  await go('rose', 0, 2);
  // xem thẻ thứ 2 và câu luyện tập đầu
  for (let k = 0; k < 4; k++) { await page.evaluate(() => { const d = document.getElementById('dlg'); if (!d.hidden) d.querySelector('[data-v]').click(); }); await page.waitForTimeout(250); }
  for (let k = 0; k < 15; k++) { await page.evaluate(() => document.querySelector('#modal [data-n]')?.click()); await page.waitForTimeout(120); }
  await page.waitForTimeout(600); await shot('10_practice');
  console.log('steps', await drive(page));
  await page.waitForTimeout(300); await shot('11_quest');
  for (const id of ['bell', 'lopez', 'jones']) {
    await go(id, 0, id === 'jones' ? 2.4 : (id === 'bell' ? 1.8 : 0)); if (id === 'lopez') await page.evaluate(() => { const m = window.__mb; m.P.x -= 0; });
    await page.waitForTimeout(500);
    if (id === 'bell') await shot('12_reply');
    console.log(id, await drive(page));
  }
  await go('rose', 0, 2); console.log('rose done', await drive(page));
  console.log(JSON.stringify(await page.evaluate(() => { const s = window.__mb.save(); return { topics: s.topics, words: Object.keys(s.words).length }; })));
  await page.waitForTimeout(400); await shot('13_after');
  // xong cả 4 chủ đề giả lập rồi thi
  await page.evaluate(() => { const m = window.__mb; for (const t of ['intro', 'family', 'home']) Object.assign(m.TS(t), { stage: 'done' }); m.refresh(); });
  await go('green', 0, 2.2);
  for (let k = 0; k < 3; k++) { await page.evaluate(() => { const d = document.getElementById('dlg'); if (!d.hidden) d.querySelector('[data-v]').click(); }); await page.waitForTimeout(250); }
  await page.waitForTimeout(600); await shot('14_test');
  for (let k = 0; k < 4; k++) { await page.evaluate(() => { const o = document.querySelector('#modal .opt'); o?.click(); document.querySelector('#modal [data-n]')?.click(); }); await page.waitForTimeout(250); }
  await page.waitForTimeout(400); await shot('15_test_read');
  console.log('test', await drive(page));
  console.log(JSON.stringify(await page.evaluate(() => window.__mb.save().tests)));
  await page.evaluate(() => document.getElementById('bMap').click()); await page.waitForTimeout(500); await shot('16_map');
  await page.evaluate(() => document.querySelector('#modal [data-close]').click()); await page.evaluate(() => document.getElementById('bBook').click()); await page.waitForTimeout(500); await shot('17_book');
};
