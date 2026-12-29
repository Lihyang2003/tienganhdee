// Bài học: thẻ từ (nghe, đọc, nói), luyện tập, câu trả lời trong nhiệm vụ, thi thử, ôn tập, trò chuyện với Claude.
import { say, sfx, listen, speech, bestGrade, words, stopVoice } from './audio.js';
import { $, esc, shuffle, imgBg, portraitRef, S, ICON, modal, closeModal, onModalClose, toast } from './ui.js';

const PASS = .7;
// mở bảng bài học. c.view(html) đổi nội dung, c.done(v) đóng, c.end xong khi đóng (null nếu người chơi bấm ×),
// c.wait(p) chờ p nhưng thoát ngay nếu bảng bị đóng.
function open(headHtml) {
  const sh = modal(`${headHtml || ''}<div id="lx"></div>`), c = { alive: true };
  c.end = new Promise(res => {
    c.done = v => { if (!c.alive) return; c.alive = false; onModalClose(null); closeModal(); res(v); };
    onModalClose(() => { c.alive = false; stopVoice(); res(null); });
  });
  c.wait = p => Promise.race([p, c.end.then(() => null)]);
  c.view = h => { const lx = sh.querySelector('#lx'); lx.innerHTML = h; sh.scrollTop = 0; return lx; };
  return c;
}
const head = (who, title, sub) => `<div class="hd">${portraitRef(who) ? `<div class="por" style="${imgBg(portraitRef(who))}"></div>` : ''}<div><h2>${esc(title)}</h2><p>${esc(sub || '')}</p></div></div>`;
const dots = (n, i, res = []) => `<div class="dots">${Array.from({ length: n }, (_, k) => `<i class="${res[k] === true ? 'ok' : res[k] === false ? 'no' : k <= i ? 'on' : ''}"></i>`).join('')}</div>`;
const isSent = t => /[.?!]$/.test(t) || t.split(' ').length > 3;
const fill = t => t.replace(/\*/g, S.name && /^[a-z]+$/i.test(S.name) ? S.name : 'Mai');

// ---------- khối nói: bấm mic, nói, chấm từng từ ----------
export function speakBlock(el, target, o = {}) {
  el.innerHTML = speech.ok && !speech.denied
    ? `<div class="row" style="justify-content:${o.center ? 'center' : 'flex-start'}"><button class="btn mic" data-m>${ICON.mic}${esc(o.label || 'Bấm rồi nói')}</button></div><div class="live"></div><div class="marks"></div><div class="said"></div>`
    : `<div class="note">Trình duyệt này không chấm được giọng nói. Hãy đọc to theo mẫu, rồi bấm “Mình đã nói”. Mở game bằng Chrome, Edge hoặc Safari để được chấm.</div><div class="row" style="justify-content:${o.center ? 'center' : 'flex-start'}"><button class="btn mic" data-self>${ICON.mic}Mình đã nói</button></div>`;
  const live = el.querySelector('.live'), mk = el.querySelector('.marks'), sd = el.querySelector('.said');
  el.querySelector('[data-self]')?.addEventListener('click', () => { sfx.click(); o.onResult?.(null); });
  const b = el.querySelector('[data-m]');
  b?.addEventListener('click', async () => {
    if (b.classList.contains('rec')) return;
    b.classList.add('rec'); b.lastChild.textContent = 'Đang nghe…'; live.textContent = ''; mk.innerHTML = ''; sd.textContent = '';
    const r = await listen(t => (live.textContent = t));
    b.classList.remove('rec'); b.lastChild.textContent = o.label || 'Nói lại';
    if (r.error && !r.alts.length) {
      live.textContent = r.error === 'not-allowed' || r.error === 'unavailable' ? 'Chưa dùng được micro ở đây.' : 'Chưa nghe rõ, bạn nói lại nhé.';
      if (speech.denied) speakBlock(el, target, o);
      return;
    }
    const g = bestGrade(target, r.alts); live.textContent = '';
    mk.innerHTML = g.marks.map(m => `<span class="${m.ok ? '' : 'no'}">${esc(m.w)}</span>`).join('');
    sd.textContent = `Máy nghe được: “${g.said}” · ${Math.round(g.score * 100)}%`;
    g.score >= PASS ? sfx.ok() : sfx.bad();
    o.onResult?.(g);
  });
  return el;
}

