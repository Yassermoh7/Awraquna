"""Step 2 photo on /plus ("Send your list"): an Awraquna order sent on WhatsApp, on a phone standing on a podium.

Base: the client's minimal phone-on-podium shot (scripts/assets/step-whatsapp-base.jpg, 2000 x 1500). The status
bar, phone, podium and plant stay as photographed; everything below the status bar is redrawn here as an
"Awraquna Plus" chat: the order in the site's WhatsApp format (greeting, then each product with its SKU and
quantity, as CartView.tsx sends it), read ticks, and the team's reply.

    python3 scripts/compose-step-whatsapp.py scripts/assets/step-whatsapp-base.jpg public/images/plus/steps/send-order-chat.jpg
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

base_path, out_path = sys.argv[1], sys.argv[2]
ROOT = Path(__file__).resolve().parent.parent
base = Image.open(base_path).convert('RGB')
W, H = base.size

# Screen area below the status bar, measured on the photo: the phone leans back slightly, so the screen widens
# towards the bottom. The bottom corners are rounded (radius ~76px).
TOP, BOTTOM = 190, 1308
def left(y): return 704 + 18 * (y - 200) / 1000
def right(y): return 1290 + 30 * (y - 200) / 1000
TL, TR, BR, BL = (left(TOP), TOP), (right(TOP), TOP), (right(BOTTOM), BOTTOM), (left(BOTTOM), BOTTOM)

PT_W = 390.0                                   # iPhone width in points
K = 3                                          # supersampling
px = (TR[0] - TL[0]) / PT_W * K                # canvas px per point
pt = lambda v: int(round(v * px))
CW = pt(PT_W)
CH = int(round((BOTTOM - TOP) / ((TR[0] - TL[0]) / PT_W) * px))
HEADER_END = pt((395 - TOP) / ((TR[0] - TL[0]) / PT_W))   # where the teal header meets the chat in the photo

SF = '/System/Library/Fonts/SFNS.ttf'
def font(size, weight='Regular'):
    f = ImageFont.truetype(SF, pt(size))
    try: f.set_variation_by_name(weight)
    except Exception: pass
    return f

TEAL = (30, 89, 91)          # sampled from the photo's header, so the redrawn part meets the status bar seamlessly
CHAT = (233, 233, 239)
canvas = Image.new('RGB', (CW, CH), CHAT)
d = ImageDraw.Draw(canvas)

# ---- header: back arrow, Awraquna avatar, name, "online" ----
d.rectangle((0, 0, CW, HEADER_END), fill=TEAL)
cy = HEADER_END * .56
d.line((pt(18), cy, pt(36), cy), fill='white', width=pt(2.4))
d.line((pt(18), cy, pt(26), cy - pt(8)), fill='white', width=pt(2.4))
d.line((pt(18), cy, pt(26), cy + pt(8)), fill='white', width=pt(2.4))
av_r, av_x = pt(22), pt(70)
d.ellipse((av_x - av_r, cy - av_r, av_x + av_r, cy + av_r), fill='white')
mono = Image.open(ROOT / 'public/brand/monogram-a.png').convert('RGBA')
mono.thumbnail((int(av_r * 1.15), int(av_r * 1.15)), Image.LANCZOS)
blue = Image.new('RGBA', mono.size, (47, 111, 159, 255)); blue.putalpha(mono.getchannel('A'))
canvas.paste(blue, (int(av_x - mono.width / 2), int(cy - mono.height / 2)), blue)
d.text((pt(102), cy - pt(15)), 'Awraquna Plus', font=font(20, 'Semibold'), fill='white')
d.text((pt(102), cy + pt(9)), 'online', font=font(14), fill=(200, 226, 224))

# ---- bubbles ----
def ticks(x, y, color=(83, 189, 235)):
    for off in (0, pt(5)):
        d.line((x + off, y, x + off + pt(3.5), y + pt(3.5)), fill=color, width=pt(1.7))
        d.line((x + off + pt(3.5), y + pt(3.5), x + off + pt(11), y - pt(4.5)), fill=color, width=pt(1.7))

def bubble(rows, right_side, top, time, read):
    """rows: list of (text, font, colour, gap_before_pt)."""
    pad_x, pad_t, pad_b = pt(14), pt(12), pt(26)
    w = max(d.textlength(t, font=f) for t, f, _, _ in rows) + 2 * pad_x
    w = min(max(w, pt(150)), CW - pt(24))
    h = pad_t + sum(pt(g) + f.size * 1.28 for _, f, _, g in rows) + pad_b
    x1 = CW - pt(12) if right_side else pt(12) + w
    x0 = x1 - w
    fill = (220, 248, 204) if right_side else (255, 255, 255)
    d.rounded_rectangle((x0, top + pt(1.5), x1, top + h + pt(1.5)), radius=pt(18), fill=(218, 218, 226))
    d.rounded_rectangle((x0, top, x1, top + h), radius=pt(18), fill=fill)
    y = top + pad_t
    for t, f, c, g in rows:
        y += pt(g); d.text((x0 + pad_x, y), t, font=f, fill=c); y += f.size * 1.28
    meta = font(13.5)
    tw = d.textlength(time, font=meta)
    tx = x1 - pad_x - tw - (pt(20) if read else 0)
    d.text((tx, top + h - pt(21)), time, font=meta, fill=(102, 119, 129))
    if read: ticks(x1 - pad_x - pt(16), top + h - pt(13))
    return top + h

ink, muted = (17, 27, 33), (84, 101, 111)
name, meta_f, lead = font(18.5, 'Medium'), font(16), font(18.5)
y = HEADER_END + pt(30)
y = bubble([
    ('Hello Awraquna, I would like to order:', lead, ink, 0),
    ('Thermal cashier roll 80 × 70 mm', name, ink, 10), ('TR807070 · 10 cartons', meta_f, muted, 0),
    ('Thermal label 100 × 50 mm', name, ink, 8), ('TL10050 · 6 cartons', meta_f, muted, 0),
    ('Wax ribbon 110 mm × 74 m', name, ink, 8), ('R11074PW · 12 units', meta_f, muted, 0),
], True, y, '10:22', True)
y = bubble([("Thank you! We'll confirm price,", lead, ink, 0), ('stock and delivery shortly.', lead, ink, 0)],
           False, y + pt(16), '10:23', False)

# home indicator (the photo's own sits under the redrawn area)
hw = pt(134)
d.rounded_rectangle(((CW - hw) / 2, CH - pt(13), (CW + hw) / 2, CH - pt(8)), radius=pt(3), fill=(24, 24, 26))

# ---- rounded-corner mask in screen space, with a soft seam where it meets the photo's status bar ----
mask = Image.new('L', (CW, CH), 0)
ImageDraw.Draw(mask).rounded_rectangle((pt(.6), -pt(80), CW - pt(.6), CH - pt(.6)), radius=pt(50), fill=255)
seam = Image.linear_gradient('L').resize((CW, pt(4)))
mask.paste(ImageChops.multiply(mask.crop((0, 0, CW, pt(4))), seam), (0, 0))

def coeffs(src, dst):  # PIL perspective coefficients (8x8 solve, no numpy)
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    M = [r[:] + [b] for r, b in zip(A, B)]
    for c in range(8):
        p = max(range(c, 8), key=lambda r: abs(M[r][c])); M[c], M[p] = M[p], M[c]
        for r in range(8):
            if r != c:
                f = M[r][c] / M[c][c]; M[r] = [a - f * b for a, b in zip(M[r], M[c])]
    return [M[i][8] / M[i][i] for i in range(8)]

co = coeffs([(0, 0), (CW, 0), (CW, CH), (0, CH)], [TL, TR, BR, BL])
screen = canvas.transform((W, H), Image.PERSPECTIVE, co, Image.BICUBIC).filter(ImageFilter.GaussianBlur(.45))
alpha = mask.transform((W, H), Image.PERSPECTIVE, co, Image.BICUBIC)
out = Image.composite(screen, base, alpha)
out.save(out_path, quality=88, optimize=True, progressive=True)
print('saved', out_path, out.size)
