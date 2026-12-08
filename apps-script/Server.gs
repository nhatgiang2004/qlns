/* ============================================================
 * SERVER — Google Apps Script
 * Lưu dữ liệu vào các sheet "HR_<Bảng>" trong chính file Google Sheets này.
 * ============================================================ */
var TZ = 'Asia/Ho_Chi_Minh';
var SHEET_PREFIX = 'HR_';
var SESSION_TTL = 21600; // 6 giờ (tối đa của CacheService)

/* ---------------- Web app ---------------- */
function doGet(e) {
  // API dạng GET đơn giản để kiểm tra kết nối: .../exec?api=ping
  if (e && e.parameter && e.parameter.api) return json_(HR.handle(makeEnv_(), null, 'publicInfo', {}));
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Quản lý nhân sự')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** API JSON cho giao diện chạy trên GitHub Pages: POST {token, action, payload} (Content-Type: text/plain) */
function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { return json_({ ok: false, error: 'Yêu cầu không hợp lệ.' }); }
  return json_(api(body.token, body.action, body.payload));
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Được gọi từ trình duyệt: google.script.run.api(token, action, payload) */
function api(token, action, payload) {
  var lock = null;
  if (HR.WRITE_ACTIONS[action]) {
    lock = LockService.getScriptLock();
    if (!lock.tryLock(25000)) return { ok: false, error: 'Hệ thống đang bận, vui lòng thử lại sau vài giây.' };
  }
  try {
    var res = HR.handle(makeEnv_(), token, action, payload);
    return JSON.parse(JSON.stringify(res));
  } finally {
    if (lock) lock.releaseLock();
  }
}

/* ---------------- Môi trường cho Core ---------------- */
function ss_() {
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function makeEnv_() {
  var ss = ss_();
  var cache = {};
  var cacheSvc = CacheService.getScriptCache();

  function sheetOf(t) {
    var name = SHEET_PREFIX + t, sh = ss.getSheetByName(name);
    if (!sh) sh = createTableSheet_(ss, t);
    return sh;
  }
  function load(t) {
    if (cache[t]) return cache[t];
    var cols = HR.SCHEMA[t], sh = sheetOf(t);
    ensureColumns_(sh, cols);
    var last = sh.getLastRow();
    var rows = [], rowOf = {};
    if (last > 1) {
      var vals = sh.getRange(2, 1, last - 1, cols.length).getValues();
      for (var i = 0; i < vals.length; i++) {
        var v = vals[i]; if (v[0] === '' || v[0] === null) continue;
        var o = {};
        for (var j = 0; j < cols.length; j++) o[cols[j]] = cell_(v[j], cols[j]);
        rows.push(o); rowOf[o.id] = i + 2;
      }
    }
    cache[t] = { rows: rows, rowOf: rowOf, sh: sh, cols: cols };
    return cache[t];
  }
  function toRow(t, o) { return HR.SCHEMA[t].map(function (c) { var v = o[c]; return v === undefined || v === null ? '' : (typeof v === 'number' ? v : String(v)); }); }

  var db = {
    all: function (t) { return load(t).rows; },
    get: function (t, id) { var c = load(t); var r = c.rowOf[id]; if (!r) return null; for (var i = 0; i < c.rows.length; i++) if (c.rows[i].id === id) return c.rows[i]; return null; },
    insert: function (t, o) { db.insertMany(t, [o]); },
    insertMany: function (t, arr) {
      if (!arr || !arr.length) return;
      var c = load(t), start = Math.max(c.sh.getLastRow(), 1) + 1, need = start + arr.length - 1 - c.sh.getMaxRows();
      if (need > 0) c.sh.insertRowsAfter(c.sh.getMaxRows(), need + 200);
      c.sh.getRange(start, 1, arr.length, c.cols.length).setValues(arr.map(function (o) { return toRow(t, o); }));
      arr.forEach(function (o, i) { var copy = {}; c.cols.forEach(function (k) { copy[k] = o[k] === undefined ? '' : o[k]; }); c.rows.push(copy); c.rowOf[copy.id] = start + i; });
    },
    update: function (t, id, patch) {
      var c = load(t), r = c.rowOf[id]; if (!r) return;
      var obj = db.get(t, id); for (var k in patch) if (c.cols.indexOf(k) >= 0) obj[k] = patch[k];
      c.sh.getRange(r, 1, 1, c.cols.length).setValues([toRow(t, obj)]);
    },
    remove: function (t, id) {
      var c = load(t), r = c.rowOf[id]; if (!r) return;
      c.sh.deleteRow(r); delete cache[t];
    }
  };

  return {
    db: db,
    today: function () { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); },
    nowTime: function () { return Utilities.formatDate(new Date(), TZ, 'HH:mm'); },
    nowISO: function () { return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'HH:mm:ss"); },
    uid: function (p) { return (p || '') + Utilities.getUuid().replace(/-/g, '').slice(0, 10); },
    hash: function (s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); },
    session: {
      get: function (tok) {
        if (!tok) return null;
        var u = cacheSvc.get('tok_' + tok);
        if (u) { cacheSvc.put('tok_' + tok, u, SESSION_TTL); return u; }
        var raw = PropertiesService.getScriptProperties().getProperty('rem_' + tok);
        if (!raw) return null;
        try { var o = JSON.parse(raw); if (o.exp > Date.now()) { cacheSvc.put('tok_' + tok, o.u, SESSION_TTL); return o.u; } } catch (e) { }
        PropertiesService.getScriptProperties().deleteProperty('rem_' + tok); return null;
      },
      put: function (tok, u, days) {
        cacheSvc.put('tok_' + tok, u, SESSION_TTL);
        if (days) { cleanupSessions_(); PropertiesService.getScriptProperties().setProperty('rem_' + tok, JSON.stringify({ u: u, exp: Date.now() + days * 86400000 })); }
      },
      remove: function (tok) { cacheSvc.remove('tok_' + tok); PropertiesService.getScriptProperties().deleteProperty('rem_' + tok); }
    },
    upload: function (file, folderName) { return uploadToDrive_(db, file, folderName); },
    withLock: function (fn) {
      var l = LockService.getScriptLock();
      if (!l.tryLock(5000)) return; // bận: lần sau sẽ áp dụng
      try { fn(); } finally { l.releaseLock(); }
    },
    appUrl: function () { try { return ScriptApp.getService().getUrl() || ''; } catch (e) { return ''; } }
  };
}

/** Xóa các phiên "ghi nhớ đăng nhập" đã hết hạn */
function cleanupSessions_() {
  var props = PropertiesService.getScriptProperties(), all = props.getProperties(), now = Date.now();
  Object.keys(all).forEach(function (k) { if (k.indexOf('rem_') !== 0) return; try { if (JSON.parse(all[k]).exp < now) props.deleteProperty(k); } catch (e) { props.deleteProperty(k); } });
}

function cell_(v, col) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  if (typeof v === 'string' && v && col.indexOf('ngay_') === 0 && !/^\d{4}-\d{2}-\d{2}$/.test(v)) {
    var nd = HR.normDate(v); if (nd && nd !== 'INVALID') return nd; // ngày gõ tay trên Sheet, VD 12/11/1975
  }
  if (HR.NUMERIC[col]) return v === '' ? '' : Number(v);
  return v === null || v === undefined ? '' : String(v);
}

