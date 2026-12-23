// Ghép một vùng mới từ tools/reg/<id>.json vào các file chung.
// node tools/dev/merge_region.mjs <id> <số vùng> <tên tiếng Anh>
// Sửa: game/js/main.js (REG), game/js/data_regions.js (built), game/js/data_road.js (từ dọc đường),
// tools/gen_voice.py (VOICES), tools/voice_lines.mjs (REG), tools/dev/botR.mjs (LOOKS). Chạy lại không ghép trùng.
import fs from 'fs';
const [id, n, name] = process.argv.slice(2);
const reg = JSON.parse(fs.readFileSync(`tools/reg/${id}.json`, 'utf8'));
const edit = (f, fn) => { const s = fs.readFileSync(f, 'utf8'), t = fn(s); if (t === s) console.log('unchanged', f); else { fs.writeFileSync(f, t); console.log('ok', f); } };
const once = (s, mark, fn) => s.includes(mark) ? s : fn(s);

edit('game/js/main.js', s => once(s, `import('./data_${id}.js')`, s => s.replace(/(\n  [a-z]+: \{ data: \(\) => import\([^\n]*\n)(\};)/,
  `$1  ${id}: { data: () => import('./data_${id}.js'), world: () => import('./world_${id}.js').then(m => m.${reg.build}), topics: ${JSON.stringify(reg.topics).replace(/"/g, "'").replace(/,/g, ', ')} },\n$2`)));

edit('game/js/data_regions.js', s => s.replace(new RegExp(`(id: '${id}', lv: '[^']+', )(built: (true|false), )?`), `$1built: true, `));

edit('game/js/data_road.js', s => once(s, reg.road[0].trim().split(':')[0] + ':', s => s.replace(/\n\};\s*$/, `\n  // Vùng ${n} · ${name}\n${reg.road.join('\n')}\n};\n`)));

edit('tools/gen_voice.py', s => once(s, `# Vùng ${n} · `, s => {
  const ent = Object.entries(reg.voices).map(([k, [v, r, p]]) => `'${k}': ('${v}', ${r}, ${p})`);
  const lines = []; for (let i = 0; i < ent.length; i += 2) lines.push('    ' + ent.slice(i, i + 2).join(', ') + ',');
  return s.replace(/\r?\n\}\r?\nSLOW =/, `\r\n    # Vùng ${n} · ${name}\r\n${lines.join("\r\n")}\r\n}\r\nSLOW =`);
}));

edit('tools/voice_lines.mjs', s => once(s, `'${id}'`, s => s.replace(/(const REG = \[[^\]]*)\]/, `$1, '${id}']`)));

edit('tools/dev/botR.mjs', s => once(s, `\n  ${id}: [`, s => s.replace(/(const LOOKS = \{[\s\S]*?)\n\};/, `$1\n  ${id}: ${JSON.stringify(reg.looks)},\n};`)));