// ---------- thẻ từ ----------
export function clockSvg(t) {
  const [h, m] = t.split(':').map(Number), ma = m * 6, ha = (h % 12) * 30 + m * .5;
  const ticks = Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="9" x2="50" y2="${i % 3 ? 14 : 18}" transform="rotate(${i * 30} 50 50)" stroke="#1e2a32" stroke-width="${i % 3 ? 2 : 4}" stroke-linecap="round"/>`).join('');
  return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fffdf6" stroke="#0f4c5c" stroke-width="6"/>${ticks}<line x1="50" y1="50" x2="50" y2="28" stroke="#1e2a32" stroke-width="6.5" stroke-linecap="round" transform="rotate(${ha} 50 50)"/><line x1="50" y1="50" x2="50" y2="15" stroke="#e8743b" stroke-width="4" stroke-linecap="round" transform="rotate(${ma} 50 50)"/><circle cx="50" cy="50" r="4.5" fill="#1e2a32"/></svg>`;
}
function cardHtml(it) {
  const pic = it.clock ? `<div class="pic clock">${clockSvg(it.clock)}</div>` : it.img ? `<div class="pic" style="${imgBg(it.img)}"></div>` : it.sw ? `<div class="pic sw" style="background:${it.sw}"></div>` : '';
  return `<div class="card ${pic ? '' : 'noimg'}">${pic}<div>
    <div class="word">${esc(fill(it.en))}</div><div class="mean">${esc(it.vi)}</div>${it.note ? `<div class="note">${esc(it.note)}</div>` : ''}
    <div class="row"><button class="btn" data-p>${ICON.play}Nghe</button><button class="btn" data-s>${ICON.slow}Chậm</button></div>
    <div class="sp"></div></div></div>`;
}
function wireCard(root, it, onSpoke) {
  const t = fill(it.en);
  root.querySelector('[data-p]').onclick = () => say(t, it.who || '');
  root.querySelector('[data-s]').onclick = () => say(t, it.who || '', true);
  speakBlock(root.querySelector('.sp'), it.en, { onResult: onSpoke, center: !it.img && !it.sw && !it.clock });
  say(t, it.who || '');
}
// thẻ ngữ pháp: G = {title, vi, rule, ex:[{en,vi}], quiz:[{q,a,bad,vi}]}
export function grammarHtml(G) {
  return `<div class="gram"><div class="qk">NGỮ PHÁP</div><h3>${esc(G.title)}</h3><p>${esc(G.vi)}</p>${G.rule ? `<div class="rule">${G.rule.split(' · ').map(r => `<span>${esc(r)}</span>`).join('')}</div>` : ''}<div class="gx">${G.ex.map((e, i) => `<button class="gxr" data-x="${i}">${ICON.play}<span><b>${esc(e.en)}</b><span>${esc(e.vi)}</span></span></button>`).join('')}</div></div>`;
}
export function wireGrammar(root, G) { root.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { sfx.click(); say(G.ex[+b.dataset.x].en); }); }
export async function grammarCard(G, sub) {
  const c = open(`<div class="hd"><div><h2>${esc(sub || 'Ngữ pháp')}</h2><p>Bấm vào câu ví dụ để nghe</p></div></div>`);
  const v = c.view(grammarHtml(G) + '<div class="row"><button class="btn pri grow" data-ok>Xong</button></div>');
  wireGrammar(v, G); v.querySelector('[data-ok]').onclick = () => { sfx.click(); c.done(true); };
  return c.end;
}
export async function wordCard(it, sub) {
  const c = open(`<div class="hd"><div><h2>${esc(sub || 'Từ mới')}</h2><p>Nghe, đọc và nói theo</p></div></div>`);
  const v = c.view(cardHtml(it) + '<div class="row"><button class="btn pri grow" data-ok>Xong</button></div>');
  wireCard(v, it); v.querySelector('[data-ok]').onclick = () => { sfx.click(); c.done(true); };
  return c.end;
}

