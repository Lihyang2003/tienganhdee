// Giao diện chung: hộp thoại người dân, bảng nổi, thông báo nhỏ.
import { say, stopVoice, sfx } from './audio.js';
import { ATLAS } from './atlas.js';

export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Ảnh thẻ: mỗi bộ là một tệp lưới img/s/<bộ>.webp; 'bộ:ô' được cắt bằng background-size / position.
export const imgStyle = ref => { if (!ref) return null; const [k, i] = String(ref).split(':'), [c, r] = ATLAS[k] || [1, 1], n = +i || 0, x = n % c, y = n / c | 0;
  return { backgroundImage: `url(img/s/${k}.webp)`, backgroundSize: `${c * 100}% ${r * 100}%`, backgroundPosition: `${c > 1 ? x / (c - 1) * 100 : 0}% ${r > 1 ? y / (r - 1) * 100 : 0}%` }; };
export const imgBg = ref => { const o = imgStyle(ref); return o ? `background-image:${o.backgroundImage};background-size:${o.backgroundSize};background-position:${o.backgroundPosition}` : ''; };
export const S = { vi: true, NPCS: {}, name: '' };
export const portraitRef = who => { const n = S.NPCS[who]; return !n || n.portrait === undefined ? '' : typeof n.portrait === 'number' ? `portraits:${n.portrait}` : n.portrait; };
export const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4Zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4Z"/></svg>',
  slow: '<svg viewBox="0 0 24 24"><path d="M12 5a7 7 0 0 0-7 7v3H3v2h18v-2h-2v-3a7 7 0 0 0-7-7Zm-1 3h2v4.6l3 1.8-1 1.7-4-2.4V8Z"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2Z"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6 12 2Z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7L8 5Z"/></svg>',
};

let busy = 0;
export const isBusy = () => busy > 0;
export const hold = () => busy++;
export const release = () => (busy = Math.max(0, busy - 1));

export function toast(text, gold) {
  const t = document.createElement('div'); t.className = 'toast' + (gold ? ' gold' : ''); t.innerHTML = text;
  $('toasts').append(t); setTimeout(() => t.remove(), 2600);
}

// Một câu thoại. o: { hide (ẩn chữ để luyện nghe), buttons:[{t,v,cls}], noAuto }
export function line(l, o = {}) {
  hold();
  const who = l.who || '', npc = S.NPCS[who], por = $('dPor'), ref = portraitRef(who);
  por.className = 'por' + (ref ? '' : ' none'); Object.assign(por.style, imgStyle(ref) || { backgroundImage: '' });
  $('dWho').innerHTML = npc ? `${esc(npc.name)}<small>${esc(npc.role)}</small>` : (who === 'me' ? esc(S.name || 'Bạn') : 'Maple Bay');
  const en = $('dEn'), vi = $('dVi');
  en.textContent = l.en.replace(/\*/g, '…'); en.className = 'en' + (o.hide ? ' hide' : '');
  vi.textContent = l.vi || ''; vi.hidden = !S.vi || !!o.hide;
  $('dlg').hidden = false;
  return new Promise(res => {
    const B = $('dBtns');
    B.innerHTML = `<button class="btn sm" data-a="play">${ICON.play}Nghe</button><button class="btn sm" data-a="slow">${ICON.slow}Chậm</button>` +
      (o.hide ? `<button class="btn sm" data-a="show">${ICON.eye}Hiện chữ</button>` : (!S.vi && l.vi ? `<button class="btn sm" data-a="vi">Nghĩa</button>` : '')) +
      (o.buttons || [{ t: 'Tiếp', v: 'next', cls: 'pri' }]).map((b, i) => `<button class="btn ${b.cls || ''} ${i === 0 ? 'grow' : ''}" data-v="${esc(b.v)}">${esc(b.t)}${b.cls === 'pri' ? ICON.next : ''}</button>`).join('');
    B.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; sfx.click();
      const a = b.dataset.a;
      if (a === 'play') say(l.en, who); else if (a === 'slow') say(l.en, who, true);
      else if (a === 'show') { en.classList.remove('hide'); vi.hidden = !S.vi; b.remove(); }
      else if (a === 'vi') { vi.hidden = false; b.remove(); }
      else { B.onclick = null; stopVoice(); $('dlg').hidden = true; release(); res(b.dataset.v); }
    };
    if (!o.noAuto) say(l.en, who);
  });
}
export async function talk(lines, o) { for (const l of lines) if (l) await line(l, o); }

// Bảng nổi. Trả về phần tử sheet; close() để đóng.
let modalRes = null;
export function modal(html, o = {}) {
  if ($('modal').hidden) hold(); // mở đè lên bảng đang mở thì không giữ thêm
  const m = $('modal'), sh = $('sheet');
  sh.className = 'sheet' + (o.wide ? ' wide' : ''); sh.innerHTML = (o.close === false ? '' : '<button class="x" data-close aria-label="Đóng">×</button>') + html;
  m.hidden = false; sh.scrollTop = 0;
  return sh;
}
export function closeModal() { if ($('modal').hidden) return; $('modal').hidden = true; $('sheet').innerHTML = ''; stopVoice(); release(); const r = modalRes; modalRes = null; r?.(); }
export const onModalClose = fn => (modalRes = fn);
$('modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) { sfx.click(); closeModal(); } });
