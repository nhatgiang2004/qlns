/* ================= BỘ BIỂU TƯỢNG (SVG nét) ================= */
var ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  org: '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  idcard: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M14 10h4M14 14h4M5 16.5c.6-1 1.7-1.5 3-1.5s2.4.5 3 1.5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  'alert-circle': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  'file-sign': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h5"/><path d="M14 2v6h6"/><path d="M18.4 12.6a2 2 0 1 1 2.8 2.8L16 20.6l-3.6.9.9-3.6z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
  swap: '<path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  'user-x': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>',
  'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  'user-check': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  hourglass: '<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  square: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'
};
function ic(name, size) {
  return '<svg class="i i-' + name + '" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.grid) + '</svg>';
}

/* ================= LINK CÓ THỂ MỞ TAB MỚI =================
 * Trong Apps Script, app chạy trong iframe nên link "#/..." không mở được ở tab mới.
 * Mọi thẻ <a href="#/trang"> được tự đổi thành link đầy đủ của web app: .../exec?page=trang
 * Bấm thường: chuyển trang ngay trong app. Ctrl/⌘ + click, chuột giữa, chuột phải → Mở tab mới: mở link đầy đủ. */
var APP_URL = '';
function pageUrl(path) {
  if (window.google && google.script && google.script.run && APP_URL) return APP_URL + (APP_URL.indexOf('?') < 0 ? '?' : '&') + 'page=' + encodeURIComponent(path);
  try { return location.href.split('#')[0] + '#/' + path; } catch (e) { return '#/' + path; }
}
function fixLinks(root) {
  var list = (root || document).querySelectorAll ? (root || document).querySelectorAll('a[href^="#/"]') : [];
  for (var i = 0; i < list.length; i++) {
    var a = list[i], p = a.getAttribute('href').slice(2);
    a.setAttribute('data-go', p); a.setAttribute('href', pageUrl(p)); a.setAttribute('target', '_top');
  }
}
if (window.MutationObserver) new MutationObserver(function (ms) {
  ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) { var n = m.addedNodes[i]; if (n.nodeType === 1) { if (n.matches && n.matches('a[href^="#/"]')) fixLinks(n.parentNode); else fixLinks(n); } } });
}).observe(document.documentElement, { childList: true, subtree: true });
function openNewTab(path) { try { window.open(pageUrl(path), '_blank', 'noopener'); } catch (e) { } }

/* ================= BỐ CỤC MÀU GIAO DIỆN =================
 * Cấu hình "mau_giao_dien" lưu JSON: { pri, c2, c3, side, sideText, bg, card, ink, top, dock }
 * (vẫn đọc được giá trị cũ: tên bộ màu hoặc mã #hex) */