// ---------- học thẻ của một chủ đề ----------
export async function learn(T) {
  const G = T.grammar, N = T.items.length + (G ? 1 : 0);
  const c = open(head(T.npc, `${T.vi} · ${T.en}`, `Học ${T.items.length} từ và câu${G ? ' · 1 điểm ngữ pháp' : ''} · nghe, đọc, nói`));
  for (let i = 0; i < N && c.alive; i++) {
    const it = T.items[i], last = i === N - 1;
    await c.wait(new Promise(res => {
      const nav = `<div class="row"><button class="btn" data-b ${i ? '' : 'disabled'}>Lùi</button><button class="btn pri grow" data-n>${last ? 'Luyện tập' : 'Tiếp'}${ICON.next}</button></div>`;
      const v = c.view(dots(N, i) + (it ? cardHtml(it) : grammarHtml(G)) + nav);
      it ? wireCard(v, it) : wireGrammar(v, G);
      v.querySelector('[data-n]').onclick = () => { sfx.click(); res(); };
      v.querySelector('[data-b]').onclick = () => { sfx.click(); i -= 2; res(); };
    }));
  }
  if (!c.alive) return null;
  return practice(T, c);
}

// ---------- luyện tập (8 câu trộn nghe, đọc, nói) ----------
function makeQs(T) {
  const its = T.items, W = its.filter(i => !isSent(i.en)), Sn = its.filter(i => isSent(i.en));
  const pick = (arr, n, not = []) => shuffle(arr.filter(x => !not.includes(x))).slice(0, n);
  const distract = (it, key, pool = its) => shuffle(pool.filter(x => x !== it && x[key] !== it[key])).slice(0, 3).map(x => x[key]);
  const qs = [];
  for (const it of pick(its, 2)) qs.push({ k: 'listen', it, ask: 'Nghe và chọn nghĩa đúng', opts: [it.vi, ...distract(it, 'vi')] });
  const imgs = its.filter(i => i.img);
  if (imgs.length >= 4) { const it = pick(imgs, 1)[0]; qs.push({ k: 'pic', it, ask: 'Nghe và chọn tranh đúng', opts: [it.img, ...shuffle(imgs.filter(x => x !== it)).slice(0, 3).map(x => x.img)] }); }
  else { const it = pick(its, 1)[0]; qs.push({ k: 'listen-en', it, ask: 'Nghe và chọn câu bạn nghe được', opts: [it.en, ...distract(it, 'en')] }); }
  { const it = pick(W.length >= 4 ? W : its, 1)[0]; qs.push({ k: 'read', it, ask: 'Đọc và chọn nghĩa đúng', opts: [it.vi, ...distract(it, 'vi')] }); }
  { const it = pick(its, 1)[0]; qs.push({ k: 'read-vi', it, ask: 'Chọn câu tiếng Anh đúng nghĩa', opts: [it.en, ...distract(it, 'en')] }); }
  const nW = s => s.en.split(' ').length, fitS = Sn.filter(s => nW(s) >= 3 && nW(s) <= 14), longS = fitS.length ? fitS : Sn.filter(s => nW(s) >= 3); // xếp chữ: tránh câu quá dài
  if (longS.length) { const it = pick(longS, 1)[0]; qs.push({ k: 'order', it, ask: 'Xếp lại thành câu đúng' }); }
  if (T.pairs?.length) { const p = pick(T.pairs, 1)[0]; const others = shuffle(T.pairs.filter(x => x !== p).map(x => x.a)).slice(0, 2); const extra = shuffle(its.filter(x => isSent(x.en) && x.en !== p.a && !others.includes(x.en))).slice(0, 3 - others.length).map(x => x.en); qs.push({ k: 'reply', p, who: T.npc, ask: 'Nghe câu hỏi và chọn câu trả lời', opts: [p.a, ...others, ...extra] }); }
  if (T.grammar?.quiz?.length) { const g = pick(T.grammar.quiz, 1)[0]; qs.push({ k: 'gram', g, ask: 'Chọn từ đúng cho chỗ trống', opts: [g.a, ...g.bad] }); }
  { const it = T.speakFree ? T.speakFree : pick(Sn.length ? Sn : its, 1)[0]; qs.push({ k: 'speak', it, ask: 'Nói câu này thật rõ' }); }
  return qs;
}
export async function practice(T, c) {
  c = c || open(head(T.npc, `${T.vi} · Luyện tập`, ''));
  const qs = makeQs(T), res = [];
  for (let i = 0; i < qs.length && c.alive; i++) res.push(await c.wait(ask(c, qs[i], dots(qs.length, i, res))));
  if (!c.alive) return null;
  const score = res.filter(Boolean).length, stars = score >= qs.length - 1 ? 3 : score >= qs.length * .6 ? 2 : 1;
  sfx.star();
  await c.wait(new Promise(r => {
    const v = c.view(`<div class="res"><div class="stars">${[1, 2, 3].map(k => ICON.star.replace('<svg', `<svg class="${k <= stars ? 'on' : ''}" style="animation-delay:${k * .15}s"`)).join('')}</div><h2>${score}/${qs.length} câu đúng</h2><p>${stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Tốt lắm! Ôn thêm trong Sổ từ nhé.' : 'Cố lên! Bạn có thể học lại bất cứ lúc nào.'} Các từ đã vào Sổ từ.</p><div class="row" style="justify-content:center"><button class="btn pri" data-n>Làm nhiệm vụ${ICON.next}</button></div></div>`);
    v.querySelector('[data-n]').onclick = () => { sfx.click(); r(); };
  }));
  if (!c.alive) return null;
  c.done({ score, total: qs.length, stars });
  return { score, total: qs.length, stars };
}