/** Phiên bản mới thêm cột vào bảng (VD mau_hd_id): bổ sung tiêu đề & định dạng ở cuối, không đụng dữ liệu cũ */
function ensureColumns_(sh, cols) {
  var lastCol = Math.max(sh.getLastColumn(), 1);
  if (lastCol >= cols.length) return;
  if (sh.getMaxColumns() < cols.length) sh.insertColumnsAfter(sh.getMaxColumns(), cols.length - sh.getMaxColumns());
  var head = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  for (var i = 0; i < lastCol; i++) if (String(head[i]) !== cols[i]) throw new Error('Cột thứ ' + (i + 1) + ' của sheet ' + sh.getName() + ' là "' + head[i] + '", cần "' + cols[i] + '". Không tự thêm cột để tránh lệch dữ liệu.');
  var add = cols.slice(lastCol);
  sh.getRange(1, lastCol + 1, 1, add.length).setValues([add]).setFontWeight('bold').setBackground('#1f4e79').setFontColor('#ffffff');
  sh.getRange(1, lastCol + 1, sh.getMaxRows(), add.length).setNumberFormat('@');
}

function createTableSheet_(ss, t) {
  var cols = HR.SCHEMA[t], sh = ss.insertSheet(SHEET_PREFIX + t);
  if (sh.getMaxColumns() < cols.length) sh.insertColumnsAfter(sh.getMaxColumns(), cols.length - sh.getMaxColumns());
  sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#1f4e79').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  // Cột văn bản thuần để không mất số 0 đầu (SĐT, CCCD, mã NV) và ngày không bị đổi định dạng
  sh.getRange(1, 1, sh.getMaxRows(), cols.length).setNumberFormat('@');
  cols.forEach(function (c, i) { if (HR.NUMERIC[c]) sh.getRange(2, i + 1, sh.getMaxRows() - 1, 1).setNumberFormat('#,##0'); });
  return sh;
}

