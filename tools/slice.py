"""Cắt bộ ảnh lưới thành thẻ vuông, ghép lại thành một tệp lưới webp mỗi bộ (game/img/s/<bộ>.webp, game cắt ô bằng CSS), ghi game/js/atlas.js, và nén ảnh bìa.
Bộ ảnh của các vùng mới khai trong tools/reg/<vùng>.json (khoá sheets).
Chạy: python tools/slice.py  (bỏ qua bộ nào chưa có ảnh)
"""
import os, json, glob
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, OUT = os.path.join(ROOT, 'art'), os.path.join(ROOT, 'game', 'img')
SHEETS = {'portraits': (3, 2, 384), 'family': (4, 3, 320), 'home': (4, 3, 320), 'street': (4, 3, 320),
          'mportraits': (3, 2, 384), 'fruit': (4, 3, 320), 'clothes': (4, 3, 320), 'cafe': (4, 3, 320), 'shop': (4, 3, 320),
          'sportraits': (3, 2, 384), 'school': (4, 3, 320), 'routine': (4, 3, 320), 'subject': (4, 3, 320),
          'pportraits': (3, 2, 384), 'weather': (4, 3, 320), 'hobby': (4, 3, 320), 'body': (4, 3, 320), 'animal': (4, 3, 320), 'road': (4, 3, 320), 'road2': (4, 3, 320),
          'dportraits': (3, 2, 384), 'direction': (4, 3, 320), 'transport': (4, 3, 320), 'place': (4, 3, 320), 'job': (4, 3, 320), 'road3': (4, 3, 320),
          'hportraits': (3, 2, 384), 'trip': (4, 3, 320), 'hotel': (4, 3, 320), 'menu': (4, 3, 320), 'party': (4, 3, 320), 'road4': (4, 3, 320),
          'aportraits': (3, 2, 384), 'checkin': (4, 3, 320), 'flight': (4, 3, 320), 'customs': (4, 3, 320), 'bags': (4, 3, 320), 'road5': (4, 3, 320)}

for f in sorted(glob.glob(os.path.join(ROOT, 'tools', 'reg', '*.json'))):
    SHEETS.update({k: tuple(v) for k, v in json.load(open(f, encoding='utf-8')).get('sheets', {}).items()})
os.makedirs(os.path.join(OUT, 's'), exist_ok=True)
ATLAS = {}

def bbox(im, bg):
    px = im.load(); w, h = im.size; x0, y0, x1, y1 = w, h, -1, -1
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            p = px[x, y]
            if abs(p[0]-bg[0]) + abs(p[1]-bg[1]) + abs(p[2]-bg[2]) > 40:
                x0, y0, x1, y1 = min(x0, x), min(y0, y), max(x1, x), max(y1, y)
    return (x0, y0, x1, y1) if x1 > 0 else (0, 0, w, h)

for name, (cols, rows, size) in SHEETS.items():
    src = os.path.join(A, f'gen_{name}', 'generated.png')
    if not os.path.exists(src): print('skip', name); continue
    im = Image.open(src).convert('RGB'); W, H = im.size; bg = im.getpixel((4, 4))
    atlas = Image.new('RGB', (cols*size, rows*size), bg)
    for r in range(rows):
        for c in range(cols):
            cell = im.crop((c*W//cols, r*H//rows, (c+1)*W//cols, (r+1)*H//rows))
            x0, y0, x1, y1 = bbox(cell, bg)
            cx, cy, s = (x0+x1)/2, (y0+y1)/2, max(x1-x0, y1-y0) * 1.06
            if name.endswith('portraits') or name.endswith('_por'):  # chân dung: lấy phần trên (đầu và vai)
                s = min(cell.size) * .98; cy = min(cy, cell.size[1] - s/2)
            box = (int(cx-s/2), int(cy-s/2), int(cx+s/2), int(cy+s/2))
            sq = Image.new('RGB', (int(s), int(s)), bg); sq.paste(cell, (-box[0], -box[1]))
            atlas.paste(sq.resize((size, size), Image.LANCZOS), (c*size, r*size))
    atlas.save(os.path.join(OUT, 's', f'{name}.webp'), quality=82); ATLAS[name] = [cols, rows]
    print('ok', name)
with open(os.path.join(ROOT, 'game', 'js', 'atlas.js'), 'w', encoding='utf-8') as f:
    f.write('// Tự sinh bởi tools/slice.py: mỗi bộ ảnh là một tệp lưới game/img/s/<bộ>.webp, [số cột, số hàng].\nexport const ATLAS = ' + json.dumps(ATLAS) + ';\n')
k = os.path.join(A, 'gen_keyart', 'generated.png')
if os.path.exists(k):
    Image.open(k).convert('RGB').save(os.path.join(OUT, 'keyart.webp'), quality=78); print('ok keyart')