// một câu hỏi; trả về true/false
function ask(c, q, top = '') {
  return new Promise(res => {
    const it = q.it || (q.g && { en: q.g.q.replace('___', q.g.a), vi: q.g.vi }), audio = () => q.k === 'reply' ? say(q.p.q, q.who) : say(fill(it.en), it.who || '');
    let body = '', kind = { listen: 'NGHE', pic: 'NGHE', 'listen-en': 'NGHE', read: 'ĐỌC', 'read-vi': 'ĐỌC', order: 'ĐỌC', reply: 'NGHE · HỘI THOẠI', speak: 'NÓI', gram: 'NGỮ PHÁP' }[q.k];
    const lis = ['listen', 'pic', 'listen-en', 'reply'].includes(q.k);
    if (lis) body = `<div class="row" style="margin:0 0 14px"><button class="btn teal" data-p>${ICON.play}Nghe lại</button><button class="btn" data-s>${ICON.slow}Chậm</button></div>`;
    if (q.k === 'read') body = `<div class="qt"><span class="en">${esc(it.en)}</span></div>`;
    if (q.k === 'read-vi') body = `<div class="qt">${esc(it.vi)}</div>`;
    if (q.k === 'gram') body = `<div class="qt"><span class="en">${esc(q.g.q).replace('___', '<u class="gap">&nbsp;?&nbsp;</u>')}</span>${esc(q.g.vi)}</div>`;
    let optsHtml = '';
    if (q.opts) {
      const o = shuffle(q.opts.map((t, i) => ({ t, ok: i === 0 })));
      q._o = o;
      optsHtml = q.k === 'pic' ? `<div class="opts pics">${o.map((x, i) => `<button class="opt img" data-i="${i}"><div class="pic" style="${imgBg(x.t)}"></div></button>`).join('')}</div>`
        : `<div class="opts">${o.map((x, i) => `<button class="opt" data-i="${i}">${esc(x.t)}</button>`).join('')}</div>`;
    }
    const v = c.view(`${top}<div class="qk">${kind}</div><div class="qt">${esc(q.ask)}</div>${body}${optsHtml}<div class="ordr"></div><div class="spk"></div><div class="fb"></div><div class="row"><button class="btn pri grow" data-n hidden>Tiếp${ICON.next}</button></div>`);
    const fb = v.querySelector('.fb'), nx = v.querySelector('[data-n]');
    let result = null;
    const finish = (ok, msg) => { result = ok; ok ? sfx.ok() : sfx.bad(); fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = msg; nx.hidden = false; };
    nx.onclick = () => { sfx.click(); res(result); };
    v.querySelector('[data-p]')?.addEventListener('click', audio);
    v.querySelector('[data-s]')?.addEventListener('click', () => q.k === 'reply' ? say(q.p.q, q.who, true) : say(fill(it.en), '', true));
    if (lis) setTimeout(audio, 250);
    v.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (result !== null) return;
      const x = q._o[+b.dataset.i]; b.classList.add(x.ok ? 'ok' : 'no');
      v.querySelectorAll('.opt').forEach((bb, i) => q._o[i].ok && bb.classList.add('ok'));
      const en = q.k === 'reply' ? `“${q.p.q}” → “${q.p.a}”` : `“${fill(it.en)}” = ${it.vi}`;
      finish(x.ok, (x.ok ? 'Đúng rồi! ' : 'Chưa đúng. ') + esc(en));
      if (q.k === 'reply') say(q.p.a); else if (!lis) say(fill(it.en));
    });
    if (q.k === 'order') orderTask(v.querySelector('.ordr'), it.en, ok => finish(ok, (ok ? 'Đúng rồi! ' : 'Câu đúng: ') + esc(it.en) + ' · ' + esc(it.vi)));
    if (q.k === 'speak') {
      const sp = v.querySelector('.spk');
      sp.innerHTML = `<div class="qt"><span class="en">${esc(fill(it.en).replace(/\*/g, '…'))}</span>${esc(it.vi)}</div><div class="row" style="margin-bottom:8px"><button class="btn" data-pp>${ICON.play}Nghe mẫu</button></div><div class="sb"></div>`;
      sp.querySelector('[data-pp]').onclick = () => say(fill(it.en.replace('*', S.name || 'Mai')));
      speakBlock(sp.querySelector('.sb'), it.en, { onResult: g => { if (!g) return finish(true, 'Đã luyện nói. Mở bằng Chrome/Safari để được chấm điểm.'); if (g.score >= PASS) finish(true, 'Phát âm rõ ràng!'); else if (result === null) { fb.className = 'fb no'; fb.textContent = 'Từ màu đỏ máy chưa nghe ra. Nghe mẫu rồi nói lại nhé.'; nx.hidden = false; nx.onclick = () => { sfx.click(); res(false); }; nx.lastChild.textContent = 'Bỏ qua'; } } });
    }
  });
}
// xếp chữ thành câu
function orderTask(el, sentence, onDone) {
  const toks = sentence.split(' '); let bank = shuffle(toks.map((t, i) => ({ t, i }))); if (bank.map(x => x.t).join(' ') === sentence) bank.reverse();
  const ans = [];
  const draw = () => {
    el.innerHTML = `<div class="tiles">${ans.map((x, k) => `<button class="tile" data-a="${k}">${esc(x.t)}</button>`).join('')}</div><div class="tiles bank">${bank.map((x, k) => `<button class="tile" data-b="${k}">${esc(x.t)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { sfx.pop(); ans.push(bank.splice(+b.dataset.b, 1)[0]); draw(); if (!bank.length) onDone(ans.map(x => x.t).join(' ') === sentence); });
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (!bank.length) return; sfx.click(); bank.push(ans.splice(+b.dataset.a, 1)[0]); draw(); });
  };
  draw();
}

