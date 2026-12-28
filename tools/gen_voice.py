"""Tạo giọng đọc tiếng Anh cho Maple Bay bằng edge-tts, gộp thành tệp mp3 theo vùng.

Chạy: node tools/voice_lines.mjs > tools/voice_lines.json
      python tools/gen_voice.py
Ra:   game/audio/voice.json  và  game/audio/v_<vùng>.mp3, v_<vùng>_s.mp3 (bản đọc chậm)
Cần:  pip install edge-tts, ffmpeg trên PATH. Mỗi câu gửi lên dịch vụ đọc của Microsoft (chỉ câu tiếng Anh trong bài).
"""
import asyncio, json, os, subprocess, sys, hashlib, array
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', 'voice_cache')
OUT = os.path.join(ROOT, 'game', 'audio')
SR = 24000
GAP = int(SR * .25)

VOICES = {
    '': ('en-US-AvaNeural', -8, 0),
    'rose': ('en-GB-HollieNeural', -12, -14), 'leo': ('en-US-ChristopherNeural', 4, 10),
    'emma': ('en-US-AnaNeural', 0, 0), 'sam': ('en-US-EricNeural', 2, 14),
    'patel': ('en-IN-PrabhatNeural', -6, 0), 'green': ('en-US-MichelleNeural', -4, -2),
    'bell': ('en-AU-WilliamMultilingualNeural', -2, 0), 'lopez': ('en-US-AriaNeural', 0, 2),
    'jones': ('en-GB-OliverNeural', -12, -12), 'anna': ('en-GB-HollieNeural', 0, 8),
    'ben': ('en-US-AnaNeural', 2, -22),
    # Vùng 2 · Sunny Market
    'owen': ('en-US-RogerNeural', -6, -8), 'ivy': ('en-AU-NatashaNeural', 0, 4),
    'nina': ('en-US-JennyNeural', 2, 2), 'lucas': ('en-CA-LiamNeural', 2, 2),
    'park': ('en-US-EmmaNeural', -4, -2), 'joe': ('en-US-BrianNeural', -14, -14),
    'mia': ('en-IE-EmilyNeural', 0, 2), 'ford': ('en-US-SteffanNeural', -6, -6),
    'lily': ('en-US-AnaNeural', 0, 6), 'ellie': ('en-NZ-MollyNeural', 4, 18),
    'ava': ('en-US-AnaNeural', 2, -6),
    # Vùng 3 · Oak School
    'brown': ('en-US-AndrewNeural', -4, -4), 'hall': ('en-ZA-LeahNeural', -8, -6),
    'tom': ('en-NZ-MitchellNeural', 6, 8), 'silva': ('en-CA-ClaraNeural', 2, 2),
    'adams': ('en-US-GuyNeural', -8, -10), 'lucy': ('en-SG-LunaNeural', 2, 10),
    'kai': ('en-PH-JamesNeural', 6, 18), 'zoe': ('en-US-AnaNeural', 4, 8),
    'max': ('en-ZA-LukeNeural', 6, 16), 'nora': ('en-NZ-MollyNeural', 2, 12),
    'grey': ('en-IE-ConnorNeural', -10, -10),
    # Vùng 4 · Riverside Park
    'june': ('en-KE-AsiliaNeural', -4, 0), 'rob': ('en-NG-AbeoNeural', 0, -4),
    'amy': ('en-PH-RosaNeural', 0, 4), 'finn': ('en-GB-OliverNeural', -14, -18),
    'willow': ('en-IN-NeerjaNeural', -6, -6), 'ned': ('en-SG-WayneNeural', 8, 20),
    'jack': ('en-HK-SamNeural', -4, -6), 'rita': ('en-US-EmmaNeural', 4, 4),
    'sue': ('en-NG-EzinneNeural', -14, -6), 'lee': ('en-TZ-ElimuNeural', -10, -12),
    'pia': ('en-US-AnaNeural', 4, 14), 'dan': ('en-KE-ChilembaNeural', -4, -4),
    # Vùng 5 · Downtown
    'kim': ('en-GB-SoniaNeural', -2, 0), 'ray': ('en-GB-RyanNeural', -8, -8),
    'grace': ('en-GB-LibbyNeural', 0, 2), 'leon': ('en-US-ChristopherNeural', -4, -6),
    'hart': ('en-GB-ThomasNeural', -8, -10), 'otto': ('en-ZA-LukeNeural', 0, -4),
    'bea': ('en-AU-NatashaNeural', 2, 4), 'tony': ('en-US-SteffanNeural', 2, -10),
    'nell': ('en-ZA-LeahNeural', 2, 6), 'lin': ('en-HK-YanNeural', -6, -4),
    'jim': ('en-US-EricNeural', 0, -4), 'moore': ('en-US-MichelleNeural', -2, -6),
    'pete': ('en-IN-PrabhatNeural', -2, -8), 'sol': ('en-PH-JamesNeural', 0, 0),
    # Vùng 6 · Harbor Beach
    'marina': ('en-PH-RosaNeural', 2, 6), 'basil': ('en-IN-PrabhatNeural', -4, -6),
    'rosa': ('en-AU-NatashaNeural', -4, -6), 'poppy': ('en-US-AriaNeural', 4, 6),
    'reed': ('en-NG-AbeoNeural', -10, -12), 'dot': ('en-GB-SoniaNeural', -14, 8),
    'mo': ('en-KE-ChilembaNeural', 2, 2), 'hana': ('en-SG-LunaNeural', 0, 4),
    'gus': ('en-US-GuyNeural', -6, -14), 'cleo': ('en-US-JennyNeural', 2, 0),
    'raj': ('en-IN-PrabhatNeural', 4, 6), 'tess': ('en-GB-LibbyNeural', 2, 8),
    'eli': ('en-US-AnaNeural', 6, 10), 'viv': ('en-ZA-LeahNeural', 4, 2),
    'cora': ('en-CA-ClaraNeural', 0, -2),
    # Vùng 7 · Maple Bay Airport
    'sofia': ('en-US-JennyNeural', 4, 4), 'alma': ('en-GB-SoniaNeural', 4, -4),
    'grant': ('en-US-AndrewNeural', -10, -14), 'mabel': ('en-GB-LibbyNeural', -8, -10),
    'iris': ('en-IN-NeerjaNeural', 2, 2), 'wren': ('en-AU-WilliamMultilingualNeural', -6, 6),
    'luis': ('en-US-BrianNeural', 0, -6), 'ito': ('en-HK-YanNeural', -10, 6),
    'koa': ('en-NZ-MitchellNeural', 0, -4), 'omar': ('en-KE-ChilembaNeural', -6, -10),
    'paco': ('en-US-RogerNeural', -10, -4), 'bo': ('en-TZ-ElimuNeural', 2, 4),
    'skye': ('en-US-EmmaNeural', 6, 8), 'wes': ('en-ZA-LukeNeural', -8, -12),
    # Vùng 8 · Green Cross Clinic
    'cl_okafor': ('en-NG-AbeoNeural', -4, -8), 'cl_penny': ('en-PH-RosaNeural', 4, 8),
    'cl_farid': ('en-IN-PrabhatNeural', 0, -2), 'cl_tamsin': ('en-GB-LibbyNeural', 4, -2),
    'cl_vogel': ('en-GB-SoniaNeural', -8, -6), 'cl_marco': ('en-US-ChristopherNeural', 0, 2),
    'cl_hugo': ('en-GB-ThomasNeural', -12, -14), 'cl_daisy': ('en-AU-NatashaNeural', 6, 8),
    'cl_nadia': ('en-ZA-LeahNeural', 0, -2), 'cl_sato': ('en-HK-SamNeural', -8, -10),
    'cl_lola': ('en-US-AriaNeural', -2, -4), 'cl_otis': ('en-CA-LiamNeural', -2, -4),
    'cl_mina': ('en-SG-LunaNeural', -4, -2), 'cl_ray': ('en-IE-ConnorNeural', -4, -6),
    'cl_sam': ('en-US-BrianNeural', -6, -2),
    # Vùng 9 · Central Station
    'st_nadia': ('en-GB-SoniaNeural', 6, 2), 'st_frank': ('en-GB-RyanNeural', -6, -12),
    'st_mei': ('en-SG-LunaNeural', 4, 6), 'st_walt': ('en-US-GuyNeural', -14, -16),
    'st_okafor': ('en-NG-EzinneNeural', -6, -4), 'st_hugo': ('en-US-BrianNeural', 6, 2),
    'st_lena': ('en-GB-LibbyNeural', 4, 4), 'st_dev': ('en-IN-PrabhatNeural', 6, 10),
    'st_greta': ('en-GB-HollieNeural', -10, -6), 'st_yusuf': ('en-US-AndrewNeural', -2, -2),
    'st_kenji': ('en-HK-SamNeural', 0, -2), 'st_cass': ('en-AU-NatashaNeural', 6, 6),
    'st_pablo': ('en-US-SteffanNeural', -4, -2), 'st_flora': ('en-ZA-LeahNeural', 0, 2),
    # Vùng 10 · Office Tower
    'of_dana': ('en-PH-RosaNeural', -2, -2), 'of_hugo': ('en-NG-AbeoNeural', 4, 6),
    'of_nadia': ('en-GB-SoniaNeural', -6, -10), 'of_lars': ('en-GB-RyanNeural', -4, -6),
    'of_ruth': ('en-NG-EzinneNeural', -8, -8), 'of_minh': ('en-SG-WayneNeural', 2, 4),
    'of_kenji': ('en-HK-SamNeural', 0, -2), 'of_lola': ('en-US-AriaNeural', 6, 10),
    'of_raj': ('en-IN-PrabhatNeural', 2, -2), 'of_wade': ('en-US-GuyNeural', -4, -6),
    'of_tess': ('en-NZ-MollyNeural', -4, -4), 'of_omari': ('en-KE-ChilembaNeural', 2, 2),
    'of_greta': ('en-ZA-LeahNeural', -12, -12),
    # Vùng 11 · Pine Mountain Camp
    'ca_hazel': ('en-CA-ClaraNeural', 6, 8), 'ca_bruno': ('en-US-BrianNeural', -4, -10),
    'ca_amara': ('en-NG-EzinneNeural', 2, 4), 'ca_mae': ('en-GB-LibbyNeural', -4, -4),
    'ca_oren': ('en-GB-ThomasNeural', -12, -16), 'ca_theo': ('en-SG-WayneNeural', 6, 16),
    'ca_greta': ('en-AU-NatashaNeural', -10, -10), 'ca_walt': ('en-US-RogerNeural', -14, -10),
    'ca_rosa': ('en-US-AriaNeural', 2, -2), 'ca_dev': ('en-IN-PrabhatNeural', 2, -4),
    'ca_lily': ('en-GB-SoniaNeural', 2, 6), 'ca_jun': ('en-HK-SamNeural', 0, 2),
    'ca_nico': ('en-AU-WilliamMultilingualNeural', 2, -4), 'ca_ivy': ('en-GB-MaisieNeural', 0, 0),
    # Vùng 12 · Bayview University
    'un_okafor': ('en-NG-AbeoNeural', -8, -10), 'un_lena': ('en-GB-SoniaNeural', 6, 6),
    'un_ravi': ('en-IN-PrabhatNeural', 2, 2), 'un_chen': ('en-HK-YanNeural', 0, 0),
    'un_harper': ('en-GB-LibbyNeural', -10, -8), 'un_milo': ('en-US-BrianNeural', 4, 2),
    'un_sara': ('en-CA-ClaraNeural', 4, 6), 'un_jake': ('en-AU-WilliamMultilingualNeural', 2, -2),
    'un_amara': ('en-KE-AsiliaNeural', 2, 4), 'un_hiro': ('en-SG-WayneNeural', 0, -2),
    'un_nadia': ('en-ZA-LeahNeural', -2, 4), 'un_pilar': ('en-US-AriaNeural', -2, -2),
    'un_abbott': ('en-GB-ThomasNeural', -10, -16), 'un_theo': ('en-NZ-MitchellNeural', 2, 4),
    # Vùng 13 · Radio Maple
    'ra_dana': ('en-NG-EzinneNeural', 0, 2), 'ra_milo': ('en-PH-JamesNeural', 4, -6),
    'ra_gemma': ('en-GB-SoniaNeural', 8, 6), 'ra_priya': ('en-IN-NeerjaNeural', 4, 6),
    'ra_kwame': ('en-NG-AbeoNeural', -4, -16), 'ra_ernie': ('en-GB-RyanNeural', -12, -16),
    'ra_lena': ('en-AU-NatashaNeural', 6, 0), 'ra_ollie': ('en-NZ-MitchellNeural', 4, -2),
    'ra_tess': ('en-CA-ClaraNeural', 4, 4), 'ra_bea': ('en-ZA-LeahNeural', 0, -2),
    'ra_hugo': ('en-US-GuyNeural', -2, -6), 'ra_june': ('en-SG-LunaNeural', -2, 0),
    'ra_sid': ('en-US-RogerNeural', 0, -10), 'ra_kai': ('en-HK-SamNeural', 6, 10),
    # Vùng 14 · Lighthouse Museum
    'mu_agnes': ('en-GB-SoniaNeural', -10, -10), 'mu_rafael': ('en-US-AndrewNeural', 2, 0),
    'mu_kofi': ('en-NG-AbeoNeural', -14, -16), 'mu_lani': ('en-PH-RosaNeural', 4, 2),
    'mu_lund': ('en-GB-ThomasNeural', -6, -12), 'mu_hana': ('en-SG-LunaNeural', -2, 0),
    'mu_ollie': ('en-GB-RyanNeural', -4, -6), 'mu_theo': ('en-US-ChristopherNeural', 4, 4),
    'mu_rosa': ('en-AU-NatashaNeural', -10, -10), 'mu_dara': ('en-HK-YanNeural', 0, 2),
    'mu_pierre': ('en-CA-LiamNeural', -4, -6), 'mu_finch': ('en-KE-ChilembaNeural', -2, -8),
    'mu_maya': ('en-ZA-LeahNeural', 0, 0),
    # Vùng 15 · Tech Valley
    'te_adaeze': ('en-NG-EzinneNeural', 2, 4), 'te_mina': ('en-US-JennyNeural', 4, 6),
    'te_arjun': ('en-IN-PrabhatNeural', 0, 4), 'te_ingrid': ('en-GB-SoniaNeural', -6, -4),
    'te_mateo': ('en-US-GuyNeural', -10, -8), 'te_linh': ('en-SG-LunaNeural', 0, 6),
    'te_felix': ('en-CA-LiamNeural', 6, 6), 'te_dolores': ('en-GB-HollieNeural', -14, -10),
    'te_jonah': ('en-NZ-MitchellNeural', 8, 14), 'te_zara': ('en-KE-AsiliaNeural', 2, 2),
    'te_omid': ('en-US-BrianNeural', -4, -6), 'te_desmond': ('en-NG-AbeoNeural', -2, -2),
    'te_kofi': ('en-TZ-ElimuNeural', -6, -8), 'te_yuki': ('en-HK-YanNeural', 2, 4),
}
SLOW = -30  # đọc chậm: giảm thêm


