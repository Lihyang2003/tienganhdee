// Gom mọi câu tiếng Anh game có thể đọc to, kèm người nói và vùng. In ra JSON.
// Chạy: node tools/voice_lines.mjs > tools/voice_lines.json
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const D = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..', 'game', 'js');
const REG = ['street', 'market', 'school', 'park', 'downtown', 'harbor', 'airport', 'clinic', 'station', 'office', 'camp', 'uni', 'radio', 'museum', 'tech'];
const { ROAD } = await import(pathToFileURL(path.join(D, 'data_road.js')).href);
import fs from 'node:fs';
const out = new Map();
const norm = t => String(t).replace(/\s+/g, ' ').trim();
function add(text, who, region) {
  if (!text || text.includes('*')) return;
  const k = norm(text), key = (who || '') + '|' + k;
  if (!out.has(region + '#' + key)) out.set(region + '#' + key, { key, text: k, who: who || '', region });
}
for (const R of REG) {
  const M = await import(pathToFileURL(path.join(D, `data_${R}.js`)).href);
  const L = l => l && add(l.en, l.who, R);
  for (const T of M.TOPICS) {
    T.intro.forEach(L);
    for (const it of T.items) add(it.en, '', R);
    for (const p of T.pairs) { add(p.q, T.npc, R); add(p.a, '', R); }
    for (const s of T.quest.steps) { L(s.line); L(s.end); if (s.ok) { add(s.ok, '', R); s.bad.forEach(b => add(b, '', R)); } }
    L(T.quest.done); L(T.quest.start);
    if (T.grammar) { T.grammar.ex.forEach(e => add(e.en, '', R)); T.grammar.quiz.forEach(q => add(q.q.replace('___', q.a), '', R)); }
  }
  for (const e of M.EXPLORE) add(e.en, '', R);
  M.TEST.intro.forEach(L);
  for (const q of M.TEST.qs) { (q.audio || []).forEach(L); L(q.ask); if (q.say) add(q.say, '', R); if (q.en) q.opts.forEach(o => add(o, '', R)); if (q.k === 'read' && q.text) add(q.text.replace(/\n/g, '. '), '', R); }
  L(M.TEST.pass_line); L(M.TEST.fail_line); L(M.FREE_TALK.open);
  Object.values(M.AMBIENT).forEach(L); M.EXTRA_WORDS.forEach(w => add(w.en, '', R));
  if (R === 'street') add('My name is Mai. I\'m from Vietnam.', '', R);
  add(`The bus leaves after you pass the test at ${M.META.testPlaceEn}.`, '', R);
  add('This part of town is coming soon!', '', R);
  // từ dọc đường: chỉ những chỗ lấp lánh có trong bản đồ vùng này
  const sp = (fs.readFileSync(path.join(D, `world_${R}.js`), 'utf8').match(/W\.spots = \[(.*)\]\.map/) || [])[1] || '';
  for (const [, id] of sp.matchAll(/\['(\w+)'/g)) { const w = ROAD[id]; if (w) { add(w.en, '', R); if (w.ex) add(w.ex, '', R); } }
}
process.stdout.write(JSON.stringify([...out.values()], null, 1));
