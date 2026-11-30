"""Step 2 photo on /plus ("Send your list"): sets an Awraquna WhatsApp order chat onto the phone screen of a real photo.

Base photo: Pexels 9898393 (free licence), https://images.pexels.com/photos/9898393/pexels-photo-9898393.jpeg?w=2700
Usage: python3 scripts/compose-step-whatsapp.py <base.jpg> <out.jpg> (base downloaded at w=2700), then crop (735, 0, 1915, 885) into
public/images/plus/steps/send-whatsapp.jpg. Order lines follow the site WhatsApp message format (CartView.tsx).
"""
import sys, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

base_path, out_path = sys.argv[1], sys.argv[2]
base = Image.open(base_path).convert('RGB')
W, H = base.size
s = W / 1800  # geometry below was measured on the 1800px-wide photo; scale for larger downloads
S_ = lambda v: int(round(v * s))

# ---- screen geometry in the photo (measured): quad for the chat area above the keyboard ----
TL, TR, BR, BL = (S_(638), 0), (S_(1127), 0), (S_(1127), S_(475)), (S_(655), S_(475))
SCREEN_W_PT = 390.0
K = 3                                   # render scale
px_per_pt = (TR[0] - TL[0]) / SCREEN_W_PT * K
CW, CH = int((TR[0] - TL[0]) * K), int((BL[1] - TL[1]) * K)
pt = lambda v: int(round(v * px_per_pt))

SF = '/System/Library/Fonts/SFNS.ttf'
def font(size, weight='Regular'):
    f = ImageFont.truetype(SF, pt(size))
    try: f.set_variation_by_name(weight)
    except Exception: pass
    return f

canvas = Image.new('RGB', (CW, CH), '#EFEAE2')     # WhatsApp chat wallpaper
d = ImageDraw.Draw(canvas)

# subtle doodle-like speckle on the wallpaper
rnd = random.Random(7)
for _ in range(900):
    x, y = rnd.randrange(CW), rnd.randrange(CH)
    r = rnd.choice([pt(1.2), pt(1.8), pt(2.4)])
    d.ellipse((x - r, y - r, x + r, y + r), outline='#E4DDD3', width=max(1, pt(.5)))

# ---- input bar (sits directly above the real keyboard) ----
bar_h = 41.0
bar_top = CH - pt(bar_h)
d.rectangle((0, bar_top, CW, CH), fill='#F6F6F6')
d.line((0, bar_top, CW, bar_top), fill='#DCDCDC', width=max(1, pt(.5)))
cy = bar_top + pt(bar_h / 2)
# "+"
d.line((pt(14), cy, pt(28), cy), fill='#3A3A3C', width=pt(2))
d.line((pt(21), cy - pt(7), pt(21), cy + pt(7)), fill='#3A3A3C', width=pt(2))
# text field
d.rounded_rectangle((pt(40), cy - pt(16), pt(300), cy + pt(16)), radius=pt(16), fill='#FFFFFF', outline='#DADADA', width=max(1, pt(.6)))
# camera
cx = pt(323)
d.rounded_rectangle((cx - pt(11), cy - pt(7.5), cx + pt(11), cy + pt(8)), radius=pt(3), outline='#3A3A3C', width=pt(1.8))
d.ellipse((cx - pt(4.5), cy - pt(4), cx + pt(4.5), cy + pt(5)), outline='#3A3A3C', width=pt(1.8))
# mic
mx = pt(362)
d.rounded_rectangle((mx - pt(4.5), cy - pt(11), mx + pt(4.5), cy + pt(3)), radius=pt(4.5), outline='#3A3A3C', width=pt(1.8))
d.arc((mx - pt(8), cy - pt(6), mx + pt(8), cy + pt(8)), 0, 180, fill='#3A3A3C', width=pt(1.8))
d.line((mx, cy + pt(8), mx, cy + pt(12)), fill='#3A3A3C', width=pt(1.8))

# ---- bubbles ----
body = font(15.5)
bold = font(15.5, 'Semibold')
meta = font(11)

def wrap(text, f, maxw):
    words, lines, cur = text.split(' '), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur)
    return lines

