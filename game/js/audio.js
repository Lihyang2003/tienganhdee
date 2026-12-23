// Âm thanh: giọng đọc thu sẵn (edge-tts, gộp theo vùng), dự phòng giọng máy, hiệu ứng, nhạc nền,
// nhận dạng giọng nói tiếng Anh và chấm câu nói.
let AC = null, master = null, musicGain = null, VJ = null;
const BUF = {};
export const A = { music: true, sfx: true };

export function ctx() {
  if (!AC) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    AC = new C(); master = AC.createGain(); master.gain.value = 1; master.connect(AC.destination);
  }
  if (AC.state === 'suspended') AC.resume().catch(() => {});
  return AC;
}
// nạp giọng của một vùng (mỗi vùng 2 tệp: thường và chậm); vùng đã nạp thì bỏ qua
export async function loadVoice(region, onProgress) {
  if (!VJ) { try { VJ = await (await fetch('audio/voice.json')).json(); } catch { VJ = null; onProgress?.(1); return; } }
  if (!ctx()) { onProgress?.(1); return; }
  const r = VJ.reg?.[region], idx = (r ? [r[0], r[0] + 1] : VJ.f.map((_, i) => i)).filter(i => VJ.f[i] && !BUF[i]);
  let done = 0; if (!idx.length) onProgress?.(1);
  await Promise.all(idx.map(async i => {
    try { const ab = await (await fetch('audio/' + VJ.f[i])).arrayBuffer(); BUF[i] = await new Promise((r, j) => AC.decodeAudioData(ab, r, j)); } catch { }
    onProgress?.(++done / idx.length);
  }));
}
const norm = t => String(t).replace(/\s+/g, ' ').trim();
function clip(text, who) {
  if (!VJ) return null; const k = norm(text);
  const v = VJ.c[(who || '') + '|' + k] || VJ.c['|' + k] || Object.entries(VJ.c).find(([key]) => key.endsWith('|' + k))?.[1];
  if (!v) return null;
  return Array.isArray(v[0]) ? (v.find(e => BUF[e[0]]) || v[0]) : v;
}
let cur = null;
export function stopVoice() { try { cur?.stop(); } catch { } cur = null; try { speechSynthesis.cancel(); } catch { } }
// đọc một câu; trả về promise xong khi đọc hết
export function say(text, who = '', slow = false) {
  stopVoice(); if (!text) return Promise.resolve();
  const c = clip(text, who), a = ctx();
  if (c && a) {
    const [fn, s, d, fs, ss, sd] = c, b = BUF[slow ? fs : fn];
    if (b) return new Promise(res => {
      const src = a.createBufferSource(); src.buffer = b; src.connect(master); src.onended = () => { if (cur === src) cur = null; res(); };
      src.start(0, slow ? ss : s, slow ? sd : d); cur = src;
    });
  }
  return tts(text, slow);
}
function tts(text, slow) {
  return new Promise(res => {
    try {
      const u = new SpeechSynthesisUtterance(text.replace(/\*/g, '…')); u.lang = 'en-US'; u.rate = slow ? .62 : .92;
      const v = speechSynthesis.getVoices().find(v => /en[-_]US/i.test(v.lang)); if (v) u.voice = v;
      u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 9000);
    } catch { res(); }
  });
}
export const hasVoice = (text, who) => !!clip(text, who);

// ---------- hiệu ứng ----------
function tone(f, t0, dur, type = 'sine', vol = .15, slide) {
  const a = ctx(); if (!a || !A.sfx) return;
  const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur);
  g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + .012); g.gain.exponentialRampToValueAtTime(.0008, a.currentTime + t0 + dur);
  o.connect(g); g.connect(master); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + .05);
}
export const sfx = {
  click: () => tone(880, 0, .07, 'triangle', .08),
  pop: () => tone(520, 0, .12, 'sine', .14, 980),
  ok: () => { tone(660, 0, .14, 'triangle', .13); tone(990, .1, .22, 'triangle', .13); },
  bad: () => { tone(220, 0, .22, 'square', .05, 160); },
  chime: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .09, .5, 'sine', .1)),
  star: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .07, .35, 'triangle', .08)),
  meow: () => { tone(700, 0, .32, 'sawtooth', .04, 520); tone(900, .02, .25, 'sine', .05, 600); },
  rec: () => tone(1200, 0, .08, 'sine', .1),
};

// ---------- nhạc nền nhẹ (tự tạo, lặp) ----------
let musicTimer = 0;
export function music(on) {
  A.music = on; const a = ctx(); if (!a) return;
  if (!musicGain) { musicGain = a.createGain(); musicGain.gain.value = 0; musicGain.connect(master); }
  musicGain.gain.setTargetAtTime(on ? .05 : 0, a.currentTime, .6);
  if (on && !musicTimer) loop();
}
const CH = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
const MEL = [523.3, 587.3, 659.3, 784, 880, 1046.5];
function loop() {
  const a = AC; let bar = 0;
  const play = () => {
    if (!A.music) { musicTimer = 0; return; }
    const t = a.currentTime + .05, ch = CH[bar % 4];
    ch.forEach(f => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f / 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .8); g.gain.linearRampToValueAtTime(0, t + 3.9); o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + 4); });
    for (let i = 0; i < 8; i++) if (Math.random() < .55) {
      const f = MEL[(bar * 3 + i * 2 + (Math.random() * 3 | 0)) % MEL.length], st = t + i * .5;
      const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(.32, st + .01); g.gain.exponentialRampToValueAtTime(.001, st + .9); o.connect(g); g.connect(musicGain); o.start(st); o.stop(st + 1);
    }
    bar++; musicTimer = setTimeout(play, 4000);
  };
  play();
}

