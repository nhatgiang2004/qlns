#!/usr/bin/env python3
"""Build app Quản lý nhân sự.

    python3 build.py "Ghi chú thay đổi 1" "Ghi chú 2"

Tạo ra:
  web/          → giao diện chạy trên GitHub Pages (PWA: cài lên điện thoại)
  apps-script/  → mã dán vào Google Apps Script (máy chủ, lưu dữ liệu Google Sheets)
Mỗi lần build sinh số phiên bản mới (ngày-giờ VN) → app đang mở sẽ hiện "Đã có phiên bản mới".
"""
import os, sys, json, datetime

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
WEB = os.path.join(ROOT, 'web')
GAS = os.path.join(ROOT, 'apps-script')
PAGES_URL = 'https://nhatgiang2004.github.io/qlns/web/'

VERSION = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=7)).strftime('%Y.%m.%d-%H%M')
NOTES = [a for a in sys.argv[1:] if not a.startswith('--')]


def rd(p):
    return open(os.path.join(SRC, p), encoding='utf-8').read()


def wr(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


app = '\n'.join(rd('ui/app%d.js' % i) for i in range(0, 7)).replace('__APP_VERSION__', VERSION)
assert '<?' not in app, 'Không được có "<?" trong JS (Apps Script hiểu nhầm là scriptlet)'
shell = rd('ui/shell.html')
core = rd('Core.js').replace('__APP_VERSION__', VERSION)

# ---------- Apps Script ----------
gas_html = shell.replace('<!--WEBHEAD-->', '<script>window.HR_PAGES_URL = %s;</script>' % json.dumps(PAGES_URL)) \
                .replace('/*__APPJS__*/', app)
wr(os.path.join(GAS, 'Index.html'), gas_html)
wr(os.path.join(GAS, 'Core.gs'), core)
wr(os.path.join(GAS, 'Server.gs'), rd('Server.gs'))
wr(os.path.join(GAS, 'appsscript.json'), json.dumps({
    "timeZone": "Asia/Ho_Chi_Minh", "dependencies": {}, "exceptionLogging": "STACKDRIVER", "runtimeVersion": "V8",
    "webapp": {"executeAs": "USER_DEPLOYING", "access": "ANYONE_ANONYMOUS"}}, indent=2))
wr(os.path.join(GAS, '.claspignore'), '**/**\n!Core.gs\n!Server.gs\n!Index.html\n!appsscript.json\n')

# ---------- Web (GitHub Pages / PWA) ----------
webhead = '''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icons/favicon-64.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Nhân sự">
<script>/* luôn tải config.js mới nhất (không dùng bản lưu tạm của trình duyệt) */document.write('<script src="config.js?t=' + Date.now() + '"><\\/script>');</script>'''
web_html = shell.replace('<!--WEBHEAD-->', webhead).replace('/*__APPJS__*/', app) \
                .replace('maximum-scale=1"', 'maximum-scale=1, viewport-fit=cover"')
wr(os.path.join(WEB, 'index.html'), web_html)

cfg = os.path.join(WEB, 'config.js')
if not os.path.exists(cfg):  # không ghi đè link máy chủ bạn đã điền
    wr(cfg, "// Link ứng dụng web Apps Script (Triển khai → Quản lý bản triển khai → URL ứng dụng web, đuôi /exec).\n"
            "// Điền vào đây để mọi người mở app là dùng được ngay. Để trống: app sẽ hỏi link ở lần mở đầu tiên.\n"
            "window.HR_API_URL = '';\n")

wr(os.path.join(WEB, 'manifest.webmanifest'), json.dumps({
    "name": "Quản lý nhân sự", "short_name": "Nhân sự", "description": "Hồ sơ, hợp đồng, chấm công, nghỉ phép, báo cáo nhân sự",
    "lang": "vi", "start_url": "./", "scope": "./", "display": "standalone", "orientation": "portrait",
    "background_color": "#ffffff", "theme_color": "#4f46e5",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
    "shortcuts": [
        {"name": "Chấm công", "url": "./#/cham-cong", "icons": [{"src": "icons/icon-192.png", "sizes": "192x192"}]},
        {"name": "Nghỉ phép", "url": "./#/nghi-phep", "icons": [{"src": "icons/icon-192.png", "sizes": "192x192"}]}]
}, ensure_ascii=False, indent=2))

wr(os.path.join(WEB, 'sw.js'), rd('sw.js').replace('__APP_VERSION__', VERSION))
wr(os.path.join(WEB, 'version.json'), json.dumps({"version": VERSION, "notes": NOTES}, ensure_ascii=False, indent=2))
wr(os.path.join(WEB, '.nojekyll'), '')

# Bản demo (dữ liệu hư cấu, chạy không cần máy chủ)
banner = ('<style>.demo-pill{position:fixed;right:12px;bottom:12px;z-index:45;background:#0f172a;color:#fff;font:600 11.5px system-ui;'
          'padding:6px 12px;border-radius:30px;box-shadow:0 6px 18px -6px rgba(0,0,0,.4);opacity:.9}.demo-pill a{color:#fcd34d}'
          '@media(max-width:860px){.demo-pill{bottom:calc(76px + env(safe-area-inset-bottom,0px));right:auto;left:50%;transform:translateX(-50%);white-space:nowrap}}</style>'
          '<div class="demo-pill">BẢN DEMO · dữ liệu hư cấu · <a href="javascript:DEMO_RESET()">Khôi phục</a></div>')
import glob
demo_mau = []
for i, f in enumerate(sorted(glob.glob(os.path.join(WEB, 'mau-hd', '*.html')))):
    t = open(f, encoding='utf-8').read()
    import re as _re
    ten = (_re.search(r'<!-- ten: (.*?) -->', t) or [None, os.path.basename(f)])[1]
    mo = (_re.search(r'<!-- mo_ta: (.*?) -->', t) or [None, ''])[1]
    demo_mau.append({'ten': ten, 'mo_ta': mo, 'thu_tu': i + 1, 'noi_dung': _re.sub(r'<!--[\s\S]*?-->\n?', '', t)})
demo_mau_js = '<script>window.DEMO_MAU = %s;</script>' % json.dumps(demo_mau, ensure_ascii=False).replace('</', '<\\/')
demo = shell.replace('<!--WEBHEAD-->', '<link rel="icon" type="image/png" href="icons/favicon-64.png">') \
            .replace('<!--DEMO-->', demo_mau_js + '<script>\n' + core + '\n' + rd('demo.js') + '\n</script>' + banner) \
            .replace('/*__APPJS__*/', app)
wr(os.path.join(WEB, 'demo.html'), demo)

# Nhật ký thay đổi
if NOTES:
    log = os.path.join(ROOT, 'CHANGELOG.md')
    old = open(log, encoding='utf-8').read() if os.path.exists(log) else '# Nhật ký thay đổi\n'
    head, _, rest = old.partition('\n')
    entry = '\n## %s\n' % VERSION + ''.join('- %s\n' % n for n in NOTES)
    wr(log, head + '\n' + entry + rest)

print('Phiên bản', VERSION, '→ web/ và apps-script/')