def bubble(paragraphs, right, bottom, time, ticks):
    maxw = pt(268)
    lines = []
    for text, f in paragraphs:
        for i, ln in enumerate(wrap(text, f, maxw)):
            lines.append((ln if i == 0 or not text.startswith('•') else '   ' + ln, f))
    lh = pt(20.5)
    pad_x, pad_top, pad_bot = pt(9), pt(7), pt(20)
    w = max(d.textlength(t, font=f) for t, f in lines) + 2 * pad_x
    w = max(w, pt(120))
    h = len(lines) * lh + pad_top + pad_bot
    x1 = CW - pt(8) if right else pt(8) + w
    x0 = x1 - w
    y1 = bottom; y0 = y1 - h
    fill = '#D9FDD3' if right else '#FFFFFF'
    # soft shadow
    d.rounded_rectangle((x0, y0 + pt(1), x1, y1 + pt(1)), radius=pt(8), fill='#D8D2C9')
    d.rounded_rectangle((x0, y0, x1, y1), radius=pt(8), fill=fill)
    y = y0 + pad_top
    for t, f in lines:
        d.text((x0 + pad_x, y), t, font=f, fill='#111B21'); y += lh
    tw = d.textlength(time, font=meta)
    tx = x1 - pad_x - tw - (pt(19) if ticks else 0)
    ty = y1 - pt(16)
    d.text((tx, ty), time, font=meta, fill='#667781')
    if ticks:  # blue double tick
        bx, by = x1 - pad_x - pt(16), ty + pt(7)
        for off in (0, pt(4.5)):
            d.line((bx + off, by, bx + off + pt(3), by + pt(3)), fill='#53BDEB', width=pt(1.5))
            d.line((bx + off + pt(3), by + pt(3), bx + off + pt(10), by - pt(4)), fill='#53BDEB', width=pt(1.5))
    return y0

gap = pt(6)
y = bar_top - pt(8)
y = bubble([("Thank you! We'll confirm price, stock and delivery shortly.", body)], False, y, '10:26', False) - gap
y = bubble([
    ('Hello Awraquna, I would like to order:', body),
    ('• TR807070 — Thermal cashier roll 80\u00a0×\u00a070\u00a0mm — 10 cartons', body),
    ('• TL10050 — Thermal label 100\u00a0×\u00a050\u00a0mm — 6 cartons', body),
    ('• R11074PW — Wax ribbon 110\u00a0mm\u00a0×\u00a074\u00a0m — 12 units', body),
], True, y, '10:25', True) - pt(10)
# date pill
pill = 'Today'
pw = d.textlength(pill, font=meta) + pt(16)
d.rounded_rectangle(((CW - pw) / 2, y - pt(22), (CW + pw) / 2, y), radius=pt(7), fill='#FFFFFF')
d.text(((CW - pw) / 2 + pt(8), y - pt(19)), pill, font=meta, fill='#54656F')

# ---- match the photo's display: cool cast, slight softness ----
r, g, b = canvas.split()
r = r.point(lambda v: v * 212 / 255); g = g.point(lambda v: v * 227 / 255); b = b.point(lambda v: v * 243 / 255)
canvas = Image.merge('RGB', (r, g, b))

# ---- warp into the photo ----
def coeffs(src, dst):  # perspective transform mapping dst->src for PIL (8x8 solve, no numpy)
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    n = 8; M = [row[:] + [b] for row, b in zip(A, B)]
    for c in range(n):
        piv = max(range(c, n), key=lambda r: abs(M[r][c])); M[c], M[piv] = M[piv], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                M[r] = [a - f * b for a, b in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]

src = [(0, 0), (CW, 0), (CW, CH), (0, CH)]
dst = [TL, TR, BR, BL]
warped = canvas.transform((W, H), Image.PERSPECTIVE, coeffs(src, dst), Image.BICUBIC)
quad = Image.new('L', (W, H), 0); ImageDraw.Draw(quad).polygon([TL, TR, BR, BL], fill=255)

# keep the real thumb: skin pixels (red well above blue) stay from the photo
bp = base.load(); skin = Image.new('L', (W, H), 0); sp = skin.load()
for yy in range(0, S_(480)):
    for xx in range(S_(600), S_(1140)):
        R, G, Bc = bp[xx, yy]
        if R - Bc > 12: sp[xx, yy] = 255
skin = skin.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2 * s))
mask = ImageChops.subtract(quad, skin).filter(ImageFilter.GaussianBlur(.8 * s))

warped = warped.filter(ImageFilter.GaussianBlur(.55 * s))
# grain to match the photo
noise = Image.effect_noise((W, H), 9).convert('RGB')
warped = Image.blend(warped, ImageChops.add(warped, noise, scale=1.0, offset=-128), .18)
out = Image.composite(warped, base, mask)

# ---- keyboard suggestion bar: replace "hope / as / soon" with fresh suggestions ----
od = ImageDraw.Draw(out)
for (x0, x1) in [(690, 790), (850, 935), (1010, 1090)]:
    bg = base.getpixel((S_(x0 - 4 if x0 > 700 else x1 + 6), S_(482)))
    od.rectangle((S_(x0), S_(486), S_(x1), S_(518)), fill=bg)
sug = ImageFont.truetype(SF, S_(21))
try: sug.set_variation_by_name('Regular')
except Exception: pass
for word, cxw in [('I', 733), ('The', 890), ("I'm", 1049)]:
    tw = od.textlength(word, font=sug); od.text((S_(cxw) - tw / 2, S_(489)), word, font=sug, fill=(38, 44, 56))
out.save(out_path, quality=92)
print('saved', out_path)