var THEME_FIELDS = [
  ['pri', 'Màu chính', 'Nút bấm, liên kết, mục đang chọn'],
  ['c2', 'Dải màu – điểm giữa', 'Khối chào, đầu hồ sơ, nút chính'],
  ['c3', 'Dải màu – điểm cuối', 'Phần đuôi của dải chuyển màu'],
  ['side', 'Nền thanh menu bên', 'Thanh điều hướng bên trái'],
  ['sideText', 'Chữ thanh menu bên', 'Chữ và biểu tượng trong menu'],
  ['bg', 'Nền trang', 'Phía sau các khung nội dung'],
  ['card', 'Nền khung / thẻ', 'Thẻ số liệu, bảng, hộp thoại'],
  ['ink', 'Màu chữ chính', 'Tiêu đề và nội dung'],
  ['top', 'Thanh trên cùng (điện thoại)', 'Thanh tiêu đề trên mobile'],
  ['dock', 'Thanh menu dưới (điện thoại)', 'Thanh điều hướng dưới đáy']
];
var L0 = { bg: '#f4f6fb', card: '#ffffff', ink: '#0f172a', top: '#ffffff', dock: '#ffffff', sideText: '#c7cee3' };
function preset(name, pri, c2, c3, side, extra) { var o = { name: name, pri: pri, c2: c2, c3: c3, side: side }; for (var k in L0) o[k] = L0[k]; for (k in (extra || {})) o[k] = extra[k]; return o; }
var THEMES = {
  tim: preset('Tím', '#4f46e5', '#7c3aed', '#db2777', '#131a3f'),
  xanh: preset('Xanh dương', '#2563eb', '#3b82f6', '#06b6d4', '#0f1d3d'),
  vnpost: preset('Xanh – Vàng', '#1d4ed8', '#1e40af', '#f59e0b', '#0d1b4a'),
  ngoc: preset('Xanh ngọc', '#0d9488', '#0891b2', '#06b6d4', '#0b2a2e'),
  la: preset('Xanh lá', '#16a34a', '#059669', '#0d9488', '#0d2a1c'),
  cam: preset('Cam', '#ea580c', '#f97316', '#f59e0b', '#2a160c'),
  do: preset('Đỏ', '#dc2626', '#e11d48', '#f97316', '#2a0f14'),
  hong: preset('Hồng', '#db2777', '#c026d3', '#9333ea', '#2a0f24'),
  than: preset('Xám than', '#334155', '#475569', '#0f766e', '#111827'),
  sang: preset('Sáng tối giản', '#2563eb', '#6366f1', '#06b6d4', '#ffffff', { sideText: '#334155', bg: '#f6f7fb' }),
  toi: preset('Chế độ tối', '#818cf8', '#a78bfa', '#f472b6', '#0a0f1e', { sideText: '#aab3cc', bg: '#0b1120', card: '#141b2d', ink: '#e6e9f2', top: '#141b2d', dock: '#141b2d' })
};
function hexRgb(h) { h = String(h).replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function rgbHex(c) { return '#' + c.map(function (x) { x = Math.max(0, Math.min(255, Math.round(x))); return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
function mixHex(a, b, t) { var x = hexRgb(a), y = hexRgb(b); return rgbHex([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * t; })); }
function lum(h) { var c = hexRgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
function hueShift(hex, deg) {
  var c = hexRgb(hex).map(function (v) { return v / 255; }), mx = Math.max.apply(0, c), mn = Math.min.apply(0, c), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
  if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === c[0] ? (c[1] - c[2]) / d + (c[1] < c[2] ? 6 : 0) : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; h *= 60; }
  h = (h + deg + 360) % 360;
  var f = function (n) { var k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return rgbHex([f(0) * 255, f(8) * 255, f(4) * 255]);
}
/** Đọc cấu hình màu (JSON / tên bộ màu / #hex) → bố cục đầy đủ */
function themeLayout(v) {
  var base = THEMES.tim, o = {}, k;
  if (v && typeof v === 'object') { o = v; }
  else if (THEMES[v]) o = THEMES[v];
  else if (/^#[0-9a-f]{6}$/i.test(v || '')) o = { pri: v, c2: hueShift(v, 25), c3: hueShift(v, 65) };
  else if (/^\s*\{/.test(v || '')) { try { o = JSON.parse(v); } catch (e) { o = {}; } }
  if (o.preset && THEMES[o.preset]) base = THEMES[o.preset];
  var out = {}; THEME_FIELDS.forEach(function (f) { k = f[0]; out[k] = /^#[0-9a-f]{6}$/i.test(o[k] || '') ? o[k] : base[k]; });
  out.preset = o.preset || (THEMES[v] ? v : '');
  return out;
}
var TH = { c1: '#4f46e5', c2: '#7c3aed', c3: '#db2777' };
function applyTheme(v) {
  var t = themeLayout(v), r = document.documentElement.style, card = t.card, ink = t.ink, dark = lum(card) < .25;
  TH = { c1: t.pri, c2: t.c2, c3: t.c3, dark: dark };
  var set = function (k, val) { r.setProperty(k, val); };
  set('--pri', t.pri); set('--pri-2', mixHex(t.pri, dark ? '#ffffff' : '#ffffff', .12)); set('--pri-d', mixHex(t.pri, dark ? '#ffffff' : '#000000', .18)); set('--pri-3', t.c2);
  set('--pri-soft', mixHex(t.pri, card, .86)); set('--pri-soft2', mixHex(t.pri, card, .76)); set('--pri-soft3', mixHex(t.pri, card, .95));
  set('--pri-rgb', hexRgb(t.pri).join(','));
  set('--grad', 'linear-gradient(135deg,' + t.pri + ' 0%,' + t.c2 + ' 55%,' + t.c3 + ' 130%)');
  var sideLight = lum(t.side) > .5;
  set('--side-bg', sideLight ? t.side : 'linear-gradient(180deg,' + t.side + ' 0%,' + mixHex(t.side, t.c2, .12) + ' 100%)');
  set('--side-ink', t.sideText); set('--side-muted', mixHex(t.sideText, t.side, .4));
  set('--side-hl', sideLight ? mixHex(t.sideText, '#000000', .45) : '#ffffff');
  set('--side-hover', sideLight ? mixHex(t.side, t.sideText, .07) : 'rgba(255,255,255,.07)');
  set('--side-line', sideLight ? mixHex(t.side, t.sideText, .12) : 'transparent');
  set('--bg', t.bg); set('--card', card); set('--ink', ink);
  set('--ink-2', mixHex(ink, card, .2)); set('--muted', mixHex(ink, card, .45));
  set('--line', mixHex(card, ink, .1)); set('--line-2', mixHex(card, ink, .055)); set('--line-in', mixHex(card, ink, .17));
  set('--soft', mixHex(card, ink, .03)); set('--soft2', mixHex(card, ink, .06)); set('--th-bg', mixHex(card, ink, .025));
  set('--top-bg', t.top); set('--dock-bg', t.dock); set('--dock-ink', mixHex(lum(t.dock) < .25 ? '#e6e9f2' : '#0f172a', t.dock, .38));
  document.documentElement.classList.toggle('dark', dark);
  if (window.COLORS) { COLORS[0] = t.pri; COLORS[5] = t.c2; }
  if (window.Chart && Chart.defaults) { Chart.defaults.color = mixHex(ink, card, .45); }
  var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', lum(t.top) > .5 ? t.pri : t.top);
}
(function () { try { var b = JSON.parse(localStorage.getItem('hr_brand') || '{}'); if (b.mau_giao_dien) applyTheme(b.mau_giao_dien); } catch (e) { } })();

function GRID() { return TH.dark ? 'rgba(255,255,255,.07)' : '#eef2f7'; }

/* ================= KẾT NỐI MÁY CHỦ =================
 * 1) Chạy trong Apps Script  → google.script.run
 * 2) Chạy trên GitHub Pages  → fetch POST tới link /exec của Apps Script (config.js hoặc nhập ở màn hình đầu)
 * 3) Bản demo                → máy chủ giả trong trình duyệt */
var APP_VERSION = '__APP_VERSION__', REQUIRED_API = 5;
var IN_GAS = !!(window.google && google.script && google.script.run);
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
function apiUrl() { return (window.HR_API_URL || lsGet('hr_api_url') || '').trim(); }
function rawApi(token, action, payload, urlOverride) {
  return new Promise(function (res, rej) {
    if (IN_GAS) return google.script.run.withSuccessHandler(res).withFailureHandler(rej).api(token, action, payload || {});
    var url = urlOverride || apiUrl();
    if (url) return fetch(url, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: token, action: action, payload: payload || {} }) })
      .then(function (r) { if (!r.ok) throw new Error('Máy chủ trả lỗi HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Link máy chủ không đúng (không phải API của app).'); } })
      .then(res, rej);
    if (window.DEMO_API) return window.DEMO_API(token, action, payload || {}).then(res, rej);
    rej(new Error('NO_SERVER'));
  });
}
function needsSetup() { return !IN_GAS && !apiUrl() && !window.DEMO_API; }

/* ================= PHIÊN BẢN MỚI ================= */
var UPD_SHOWN = false;
function showUpdate(ver, notes, server) {
  if (UPD_SHOWN || document.getElementById('upd')) return; UPD_SHOWN = true;
  var d = document.createElement('div'); d.id = 'upd'; d.className = 'upd';
  d.innerHTML = '<span class="upd-ic">' + ic('zap', 18) + '</span><div class="upd-t"><b>Có phiên bản mới</b><span>' + (ver ? 'Bản ' + String(ver).replace(/[<>&]/g, '') : '') + (notes && notes.length ? (ver ? ' · ' : '') + notes.slice(0, 3).map(function (n) { return String(n).replace(/[<>&]/g, ''); }).join(' · ') : (ver ? '' : 'Cập nhật để dùng bản mới nhất')) + '</span></div>' +
    '<button class="btn sm pri" id="updGo">' + ic('refresh', 15) + 'Cập nhật</button><button class="icb" id="updX" aria-label="Để sau">' + ic('x', 18) + '</button>';
  document.body.appendChild(d);
  document.getElementById('updX').onclick = function () { d.remove(); };
  document.getElementById('updGo').onclick = function () { updateNow(); };
}
function updateNow() {
  if (IN_GAS) { try { window.open(APP_URL || location.href, '_top'); } catch (e) { location.reload(); } return; }
  var done = function () { location.reload(); };
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update().then(done, done); else done(); }, done);
  else done();
}
function checkVersion() {
  if (APP_VERSION.indexOf('__') === 0) return;
  if (IN_GAS) { // Apps Script: so với phiên bản máy chủ đang chạy
    rawApi(null, 'publicInfo', {}).then(function (r) { if (r && r.ok && r.data.app_version && r.data.app_version !== APP_VERSION) showUpdate(r.data.app_version); }, function () { });
    return;
  }
  if (!/^https?:$/.test(location.protocol)) return;
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) {
    if (v && v.version && v.version !== APP_VERSION) showUpdate(v.version, v.notes);
  }).catch(function () { });
}
setTimeout(checkVersion, 4000);
setInterval(checkVersion, 10 * 60 * 1000);
document.addEventListener('visibilitychange', function () { if (!document.hidden) checkVersion(); });