// ---------- trả lời người dân trong nhiệm vụ (chọn hoặc nói) ----------
export async function replyStep(st) {
  const c = open(head(st.line.who, S.NPCS[st.line.who]?.name || '', 'Trả lời bằng tiếng Anh'));
  return new Promise(res => {
    const opts = shuffle([st.ok, ...st.bad]);
    const v = c.view(`<div class="qt${st.line.en.length > 70 ? ' long' : ''}"><span class="en">${esc(st.line.en)}</span>${S.vi ? esc(st.line.vi) : ''}</div>
      <div class="row qrow"><button class="btn sm" data-p>${ICON.play}Nghe lại</button><span class="qk">CHỌN CÂU TRẢ LỜI · HOẶC BẤM MIC VÀ NÓI</span></div><div class="opts${opts.some(o => o.length > 60) ? ' long' : ''}" style="margin-top:8px">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div class="sb" style="margin-top:12px"></div><div class="fb"></div>`);
    v.querySelector('[data-p]').onclick = () => say(st.line.en, st.line.who);
    const fb = v.querySelector('.fb');
    const judge = (o, bySpeech) => {
      const ok = o === st.ok; ok ? sfx.ok() : sfx.bad();
      v.querySelectorAll('.opt').forEach((b, i) => opts[i] === o && b.classList.add(ok ? 'ok' : 'no'));
      fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? (bySpeech ? 'Nói hay lắm! ' : 'Đúng rồi! ') + st.ok : 'Câu này chưa hợp. Thử câu khác nhé.';
      if (ok) { say(st.ok); setTimeout(() => { c.done(true); res(true); }, 1300); }
    };
    v.querySelectorAll('.opt').forEach((b, i) => b.onclick = () => judge(opts[i]));
    speakBlock(v.querySelector('.sb'), st.ok, { label: 'Nói câu trả lời', onResult: g => { if (!g) { fb.className = 'fb ok'; fb.textContent = 'Giờ hãy chọn câu bạn vừa nói.'; return; } const best = opts.map(o => ({ o, s: bestGrade(o, [g.said]).score })).sort((a, b) => b.s - a.s)[0]; if (best.s >= .6) judge(best.o, true); else { fb.className = 'fb no'; fb.textContent = 'Máy chưa nghe ra câu nào. Nói lại hoặc chọn câu nhé.'; } } });
    say(st.line.en, st.line.who);
    c.end.then(v => v === null && res(false));
  });
}