def pct(v): return f'{v:+d}%'
def hz(v): return f'{v:+d}Hz'


async def synth(sem, text, who, slow, path):
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return
    v, r, p = VOICES.get(who, VOICES[''])
    if slow:
        r += SLOW
    async with sem:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, v, rate=pct(r), pitch=hz(p)).save(path + '.part')
                os.replace(path + '.part', path)
                return
            except Exception as e:
                if attempt == 3:
                    print('FAIL', who, text, e, file=sys.stderr)
                await asyncio.sleep(1.5 * (attempt + 1))


def pcm(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = array.array('h'); a.frombytes(raw)
    # cắt khoảng lặng đầu và cuối, chừa 40 ms
    th, pad = 350, int(SR * .04)
    i = 0
    while i < len(a) and abs(a[i]) < th: i += 1
    j = len(a) - 1
    while j > i and abs(a[j]) < th: j -= 1
    return a[max(0, i - pad): min(len(a), j + pad)]


def pack(clips, name, kbps):
    buf = array.array('h', [0] * GAP)
    pos = {}
    for key, path in clips:
        a = pcm(path)
        pos[key] = (round(len(buf) / SR, 3), round(len(a) / SR, 3))
        buf.extend(a); buf.extend([0] * GAP)
    rawp = os.path.join(CACHE, name + '.raw')
    with open(rawp, 'wb') as f: f.write(buf.tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', rawp, '-codec:a', 'libmp3lame', '-b:a', f'{kbps}k', os.path.join(OUT, name + '.mp3')], check=True)
    os.remove(rawp)
    return pos


async def main():
    lines = json.load(open(os.path.join(ROOT, 'tools', 'voice_lines.json'), encoding='utf-8'))
    os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    sem = asyncio.Semaphore(6)
    jobs = []
    for ln in lines:
        v = VOICES.get(ln['who'], VOICES[''])
        for slow in (False, True):
            h = hashlib.md5(f"{v}|{slow}|{ln['text']}".encode()).hexdigest()[:16]
            ln['s' if slow else 'n'] = os.path.join(CACHE, h + '.mp3')
            jobs.append(synth(sem, ln['text'], ln['who'], slow, ln['s' if slow else 'n']))
    print('tts jobs', len(jobs))
    await asyncio.gather(*jobs)
    files, reg, clips = [], {}, {}
    for R in sorted({ln['region'] for ln in lines}):
        group = [ln for ln in lines if ln['region'] == R and os.path.exists(ln['n']) and os.path.exists(ln['s'])]
        fn, fs = len(files), len(files) + 1
        files += [f'v_{R}.mp3', f'v_{R}_s.mp3']
        reg[R] = [fn]
        pn = pack([(ln['key'], ln['n']) for ln in group], f'v_{R}', 40)
        ps = pack([(ln['key'], ln['s']) for ln in group], f'v_{R}_s', 32)
        for ln in group:  # một câu có thể nằm trong gói của nhiều vùng
            clips.setdefault(ln['key'], []).append([fn, *pn[ln['key']], fs, *ps[ln['key']]])
        print(R, len(group), 'clips')
    json.dump({'f': files, 'reg': reg, 'c': clips}, open(os.path.join(OUT, 'voice.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for f in files: print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')


asyncio.run(main())