/* ================= CÀI APP (PWA) ================= */
var INSTALL_EVT = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); INSTALL_EVT = e; if (window.renderNav && window.S && S.data) renderNav(); });
window.addEventListener('appinstalled', function () { INSTALL_EVT = null; if (window.renderNav && window.S && S.data) renderNav(); });
function isStandalone() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
function canInstall() { return !isStandalone() && !window.DEMO_API; }
function installApp() {
  if (INSTALL_EVT) { INSTALL_EVT.prompt(); INSTALL_EVT.userChoice.then(function () { INSTALL_EVT = null; }); return; }
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent), web = !IN_GAS && /^https?:$/.test(location.protocol);
  var body = IN_GAS && window.HR_PAGES_URL ? '<p>Để cài app có biểu tượng trên điện thoại, hãy mở bản web: <b>' + esc(HR_PAGES_URL) + '</b> rồi làm theo hướng dẫn bên dưới.</p>' : '';
  body += ios ? '<ol class="steps"><li>Mở app bằng <b>Safari</b>.</li><li>Bấm nút <b>Chia sẻ</b> ' + ic('upload', 16) + ' ở thanh dưới.</li><li>Chọn <b>Thêm vào MH chính</b> (Add to Home Screen) → <b>Thêm</b>.</li></ol>'
    : '<ol class="steps"><li>Mở app bằng <b>Chrome</b> trên điện thoại.</li><li>Bấm menu <b>⋮</b> ở góc trên phải.</li><li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li></ol><p class="small muted">Trên máy tính: bấm biểu tượng cài đặt ở cuối thanh địa chỉ Chrome/Edge.</p>';
  if (!web && !IN_GAS) body += '<div class="alert">Chỉ cài được khi mở app qua địa chỉ web (https), ví dụ GitHub Pages.</div>';
  modal('Cài app lên điện thoại', body + '<p class="small muted" style="margin-top:12px">Sau khi cài, app có biểu tượng riêng trên màn hình chính và mở toàn màn hình như ứng dụng thật.</p>');
}
if (!IN_GAS && 'serviceWorker' in navigator && /^https:$/.test(location.protocol) && !window.DEMO_API) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
}