// ---------- thi thử cuối vùng ----------
export async function runTest(TEST, title = 'Thi thử') {
  const c = open(head(TEST.npc, title, `${TEST.qs.length} câu · nghe, đọc, nói · đạt ${TEST.pass}/${TEST.qs.length}`));
  const res = [];
  for (let i = 0; i < TEST.qs.length && c.alive; i++) res.push(await c.wait(testQ(c, TEST.qs[i], dots(TEST.qs.length, i, res))));
  if (!c.alive) return null;
  const score = res.filter(Boolean).length, passed = score >= TEST.pass;
  passed ? sfx.chime() : sfx.bad();
  await c.wait(new Promise(r => {
    const v = c.view(`<div class="res"><div class="stars">${[1, 2, 3].map(k => ICON.star.replace('<svg', `<svg class="${passed && (k === 1 || score >= 8 + k - 2) ? 'on' : ''}"`)).join('')}</div><h2>${score}/${TEST.qs.length} · ${passed ? 'ĐỖ' : 'Chưa đỗ'}</h2><p>Nghe ${res.slice(0, 4).filter(Boolean).length}/4 · Đọc ${res.slice(4, 7).filter(Boolean).length}/3 · Nói ${res.slice(7).filter(Boolean).length}/3</p><div class="row" style="justify-content:center"><button class="btn pri" data-n>Xong</button></div></div>`);
    v.querySelector('[data-n]').onclick = () => { sfx.click(); r(); };
  }));
  c.done(true);
  return { score, passed };
}
function testQ(c, q, top) {
  return new Promise(res => {
    const play = async (slow) => { for (const a of q.audio || []) await say(a.en, a.who, slow); };
    let body = '';
    if (q.k === 'listen') body = `<div class="row" style="margin-bottom:14px"><button class="btn teal" data-p>${ICON.play}Nghe lại</button><button class="btn" data-s>${ICON.slow}Chậm</button></div>`;
    if (q.k === 'read') body = `<div class="reading">${esc(q.text)}</div><div class="row" style="margin-bottom:12px"><button class="btn sm" data-tv>Xem nghĩa</button></div><div class="note tv" hidden>${esc(q.textVi)}</div>`;
    const speakable = q.k === 'speak' && speech.ok && !speech.denied;
    if (q.k === 'speak' && q.ask) body = `<div class="row" style="margin-bottom:10px"><button class="btn teal" data-q>${ICON.play}Nghe câu hỏi</button></div>${q.hintImg ? `<div class="pic" style="width:120px;${imgBg(q.hintImg)};margin-bottom:10px"></div>` : ''}`;
    if (q.k === 'speak' && !q.ask) body = `<div class="qt"><span class="en">${esc(q.say.replace('*', '___'))}</span></div>`;
    const o = q.opts ? shuffle(q.opts.map((t, i) => ({ t, ok: i === 0 }))) : null;
    const v = c.view(`${top}<div class="qk">${{ listen: 'NGHE', read: 'ĐỌC', speak: 'NÓI' }[q.k]}</div><div class="qt">${esc(q.vi)}</div>${body}
      ${o ? `<div class="opts">${o.map((x, i) => `<button class="opt" data-i="${i}">${esc(x.t)}</button>`).join('')}</div>` : ''}<div class="spk"></div><div class="fb"></div><div class="row"><button class="btn pri grow" data-n hidden>Câu tiếp${ICON.next}</button></div>`);
    const fb = v.querySelector('.fb'), nx = v.querySelector('[data-n]'); let result = null;
    const finish = ok => { result = ok; ok ? sfx.ok() : sfx.bad(); fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? 'Đúng rồi!' : 'Chưa đúng.'; if (q.audio) fb.textContent += ' Bạn vừa nghe: ' + q.audio.map(a => a.en).join(' / '); nx.hidden = false; };
    nx.onclick = () => { sfx.click(); res(result); };
    v.querySelector('[data-p]')?.addEventListener('click', () => play());
    v.querySelector('[data-s]')?.addEventListener('click', () => play(true));
    v.querySelector('[data-tv]')?.addEventListener('click', e => { v.querySelector('.tv').hidden = false; e.target.remove(); });
    v.querySelector('[data-q]')?.addEventListener('click', () => say(q.ask.en, q.ask.who));
    if (q.k === 'listen') setTimeout(play, 300);
    if (q.ask) setTimeout(() => say(q.ask.en, q.ask.who), 300);
    v.querySelectorAll('.opt').forEach(b => b.onclick = () => { if (result !== null) return; const x = o[+b.dataset.i]; v.querySelectorAll('.opt').forEach((bb, i) => o[i].ok ? bb.classList.add('ok') : bb === b && bb.classList.add('no')); finish(x.ok); });
    if (q.k === 'speak') {
      const sp = v.querySelector('.spk');
      if (speakable) speakBlock(sp, q.say, { label: 'Bấm rồi nói', onResult: g => { if (result !== null || !g) return; if (g.score >= PASS) finish(true); else { fb.className = 'fb no'; fb.textContent = 'Chưa đạt, bạn còn được nói lại hoặc bấm “Bỏ qua”.'; nx.hidden = false; nx.lastChild.textContent = 'Bỏ qua'; nx.onclick = () => res(false); } } });
      else { sp.innerHTML = '<div class="note">Máy này không chấm được giọng nói, nên câu nói đổi thành câu xếp chữ.</div><div class="o"></div>'; orderTask(sp.querySelector('.o'), fill(q.say), ok => finish(ok)); }
    }
  });
}

