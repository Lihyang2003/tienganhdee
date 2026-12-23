// Tìm từ (không phải câu) bị trùng giữa các vùng: từ trong bài, EXTRA_WORDS, đồ vật khám phá, từ dọc đường.
// node tools/dev/dupes.mjs  → in các từ trùng và số từ mới (theo thứ tự vùng) của mỗi vùng.
import fs from 'fs';
import { pathToFileURL } from 'url';
const J = f => pathToFileURL('game/js/' + f).href;
const { REGIONS } = await import(J('data_regions.js'));
const { ROAD } = await import(J('data_road.js'));
const roadReg = JSON.parse('{}');
for (const f of fs.readdirSync('tools/reg')) { const r = JSON.parse(fs.readFileSync('tools/reg/' + f, 'utf8')); for (const l of r.road || []) { const m = l.match(/^\s*(\w+):\s*R\('([^']+)'/); if (m) roadReg[m[1]] = m[2]; } }
const norm = s => s.toLowerCase().replace(/[.!?]/g, '').trim();
const isWord = s => s.split(' ').length <= 3 && !/[.?!]$/.test(s);
const owner = new Map(), dupes = [];
const add = (w, where) => { const k = norm(w); if (!owner.has(k)) owner.set(k, where); else if (owner.get(k).split(' ')[0] !== where.split(' ')[0]) dupes.push(`${w}: ${owner.get(k)} ↔ ${where}`); return !owner.has(k) || owner.get(k) === where; };
const roadBy = {};
for (const [k, v] of Object.entries({ ...ROAD, ...Object.fromEntries(Object.entries(roadReg).map(([k, en]) => [k, { en }])) })) {
  const id = /^([a-z]{2})_/.test(k) ? k.slice(0, 2) : 'old'; (roadBy[id] = roadBy[id] || []).push(v.en);
}
const code = {};
for (const R of REGIONS) {
  if (!fs.existsSync(`game/js/data_${R.id}.js`)) continue;
  const d = await import(J(`data_${R.id}.js`)); const before = owner.size;
  const c = Object.values(d.TOPICS)[0].id.match(/^([a-z]{2})_/)?.[1]; if (c) code[c] = R.id;
  for (const t of Object.values(d.TOPICS)) for (const it of t.items) if (isWord(it.en)) add(it.en, `${R.id} ${t.id}`);
  for (const it of d.EXTRA_WORDS || []) add(it.en, `${R.id} extra`);
  for (const it of d.EXPLORE || []) if (it.kind !== 'sign' && isWord(it.en)) add(it.en, `${R.id} explore`);
  for (const w of (c ? roadBy[c] : []) || []) add(w, `${R.id} road`);
  console.log(`${R.n} ${R.id}: ${owner.size - before} từ mới`);
}

console.log(dupes.length ? 'TRÙNG:\n' + dupes.join('\n') : 'không trùng');