/* ---------------- Google Drive ---------------- */
function rootFolder_(db) {
  var cfg = db.get('CauHinh', 'drive_folder_id'), id = cfg && cfg.value;
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { } }
  var f = DriveApp.createFolder('HR - Tài liệu nhân sự');
  if (cfg) db.update('CauHinh', 'drive_folder_id', { value: f.getId() });
  else db.insert('CauHinh', { id: 'drive_folder_id', value: f.getId(), mo_ta: 'ID thư mục Google Drive lưu tài liệu' });
  return f;
}
function uploadToDrive_(db, file, folderName) {
  if (String(file.base64).length > 14 * 1024 * 1024) throw new Error('Tệp quá lớn (tối đa ~10MB).');
  var root = rootFolder_(db);
  var it = root.getFoldersByName(folderName), folder = it.hasNext() ? it.next() : root.createFolder(folderName);
  var blob = Utilities.newBlob(Utilities.base64Decode(file.base64), file.mime || 'application/octet-stream', file.name || 'tep');
  var f = folder.createFile(blob);
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { /* tên miền có thể chặn chia sẻ công khai */ }
  return { url: f.getUrl(), id: f.getId() };
}

/* ---------------- Menu trong Google Sheets ---------------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('🧑‍💼 Nhân sự')
    .addItem('1. Khởi tạo hệ thống', 'khoiTaoHeThong')
    .addItem('2. Chuyển dữ liệu từ sheet DATA', 'chuyenDuLieuTuDATA')
    .addItem('3. Tạo tài khoản cho nhân viên', 'menuTaoTaiKhoanNV')
    .addSeparator()
    .addItem('Cài nhắc việc hằng ngày (cảnh báo qua email)', 'caiTriggerHangNgay')
    .addItem('Đặt lại mật khẩu admin', 'datLaiMatKhauAdmin')
    .addToUi();
}

function khoiTaoHeThong() {
  var env = makeEnv_();
  Object.keys(HR.SCHEMA).forEach(function (t) { env.db.all(t); });
  HR.seedDefaults(env, 'admin123');
  SpreadsheetApp.getActiveSpreadsheet().toast('Đã tạo các sheet HR_*. Tài khoản: admin / admin123 (đổi mật khẩu khi đăng nhập lần đầu).', 'Khởi tạo xong', 10);
}

function datLaiMatKhauAdmin() {
  var env = makeEnv_(), acc = env.db.get('TaiKhoan', 'admin');
  if (!acc) { HR.seedDefaults(env, 'admin123'); }
  else { var a = HR.makeAccount(env, acc, 'admin123'); env.db.update('TaiKhoan', 'admin', { salt: a.salt, hash: a.hash, phai_doi_mk: '1', khoa: '', vai_tro: 'QUAN_TRI', pham_vi: '*' }); }
  SpreadsheetApp.getUi().alert('Mật khẩu admin đã đặt lại thành: admin123');
}

function menuTaoTaiKhoanNV() {
  var env = makeEnv_(), admin = env.db.get('TaiKhoan', 'admin');
  if (!admin) { SpreadsheetApp.getUi().alert('Chạy "Khởi tạo hệ thống" trước.'); return; }
  var r = HR.api.taoTaiKhoanNV(env, admin, {});
  SpreadsheetApp.getUi().alert('Đã tạo ' + r.count + ' tài khoản.\nTên đăng nhập = Mã NV (chữ thường), mật khẩu = ngày sinh dạng ddmmyyyy.\nNhân viên phải đổi mật khẩu khi đăng nhập lần đầu.');
}

/* ---------------- Nhắc việc hằng ngày ---------------- */
function caiTriggerHangNgay() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'nhacViecHangNgay') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('nhacViecHangNgay').timeBased().atHour(7).everyDays(1).inTimezone(TZ).create();
  SpreadsheetApp.getUi().alert('Đã cài. Mỗi sáng 7h hệ thống sẽ áp dụng các thay đổi đến ngày hiệu lực và gửi email cảnh báo tới địa chỉ trong cấu hình "email_canh_bao".');
}
function nhacViecHangNgay() {
  var env = makeEnv_(), cfg = HR.cfgOf(env), today = env.today();
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try { applyPendingOnly_(env); } finally { lock.releaseLock(); }
  if (!cfg.email_canh_bao) return;
  var hd = Number(cfg.canh_bao_hd_ngay) || 30, tv = Number(cfg.canh_bao_tv_ngay) || 10;
  var cn = {}; env.db.all('ChiNhanh').forEach(function (c) { cn[c.id] = c.ten; });
  var lines = [];
  env.db.all('NhanVien').forEach(function (nv) {
    if (nv.trang_thai === 'Nghỉ việc' || !nv.ngay_kt_hd) return;
    var d = Math.round((new Date(nv.ngay_kt_hd) - new Date(today)) / 86400000);
    var lim = nv.trang_thai === 'Thử việc' ? tv : hd;
    if (d <= lim) lines.push((d < 0 ? '⛔ ĐÃ HẾT HẠN ' : '⚠️ Còn ' + d + ' ngày — ') + (nv.trang_thai === 'Thử việc' ? 'hết thử việc: ' : 'hết hạn HĐ: ') + nv.ho_ten + ' (' + nv.ma_nv + ', ' + (cn[nv.chi_nhanh_id] || '') + ') ngày ' + nv.ngay_kt_hd.split('-').reverse().join('/'));
  });
  var cho = env.db.all('NghiPhep').filter(function (p) { return p.trang_thai === 'Chờ duyệt'; }).length;
  if (cho) lines.push('📝 ' + cho + ' đơn nghỉ đang chờ duyệt');
  if (!lines.length) return;
  MailApp.sendEmail(cfg.email_canh_bao, '[Nhân sự] Cảnh báo ngày ' + today.split('-').reverse().join('/'), lines.join('\n') + '\n\nMở app: ' + ScriptApp.getService().getUrl());
}
function applyPendingOnly_(env) {
  // dùng chính logic Core: bootstrap của admin sẽ gọi applyPending; ở đây gọi trực tiếp thông qua api ẩn
  var admin = env.db.all('TaiKhoan').filter(function (a) { return a.vai_tro === 'QUAN_TRI'; })[0];
  if (admin) HR.api.bootstrap(env, admin, {});
}