// ---------- ôn tập từ trong sổ ----------
export async function review(list) {
  if (list.length < 4) { toast('Học thêm vài từ rồi ôn nhé'); return null; }
  const c = open('<div class="hd"><div><h2>Ôn tập nhanh</h2><p>8 câu từ Sổ từ, ưu tiên từ hay sai</p></div></div>');
  const pool = shuffle(list).sort((a, b) => (a.box || 0) - (b.box || 0)).slice(0, 8), res = [];
  for (let i = 0; i < pool.length && c.alive; i++) {
    const it = pool[i], k = ['listen', 'read', 'read-vi', 'listen'][i % 4];
    const key = k === 'read-vi' ? 'en' : 'vi';
    const q = { k, it, ask: k === 'read-vi' ? 'Chọn tiếng Anh đúng nghĩa' : k === 'read' ? 'Đọc và chọn nghĩa' : 'Nghe và chọn nghĩa', opts: [it[key], ...shuffle(list.filter(x => x[key] !== it[key])).slice(0, 3).map(x => x[key])] };
    const ok = await c.wait(ask(c, q, dots(pool.length, i, res))); if (!c.alive) break; res.push(ok);
    it.box = ok ? Math.min(5, (it.box || 0) + 1) : 0;
  }
  if (!c.alive) return null;
  c.done(true); toast(`Ôn xong: ${res.filter(Boolean).length}/${pool.length} đúng`, true);
  return res;
}