// ---------- nhận dạng giọng nói ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const speech = { ok: !!SR, denied: false };
export function listen(onPartial) {
  return new Promise(res => {
    if (!SR || speech.denied) return res({ error: 'unavailable', alts: [] });
    stopVoice();
    let r; try { r = new SR(); } catch { return res({ error: 'unavailable', alts: [] }); }
    r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 4; r.continuous = false;
    let alts = [], done = false;
    const fin = (e) => { if (done) return; done = true; clearTimeout(to); try { r.stop(); } catch { } res({ alts, error: e }); };
    r.onresult = ev => {
      const res0 = ev.results[ev.results.length - 1];
      alts = Array.from(res0).map(x => x.transcript);
      onPartial?.(Array.from(ev.results).map(x => x[0].transcript).join(' '));
      if (res0.isFinal) { alts = Array.from(ev.results).length > 1 ? [Array.from(ev.results).map(x => x[0].transcript).join(' '), ...alts] : alts; }
    };
    r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') speech.denied = true; fin(e.error); };
    r.onend = () => fin(alts.length ? null : 'no-speech');
    const to = setTimeout(() => fin(alts.length ? null : 'timeout'), 9000);
    try { r.start(); sfx.rec(); } catch { fin('unavailable'); }
  });
}

// ---------- chấm câu nói ----------
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numWords = n => n < 20 ? NUM[n] : n < 100 ? TENS[n / 10 | 0] + (n % 10 ? ' ' + NUM[n % 10] : '') : n < 1000 ? NUM[n / 100 | 0] + ' hundred' + (n % 100 ? ' ' + numWords(n % 100) : '') : String(n);
const CONTR = { "i'm": 'i am', "it's": 'it is', "what's": 'what is', "don't": 'do not', "you're": 'you are', "he's": 'he is', "she's": 'she is', "that's": 'that is', "there's": 'there is', "i'd": 'i would', "let's": 'let us', "can't": 'cannot', "isn't": 'is not', "we're": 'we are', "they're": 'they are', 'mom': 'mother', 'dad': 'father', 'grandma': 'grandmother', 'grandpa': 'grandfather', 'ok': 'okay', 'hey': 'hi', "i'll": 'i will', "here's": 'here is', "they'll": 'they will' };
export function words(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`]/g, "'").replace(/\b(\d{1,2}):(\d\d)\b/g, (_, h, m) => m === '00' ? `${h} o'clock` : m === '30' ? `half past ${h}` : m === '15' ? `quarter past ${h}` : m === '45' ? `quarter to ${+h % 12 + 1}` : `${h} ${+m}`).replace(/\bp\.\s?e\b\.?/g, 'pe').replace(/\$\s?(\d+)/g, '$1 dollars').replace(/(\d+)\s?%/g, '$1 percent').replace(/[^a-z0-9'*\s-]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(Boolean)
    .flatMap(w => (CONTR[w] || (/^\d+$/.test(w) && numWords(+w)) || w.replace(/'/g, '')).split(' '));
}
// trả về { score 0..1, marks: [{w, ok}] } theo câu mẫu; '*' khớp 1–3 từ bất kỳ
export function grade(target, said) {
  const T = words(target), S = words(said), n = T.length, m = S.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    if (T[i] === '*') { let best = dp[i + 1][j]; for (let k = 1; k <= 3 && j + k <= m; k++) best = Math.max(best, 1 + dp[i + 1][j + k]); dp[i][j] = best; }
    else dp[i][j] = T[i] === S[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
  }
  const marks = []; let i = 0, j = 0;
  while (i < n) {
    if (T[i] === '*') { let k = 0; for (let q = 1; q <= 3 && j + q <= m; q++) if (dp[i][j] === 1 + dp[i + 1][j + q]) { k = q; break; } marks.push({ w: k ? S.slice(j, j + k).join(' ') : '…', ok: !!k }); j += k; i++; continue; }
    if (j < m && T[i] === S[j]) { marks.push({ w: T[i], ok: true }); i++; j++; }
    else if (j < m && dp[i][j + 1] >= dp[i + 1][j]) j++;
    else { marks.push({ w: T[i], ok: false }); i++; }
  }
  return { score: n ? marks.filter(x => x.ok).length / n : 0, marks };
}
export function bestGrade(target, alts) {
  return (alts || []).map(a => ({ ...grade(target, a), said: a })).sort((a, b) => b.score - a.score)[0] || { score: 0, marks: words(target).map(w => ({ w, ok: false })), said: '' };
}