/* ============================================================
 * CHUYỂN DỮ LIỆU TỪ SHEET "DATA" (file hồ sơ CBCNV hiện có)
 * ============================================================ */
function chuyenDuLieuTuDATA() {
  var ui = SpreadsheetApp.getUi();
  var ss = ss_(), src = ss.getSheetByName('DATA');
  if (!src) { ui.alert('Không tìm thấy sheet "DATA".'); return; }
  var env = makeEnv_();
  HR.seedDefaults(env, 'admin123');
  if (env.db.all('NhanVien').length) {
    var ans = ui.alert('Sheet HR_NhanVien đã có ' + env.db.all('NhanVien').length + ' nhân viên. Chỉ thêm những người chưa có (so theo Mã cán bộ/CCCD)?', ui.ButtonSet.YES_NO);
    if (ans !== ui.Button.YES) return;
  }
  var r = migrate_(env, ss, src);
  ui.alert('Đã chuyển ' + r.added + ' nhân viên (' + r.nghi + ' đã nghỉ việc), bỏ qua ' + r.skipped + ' dòng trùng.\n' +
    'Tạo ' + r.cn + ' chi nhánh, ' + r.pb + ' phòng ban, ' + r.cd + ' chức danh.\n\nLưu ý: dữ liệu gốc không có ngày ký hợp đồng nên cảnh báo hết hạn HĐ chỉ hoạt động sau khi bạn nhập/ký hợp đồng trong app.');
}