// ---------- trò chuyện tự do với người dân (Claude trả lời) ----------
// Độ khó câu trả lời của Claude theo cấp độ vùng
const LEVEL_RULE = {
  A1: 'use only very simple A1 English, 1 or 2 short sentences.',
  A2: 'use clear A2 English, 2 or 3 sentences of 8 to 15 words, everyday words, simple linking words (because, so, when, but).',
  B1: 'use natural B1 English, 2 to 4 sentences, richer vocabulary and B1 structures (relative clauses, present perfect, conditionals, linking words like although, however, as a result); give a reason or opinion, not just facts.',
  'B1+': 'use natural upper-B1 English close to B2, 3 or 4 sentences, precise vocabulary and collocations, varied structures (passive, perfect forms, conditionals, reported speech, although / whereas / as a result); give an opinion with a reason and an example.',
};
export async function freeTalk(FT) {
  const sample = await Promise.race([window.claude?.use?.('sample') ?? null, new Promise(r => setTimeout(() => r(null), 6000))]).catch(() => null);
  const who = S.NPCS[FT.npc], nm = FT.name || who?.name || 'Friend';
  const c = open(head(FT.npc, 'Trò chuyện tự do', `Nói hoặc gõ tiếng Anh. ${who?.vi || nm} trả lời và sửa lỗi giúp bạn.`));
  const hist = [{ who: 'npc', en: FT.open.en, vi: FT.open.vi }];
  const v = c.view(`<div class="chat"></div><div class="sb"></div><div class="inrow"><input id="ftIn" placeholder="Gõ câu tiếng Anh…" autocomplete="off"><button class="btn pri" data-send>Gửi</button></div>${sample ? '' : '<div class="note">Phần trò chuyện tự do cần mở game trên claude.ai và cho phép hỏi Claude. Ở đây bạn vẫn luyện nói và gõ được, nhưng ${esc(who?.vi || nm)} không trả lời.</div>'}`);
  const box = v.querySelector('.chat'), inp = v.querySelector('#ftIn');
  const draw = () => { box.innerHTML = hist.map(m => `<div class="msg ${m.who === 'me' ? 'me' : ''}">${esc(m.en)}${m.vi && m.who !== 'me' ? `<div class="v">${esc(m.vi)}</div>` : ''}${m.fix ? `<div class="fix">Nói tự nhiên hơn: “${esc(m.fix)}”${m.tip ? ' · ' + esc(m.tip) : ''}</div>` : ''}</div>`).join(''); box.scrollTop = 1e6; };
  draw(); say(FT.open.en, FT.npc);
  let turns = 0, wait = false;
  const send = async text => {
    text = text.trim(); if (!text || wait) return; inp.value = '';
    hist.push({ who: 'me', en: text }); draw();
    if (!sample) return;
    if (++turns > 8) { hist.push({ who: 'npc', en: 'It was lovely to talk with you. See you later!', vi: 'Nói chuyện với cháu vui lắm. Hẹn gặp lại!' }); draw(); return; }
    wait = true; hist.push({ who: 'npc', en: '…', vi: '' }); draw();
    const convo = hist.slice(0, -1).map(m => `${m.who === 'me' ? 'Learner' : nm}: ${m.en}`).join('\n');
    const prompt = `${FT.persona}\nReply to the learner's last message as ${nm}. Rules: ${LEVEL_RULE[FT.lv] || LEVEL_RULE.A1} Then ask one follow-up question about the learner (${FT.follow || 'name, country, age, family, home'}). Be warm. If the learner's last message has a grammar or word mistake, give a corrected natural version in fix_en, else fix_en is "". tip_vi is a very short Vietnamese explanation of the fix, else "". reply_vi is a natural Vietnamese translation of reply_en.\nConversation:\n${convo}\nAnswer only with JSON: {"reply_en": string, "reply_vi": string, "fix_en": string, "tip_vi": string}`;
    try {
      const r = await sample.json(prompt, { modelTier: 'default' });
      hist.pop(); const me = hist[hist.length - 1];
      if (r.fix_en && words(r.fix_en).join(' ') !== words(me.en).join(' ')) { me.fix = r.fix_en; me.tip = r.tip_vi; }
      hist.push({ who: 'npc', en: String(r.reply_en || ''), vi: String(r.reply_vi || '') }); draw(); say(String(r.reply_en || ''));
    } catch (e) {
      hist.pop(); hist.push({ who: 'npc', en: 'Sorry, I did not hear you.', vi: e?.code === 'rate_limited' ? 'Claude đang bận, thử lại sau ít phút.' : 'Chưa hỏi được Claude lúc này.' }); draw();
    }
    wait = false;
  };
  v.querySelector('[data-send]').onclick = () => send(inp.value);
  inp.onkeydown = e => { if (e.key === 'Enter') send(inp.value); };
  speakBlock(v.querySelector('.sb'), 'hello', { label: 'Bấm rồi nói', onResult: g => g && g.said && send(g.said) });
  const sbm = v.querySelector('.sb .marks'); if (sbm) sbm.style.display = 'none';
  v.querySelector('.sb .said') && (v.querySelector('.sb .said').style.display = 'none');
  return c.end;
}
