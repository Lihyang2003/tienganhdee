// Kiểm tra bảng bật lên: nút đóng (×) và nút chính (Xong/Tiếp) phải luôn thấy khi bảng dài phải cuộn.
// OUT=... node D:/Design/Game/tools/shots.mjs tools/dev/popup.mjs 844 390
import { drive } from './bot.mjs';
export default async (page, shot) => {
  const U = 'http://127.0.0.1:8731/?dev', errs = [];
  page.on('pageerror', e => errs.push('PAGE ' + e.message));
  await page.goto(U);
  await page.evaluate(() => localStorage.setItem('maplebay.v1', JSON.stringify({ v: 2, name: 'Mai', region: 'uni', topics: {}, explore: {}, words: {}, road: {}, tests: {}, pos: {}, opts: { vi: true, music: false }, cur: null })));
  await page.goto(U);
  await page.waitForFunction(() => !document.getElementById('bStart').disabled, null, { timeout: 90000 });
  await page.click('#bStart'); await page.waitForTimeout(800); await drive(page);
  const vis = sel => page.evaluate(sel => { const sh = document.getElementById('sheet'), e = sh.querySelector(sel); if (!e) return 'none'; const a = e.getBoundingClientRect(), b = sh.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1 ? 'visible' : 'hidden'; }, sel);
  const scroll = f => page.evaluate(f => { const sh = document.getElementById('sheet'); sh.scrollTop = (sh.scrollHeight - sh.clientHeight) * f; }, f);
  // 1. thẻ từ dài
  await page.evaluate(() => { window.__mb.L.wordCard({ en: 'come up with', vi: 'nghĩ ra, đưa ra (ý tưởng, giải pháp)', img: 'uni_1:0', note: 'come up with + an idea / a plan / a solution. Đừng nói "come up an idea". Word family: idea → ideal; solution → solve. Ví dụ: She came up with a clever way to cut the cost of printing handouts for every seminar.' }); });
  await page.waitForTimeout(700);
  console.log('card', 'scroll', await page.evaluate(() => { const s = document.getElementById('sheet'); return s.scrollHeight > s.clientHeight; }), 'x', await vis('.x'), 'ok', await vis('[data-ok]')); await shot('card_top');
  await scroll(.5); await page.waitForTimeout(200); console.log('card mid x', await vis('.x'), 'ok', await vis('[data-ok]')); await shot('card_mid');
  await page.evaluate(() => document.querySelector('#sheet [data-ok]')?.click()); await page.waitForTimeout(400);
  // 2. bản đồ dài
  await page.click('#bMap'); await page.waitForTimeout(600); await scroll(.6); await page.waitForTimeout(200);
  console.log('map mid x', await vis('.x')); await shot('map_mid');
  await page.evaluate(() => document.querySelector('#sheet .x').click()); await page.waitForTimeout(300);
  // 3. bài thi: chọn 1 đáp án rồi nút Câu tiếp phải thấy
  await page.evaluate(() => { const m = window.__mb; setTimeout(() => m.L.runTest(m.D.TEST, m.D.META.title), 0); });
  await page.waitForTimeout(900);
  for (let i = 0; i < 3 && !(await page.$('#sheet .opt')); i++) { await page.evaluate(() => document.querySelector('#sheet .btn.pri')?.click()); await page.waitForTimeout(700); }
  await page.evaluate(() => document.querySelector('#sheet .opt')?.click()); await page.waitForTimeout(700);
  console.log('test x', await vis('.x'), 'next', await vis('[data-n]')); await shot('test');
  await page.evaluate(() => document.querySelector('#sheet .x')?.click()); await page.waitForTimeout(400);
  // 4. hộp trả lời dài nhất của vùng
  await page.evaluate(() => { const m = window.__mb; const st = m.D.TOPICS.flatMap(t => t.quest.steps).filter(s => s.type === 'reply').sort((a, b) => (b.line.en.length + b.ok.length) - (a.line.en.length + a.ok.length))[0]; setTimeout(() => m.L.replyStep(st), 0); });
  await page.waitForTimeout(900);
  console.log('reply x', await vis('.x'), 'opts', await page.evaluate(() => [...document.querySelectorAll('#sheet .opt')].map(b => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight; }).join(',')), 'scroll', await page.evaluate(() => { const s = document.getElementById('sheet'); return s.scrollHeight - s.clientHeight; })); await shot('reply');
  console.log('errors', JSON.stringify(errs));
};