function migrate_(env, ss, src) {
  var db = env.db, vals = src.getDataRange().getDisplayValues();
  var hRow = -1; for (var i = 0; i < Math.min(10, vals.length); i++) if (vals[i].indexOf('Họ và tên') >= 0) { hRow = i; break; }
  if (hRow < 0) throw new Error('Không tìm thấy dòng tiêu đề có cột "Họ và tên".');
  var H = vals[hRow], col = function (name) { return H.indexOf(name); };
  var g = function (row, name) { var c = col(name); return c < 0 ? '' : String(row[c] || '').trim(); };

  var fixTone = function (s) { return s.replace(/oá(?=\s|$)/g, 'óa').replace(/oà(?=\s|$)/g, 'òa').replace(/oả(?=\s|$)/g, 'ỏa').replace(/uý(?=\s|$)/g, 'úy').replace(/Hoá/g, 'Hóa'); };
  var clean = function (s) { return fixTone(String(s || '').trim().replace(/\s+/g, ' ')); };
  var title = function (s) { return clean(s).toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }); };
  var canon = function (s) { s = clean(s); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
  var k = function (s) { return canon(s).toLowerCase(); };
  var find = function (t, name) { return db.all(t).filter(function (r) { return k(r.ten) === k(name); })[0]; };
  var stats = { added: 0, nghi: 0, skipped: 0, cn: 0, pb: 0, cd: 0 };
  var ensure = function (t, name, extra) {
    name = canon(name); if (!name) return '';
    var r = find(t, name); if (r) return r.id;
    var o = Object.assign({ id: env.uid(t.slice(0, 2).toUpperCase()), ten: name }, extra || {});
    HR.SCHEMA[t].forEach(function (c) { if (o[c] === undefined) o[c] = ''; });
    db.insert(t, o); stats[{ ChiNhanh: 'cn', PhongBan: 'pb', ChucDanh: 'cd' }[t]]++; return o.id;
  };
  var CAP = { 'giám đốc': 1, 'phó giám đốc': 2, 'kế toán trưởng địa bàn': 3, 'kiểm soát viên': 3 };

  // Mã BC -> tên bưu điện xã (từ sheet DS_DIEM_PHUCVU)
  var bcMap = {};
  var dp = ss.getSheetByName('DS_DIEM_PHUCVU');
  if (dp) {
    var dv = dp.getDataRange().getDisplayValues(), dh = -1;
    for (var x = 0; x < Math.min(6, dv.length); x++) if (dv[x].indexOf('Mã BC') >= 0) { dh = x; break; }
    if (dh >= 0) { var cM = dv[dh].indexOf('Mã BC'), cX = dv[dh].indexOf('Tên xã'); for (var y = dh + 1; y < dv.length; y++) if (dv[y][cM] && dv[y][cX]) bcMap[dv[y][cM]] = dv[y][cX]; }
  }
  var branchName = function (xaMoi, maBC) {
    if (xaMoi) return 'Bưu điện xã ' + title(xaMoi);
    if (bcMap[maBC]) return 'Bưu điện xã ' + title(String(bcMap[maBC]).replace(/^\s*bưu điện xã/i, ''));
    return '';
  };
  var LHD = { 'chính thức': 'LHD5', 'hđ 1 công việc': 'LHD6', 'lao động thuê khoán': 'LHD7' };

  var existing = db.all('NhanVien'), have = {};
  existing.forEach(function (n) { if (n.ma_nv) have['m' + n.ma_nv] = 1; if (n.cccd) have['c' + n.cccd] = 1; });
  var section = '', rows = [], now = env.nowISO(), seq = 0;
  for (var r = hRow + 1; r < vals.length; r++) {
    var row = vals[r];
    var name = g(row, 'Họ và tên');
    if (!name) { var lbl = row.filter(function (c) { return c; }); if (lbl.length === 1) section = lbl[0].toLowerCase(); continue; }
    var ma = g(row, 'Mã cán bộ'), cccd = HR.normCccd(g(row, 'Số CCCD'));
    if ((ma && have['m' + ma]) || (cccd && have['c' + cccd])) { stats.skipped++; continue; }
    if (!ma) { seq++; ma = 'TMP' + String(seq).padStart(3, '0'); }
    have['m' + ma] = 1; if (cccd) have['c' + cccd] = 1;

    var cnName = branchName(g(row, 'Tên xã mới'), g(row, 'Mã BC')) || 'Bưu điện xã Thiệu Hóa';
    var tt = g(row, 'Trạng thái').toLowerCase(), bhxh = g(row, 'Mã số BHXH');
    var nghi = section.indexOf('nghỉ') >= 0 || /nghỉ việc/i.test(bhxh);
    var loai = section.indexOf('cộng tác') >= 0 ? 'LHD8' : (LHD[tt] || '');
    var chucVu = canon(g(row, 'Chức vụ'));
    var vaoNganh = HR.normDate(g(row, 'Ngày vào ngành')); if (vaoNganh === 'INVALID') vaoNganh = '';
    var nd = function (n) { var d = HR.normDate(g(row, n)); return d === 'INVALID' ? '' : d; };
    var o = {
      id: env.uid('NV'), ma_nv: ma, ho_ten: title(name), gioi_tinh: g(row, 'Giới tính'), ngay_sinh: nd('Ngày sinh'),
      cccd: cccd, ngay_cap: nd('Ngày cấp'), noi_cap: g(row, 'Nơi cấp'), mst: g(row, 'Mã số thuế'), bhxh: /^\d+$/.test(bhxh) ? bhxh : '',
      dien_thoai: (function (p) { return p.length >= 10 ? p : ''; })(HR.normPhone(g(row, 'Điện thoại'))), email: g(row, 'Email').toLowerCase(), nguyen_quan: g(row, 'Nguyên Quán'), dia_chi: g(row, 'Địa chỉ thường trú'),
      dan_toc: '', trinh_do: g(row, 'Trình độ'), chuyen_nganh: g(row, 'Trình độ đào tạo'), dang_vien: g(row, 'Đảng viên'),
      so_the_dang: g(row, 'Số thẻ Đảng viên'), ngay_vao_dang: nd('Ngày vào Đảng'), ngay_chinh_thuc_dang: nd('Ngày chính thức'),
      so_tk: g(row, 'Số TK'), ngan_hang: g(row, 'Ngân hàng'),
      chi_nhanh_id: ensure('ChiNhanh', cnName, { thu_tu: '' }), phong_ban_id: ensure('PhongBan', g(row, 'Bộ phận')),
      chuc_danh_id: ensure('ChucDanh', chucVu, { cap: CAP[chucVu.toLowerCase()] || 5 }), quan_ly_id: '',
      diem_lam_viec: [g(row, 'Mã BC'), g(row, 'Tên xã cũ')].filter(String).join(' - '),
      ngay_vao_nganh: vaoNganh, ngay_vao_lam: vaoNganh, trang_thai: nghi ? 'Nghỉ việc' : 'Đang làm việc', loai_hd_id: loai,
      so_hd: '', ngay_bd_hd: '', ngay_kt_hd: '', luong: '', phu_cap: '', anh_url: '',
      ngay_nghi: '', loai_nghi: nghi ? (/điều chuyển/i.test(bhxh) ? 'Điều chuyển' : 'Tự nguyện') : '', ly_do_nghi: nghi ? (bhxh && !/^\d+$/.test(bhxh) ? bhxh : 'Chuyển từ dữ liệu cũ') : '',
      ghi_chu: section ? 'Nhóm cũ: ' + section : '', tao_luc: now, cap_nhat_luc: now
    };
    rows.push(o); stats.added++; if (nghi) stats.nghi++;
  }
  db.insertMany('NhanVien', rows);
  db.insertMany('LichSu', rows.map(function (o) { return { id: env.uid('LS'), nv_id: o.id, ngay_hieu_luc: o.ngay_vao_lam || env.today(), loai: 'Tiếp nhận', noi_dung: 'Chuyển từ sheet DATA', cu: '', moi: '', so_qd: '', trang_thai: 'Đã áp dụng', du_lieu: '', nguoi_tao: 'he_thong', tao_luc: now }; }));

  // Sơ đồ tổ chức: Giám đốc → trưởng các bưu điện xã (sheet GĐ XÃ) → nhân viên
  var all = db.all('NhanVien'), byMa = {};
  all.forEach(function (n) { byMa[n.ma_nv] = n; });
  var cdName = {}; db.all('ChucDanh').forEach(function (c) { cdName[c.id] = c.ten.toLowerCase(); });
  var gd = all.filter(function (n) { return cdName[n.chuc_danh_id] === 'giám đốc' && n.trang_thai !== 'Nghỉ việc'; })[0];
  var heads = {}, pbHeads = {};
  var gx = ss.getSheetByName('GĐ XÃ');
  if (gx) {
    var gv = gx.getDataRange().getDisplayValues();
    for (var a = 1; a < gv.length; a++) {
      var ten = String(gv[a][3] || ''), maCb = String(gv[a][4] || '').trim(), nvH = byMa[maCb];
      if (!nvH) continue;
      if (/BCVH|vận hành/i.test(ten)) { var pbv = db.all('PhongBan').filter(function (p) { return /vận hành/i.test(p.ten); })[0]; if (pbv) { pbHeads[pbv.id] = nvH.id; db.update('PhongBan', pbv.id, { truong_id: nvH.id }); } continue; }
      var cnr = find('ChiNhanh', 'Bưu điện xã ' + title(ten.replace(/^\s*bưu điện xã/i, '')));
      if (cnr) { heads[cnr.id] = nvH.id; db.update('ChiNhanh', cnr.id, { truong_id: nvH.id }); }
    }
  }
  all.forEach(function (n) {
    if (n.trang_thai === 'Nghỉ việc' || (gd && n.id === gd.id)) return;
    var boss = pbHeads[n.phong_ban_id] || heads[n.chi_nhanh_id] || (gd ? gd.id : '');
    if (boss === n.id) boss = gd ? gd.id : '';
    if (cdName[n.chuc_danh_id] === 'phó giám đốc' && gd) boss = gd.id;
    if (boss) db.update('NhanVien', n.id, { quan_ly_id: boss });
  });
  return stats;
}
