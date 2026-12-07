"""Tạo biểu tượng app (PWA) — chạy: python3 tools/make_icons.py
- Nếu có logo tại icon/hrm-512.png (hoặc tệp PNG khác trong thư mục icon/): dùng logo đó, đặt giữa nền trắng vuông.
- Nếu không: vẽ biểu tượng 'nhóm người' trên nền dải màu (đổi màu ở C1/C2/C3)."""
import os
from PIL import Image, ImageDraw, ImageFilter
C1, C2, C3 = (79, 70, 229), (124, 58, 237), (219, 39, 119)
OUT = os.path.join(os.path.dirname(__file__), '..', 'web', 'icons')
os.makedirs(OUT, exist_ok=True)

def grad(n):
    im = Image.new('RGB', (n, n)); px = im.load()
    for y in range(n):
        for x in range(n):
            t = (x + y) / (2 * n) * 1.25
            if t < .55: a, b, k = C1, C2, t / .55
            else: a, b, k = C2, C3, min(1, (t - .55) / .7)
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))
    return im

def glyph(n, scale):
    """Biểu tượng 'nhóm người' màu trắng, vẽ trên lớp RGBA n×n, chiếm tỉ lệ scale."""
    S = 4 * n; lay = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    c = S / 2; u = S * scale / 2  # nửa kích thước vùng vẽ
    W = (255, 255, 255, 255); W2 = (255, 255, 255, 150)
    # người phía sau (trái/phải, mờ hơn)
    for sx in (-1, 1):
        hx = c + sx * u * .58; hy = c - u * .22; r = u * .2
        d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=W2)
        d.rounded_rectangle([hx - u * .34, c + u * .08, hx + u * .34, c + u * .62], radius=u * .3, fill=W2)
    # người phía trước
    r = u * .27; hy = c - u * .3
    d.ellipse([c - r, hy - r, c + r, hy + r], fill=W)
    d.rounded_rectangle([c - u * .48, c + u * .06, c + u * .48, c + u * .8], radius=u * .42, fill=W)
    return lay.resize((n, n), Image.LANCZOS)

def icon(n, maskable=False, rounded=True):
    bg = grad(n).convert('RGBA')
    # ánh sáng góc
    glow = Image.new('RGBA', (n, n), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([n * .45, -n * .35, n * 1.35, n * .55], fill=(255, 255, 255, 46))
    bg = Image.alpha_composite(bg, glow.filter(ImageFilter.GaussianBlur(n / 18)))
    bg = Image.alpha_composite(bg, glyph(n, .5 if maskable else .62))
    if rounded and not maskable:
        m = Image.new('L', (n * 4, n * 4), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, n * 4 - 1, n * 4 - 1], radius=n * 4 * .225, fill=255)
        bg.putalpha(m.resize((n, n), Image.LANCZOS))
    return bg

LOGO_DIR = os.path.join(os.path.dirname(__file__), '..', 'icon')
logos = sorted([f for f in os.listdir(LOGO_DIR) if f.lower().endswith('.png')], key=lambda f: -os.path.getsize(os.path.join(LOGO_DIR, f))) if os.path.isdir(LOGO_DIR) else []
if logos:
    src = Image.open(os.path.join(LOGO_DIR, 'hrm-512.png' if 'hrm-512.png' in logos else logos[0])).convert('RGBA')
    # cắt bỏ viền trong suốt / nền trắng quanh logo
    from PIL import ImageChops
    white = Image.new('RGBA', src.size, (255, 255, 255, 255))
    flat = Image.alpha_composite(white, src).convert('RGB')
    diff = ImageChops.difference(flat, Image.new('RGB', src.size, (255, 255, 255))).convert('L').point(lambda v: 255 if v > 18 else 0)
    bbox = diff.getbbox()
    if bbox: src = Image.alpha_composite(white, src).crop(bbox)
    def logo_icon(n, fill, bg=(255, 255, 255, 255), rounded=False):
        """fill: tỉ lệ cạnh dài của logo so với cạnh icon"""
        im = Image.new('RGBA', (n, n), bg)
        w, h = src.size; k = n * fill / max(w, h)
        lg = src.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
        im.alpha_composite(lg, ((n - lg.width) // 2, (n - lg.height) // 2))
        if rounded:
            m = Image.new('L', (n * 4, n * 4), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, n * 4 - 1, n * 4 - 1], radius=n * 4 * .225, fill=255)
            im.putalpha(m.resize((n, n), Image.LANCZOS))
        return im
    logo_icon(192, .78).save(os.path.join(OUT, 'icon-192.png'))
    logo_icon(512, .78).save(os.path.join(OUT, 'icon-512.png'))
    logo_icon(512, .6).save(os.path.join(OUT, 'icon-maskable-512.png'))   # vùng an toàn cho Android
    logo_icon(180, .74).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'))
    logo_icon(64, .9, rounded=True).save(os.path.join(OUT, 'favicon-64.png'))
    print('Đã tạo biểu tượng từ logo', logos[0] if 'hrm-512.png' not in logos else 'hrm-512.png', '→', os.path.abspath(OUT))
    raise SystemExit(0)

icon(192).save(os.path.join(OUT, 'icon-192.png'))
icon(512).save(os.path.join(OUT, 'icon-512.png'))
icon(512, maskable=True).save(os.path.join(OUT, 'icon-maskable-512.png'))
icon(180, rounded=False).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'))
icon(64).save(os.path.join(OUT, 'favicon-64.png'))
print('Đã tạo biểu tượng trong', os.path.abspath(OUT))
