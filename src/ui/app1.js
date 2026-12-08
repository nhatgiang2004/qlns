/* ================= TIỆN ÍCH ================= */
var S = { token: null, data: null, charts: [], filterCN: '' };
var $ = function (s, el) { return (el || document).querySelector(s); };
var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function vd(s) { if (!s) return ''; var p = String(s).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : s; }
function vdt(s) { if (!s) return ''; return vd(s) + (String(s).length > 10 ? ' ' + String(s).slice(11, 16) : ''); }
function money(n) { if (n === '' || n === null || n === undefined) return ''; return Math.round(Number(n) || 0).toLocaleString('vi-VN'); }
function toD(s) { var p = String(s).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
function fmtD(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
function addDays(s, n) { var d = toD(s); d.setUTCDate(d.getUTCDate() + n); return fmtD(d); }
function addMonths(s, n) { var d = toD(s), y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate(); var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return fmtD(new Date(Date.UTC(y, m, Math.min(day, last)))); }
function diffDays(a, b) { return Math.round((toD(b) - toD(a)) / 86400000); }
function age(dob, ref) { if (!dob) return null; var a = toD(dob), b = toD(ref || S.data.today); var y = b.getUTCFullYear() - a.getUTCFullYear(); if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) y--; return y; }
function yearsMonths(from) { if (!from) return ''; var m = Math.max(0, Math.floor(diffDays(from, S.data.today) / 30.44)); return (m >= 12 ? Math.floor(m / 12) + ' năm ' : '') + (m % 12) + ' tháng'; }
function contractEnd(loai, start) {
  if (!loai || !start) return ''; var m = Number(loai.so_thang) || 0, d = Number(loai.so_ngay) || 0; if (!m && !d) return '';
  var e = start; if (m) { e = addMonths(start, m); if (+e.slice(8) < +start.slice(8)) return d ? addDays(e, d) : e; }
  if (d) e = addDays(e, d); return addDays(e, -1);
}
function initials(n) { var p = String(n || '?').trim().split(/\s+/); return ((p.length > 1 ? p[p.length - 2][0] : '') + p[p.length - 1][0]).toUpperCase(); }
function avatar(nv, cls) {
  if (nv && nv.anh_url) return '<img class="av ' + (cls || '') + '" src="' + esc(imgUrl(nv.anh_url)) + '" alt="" onerror="this.outerHTML=\'<span class=&quot;av ' + (cls || '') + '&quot;>' + esc(initials(nv.ho_ten)) + '</span>\'">';
  return '<span class="av ' + (cls || '') + '">' + esc(initials(nv && nv.ho_ten)) + '</span>';
}
/** Logo công ty: ảnh từ link trong cấu hình, nếu lỗi/không có thì hiện chữ HR */
function logoHtml(url, cls) {
  var fb = '<div class=&quot;logo ' + (cls || '') + '&quot;>HR</div>';
  return url ? '<img class="logo-img ' + (cls || '') + '" src="' + esc(imgUrl(url)) + '" alt="Logo" referrerpolicy="no-referrer" onerror="this.outerHTML=\'' + fb + '\'">' : '<div class="logo ' + (cls || '') + '">HR</div>';
}
function brand() { var b = {}; try { b = JSON.parse(store('hr_brand') || '{}'); } catch (e) { } return b; }
function imgUrl(u) { var m = String(u).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]{20,})/); return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w400' : u; }
function opt(list, val, empty, lbl) { return (empty !== undefined ? '<option value="">' + esc(empty) + '</option>' : '') + list.map(function (o) { var v = typeof o === 'object' ? o.id : o, l = typeof o === 'object' ? (lbl ? lbl(o) : (o.ten || o.ho_ten)) : o; return '<option value="' + esc(v) + '"' + (String(v) === String(val === undefined ? '' : val) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); }
function toast(msg, kind) { var t = document.createElement('div'); t.className = 'toast ' + (kind || ''); t.textContent = msg; $('#toasts').appendChild(t); setTimeout(function () { t.remove(); }, kind === 'bad' ? 6000 : 3200); }
function busy(on) { var b = $('#busy'); if (on && !b) { b = document.createElement('div'); b.id = 'busy'; document.body.appendChild(b); } if (!on && b) b.remove(); }
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

/* ================= GỌI MÁY CHỦ ================= */
var pending = 0;
function api(action, payload) {
  pending++; busy(true);
  return new Promise(function (resolve, reject) {
    var done = function (r) {
      pending--; if (!pending) busy(false);
      if (!r) { toast('Không nhận được phản hồi từ máy chủ', 'bad'); return reject(new Error('empty')); }
      if (r.auth) { S.token = null; store('hr_token', null); try { sessionStorage.removeItem('hr_token'); } catch (e) { } renderLogin(r.error); return reject(new Error(r.error)); }
      if (!r.ok) { toast(r.error, 'bad'); return reject(new Error(r.error)); }
      resolve(r.data);
    };
    var fail = function (e) { pending--; if (!pending) busy(false); toast('Lỗi kết nối: ' + (e && e.message || e), 'bad'); reject(e); };
    rawApi(S.token, action, payload).then(done, function (e) { if (e && e.message === 'NO_SERVER') { pending--; if (!pending) busy(false); renderSetup(); return reject(e); } fail(e); });
  });
}
/** Gọi API có xử lý xác nhận (trùng, vượt khung lương...) */
function apiConfirm(action, payload) {
  return api(action, payload).then(function (r) {
    if (r && r.needConfirm) {
      var msg = r.message || ('Phát hiện trùng dữ liệu:\n' + r.duplicates.map(function (d) { return '• ' + d.label + ' ' + d.value + ' — ' + d.others.map(function (o) { return o.ho_ten + ' (' + o.ma_nv + ')'; }).join(', '); }).join('\n'));
      return confirmBox(msg + '\n\nVẫn tiếp tục lưu?', 'Vẫn lưu').then(function (yes) { if (!yes) throw new Error('cancel'); payload.force = true; return api(action, payload); });
    }
    return r;
  });
}

/* ================= MODAL ================= */
function modal(title, body, buttons, size) {
  var ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = '<div class="mdl ' + (size || '') + '"><div class="grab"></div><div class="mh"><h2>' + esc(title) + '</h2><button class="icb" data-x aria-label="Đóng">' + ic('x', 20) + '</button></div><div class="mb">' + body + '</div><div class="mf"></div></div>';
  var mf = $('.mf', ov);
  (buttons || [{ t: 'Đóng' }]).forEach(function (b) {
    var el = document.createElement('button'); el.className = 'btn ' + (b.c || ''); el.innerHTML = b.t;
    el.onclick = function () { if (!b.f) return close(); var r = b.f(ov); if (r && r.then) { el.disabled = true; r.then(function (ok) { el.disabled = false; if (ok !== false) close(); }, function () { el.disabled = false; }); } else if (r !== false) close(); };
    mf.appendChild(el);
  });
  if (!buttons || !buttons.length) mf.remove();
  function close() { ov.remove(); if (!$('.ov')) document.body.classList.remove('noscroll'); }
  $('[data-x]', ov).onclick = close;
  ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
  document.body.appendChild(ov); document.body.classList.add('noscroll');
  var first = $('input:not([type=hidden]):not([readonly]),select,textarea', ov); if (first && window.innerWidth > 860) first.focus();
  ov.close = close; return ov;
}
function confirmBox(msg, okText) {
  return new Promise(function (res) {
    var m = modal('Xác nhận', '<div style="white-space:pre-line">' + esc(msg) + '</div>', [{ t: 'Hủy', f: function () { res(false); } }, { t: okText || 'Đồng ý', c: 'pri', f: function () { res(true); } }]);
    $('[data-x]', m).addEventListener('click', function () { res(false); });
  });
}
function formData(el) {
  var o = {};
  $$('[name]', el).forEach(function (i) {
    if (i.type === 'checkbox') o[i.name] = i.checked ? '1' : '';
    else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; }
    else if (i.multiple) o[i.name] = $$('option', i).filter(function (x) { return x.selected; }).map(function (x) { return x.value; });
    else o[i.name] = i.value;
  });
  return o;
}
function isoDate(v) {
  if (!v) return ''; var s = String(v).trim(), m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[1] + '-' + m[2] + '-' + m[3];
  if ((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))) return m[3] + '-' + pad(+m[2]) + '-' + pad(+m[1]);
  return '';
}
function fld(label, name, val, type, extra) {
  extra = extra || {};
  if (type === 'date') val = isoDate(val);
  var req = extra.req ? ' <i>*</i>' : '', cls = extra.w ? ' ' + extra.w : '', inp;
  if (type === 'select') inp = '<select name="' + name + '"' + (extra.attr || '') + '>' + extra.opts + '</select>';
  else if (type === 'textarea') inp = '<textarea name="' + name + '"' + (extra.attr || '') + '>' + esc(val) + '</textarea>';
  else inp = '<input type="' + (type || 'text') + '" name="' + name + '" value="' + esc(val === undefined ? '' : val) + '"' + (extra.attr || '') + (extra.ph ? ' placeholder="' + esc(extra.ph) + '"' : '') + '>';
  return '<label class="f' + cls + '"><span>' + esc(label) + req + '</span>' + inp + (extra.hint ? '<div class="hint">' + extra.hint + '</div>' : '') + '</label>';
}
function pwFld(label, name, attr) {
  return '<label class="f"><span>' + esc(label) + '</span><div class="pw"><input type="password" name="' + name + '"' + (attr || '') + '><button type="button" class="eye" tabindex="-1" title="Hiện mật khẩu" aria-label="Hiện mật khẩu">' + EYE[0] + '</button></div></label>';
}
var EYE = ['<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/></svg>'];
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.pw .eye'); if (!b) return;
  var i = b.parentNode.querySelector('input'), show = i.type === 'password';
  i.type = show ? 'text' : 'password'; b.innerHTML = EYE[show ? 1 : 0]; b.title = show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'; b.setAttribute('aria-label', b.title);
});
function readFileB64(file, maxW) {
  return new Promise(function (res, rej) {
    var fr = new FileReader();
    fr.onerror = rej;
    if (maxW && /^image\//.test(file.type)) {
      fr.onload = function () {
        var img = new Image(); img.onload = function () {
          var sc = Math.min(1, maxW / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res({ name: file.name.replace(/\.\w+$/, '') + '.jpg', mime: 'image/jpeg', base64: c.toDataURL('image/jpeg', .85).split(',')[1] });
        }; img.onerror = rej; img.src = fr.result;
      };
      fr.readAsDataURL(file);
    } else { fr.onload = function () { res({ name: file.name, mime: file.type || 'application/octet-stream', base64: String(fr.result).split(',')[1] }); }; fr.readAsDataURL(file); }
  });
}
function exportXlsx(name, rows, sheet) {
  if (!window.XLSX) return toast('Không tải được thư viện Excel (kiểm tra kết nối mạng)', 'bad');
  if (!rows.length) return toast('Không có dữ liệu để xuất', 'bad');
  var ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
  ws['!cols'] = Object.keys(rows[0] || {}).map(function (k) { return { wch: Math.min(40, Math.max(10, k.length + 2)) }; });
  XLSX.utils.book_append_sheet(wb, ws, sheet || 'Data'); XLSX.writeFile(wb, name + '.xlsx');
}

/* ================= DỮ LIỆU & TRA CỨU ================= */
function idx(arr) { var m = {}; (arr || []).forEach(function (r) { m[r.id] = r; }); return m; }
function prep(d) {
  S.data = d; applyTheme(d.config.mau_giao_dien); d.M = { nv: idx(d.nhanVien), cn: idx(d.chiNhanh), pb: idx(d.phongBan), cd: idx(d.chucDanh), lhd: idx(d.loaiHopDong), db: idx(d.danhBa || d.nhanVien) };
  d.chiNhanh.sort(function (a, b) { return (Number(a.thu_tu) || 99) - (Number(b.thu_tu) || 99) || a.ten.localeCompare(b.ten, 'vi'); });
  d.loaiHopDong.sort(function (a, b) { return (Number(a.thu_tu) || 99) - (Number(b.thu_tu) || 99); });
  d.chucDanh.sort(function (a, b) { return (Number(a.cap) || 9) - (Number(b.cap) || 9) || a.ten.localeCompare(b.ten, 'vi'); });
  d.phongBan.sort(function (a, b) { return a.ten.localeCompare(b.ten, 'vi'); });
  d.alerts = computeAlerts(d);
}
function cnName(id) { var r = S.data.M.cn[id]; return r ? r.ten : ''; }
function pbName(id) { var r = S.data.M.pb[id]; return r ? r.ten : ''; }
function cdName(id) { var r = S.data.M.cd[id]; return r ? r.ten : ''; }
function lhdName(id) { var r = S.data.M.lhd[id]; return r ? r.ten : ''; }
function nvName(id) { var r = S.data.M.nv[id] || S.data.M.db[id]; return r ? r.ho_ten : ''; }
function role() { return S.data.user.vai_tro; }
function canEdit() { return role() === 'QUAN_TRI' || role() === 'NHAN_SU'; }
function isAdmin() { return role() === 'QUAN_TRI'; }
function active(nv) { return nv.trang_thai !== 'Nghỉ việc'; }
function scoped(list) { return S.filterCN ? list.filter(function (n) { return n.chi_nhanh_id === S.filterCN; }) : list; }
function ttChip(t) { var c = { 'Đang làm việc': 'ok', 'Thử việc': 'pri', 'Tạm nghỉ': 'warn', 'Nghỉ việc': 'bad' }[t] || ''; return '<span class="chip ' + c + '">' + esc(t || '—') + '</span>'; }
function cnFilterSelect(id) {
  var sc = S.data.user.pham_vi === '*' ? S.data.chiNhanh : S.data.chiNhanh.filter(function (c) { return String(S.data.user.pham_vi).split(',').indexOf(c.id) >= 0; });
  if (sc.length < 2) return '';
  return '<select id="' + (id || 'fCN') + '">' + opt(sc, S.filterCN, 'Tất cả chi nhánh') + '</select>';
}
function bindCN(id, rerender) { var el = $('#' + (id || 'fCN')); if (el) el.onchange = function () { S.filterCN = el.value; rerender(); }; }

/* ================= CẢNH BÁO ================= */
function computeAlerts(d) {
  var c = d.config, t = d.today, hd = Number(c.canh_bao_hd_ngay) || 30, tv = Number(c.canh_bao_tv_ngay) || 10;
  var A = { hdHet: [], hdSap: [], tvHet: [], tvSap: [], thieu: [], khung: [], thieuTT: [], pend: [], sn: [] };
  var act = d.nhanVien.filter(active);
  act.forEach(function (nv) {
    if (nv.ngay_kt_hd) {
      var left = diffDays(t, nv.ngay_kt_hd), x = { nv: nv, left: left };
      if (nv.trang_thai === 'Thử việc') { if (left < 0) A.tvHet.push(x); else if (left <= tv) A.tvSap.push(x); }
      else { if (left < 0) A.hdHet.push(x); else if (left <= hd) A.hdSap.push(x); }
    }
    var cd = d.M.cd[nv.chuc_danh_id], l = Number(nv.luong);
    if (cd && l && ((Number(cd.luong_min) && l < Number(cd.luong_min)) || (Number(cd.luong_max) && l > Number(cd.luong_max)))) A.khung.push({ nv: nv, cd: cd });
    var miss = []; if (!nv.cccd) miss.push('CCCD'); if (!nv.ngay_sinh) miss.push('ngày sinh'); if (!nv.dien_thoai) miss.push('SĐT'); if (!nv.loai_hd_id) miss.push('loại HĐ'); if (!nv.chuc_danh_id) miss.push('chức danh');
    if (miss.length) A.thieuTT.push({ nv: nv, miss: miss });
    if (nv.ngay_sinh && nv.ngay_sinh.slice(5, 7) === t.slice(5, 7)) A.sn.push(nv);
  });
  ['hdHet', 'hdSap', 'tvHet', 'tvSap'].forEach(function (k) { A[k].sort(function (a, b) { return a.left - b.left; }); });
  A.sn.sort(function (a, b) { return a.ngay_sinh.slice(8) - b.ngay_sinh.slice(8); });
  A.dinhBien = dinhBienRows(d);
  A.thieu = A.dinhBien.filter(function (r) { return r.thieu > 0; });
  A.pend = d.lichSu.filter(function (l) { return l.trang_thai === 'Chờ hiệu lực'; });
  A.choDuyet = d.nghiPhep.filter(function (p) { return p.trang_thai === 'Chờ duyệt'; });
  A.total = A.hdHet.length + A.hdSap.length + A.tvHet.length + A.tvSap.length + A.thieu.length;
  return A;
}
function dinhBienRows(d) {
  return d.dinhBien.map(function (r) {
    var cur = d.nhanVien.filter(function (n) { return active(n) && n.chi_nhanh_id === r.chi_nhanh_id && n.chuc_danh_id === r.chuc_danh_id && (!r.phong_ban_id || n.phong_ban_id === r.phong_ban_id); });
    var sl = Number(r.so_luong) || 0;
    return { r: r, dinh: sl, thuc: cur.length, thieu: sl - cur.length, list: cur };
  });
}

/* ================= KHUNG ỨNG DỤNG ================= */
var MENU = [
  ['Tổng quan', [['dashboard', 'dashboard', 'Tổng quan'], ['canh-bao', 'bell', 'Cảnh báo', 'alert']]],
  ['Nhân sự', [['nv', 'users', 'Hồ sơ nhân viên'], ['so-do', 'org', 'Sơ đồ tổ chức'], ['dinh-bien', 'target', 'Định biên & khung lương'], ['mau-hd', 'file-sign', 'Mẫu hợp đồng', 'edit']]],
  ['Vận hành', [['cham-cong', 'clock', 'Chấm công'], ['nghi-phep', 'sun', 'Nghỉ phép', 'leave'], ['ktkl', 'award', 'Khen thưởng – Kỷ luật']]],
  ['Phân tích', [['bao-cao', 'chart', 'Báo cáo']]],
  ['Hệ thống', [['nhap-excel', 'upload', 'Nhập từ Excel', 'edit'], ['danh-muc', 'folder', 'Danh mục', 'edit'], ['tai-khoan', 'shield', 'Tài khoản & phân quyền', 'admin'], ['cau-hinh', 'settings', 'Cấu hình', 'admin']]]
];
var MENU_NV = [['Của tôi', [['toi', 'idcard', 'Hồ sơ của tôi'], ['cham-cong', 'clock', 'Chấm công'], ['nghi-phep', 'sun', 'Nghỉ phép']]]];

function renderLogin(msg) {
  S.data = null;
  var br = brand();
  $('#root').innerHTML = '<div class="login">' +
    '<section class="login-art"><div class="art-inner"><div id="lgo2">' + logoHtml(br.logo_url, 'xl') + '</div>' +
    '<h2 id="ldv2">' + esc(br.ten_don_vi || 'Hệ thống quản lý nhân sự') + '</h2><p>Hồ sơ, hợp đồng, chấm công, nghỉ phép và báo cáo nhân sự trên một nền tảng — dùng mượt trên cả điện thoại.</p>' +
    '<ul class="feat"><li>' + ic('users') + 'Hồ sơ & sơ đồ tổ chức</li><li>' + ic('clock') + 'Chấm công GPS trên điện thoại</li><li>' + ic('bell') + 'Cảnh báo hợp đồng tự động</li><li>' + ic('chart') + 'Báo cáo trực quan</li></ul></div>' +
    '<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div></section>' +
    '<section class="login-form"><form class="box" id="lf"><div class="m-brand"><div id="lgo">' + logoHtml(br.logo_url, 'lg') + '</div></div>' +
    '<h1>Đăng nhập</h1><p class="muted" id="ldv" style="margin:6px 0 22px">' + esc(br.ten_don_vi || 'Chào mừng bạn quay lại') + '</p>' +
    (msg ? '<div class="alert bad">' + ic('alert-circle') + '<span>' + esc(msg) + '</span></div>' : '') +
    '<label class="f"><span>Tên đăng nhập / Mã NV / SĐT</span><div class="inp-ic">' + ic('idcard') + '<input type="text" name="username" value="' + esc(store('hr_user') || '') + '" autocomplete="username" required placeholder="Nhập tên đăng nhập"></div></label><div style="height:14px"></div>' +
    pwFld('Mật khẩu', 'password', ' autocomplete="current-password" required placeholder="Nhập mật khẩu"') +
    '<label class="chk"><input type="checkbox" name="remember"' + (store('hr_remember') === '0' ? '' : ' checked') + '><span class="box-c">' + ic('check', 14) + '</span> Ghi nhớ đăng nhập (30 ngày)</label>' +
    '<button class="btn pri lgbtn">' + ic('login') + ' Đăng nhập</button>' +
    (!IN_GAS && !window.DEMO_API ? '<div class="login-foot"><span class="srv">' + ic('building', 14) + 'Máy chủ: ' + esc(apiUrl().replace(/^https:\/\/script\.google\.com\/macros\/s\/(.{6}).*$/, '…$1…')) + '</span><a href="javascript:void 0" id="chgSrv" class="srv">Đổi</a>' + (canInstall() ? '<a href="javascript:void 0" id="instL">' + ic('download', 14) + 'Cài app</a>' : '') + '</div>' : '') +
    (window.DEMO_ACCOUNTS ? '<div class="demo-q"><div class="small muted" style="margin-bottom:8px">Bản demo — đăng nhập nhanh:</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + window.DEMO_ACCOUNTS.map(function (a, i) { return '<button type="button" class="btn sm" data-demo="' + i + '">' + esc(a[2]) + '</button>'; }).join('') + '</div></div>' : '') +
    '</form></section></div>';
  var f = $('#lf');
  // lấy logo & tên đơn vị mới nhất (không cần đăng nhập)
  var pub = function () {
    rawApi(null, 'publicInfo', {}).then(function (r) { if (r && r.ok) applyBrand(r.data); }, function () { });
  };
  var applyBrand = function (b) {
    var old = brand(); store('hr_brand', JSON.stringify(b));
    if (!$('#lgo')) return;
    if (b.app_url && IN_GAS) APP_URL = b.app_url;
    applyTheme(b.mau_giao_dien);
    if (old.logo_url !== b.logo_url) { $('#lgo').innerHTML = logoHtml(b.logo_url, 'lg'); $('#lgo2').innerHTML = logoHtml(b.logo_url, 'xl'); }
    if (b.ten_don_vi) { $('#ldv').textContent = b.ten_don_vi; $('#ldv2').textContent = b.ten_don_vi; }
  };
  try { pub(); } catch (e) { }
  if ($('#chgSrv')) $('#chgSrv').onclick = function () { renderSetup(); };
  if ($('#instL')) $('#instL').onclick = installApp;
  f.onsubmit = function (e) {
    e.preventDefault(); var v = formData(f);
    v.remember = v.remember === '1';
    api('login', v).then(function (r) {
      // Lưu token để tab mới dùng chung phiên. Không ghi nhớ: phiên hết hạn sau 6 giờ không dùng.
      S.token = r.token; store('hr_remember', v.remember ? '1' : '0'); store('hr_token', r.token);
      store('hr_user', v.remember ? v.username : null);
      boot();
    }, function () { });
  };
  $$('[data-demo]').forEach(function (b) { b.onclick = function () { var a = window.DEMO_ACCOUNTS[+b.dataset.demo]; f.username.value = a[0]; f.password.value = a[1]; f.requestSubmit ? f.requestSubmit() : f.onsubmit(new Event('submit')); }; });
}

/* Màn hình kết nối máy chủ (lần đầu mở bản web trên GitHub Pages) */
function renderSetup(msg) {
  S.data = null;
  $('#root').innerHTML = '<div class="login single"><form class="box" id="sf"><div class="logo lg">' + ic('building', 24) + '</div><h1>Kết nối máy chủ</h1>' +
    '<p class="muted" style="margin:6px 0 18px">Dán <b>link ứng dụng web</b> của Google Apps Script (dạng <code>https://script.google.com/macros/s/…/exec</code>). Chỉ cần làm một lần trên mỗi thiết bị.</p>' +
    (msg ? '<div class="alert bad">' + ic('alert-circle') + '<span>' + esc(msg) + '</span></div>' : '') +
    fld('Link máy chủ Apps Script', 'url', apiUrl(), 'text', { ph: 'https://script.google.com/macros/s/…/exec', attr: ' required autocomplete="off" inputmode="url"' }) +
    '<button class="btn pri lgbtn">' + ic('login') + ' Kết nối</button>' +
    '<p class="small muted" style="margin-top:14px">Quản trị có thể điền sẵn link này vào tệp <code>web/config.js</code> trên GitHub để mọi người không phải nhập.</p></form></div>';
  $('#sf').onsubmit = function (e) {
    e.preventDefault();
    var url = e.target.url.value.trim().replace(/\/dev$/, '/exec');
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) return renderSetup('Link phải bắt đầu bằng https://script.google.com/');
    busy(true);
    rawApi(null, 'publicInfo', {}, url).then(function (r) {
      busy(false);
      if (!r || !r.ok) return renderSetup((r && r.error) || 'Máy chủ không phản hồi đúng.');
      lsSet('hr_api_url', url); store('hr_brand', JSON.stringify(r.data)); applyTheme(r.data.mau_giao_dien);
      toast('Đã kết nối ' + (r.data.ten_don_vi || 'máy chủ'), 'ok'); renderLogin();
    }, function (err) { busy(false); renderSetup('Không kết nối được: ' + (err && err.message || err) + '. Kiểm tra link và chế độ triển khai "Bất kỳ ai".'); });
  };
}
function boot() {
  return api('bootstrap').then(function (d) {
    if (d.app_url && IN_GAS) APP_URL = d.app_url;
    if (d.app_version && IN_GAS && d.app_version !== APP_VERSION && APP_VERSION.indexOf('__') < 0) showUpdate(d.app_version);
    prep(d);
    if (d.user.phai_doi_mk) return forcePw();
    renderShell(); route();
  }, function () { });
}
function reload(retry) {
  return api('bootstrap').then(function (d) { prep(d); renderNav(); route(); }, function (e) {
    var v = $('#view');
    if (v && !v.children.length) viewError('Không tải lại được dữ liệu: ' + (e && e.message || e)); // màn hình trống → báo lỗi
    else if (!retry && !(e && /phiên đăng nhập/i.test(e.message || ''))) setTimeout(function () { reload(true).catch(function () { }); }, 2500); // giữ dữ liệu đang hiện, thử lại 1 lần
    throw e;
  });
}
function refreshData() { reload().then(function () { toast('Đã làm mới dữ liệu', 'ok'); }, function () { }); }
/** Hiện lỗi trong vùng nội dung thay vì để trống màn hình */
function viewError(msg) {
  var v = $('#view'); if (!v) return;
  v.innerHTML = '<div class="card"><div class="bd" style="text-align:center;padding:36px 20px"><div class="kic" style="margin:0 auto 12px;width:48px;height:48px;border-radius:14px;background:var(--bad-soft);color:var(--bad);display:grid;place-items:center">' + ic('alert-circle', 24) + '</div>' +
    '<h2>Không hiển thị được trang này</h2><p class="muted small" style="margin:8px auto 16px;max-width:520px;overflow-wrap:anywhere">' + esc(msg) + '</p><button class="btn pri" id="vrl">' + ic('refresh') + 'Tải lại dữ liệu</button> <a class="btn" href="#/nv">Về danh sách</a></div></div>';
  $('#vrl').onclick = function () { reload().catch(function () { }); };
}

function forcePw() {
  $('#root').innerHTML = '<div class="login single"><form class="box" id="pf"><div class="logo lg">' + ic('key', 24) + '</div><h1>Đổi mật khẩu</h1><p class="muted" style="margin:4px 0 16px">Đây là lần đăng nhập đầu tiên, vui lòng đặt mật khẩu mới.</p>' +
    pwFld('Mật khẩu hiện tại', 'old', ' required') + '<div style="height:10px"></div>' +
    pwFld('Mật khẩu mới (≥ 6 ký tự)', 'new', ' required minlength="6"') + '<div style="height:10px"></div>' +
    pwFld('Nhập lại mật khẩu mới', 'new2', ' required') +
    '<button class="btn pri" style="width:100%;justify-content:center;margin-top:16px;padding:11px">Lưu mật khẩu</button><button type="button" class="btn ghost" id="lo" style="width:100%;justify-content:center;margin-top:6px">Đăng xuất</button></form></div>';
  $('#pf').onsubmit = function (e) {
    e.preventDefault(); var v = formData(e.target);
    if (v.new !== v.new2) return toast('Mật khẩu nhập lại không khớp', 'bad');
    api('changePassword', v).then(function () { toast('Đã đổi mật khẩu', 'ok'); boot(); });
  };
  $('#lo').onclick = logout;
}
function logout() { var done = function () { S.token = null; store('hr_token', null); try { sessionStorage.removeItem('hr_token'); } catch (e) { } S.path = ''; renderLogin(); }; api('logout').then(done, done); }

function renderShell() {
  $('#root').innerHTML = '<div id="app"><aside id="side"></aside><main id="main">' +
    '<header id="top"><button class="tb-btn" id="hb" aria-label="Menu">' + ic('menu', 22) + '</button><span id="tlogo"></span><b id="tt">Nhân sự</b>' +
    '<button class="tb-btn" id="trf" aria-label="Làm mới dữ liệu" title="Làm mới dữ liệu">' + ic('refresh', 20) + '</button><a class="tb-btn" id="tbell" href="#/canh-bao" aria-label="Cảnh báo">' + ic('bell', 21) + '<i class="dot hide"></i></a><span class="tb-av" id="tav"></span></header>' +
    '<div id="view"></div></main><nav id="bnav"></nav></div>';
  $('#hb').onclick = openSide;
  $('#trf').onclick = refreshData;
  renderNav();
}
function openSide() { $('#side').classList.add('open'); var sh = document.createElement('div'); sh.id = 'shade'; sh.onclick = closeSide; document.body.appendChild(sh); document.body.classList.add('noscroll'); }
function closeSide() { var sd = $('#side'); if (sd) sd.classList.remove('open'); var s = $('#shade'); if (s) s.remove(); document.body.classList.remove('noscroll'); }
function navBadge(it) { var d = S.data; return it[3] === 'alert' ? d.alerts.total : it[3] === 'leave' && canEdit() ? d.alerts.choDuyet.length : 0; }
function renderNav() {
  var d = S.data, u = d.user, menu = u.vai_tro === 'NHAN_VIEN' ? MENU_NV : MENU;
  if (u.vai_tro !== 'NHAN_VIEN' && u.nv_id) menu = [['Của tôi', [['toi', 'idcard', 'Hồ sơ của tôi']]]].concat(menu);
  store('hr_brand', JSON.stringify({ ten_don_vi: d.config.ten_don_vi, logo_url: d.config.logo_url, mau_giao_dien: d.config.mau_giao_dien, app_url: APP_URL }));
  var me = u.nv_id && d.M.nv[u.nv_id];
  var html = '<div class="brand">' + logoHtml(d.config.logo_url) + '<div class="bt"><b>' + esc(d.config.ten_don_vi) + '</b><span>Quản lý nhân sự</span></div><button class="side-x" onclick="closeSide()" aria-label="Đóng">' + ic('x', 20) + '</button></div><nav>';
  menu.forEach(function (g) {
    var items = g[1].filter(function (it) { return !it[3] || (it[3] === 'admin' ? isAdmin() : it[3] === 'edit' ? canEdit() : true); });
    if (!items.length) return;
    html += '<div class="grp">' + g[0] + '</div>';
    items.forEach(function (it) {
      var b = navBadge(it);
      html += '<a class="it" href="#/' + it[0] + '" data-r="' + it[0] + '"><span class="ic">' + ic(it[1], 19) + '</span><span class="lb">' + it[2] + '</span>' + (b ? '<span class="bdg">' + b + '</span>' : '') + '</a>';
    });
  });
  html += '<a class="it" href="javascript:void 0" id="rfB"><span class="ic">' + ic('refresh', 19) + '</span><span class="lb">Làm mới dữ liệu</span></a>';
  if (canInstall()) html += '<a class="it inst" href="javascript:void 0" id="instB"><span class="ic">' + ic('download', 19) + '</span><span class="lb">Cài app lên điện thoại</span></a>';
  html += '<div class="ver">Phiên bản ' + esc(APP_VERSION.indexOf('__') === 0 ? 'dev' : APP_VERSION) + '</div>';
  html += '</nav><div class="me">' + (me ? avatar(me) : '<span class="av">' + esc(initials(u.ho_ten || u.id)) + '</span>') + '<div class="mi"><b>' + esc(u.ho_ten || u.id) + '</b><span>' + esc(u.vai_tro_ten) + '</span></div>' +
    '<button class="icb" id="chpw" title="Đổi mật khẩu">' + ic('key', 17) + '</button><button class="icb" id="lout" title="Đăng xuất">' + ic('logout', 17) + '</button></div>';
  $('#side').innerHTML = html;
  $('#lout').onclick = logout;
  $('#rfB').onclick = function () { closeSide(); refreshData(); };
  if ($('#instB')) $('#instB').onclick = function () { closeSide(); installApp(); };
  if (isAdmin() && !IN_GAS && (Number(d.api_version) || 0) < REQUIRED_API && !$('#apiw')) {
    var w = document.createElement('div'); w.id = 'apiw'; w.className = 'alert bad apiw';
    w.innerHTML = ic('alert') + '<span><b>Máy chủ Apps Script đang chạy bản cũ</b> (API ' + (d.api_version || 1) + ', cần ' + REQUIRED_API + '). Hãy cập nhật Core.gs/Server.gs trên Apps Script (hoặc để GitHub Actions tự triển khai) rồi tạo Phiên bản mới.</span>';
    var mn = $('#main'); if (mn) mn.insertBefore(w, $('#view'));
  }
  $('#chpw').onclick = changePwModal;
  var tl = $('#tlogo'); if (tl) tl.innerHTML = d.config.logo_url ? logoHtml(d.config.logo_url, 'sm') : '';
  var tav = $('#tav'); if (tav) { tav.innerHTML = me ? avatar(me) : '<span class="av">' + esc(initials(u.ho_ten || u.id)) + '</span>'; tav.onclick = openSide; }
  var bell = $('#tbell'); if (bell) { bell.classList.toggle('hide', u.vai_tro === 'NHAN_VIEN'); $('.dot', bell).classList.toggle('hide', !d.alerts.total); }
  // thanh điều hướng dưới (điện thoại)
  var bn = u.vai_tro === 'NHAN_VIEN' ? [['toi', 'idcard', 'Hồ sơ'], ['cham-cong', 'clock', 'Chấm công'], ['nghi-phep', 'sun', 'Nghỉ phép']]
    : [['dashboard', 'dashboard', 'Tổng quan'], ['nv', 'users', 'Nhân viên'], ['cham-cong', 'clock', 'Chấm công'], ['nghi-phep', 'sun', 'Nghỉ phép', 'leave']];
  $('#bnav').innerHTML = bn.map(function (it) { var b = navBadge(it); return '<a href="#/' + it[0] + '" data-r="' + it[0] + '">' + ic(it[1], 22) + '<span>' + it[2] + '</span>' + (b ? '<i class="bdg">' + b + '</i>' : '') + '</a>'; }).join('') +
    '<button type="button" id="bmore">' + ic('grid', 22) + '<span>Thêm</span></button>';
  $('#bmore').onclick = openSide;
}
function changePwModal() {
  modal('Đổi mật khẩu', '<div class="grid">' + pwFld('Mật khẩu hiện tại', 'old') + pwFld('Mật khẩu mới', 'new') + '</div>', [{ t: 'Hủy' }, { t: 'Lưu', c: 'pri', f: function (m) { return api('changePassword', formData(m)).then(function () { toast('Đã đổi mật khẩu', 'ok'); }); } }]);
}

var VIEWS = {};
function route() {
  if (!S.data) return;
  S.charts.forEach(function (c) { try { c.destroy(); } catch (e) { } }); S.charts = [];
  applyTheme(S.data.config.mau_giao_dien); // bỏ màu đang xem thử nếu chưa lưu
  var h = S.path || (role() === 'NHAN_VIEN' ? 'toi' : 'dashboard');
  var parts = h.split('/'), name = parts[0];
  if (role() === 'NHAN_VIEN' && ['toi', 'cham-cong', 'nghi-phep'].indexOf(name) < 0) name = 'toi';
  $$('#side a.it, #bnav a').forEach(function (a) { a.classList.toggle('on', a.dataset.r === name); });
  var v = $('#view'); v.innerHTML = '';
  try { window.scrollTo(0, 0); } catch (e) { }
  try { (VIEWS[name] || VIEWS.dashboard)(v, parts.slice(1)); }
  catch (e) { try { console.error(e); } catch (x) { } viewError('Lỗi hiển thị (' + name + '): ' + (e && e.message || e)); }
  var on = $('#side a.it.on .lb'); $('#tt').textContent = on ? on.textContent : (name === 'nv' ? 'Hồ sơ nhân viên' : 'Nhân sự');
}
/* Điều hướng nội bộ: Apps Script chạy trong iframe nên không dựa vào location.hash */
function go(h) {
  S.path = String(h || '').replace(/^#?\/?/, '');
  try {
    if (IN_GAS && google.script.history) google.script.history.push({ page: S.path }, { page: S.path }, '');
    else if (location.hash !== '#/' + S.path) history.pushState(null, '', '#/' + S.path);
  } catch (e) { }
  route();
}
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-go],a[href^="#/"]');
  if (!a) return;
  // Ctrl/⌘/Shift + click: để trình duyệt tự mở tab/cửa sổ mới bằng link đầy đủ
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) { if (a.getAttribute('href').indexOf('#/') === 0) { e.preventDefault(); openNewTab(a.getAttribute('href').slice(2)); } return; }
  e.preventDefault();
  closeSide();
  go(a.getAttribute('data-go') || a.getAttribute('href').slice(2));
});
// Nút Back/Forward của trình duyệt & điện thoại (khi chạy ngoài Apps Script)
window.addEventListener('popstate', function () {
  if (IN_GAS) return;
  var ov = document.querySelector('.ov'); if (ov && ov.close) { ov.close(); }
  var p = location.hash.replace(/^#\/?/, '');
  if (p !== S.path) { S.path = p; route(); }
});
(function initPath() {
  try { S.path = location.hash.replace(/^#\/?/, ''); } catch (e) { S.path = ''; }
  try {
    if (window.google && google.script && google.script.url) {
      google.script.url.getLocation(function (l) {
        var p = (l.parameter && l.parameter.page) || String(l.hash || '').replace(/^\/?/, '');
        if (p && !S.path) { S.path = p; if (S.data) route(); }
      });
      google.script.history.setChangeHandler(function (e) { var p = (e.location.parameter && e.location.parameter.page) || ''; if (p !== S.path) { S.path = p; route(); } });
    }
  } catch (e) { }
})();
function chart(canvas, cfg) {
  if (!window.Chart || !canvas) { if (canvas) canvas.parentNode.innerHTML = '<div class="empty small">Không tải được thư viện biểu đồ (kiểm tra kết nối mạng)</div>'; return null; }
  var c = new Chart(canvas, cfg); S.charts.push(c); return c;
}
if (window.Chart) { Chart.defaults.font.family = "'Be Vietnam Pro',system-ui,sans-serif"; Chart.defaults.color = '#64748b'; Chart.defaults.plugins.legend.labels.boxWidth = 10; Chart.defaults.plugins.legend.labels.usePointStyle = true; Chart.defaults.plugins.tooltip && (Chart.defaults.plugins.tooltip.backgroundColor = '#0f172a', Chart.defaults.plugins.tooltip.padding = 10, Chart.defaults.plugins.tooltip.cornerRadius = 8); }
var COLORS = [TH.c1, '#f59e0b', '#10b981', '#ef4444', '#06b6d4', '#8b5cf6', '#f97316', '#64748b', '#a5b4fc', '#6ee7b7'];

/* ================= TỔNG QUAN ================= */
function monthsBack(n) { var t = S.data.today, out = []; for (var i = n - 1; i >= 0; i--) { var d = toD(t.slice(0, 7) + '-01'); d.setUTCMonth(d.getUTCMonth() - i); out.push(fmtD(d).slice(0, 7)); } return out; }
function monthEnd(m) { return fmtD(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0))); }
function headcountAt(list, day) { return list.filter(function (n) { var s = n.ngay_vao_lam || '0000'; if (s > day) return false; if (n.trang_thai === 'Nghỉ việc') return n.ngay_nghi && n.ngay_nghi > day; return true; }).length; }

VIEWS.dashboard = function (v) {
  var d = S.data, A = d.alerts, all = scoped(d.nhanVien), act = all.filter(active), m = d.today.slice(0, 7);
  var moi = all.filter(function (n) { return (n.ngay_vao_lam || '').slice(0, 7) === m; }).length;
  var nghi = all.filter(function (n) { return n.trang_thai === 'Nghỉ việc' && (n.ngay_nghi || '').slice(0, 7) === m; }).length;
  var inCN = function (x) { return !S.filterCN || (x.nv || x).chi_nhanh_id === S.filterCN; };
  var quy = act.reduce(function (s, n) { return s + (Number(n.luong) || 0) + (Number(n.phu_cap) || 0); }, 0);
  var thieu = A.thieu.filter(function (r) { return !S.filterCN || r.r.chi_nhanh_id === S.filterCN; }).reduce(function (s, r) { return s + r.thieu; }, 0);
  var u = d.user, hr = +new Date().getHours(), greet = hr < 11 ? 'Chào buổi sáng' : hr < 14 ? 'Chào buổi trưa' : hr < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  var wd = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][toD(d.today).getUTCDay()];
  v.innerHTML = '<section class="hero"><div class="hero-t"><span class="hero-d">' + ic('calendar', 15) + wd + ', ' + vd(d.today) + '</span><h1>' + greet + ', ' + esc(u.nv_id && d.M.nv[u.nv_id] ? d.M.nv[u.nv_id].ho_ten.split(' ').pop() : (u.ho_ten || u.id)) + '</h1>' +
    '<p>' + (A.total ? 'Có <b>' + A.total + '</b> việc cần chú ý và <b>' + A.choDuyet.length + '</b> đơn nghỉ chờ duyệt.' : 'Mọi thứ đều ổn — không có cảnh báo nào.') + '</p></div>' +
    '<div class="hero-a">' + (canEdit() ? '<button class="btn glass" data-hq="nv/moi">' + ic('user-plus') + 'Thêm nhân viên</button>' : '') + '<a class="btn glass" href="#/canh-bao">' + ic('bell') + 'Xem cảnh báo</a><a class="btn glass" href="#/cham-cong">' + ic('clock') + 'Chấm công</a></div>' +
    '<div class="hero-f">' + cnFilterSelect() + '</div><div class="blob b1"></div><div class="blob b2"></div></section>' +
    '<div class="kpis">' +
    kpi('Đang làm việc', act.length, act.filter(function (n) { return n.trang_thai === 'Thử việc'; }).length + ' thử việc · ' + act.filter(function (n) { return n.gioi_tinh === 'Nữ'; }).length + ' nữ', 'pri', 'nv', 'users') +
    kpi('Biến động tháng ' + m.slice(5) + '/' + m.slice(0, 4), '+' + moi + ' / −' + nghi, 'Vào làm / nghỉ việc', 'cyan', 'bao-cao', 'trend') +
    kpi('HĐ hết hạn / sắp hết', A.hdHet.filter(inCN).length + ' / ' + A.hdSap.filter(inCN).length, 'Trong ' + d.config.canh_bao_hd_ngay + ' ngày tới', A.hdHet.filter(inCN).length ? 'bad' : A.hdSap.filter(inCN).length ? 'warn' : 'ok', 'canh-bao', 'file') +
    kpi('Sắp hết thử việc', A.tvSap.filter(inCN).length + A.tvHet.filter(inCN).length, A.tvHet.filter(inCN).length + ' đã quá hạn', A.tvHet.filter(inCN).length ? 'bad' : A.tvSap.filter(inCN).length ? 'warn' : 'ok', 'canh-bao', 'hourglass') +
    kpi('Vị trí thiếu người', thieu, A.thieu.length + ' vị trí theo định biên', thieu ? 'warn' : 'ok', 'dinh-bien', 'target') +
    kpi('Đơn nghỉ chờ duyệt', A.choDuyet.filter(function (p) { return inCN(d.M.nv[p.nv_id] || {}); }).length, 'Nghỉ phép, ốm, việc riêng', A.choDuyet.length ? 'warn' : 'neutral', 'nghi-phep', 'sun') +
    kpi('Quỹ lương tháng', quy ? (quy / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr' : '—', 'Lương + phụ cấp đang hưởng', 'violet', 'bao-cao', 'wallet') +
    kpi('Tuổi bình quân', avgAge(act) || '—', 'Thâm niên TB ' + avgTenure(act) + ' năm', 'cyan', 'bao-cao', 'briefcase') +
    '</div>' +
    '<div class="grid g2" style="margin-bottom:14px"><div class="card"><div class="hd"><h2>Biến động nhân sự 12 tháng</h2></div><div class="bd"><div class="chartbox"><canvas id="c1"></canvas></div></div></div>' +
    '<div class="card"><div class="hd"><h2>Nhân sự theo chi nhánh</h2></div><div class="bd"><div class="chartbox"><canvas id="c2"></canvas></div></div></div></div>' +
    '<div class="grid g3" style="margin-bottom:14px"><div class="card"><div class="hd"><h2>Loại hợp đồng</h2></div><div class="bd"><div class="chartbox" style="height:230px"><canvas id="c3"></canvas></div></div></div>' +
    '<div class="card"><div class="hd"><h2>Trình độ</h2></div><div class="bd"><div class="chartbox" style="height:230px"><canvas id="c4"></canvas></div></div></div>' +
    '<div class="card"><div class="hd"><h2>' + ic('gift') + ' Sinh nhật tháng này</h2></div><div class="bd" style="max-height:262px;overflow:auto;padding-top:4px">' +
    (A.sn.filter(inCN).map(function (n) { return '<div class="list-row">' + avatar(n) + '<div class="grow"><a href="#/nv/' + n.id + '"><b>' + esc(n.ho_ten) + '</b></a><div class="small muted">' + esc(cdName(n.chuc_danh_id)) + '</div></div><span class="chip ' + (n.ngay_sinh.slice(8) === d.today.slice(8) ? 'warn' : '') + '">' + n.ngay_sinh.slice(8) + '/' + n.ngay_sinh.slice(5, 7) + '</span></div>'; }).join('') || '<div class="empty">Không có</div>') +
    '</div></div></div>';
  bindCN('fCN', function () { route(); });
  $$('[data-hq]', v).forEach(function (b) { b.onclick = function () { nvForm(null); }; });
  $$('.kpi.link', v).forEach(function (k) { k.onclick = function () { go(k.dataset.kgo); }; });
  var ms = monthsBack(12);
  chart($('#c1'), { data: { labels: ms.map(function (x) { return x.slice(5) + '/' + x.slice(2, 4); }), datasets: [
    { type: 'bar', label: 'Vào làm', data: ms.map(function (x) { return all.filter(function (n) { return (n.ngay_vao_lam || '').slice(0, 7) === x; }).length; }), backgroundColor: TH.c1, borderRadius: 6, maxBarThickness: 18, yAxisID: 'y' },
    { type: 'bar', label: 'Nghỉ việc', data: ms.map(function (x) { return all.filter(function (n) { return n.trang_thai === 'Nghỉ việc' && (n.ngay_nghi || '').slice(0, 7) === x; }).length; }), backgroundColor: '#f43f5e', borderRadius: 6, maxBarThickness: 18, yAxisID: 'y' },
    { type: 'line', label: 'Tổng nhân sự', data: ms.map(function (x) { return headcountAt(all, monthEnd(x)); }), borderColor: '#f59e0b', backgroundColor: '#f59e0b', tension: .35, pointRadius: 3, borderWidth: 2.5, yAxisID: 'y1' }] },
    options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: GRID() } }, y1: { position: 'right', beginAtZero: false, grid: { display: false }, ticks: { precision: 0 } }, x: { grid: { display: false } } } } });
  var cns = d.chiNhanh.filter(function (c) { return !S.filterCN || c.id === S.filterCN; });
  chart($('#c2'), { type: 'bar', data: { labels: cns.map(function (c) { return c.ten.replace(/^Bưu điện xã /, 'BĐ '); }), datasets: [{ label: 'Nam', data: cns.map(function (c) { return act.filter(function (n) { return n.chi_nhanh_id === c.id && n.gioi_tinh === 'Nam'; }).length; }), backgroundColor: TH.c1, borderRadius: 6, maxBarThickness: 22 }, { label: 'Nữ', data: cns.map(function (c) { return act.filter(function (n) { return n.chi_nhanh_id === c.id && n.gioi_tinh !== 'Nam'; }).length; }), backgroundColor: '#f472b6', borderRadius: 6, maxBarThickness: 22 }] }, options: { indexAxis: 'y', maintainAspectRatio: false, scales: { x: { stacked: true, ticks: { precision: 0 }, grid: { color: GRID() } }, y: { stacked: true, grid: { display: false } } } } });
  donut($('#c3'), group(act, function (n) { return lhdName(n.loai_hd_id) || 'Chưa có'; }));
  var td = group(act, function (n) { return n.trinh_do || 'Chưa cập nhật'; });
  chart($('#c4'), { type: 'bar', data: { labels: td.map(function (x) { return x[0]; }), datasets: [{ data: td.map(function (x) { return x[1]; }), backgroundColor: '#06b6d4', borderRadius: 6, maxBarThickness: 28 }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { ticks: { precision: 0 }, grid: { color: GRID() } }, x: { grid: { display: false } } } } });
};
function kpi(l, v, s, cls, link, icon) {
  icon = icon || { ok: 'check-circle', warn: 'alert', bad: 'alert-circle' }[cls] || 'trend';
  return '<div class="card kpi ' + (cls || 'neutral') + (link ? ' link' : '') + '"' + (link ? ' data-kgo="' + link + '"' : '') + '><div class="kt"><span class="l">' + esc(l) + '</span><span class="kic">' + ic(icon, 18) + '</span></div><div class="v">' + esc(v) + '</div><div class="s">' + esc(s || '') + '</div></div>';
}
function group(list, f) { var m = {}; list.forEach(function (x) { var k = f(x); m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
function donut(cv, g) { return chart(cv, { type: 'doughnut', data: { labels: g.map(function (x) { return x[0]; }), datasets: [{ data: g.map(function (x) { return x[1]; }), backgroundColor: COLORS, borderWidth: 2, borderColor: '#fff' }] }, options: { maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: window.innerWidth < 700 ? 'bottom' : 'right', labels: { font: { size: 11 }, usePointStyle: true, pointStyle: 'circle' } } } } }); }
function avgAge(list) { var a = list.map(function (n) { return age(n.ngay_sinh); }).filter(function (x) { return x !== null; }); return a.length ? (a.reduce(function (s, x) { return s + x; }, 0) / a.length).toFixed(1) : ''; }
function avgTenure(list) { var a = list.map(function (n) { var s = n.ngay_vao_lam || n.ngay_vao_nganh; return s ? diffDays(s, S.data.today) / 365.25 : null; }).filter(function (x) { return x !== null; }); return a.length ? (a.reduce(function (s, x) { return s + x; }, 0) / a.length).toFixed(1) : '—'; }
