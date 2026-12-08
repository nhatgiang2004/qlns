/* ============================================================
 * HR CORE — lõi nghiệp vụ dùng chung (Apps Script + bản demo)
 * Không phụ thuộc Google API: mọi thứ đi qua đối tượng `env`
 *   env.db      : { all(t), get(t,id), insert(t,o), update(t,id,patch), remove(t,id), insertMany(t,arr) }
 *   env.today() : 'YYYY-MM-DD' (giờ VN)     env.nowTime(): 'HH:mm'     env.nowISO()
 *   env.uid(p)  : id ngẫu nhiên             env.hash(s): sha256 hex
 *   env.session : { get(token), put(token, username), remove(token) }
 *   env.upload(file, folderName) -> { url, id }   (tùy chọn)
 * ============================================================ */
var HR = (function () {
  'use strict';
  var APP_VERSION = '2026.12.08-1557', API_VERSION = 5;

  var SCHEMA = {
    NhanVien: ['id', 'ma_nv', 'ho_ten', 'gioi_tinh', 'ngay_sinh', 'cccd', 'ngay_cap', 'noi_cap', 'mst', 'bhxh',
      'dien_thoai', 'email', 'nguyen_quan', 'dia_chi', 'dan_toc', 'trinh_do', 'chuyen_nganh', 'dang_vien',
      'so_the_dang', 'ngay_vao_dang', 'ngay_chinh_thuc_dang', 'so_tk', 'ngan_hang', 'chi_nhanh_id', 'phong_ban_id',
      'chuc_danh_id', 'quan_ly_id', 'diem_lam_viec', 'ngay_vao_nganh', 'ngay_vao_lam', 'trang_thai', 'loai_hd_id',
      'so_hd', 'ngay_bd_hd', 'ngay_kt_hd', 'luong', 'phu_cap', 'anh_url', 'ngay_nghi', 'loai_nghi', 'ly_do_nghi',
      'ghi_chu', 'tao_luc', 'cap_nhat_luc', 'mau_hd_id'],
    ChiNhanh: ['id', 'ma', 'ten', 'dia_chi', 'dien_thoai', 'truong_id', 'thu_tu'],
    PhongBan: ['id', 'ma', 'ten', 'chi_nhanh_id', 'truong_id', 'thu_tu'],
    ChucDanh: ['id', 'ten', 'cap', 'luong_min', 'luong_max', 'mo_ta'],
    LoaiHopDong: ['id', 'ten', 'so_thang', 'so_ngay', 'thu_viec', 'co_phep', 'thu_tu'],
    DinhBien: ['id', 'chi_nhanh_id', 'phong_ban_id', 'chuc_danh_id', 'so_luong', 'ghi_chu'],
    HopDong: ['id', 'nv_id', 'so_hd', 'loai_hd_id', 'ngay_bd', 'ngay_kt', 'luong', 'phu_cap', 'trang_thai', 'ghi_chu', 'tao_luc', 'nguoi_tao'],
    LichSu: ['id', 'nv_id', 'ngay_hieu_luc', 'loai', 'noi_dung', 'cu', 'moi', 'so_qd', 'trang_thai', 'du_lieu', 'nguoi_tao', 'tao_luc'],
    NghiPhep: ['id', 'nv_id', 'loai', 'tu_ngay', 'den_ngay', 'buoi', 'so_ngay', 'ly_do', 'trang_thai', 'nguoi_duyet', 'ngay_duyet', 'ghi_chu_duyet', 'tao_luc', 'nguoi_tao'],
    KhenThuongKyLuat: ['id', 'nv_id', 'loai', 'hinh_thuc', 'so_qd', 'ngay_qd', 'noi_dung', 'so_tien', 'tao_luc'],
    TaiLieu: ['id', 'nv_id', 'ten', 'loai', 'url', 'file_id', 'tao_luc', 'nguoi_tao'],
    BangCong: ['id', 'nv_id', 'thang', 'ngay', 'khoa', 'ghi_chu', 'cap_nhat_luc', 'nguoi_cap_nhat'],
    ChamCongLog: ['id', 'nv_id', 'ngay', 'gio_vao', 'gio_ra', 'vi_tri_vao', 'vi_tri_ra', 'ghi_chu'],
    TaiKhoan: ['id', 'ho_ten', 'vai_tro', 'pham_vi', 'nv_id', 'salt', 'hash', 'phai_doi_mk', 'khoa', 'lan_cuoi'],
    MauHopDong: ['id', 'ten', 'mo_ta', 'chuc_danh_ids', 'phong_ban_ids', 'loai_hd_ids', 'nd1', 'nd2', 'nd3', 'nd4', 'nd5', 'nd6', 'thu_tu', 'cap_nhat_luc', 'nguoi_cap_nhat'],
    CauHinh: ['id', 'value', 'mo_ta']
  };
  var NUMERIC = { luong: 1, phu_cap: 1, so_thang: 1, so_ngay: 1, so_luong: 1, cap: 1, luong_min: 1, luong_max: 1, so_tien: 1, thu_tu: 1 };

  var ROLES = { QUAN_TRI: 'Quản trị', NHAN_SU: 'Nhân sự', CHI_XEM: 'Chỉ xem', NHAN_VIEN: 'Nhân viên' };
  var TRANG_THAI = ['Thử việc', 'Đang làm việc', 'Tạm nghỉ', 'Nghỉ việc'];
  var LOAI_PHEP = ['Phép năm', 'Nghỉ ốm', 'Việc riêng có lương', 'Nghỉ không lương', 'Thai sản', 'Công tác'];
  // Ký hiệu chấm công: [ý nghĩa, công làm việc, công hưởng lương]
  var KY_HIEU = {
    'X': ['Đi làm đủ ngày', 1, 1], 'N': ['Làm nửa ngày', 0.5, 0.5], 'CT': ['Công tác', 1, 1],
    'P': ['Nghỉ phép năm', 0, 1], 'P/2': ['Nửa ngày phép', 0.5, 1], 'R': ['Việc riêng có lương', 0, 1],
    'L': ['Nghỉ lễ, Tết', 0, 1], 'Ô': ['Nghỉ ốm (BHXH)', 0, 0], 'TS': ['Thai sản (BHXH)', 0, 0],
    'KL': ['Nghỉ không lương', 0, 0], 'V': ['Vắng không phép', 0, 0]
  };
  var PHEP_TO_KH = { 'Phép năm': 'P', 'Nghỉ ốm': 'Ô', 'Việc riêng có lương': 'R', 'Nghỉ không lương': 'KL', 'Thai sản': 'TS', 'Công tác': 'CT' };

  var DEFAULT_CONFIG = {
    ten_don_vi: ['Bưu điện huyện Thiệu Hóa', 'Tên đơn vị hiển thị trên app'],
    logo_url: ['', 'Logo công ty – dán link ảnh (hiện ở màn hình đăng nhập và thanh menu)'],
    mau_giao_dien: ['tim', 'Bố cục màu giao diện'],
    phep_co_ban: ['12', 'Số ngày phép năm cơ bản (Điều 113 BLLĐ 2019)'],
    tham_nien_so_nam: ['5', 'Cứ đủ bao nhiêu năm làm việc thì được cộng thêm phép'],
    tham_nien_so_ngay: ['1', 'Số ngày phép cộng thêm mỗi mốc thâm niên'],
    canh_bao_hd_ngay: ['30', 'Cảnh báo hợp đồng sắp hết hạn trước bao nhiêu ngày'],
    canh_bao_tv_ngay: ['10', 'Cảnh báo sắp hết thử việc trước bao nhiêu ngày'],
    ngay_nghi_tuan: ['0', 'Ngày nghỉ hằng tuần (0=CN, 6=T7), cách nhau dấu phẩy'],
    ngay_le: ['2026-01-01,2026-02-16,2026-02-17,2026-02-18,2026-02-19,2026-02-20,2026-04-26,2026-04-30,2026-05-01,2026-09-01,2026-09-02', 'Ngày lễ/Tết nghỉ hưởng lương (YYYY-MM-DD, phẩy)'],
    cong_chuan: ['', 'Công chuẩn tháng (để trống = tự tính theo ngày làm việc)'],
    cham_cong_mac_dinh: ['0', '1 = khi tạo bảng công, ngày không có dữ liệu được tính X (đi làm)'],
    gio_vao_chuan: ['07:30', 'Giờ vào chuẩn (để đánh dấu đi muộn)'],
    an_luong_chi_xem: ['0', '1 = ẩn lương với tài khoản Chỉ xem'],
    don_vi_cap_tren: ['BƯU ĐIỆN TỈNH THANH HÓA', 'Hợp đồng – Tên đơn vị cấp trên (dòng đầu góc trái)'],
    dia_danh: ['Thiệu Hóa', 'Hợp đồng – Địa danh ghi trước ngày ký (VD: Thiệu Hóa)'],
    xung_ho_dai_dien: ['Ông', 'Hợp đồng – Bên A: Ông / Bà'],
    dai_dien: ['', 'Hợp đồng – Bên A: họ tên người đại diện ký'],
    chuc_vu_dai_dien: ['Giám đốc', 'Hợp đồng – Bên A: chức vụ người đại diện'],
    so_tk_don_vi: ['', 'Hợp đồng – Bên A: số tài khoản'],
    ngan_hang_don_vi: ['', 'Hợp đồng – Bên A: ngân hàng'],
    dia_chi_don_vi: ['', 'Hợp đồng – Bên A: địa chỉ'],
    dien_thoai_don_vi: ['', 'Hợp đồng – Bên A: điện thoại'],
    fax_don_vi: ['', 'Hợp đồng – Bên A: fax'],
    mst_don_vi: ['', 'Hợp đồng – Bên A: mã số thuế'],
    email_canh_bao: ['', 'Email nhận tóm tắt cảnh báo hằng ngày (phẩy) — cần cài trigger'],
    drive_folder_id: ['', 'ID thư mục Google Drive lưu tài liệu (trống = tự tạo)']
  };

  /* ---------------- tiện ích ngày ---------------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toD(s) { if (!s) return null; var p = String(s).split('-'); if (p.length !== 3) return null; return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function fmtD(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function addDays(s, n) { var d = toD(s); d.setUTCDate(d.getUTCDate() + n); return fmtD(d); }
  function addMonths(s, n) {
    var d = toD(s), y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate();
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return fmtD(new Date(Date.UTC(y, m, Math.min(day, last))));
  }
  function diffDays(a, b) { return Math.round((toD(b) - toD(a)) / 86400000); }
  function fullYears(from, to) {
    var a = toD(from), b = toD(to); if (!a || !b) return 0;
    var y = b.getUTCFullYear() - a.getUTCFullYear();
    if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) y--;
    return Math.max(0, y);
  }
  function daysInMonth(thang) { var p = thang.split('-'); return new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate(); }
  /** Chuẩn hóa ngày: nhận YYYY-MM-DD, dd/mm/yyyy, d-m-yyyy, Date, số serial Excel */
  function normDate(v) {
    if (v === null || v === undefined || v === '') return '';
    if (Object.prototype.toString.call(v) === '[object Date]') {
      if (isNaN(v)) return '';
      return v.getFullYear() + '-' + pad(v.getMonth() + 1) + '-' + pad(v.getDate());
    }
    if (typeof v === 'number') { // serial Excel
      var d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000); return fmtD(d);
    }
    var s = String(v).trim(), m;
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return valid(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/))) return valid(+m[3], +m[2], +m[1]);
    if ((m = s.match(/^(\d{4})$/))) return m[1] + '-01-01';
    return 'INVALID';
    function valid(y, mo, d) {
      var dt = new Date(Date.UTC(y, mo - 1, d));
      if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || y < 1900) return 'INVALID';
      return fmtD(dt);
    }
  }
  function vnDate(s) { if (!s) return ''; var p = s.split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : s; }
  function money(n) { n = Number(n) || 0; return n.toLocaleString ? Math.round(n).toLocaleString('vi-VN') : String(n); }

  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function normPhone(s) { var d = digits(s); if (d.indexOf('84') === 0 && d.length === 11) d = '0' + d.slice(2); if (d.length === 9) d = '0' + d; return d; }
  function normCccd(s) { var d = digits(s); if (d.length === 11) d = '0' + d; return d; }
  function normEmail(s) { return String(s || '').trim().toLowerCase(); }
  function normText(s) { return String(s || '').trim().replace(/\s+/g, ' '); }
  function key(s) { return normText(s).toLowerCase().normalize ? normText(s).toLowerCase().normalize('NFC') : normText(s).toLowerCase(); }

  function err(msg) { var e = new Error(msg); e.userError = true; return e; }
  function cfgOf(env) {
    var c = {}; Object.keys(DEFAULT_CONFIG).forEach(function (k) { c[k] = DEFAULT_CONFIG[k][0]; });
    env.db.all('CauHinh').forEach(function (r) { c[r.id] = String(r.value === undefined ? '' : r.value); });
    return c;
  }
  function index(arr) { var m = {}; arr.forEach(function (r) { m[r.id] = r; }); return m; }
  function isActive(nv) { return nv.trang_thai !== 'Nghỉ việc'; }

  /* ---------------- hợp đồng ---------------- */
  function contractEnd(loai, start) {
    if (!loai || !start) return '';
    var m = Number(loai.so_thang) || 0, d = Number(loai.so_ngay) || 0;
    if (!m && !d) return '';
    var e = start;
    if (m) {
      e = addMonths(start, m);
      if (+e.slice(8) < +start.slice(8)) return d ? addDays(e, d) : e; // ngày cuối tháng bị co lại
    }
    if (d) e = addDays(e, d);
    return addDays(e, -1);
  }

  /* ---------------- phép năm ---------------- */
  function workingDays(cfg, from, to, buoi) {
    if (!from || !to || to < from) return 0;
    var off = String(cfg.ngay_nghi_tuan || '0').split(',').map(function (x) { return +x; });
    var le = String(cfg.ngay_le || '').split(',').map(function (x) { return x.trim(); });
    var n = 0, d = from;
    while (d <= to) { var wd = toD(d).getUTCDay(); if (off.indexOf(wd) < 0 && le.indexOf(d) < 0) n++; d = addDays(d, 1); }
    if (from === to && n === 1 && buoi && buoi !== 'Cả ngày') return 0.5;
    return n;
  }
  function leaveQuota(cfg, nv, year, loaiMap, today) {
    var loai = loaiMap[nv.loai_hd_id];
    if (loai && String(loai.co_phep) !== '1') return 0;
    var base = Number(cfg.phep_co_ban) || 12;
    var start = nv.ngay_vao_lam || nv.ngay_vao_nganh;
    var yEnd = year + '-12-31', ref = today < yEnd ? today : yEnd;
    var yrs = start ? fullYears(start, ref) : 0;
    var step = Number(cfg.tham_nien_so_nam) || 5;
    var total = base + Math.floor(yrs / step) * (Number(cfg.tham_nien_so_ngay) || 1);
    var m1 = 1, m2 = 12;
    if (start && start.slice(0, 4) === String(year)) m1 = +start.slice(5, 7);
    if (start && start.slice(0, 4) > String(year)) return 0;
    if (nv.ngay_nghi && nv.ngay_nghi.slice(0, 4) === String(year)) m2 = +nv.ngay_nghi.slice(5, 7);
    var months = Math.max(0, m2 - m1 + 1);
    if (months < 12) total = Math.round(total * months / 12 * 2) / 2;
    return total;
  }
  function leaveSummary(env, cfg, nv, year, nghiPhep, loaiMap) {
    var today = env.today();
    var quy = leaveQuota(cfg, nv, year, loaiMap, today), dung = 0, cho = 0;
    nghiPhep.forEach(function (p) {
      if (p.nv_id !== nv.id || p.loai !== 'Phép năm' || String(p.tu_ngay).slice(0, 4) !== String(year)) return;
      if (p.trang_thai === 'Đã duyệt') dung += Number(p.so_ngay) || 0;
      if (p.trang_thai === 'Chờ duyệt') cho += Number(p.so_ngay) || 0;
    });
    return { nam: year, quy: quy, da_dung: dung, cho_duyet: cho, con_lai: quy - dung };
  }

  /* ---------------- phân quyền ---------------- */
  function scopeIds(u) { return u.pham_vi === '*' || !u.pham_vi ? null : String(u.pham_vi).split(',').map(function (s) { return s.trim(); }); }
  function canSeeNV(u, nv) {
    if (!nv) return false;
    if (u.vai_tro === 'NHAN_VIEN') return nv.id === u.nv_id;
    var s = scopeIds(u); return !s || s.indexOf(nv.chi_nhanh_id) >= 0;
  }
  function needRole(u, roles) { if (roles.indexOf(u.vai_tro) < 0) throw err('Bạn không có quyền thực hiện thao tác này.'); }
  function needWriteNV(env, u, nvId) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    var nv = env.db.get('NhanVien', nvId); if (!nv) throw err('Không tìm thấy nhân viên.');
    if (!canSeeNV(u, nv)) throw err('Nhân viên này không thuộc chi nhánh bạn quản lý.');
    return Object.assign({}, nv); // bản sao: giữ giá trị cũ để ghi lịch sử
  }

  /* ---------------- lịch sử ---------------- */
  function log(env, u, o) {
    var r = {
      id: env.uid('LS'), nv_id: o.nv_id, ngay_hieu_luc: o.ngay_hieu_luc || env.today(), loai: o.loai, noi_dung: o.noi_dung || '',
      cu: o.cu || '', moi: o.moi || '', so_qd: o.so_qd || '', trang_thai: o.trang_thai || 'Đã áp dụng',
      du_lieu: o.du_lieu ? JSON.stringify(o.du_lieu) : '', nguoi_tao: u ? u.id : 'he_thong', tao_luc: env.nowISO()
    };
    env.db.insert('LichSu', r); return r;
  }
  function applyPending(env) {
    var t = env.today(), n = 0;
    env.db.all('LichSu').forEach(function (r) {
      if (r.trang_thai !== 'Chờ hiệu lực' || r.ngay_hieu_luc > t) return;
      var patch = {}; try { patch = JSON.parse(r.du_lieu || '{}'); } catch (e) { }
      if (env.db.get('NhanVien', r.nv_id)) { patch.cap_nhat_luc = env.nowISO(); env.db.update('NhanVien', r.nv_id, patch); }
      env.db.update('LichSu', r.id, { trang_thai: 'Đã áp dụng' }); n++;
    });
    return n;
  }

  /* ---------------- trùng lặp ---------------- */
  var DUP_FIELDS = [['ma_nv', 'Mã nhân viên', normText, true], ['cccd', 'Số CCCD', normCccd, true], ['dien_thoai', 'Số điện thoại', normPhone, false], ['email', 'Email', normEmail, false]];
  function dupCheck(all, nv) {
    var out = [];
    DUP_FIELDS.forEach(function (f) {
      var v = f[2](nv[f[0]]); if (!v) return;
      var others = all.filter(function (o) { return o.id !== nv.id && f[2](o[f[0]]) === v; });
      if (others.length) out.push({ field: f[0], label: f[1], value: v, block: f[3], others: others.map(function (o) { return { id: o.id, ma_nv: o.ma_nv, ho_ten: o.ho_ten }; }) });
    });
    return out;
  }
  function allDuplicates(all) {
    var res = [];
    DUP_FIELDS.forEach(function (f) {
      var g = {};
      all.forEach(function (o) { var v = f[2](o[f[0]]); if (v) (g[v] = g[v] || []).push(o); });
      Object.keys(g).forEach(function (v) { if (g[v].length > 1) res.push({ field: f[0], label: f[1], value: v, items: g[v].map(function (o) { return { id: o.id, ma_nv: o.ma_nv, ho_ten: o.ho_ten }; }) }); });
    });
    return res;
  }

  /* ---------------- kiểm tra hồ sơ ---------------- */
  var NV_EDITABLE = SCHEMA.NhanVien.filter(function (c) { return ['id', 'tao_luc', 'cap_nhat_luc'].indexOf(c) < 0; });
  var DATE_FIELDS = ['ngay_sinh', 'ngay_cap', 'ngay_vao_dang', 'ngay_chinh_thuc_dang', 'ngay_vao_nganh', 'ngay_vao_lam', 'ngay_bd_hd', 'ngay_kt_hd', 'ngay_nghi'];
  var LABELS = {
    ma_nv: 'Mã NV', ho_ten: 'Họ tên', gioi_tinh: 'Giới tính', ngay_sinh: 'Ngày sinh', cccd: 'CCCD', ngay_cap: 'Ngày cấp', noi_cap: 'Nơi cấp',
    mst: 'MST', bhxh: 'Số BHXH', dien_thoai: 'Điện thoại', email: 'Email', nguyen_quan: 'Nguyên quán', dia_chi: 'Địa chỉ', dan_toc: 'Dân tộc',
    trinh_do: 'Trình độ', chuyen_nganh: 'Chuyên ngành', dang_vien: 'Đảng viên', so_the_dang: 'Số thẻ Đảng', ngay_vao_dang: 'Ngày vào Đảng',
    ngay_chinh_thuc_dang: 'Ngày chính thức', so_tk: 'Số TK', ngan_hang: 'Ngân hàng', chi_nhanh_id: 'Chi nhánh', phong_ban_id: 'Phòng ban',
    chuc_danh_id: 'Chức danh', quan_ly_id: 'Cấp trên', diem_lam_viec: 'Điểm làm việc', ngay_vao_nganh: 'Ngày vào ngành', ngay_vao_lam: 'Ngày vào làm',
    trang_thai: 'Trạng thái', loai_hd_id: 'Loại HĐ', so_hd: 'Số HĐ', ngay_bd_hd: 'Ngày bắt đầu HĐ', ngay_kt_hd: 'Ngày hết hạn HĐ', luong: 'Lương',
    phu_cap: 'Phụ cấp', anh_url: 'Ảnh', mau_hd_id: 'Mẫu hợp đồng', ngay_nghi: 'Ngày nghỉ việc', loai_nghi: 'Hình thức nghỉ', ly_do_nghi: 'Lý do nghỉ', ghi_chu: 'Ghi chú'
  };
  function cleanNV(o) {
    var r = {};
    NV_EDITABLE.forEach(function (k) { if (o[k] !== undefined) r[k] = typeof o[k] === 'string' ? o[k].trim() : o[k]; });
    DATE_FIELDS.forEach(function (k) { if (r[k] !== undefined) r[k] = normDate(r[k]); });
    if (r.dien_thoai !== undefined) r.dien_thoai = normPhone(r.dien_thoai);
    if (r.cccd !== undefined) r.cccd = normCccd(r.cccd);
    if (r.email !== undefined) r.email = normEmail(r.email);
    if (r.ho_ten !== undefined) r.ho_ten = normText(r.ho_ten);
    ['luong', 'phu_cap'].forEach(function (k) { if (r[k] !== undefined) r[k] = r[k] === '' ? '' : Number(String(r[k]).replace(/[^\d.-]/g, '')) || 0; });
    return r;
  }
  function validateNV(nv) {
    var e = [];
    if (!nv.ho_ten) e.push('Thiếu họ tên');
    DATE_FIELDS.forEach(function (k) { if (nv[k] === 'INVALID') e.push(LABELS[k] + ' không đúng định dạng ngày'); });
    if (nv.gioi_tinh && ['Nam', 'Nữ'].indexOf(nv.gioi_tinh) < 0) e.push('Giới tính phải là Nam hoặc Nữ');
    if (nv.dien_thoai && !/^0\d{9}$/.test(nv.dien_thoai)) e.push('Số điện thoại phải có 10 số, bắt đầu bằng 0');
    if (nv.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(nv.email)) e.push('Email không hợp lệ');
    if (nv.cccd && !/^\d{9}$|^\d{12}$/.test(nv.cccd)) e.push('CCCD phải có 12 số (CMND 9 số)');
    if (nv.trang_thai && TRANG_THAI.indexOf(nv.trang_thai) < 0) e.push('Trạng thái không hợp lệ');
    return e;
  }
  function nextMaNV(all) {
    var mx = 0; all.forEach(function (o) { var m = String(o.ma_nv || '').match(/^NV(\d+)$/); if (m) mx = Math.max(mx, +m[1]); });
    return 'NV' + String(mx + 1).padStart(4, '0');
  }
  function nextSoHD(env, start) {
    var y = (start || env.today()).slice(0, 4);
    var n = env.db.all('HopDong').filter(function (h) { return String(h.ngay_bd).slice(0, 4) === y; }).length + 1;
    return n + '/' + y + '/HĐLĐ';
  }

  /* ---------------- tài khoản ---------------- */
  function hashPw(env, salt, pw) { var h = salt + '|' + pw; for (var i = 0; i < 50; i++) h = env.hash(salt + h); return h; }
  function makeAccount(env, o, pw) {
    var salt = env.uid('s');
    return {
      id: String(o.id).trim().toLowerCase(), ho_ten: o.ho_ten || '', vai_tro: o.vai_tro || 'NHAN_VIEN', pham_vi: o.pham_vi || '*',
      nv_id: o.nv_id || '', salt: salt, hash: hashPw(env, salt, pw), phai_doi_mk: '1', khoa: '', lan_cuoi: ''
    };
  }
  function publicUser(u) { return { id: u.id, ho_ten: u.ho_ten, vai_tro: u.vai_tro, vai_tro_ten: ROLES[u.vai_tro], pham_vi: u.pham_vi, nv_id: u.nv_id, phai_doi_mk: u.phai_doi_mk === '1' }; }
  function birthPw(nv) { return nv.ngay_sinh ? nv.ngay_sinh.split('-').reverse().join('') : (normPhone(nv.dien_thoai) || '123456'); }

  /* ============================================================
   * API
   * ============================================================ */
  var A = {};
  var WRITE_ACTIONS = {};

  A.login = function (env, _u, p) {
    var id = String(p.username || '').trim().toLowerCase();
    var acc = env.db.get('TaiKhoan', id);
    if (!acc) { // cho phép đăng nhập bằng mã NV / email / SĐT nếu khớp tài khoản nhân viên
      var nv = env.db.all('NhanVien').filter(function (n) { return [String(n.ma_nv).toLowerCase(), normEmail(n.email), normPhone(n.dien_thoai)].indexOf(id) >= 0 && id; })[0];
      if (nv) acc = env.db.all('TaiKhoan').filter(function (a) { return a.nv_id === nv.id; })[0];
    }
    if (!acc || acc.hash !== hashPw(env, acc.salt, String(p.password || ''))) throw err('Sai tên đăng nhập hoặc mật khẩu.');
    if (acc.khoa === '1') throw err('Tài khoản đã bị khóa. Liên hệ quản trị.');
    var token = env.uid('T') + env.uid('');
    env.session.put(token, acc.id, p.remember ? 30 : 0);
    env.db.update('TaiKhoan', acc.id, { lan_cuoi: env.nowISO() });
    return { token: token, user: publicUser(acc) };
  };
  /** Thông tin công khai cho màn hình đăng nhập (không cần đăng nhập) */
  A.publicInfo = function (env) { var c = cfgOf(env); return { ten_don_vi: c.ten_don_vi, logo_url: c.logo_url, mau_giao_dien: c.mau_giao_dien, app_version: APP_VERSION, api_version: API_VERSION, app_url: env.appUrl ? env.appUrl() : '' }; };
  A.logout = function (env, u, p, token) { env.session.remove(token); return { ok: true }; };
  A.changePassword = function (env, u, p) {
    var acc = env.db.get('TaiKhoan', u.id);
    if (acc.hash !== hashPw(env, acc.salt, String(p.old || ''))) throw err('Mật khẩu cũ không đúng.');
    if (String(p.new || '').length < 6) throw err('Mật khẩu mới tối thiểu 6 ký tự.');
    var salt = env.uid('s');
    env.db.update('TaiKhoan', u.id, { salt: salt, hash: hashPw(env, salt, p.new), phai_doi_mk: '' });
    return { ok: true };
  };

  A.bootstrap = function (env, u) {
    // Áp dụng thay đổi đến ngày hiệu lực (cần khóa ghi); việc đọc dữ liệu không phải chờ khóa
    if (env.withLock) env.withLock(function () { applyPending(env); }); else applyPending(env);
    var cfg = cfgOf(env), db = env.db, year = +env.today().slice(0, 4);
    var allNV = db.all('NhanVien');
    var nvs = allNV.filter(function (n) { return canSeeNV(u, n); });
    var ids = {}; nvs.forEach(function (n) { ids[n.id] = 1; });
    var by = function (t) { return db.all(t).filter(function (r) { return ids[r.nv_id]; }); };
    var loaiMap = index(db.all('LoaiHopDong'));
    var nghiPhep = by('NghiPhep');
    var hideSalary = u.vai_tro === 'CHI_XEM' && cfg.an_luong_chi_xem === '1';
    var outNV = nvs.map(function (n) {
      var o = {}; for (var k in n) o[k] = n[k];
      o._phep = leaveSummary(env, cfg, n, year, nghiPhep, loaiMap);
      if (hideSalary) { o.luong = ''; o.phu_cap = ''; }
      return o;
    });
    var res = {
      user: publicUser(db.get('TaiKhoan', u.id) || u), today: env.today(), app_url: env.appUrl ? env.appUrl() : '', app_version: APP_VERSION, api_version: API_VERSION, config: cfg, roles: ROLES, kyHieu: KY_HIEU,
      trangThai: TRANG_THAI, loaiPhep: LOAI_PHEP, labels: LABELS,
      chiNhanh: db.all('ChiNhanh'), phongBan: db.all('PhongBan'), chucDanh: db.all('ChucDanh'), loaiHopDong: db.all('LoaiHopDong'),
      dinhBien: db.all('DinhBien'), mauHD: u.vai_tro === 'NHAN_VIEN' ? [] : db.all('MauHopDong').map(mauMeta), nhanVien: outNV, hopDong: hideSalary ? by('HopDong').map(function (h) { var o = Object.assign({}, h); o.luong = ''; o.phu_cap = ''; return o; }) : by('HopDong'),
      lichSu: by('LichSu').map(function (r) { var o = Object.assign({}, r); delete o.du_lieu; if (hideSalary && r.loai === 'Điều chỉnh lương') { o.cu = '***'; o.moi = '***'; } return o; }),
      nghiPhep: nghiPhep, ktkl: by('KhenThuongKyLuat'), taiLieu: by('TaiLieu'),
      chamCongHomNay: u.nv_id ? (db.all('ChamCongLog').filter(function (r) { return r.nv_id === u.nv_id && r.ngay === env.today(); })[0] || null) : null
    };
    if (u.vai_tro !== 'NHAN_VIEN') {
      res.trung = allDuplicates(nvs);
      // toàn bộ NV (tối giản) để chọn cấp trên ở chi nhánh khác
      res.danhBa = allNV.map(function (n) { return { id: n.id, ma_nv: n.ma_nv, ho_ten: n.ho_ten, chuc_danh_id: n.chuc_danh_id, chi_nhanh_id: n.chi_nhanh_id, trang_thai: n.trang_thai }; });
    }
    if (u.vai_tro === 'QUAN_TRI') res.taiKhoan = db.all('TaiKhoan').map(function (a) { return { id: a.id, ho_ten: a.ho_ten, vai_tro: a.vai_tro, pham_vi: a.pham_vi, nv_id: a.nv_id, khoa: a.khoa, phai_doi_mk: a.phai_doi_mk, lan_cuoi: a.lan_cuoi }; });
    res.configMeta = DEFAULT_CONFIG;
    return res;
  };

  /* ----- hồ sơ ----- */
  A.saveNhanVien = function (env, u, p) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    var all = env.db.all('NhanVien');
    var data = cleanNV(p.nv || {}), isNew = !p.nv.id;
    var old = isNew ? null : env.db.get('NhanVien', p.nv.id);
    if (old) old = Object.assign({}, old); // bản sao giá trị cũ (bản trong bộ nhớ sẽ bị cập nhật)
    if (!isNew && !old) throw err('Không tìm thấy nhân viên.');
    if (old && !canSeeNV(u, old)) throw err('Nhân viên này không thuộc phạm vi của bạn.');
    var merged = Object.assign({}, old || {}, data);
    if (!merged.ma_nv) merged.ma_nv = nextMaNV(all);
    var s = scopeIds(u);
    if (s && s.indexOf(merged.chi_nhanh_id) < 0) throw err('Bạn chỉ được thêm/sửa nhân viên thuộc chi nhánh mình quản lý.');
    var errors = validateNV(merged);
    if (errors.length) throw err(errors.join('; '));
    if (merged.quan_ly_id && merged.quan_ly_id === merged.id) throw err('Cấp trên không thể là chính nhân viên.');
    var dups = dupCheck(all, merged).filter(function (d) { return isNew || d.block || String(old[d.field] || '') !== String(merged[d.field] || ''); });
    var block = dups.filter(function (d) { return d.block; });
    if (block.length) throw err('Trùng ' + block.map(function (d) { return d.label + ' ' + d.value + ' với ' + d.others.map(function (o) { return o.ho_ten + ' (' + o.ma_nv + ')'; }).join(', '); }).join('; '));
    if (dups.length && !p.force) return { needConfirm: true, duplicates: dups };

    var now = env.nowISO();
    if (isNew) {
      merged.id = env.uid('NV'); merged.tao_luc = now; merged.cap_nhat_luc = now;
      if (!merged.trang_thai) merged.trang_thai = 'Đang làm việc';
      if (!merged.ngay_vao_lam) merged.ngay_vao_lam = merged.ngay_bd_hd || env.today();
      var loai = merged.loai_hd_id ? env.db.get('LoaiHopDong', merged.loai_hd_id) : null;
      if (loai && merged.ngay_bd_hd && !merged.ngay_kt_hd) merged.ngay_kt_hd = contractEnd(loai, merged.ngay_bd_hd);
      if (loai && String(loai.thu_viec) === '1') merged.trang_thai = 'Thử việc';
      env.db.insert('NhanVien', merged);
      log(env, u, { nv_id: merged.id, ngay_hieu_luc: merged.ngay_vao_lam, loai: 'Tiếp nhận', noi_dung: 'Tiếp nhận vào làm việc' });
      if (loai && merged.ngay_bd_hd) {
        if (!merged.so_hd) { merged.so_hd = nextSoHD(env, merged.ngay_bd_hd); env.db.update('NhanVien', merged.id, { so_hd: merged.so_hd }); }
        env.db.insert('HopDong', { id: env.uid('HD'), nv_id: merged.id, so_hd: merged.so_hd, loai_hd_id: loai.id, ngay_bd: merged.ngay_bd_hd, ngay_kt: merged.ngay_kt_hd, luong: merged.luong || '', phu_cap: merged.phu_cap || '', trang_thai: 'Hiệu lực', ghi_chu: '', tao_luc: now, nguoi_tao: u.id });
        log(env, u, { nv_id: merged.id, ngay_hieu_luc: merged.ngay_bd_hd, loai: 'Ký hợp đồng', noi_dung: loai.ten + ' số ' + merged.so_hd + ' (' + vnDate(merged.ngay_bd_hd) + ' → ' + (vnDate(merged.ngay_kt_hd) || 'không xác định') + ')' });
      }
      return { ok: true, id: merged.id, ma_nv: merged.ma_nv };
    }
    // cập nhật: ghi lịch sử các trường thay đổi
    var changes = [], tracked = { chi_nhanh_id: 'ChiNhanh', phong_ban_id: 'PhongBan', chuc_danh_id: 'ChucDanh', quan_ly_id: 'NhanVien', loai_hd_id: 'LoaiHopDong' };
    var nameOf = function (k, v) { if (!v) return '(trống)'; if (tracked[k]) { var r = env.db.get(tracked[k], v); return r ? (r.ten || r.ho_ten) : v; } return DATE_FIELDS.indexOf(k) >= 0 ? vnDate(v) : (k === 'luong' || k === 'phu_cap') ? money(v) : String(v); };
    var patch = {};
    Object.keys(data).forEach(function (k) {
      if (String(old[k] === undefined ? '' : old[k]) !== String(data[k] === undefined ? '' : data[k])) { patch[k] = data[k]; changes.push(k); }
    });
    if (!changes.length) return { ok: true, id: old.id, unchanged: true, nv: env.db.get('NhanVien', old.id) };
    patch.cap_nhat_luc = now;
    // Đổi loại HĐ sang/khỏi thử việc → cập nhật trạng thái tương ứng
    if (patch.loai_hd_id !== undefined && patch.trang_thai === undefined && old.trang_thai !== 'Nghỉ việc' && old.trang_thai !== 'Tạm nghỉ') {
      var nl = env.db.get('LoaiHopDong', patch.loai_hd_id);
      if (nl) patch.trang_thai = String(nl.thu_viec) === '1' ? 'Thử việc' : 'Đang làm việc';
    }
    // Đổi loại HĐ / ngày bắt đầu mà không gửi ngày hết hạn → tự tính lại
    if ((patch.loai_hd_id !== undefined || patch.ngay_bd_hd !== undefined) && patch.ngay_kt_hd === undefined && merged.loai_hd_id && merged.ngay_bd_hd) {
      patch.ngay_kt_hd = contractEnd(env.db.get('LoaiHopDong', merged.loai_hd_id), merged.ngay_bd_hd);
    }
    env.db.update('NhanVien', old.id, patch);
    // Đồng bộ thông tin vào hợp đồng đang hiệu lực (hoặc tạo mới nếu chưa có)
    var hdKeys = ['loai_hd_id', 'so_hd', 'ngay_bd_hd', 'ngay_kt_hd', 'luong', 'phu_cap'];
    if (hdKeys.some(function (k) { return patch[k] !== undefined; })) {
      var cur = env.db.get('NhanVien', old.id);
      var hd = env.db.all('HopDong').filter(function (h) { return h.nv_id === old.id && h.trang_thai === 'Hiệu lực'; })[0];
      var hp = { loai_hd_id: cur.loai_hd_id, so_hd: cur.so_hd, ngay_bd: cur.ngay_bd_hd, ngay_kt: cur.ngay_kt_hd, luong: cur.luong, phu_cap: cur.phu_cap };
      if (hd) env.db.update('HopDong', hd.id, hp);
      else if (cur.loai_hd_id && cur.ngay_bd_hd) {
        if (!cur.so_hd) { hp.so_hd = nextSoHD(env, cur.ngay_bd_hd); env.db.update('NhanVien', old.id, { so_hd: hp.so_hd }); }
        hp.id = env.uid('HD'); hp.nv_id = old.id; hp.trang_thai = 'Hiệu lực'; hp.ghi_chu = 'Cập nhật từ hồ sơ'; hp.tao_luc = now; hp.nguoi_tao = u.id;
        env.db.insert('HopDong', hp);
      }
    }
    var important = changes.filter(function (k) { return ['chi_nhanh_id', 'phong_ban_id', 'chuc_danh_id', 'luong', 'phu_cap', 'trang_thai', 'quan_ly_id', 'loai_hd_id'].indexOf(k) >= 0; });
    log(env, u, {
      nv_id: old.id, loai: important.length ? 'Cập nhật công tác' : 'Cập nhật hồ sơ',
      noi_dung: 'Sửa: ' + changes.map(function (k) { return LABELS[k] || k; }).join(', '),
      cu: important.map(function (k) { return (LABELS[k] || k) + ': ' + nameOf(k, old[k]); }).join('; '),
      moi: important.map(function (k) { return (LABELS[k] || k) + ': ' + nameOf(k, data[k]); }).join('; ')
    });
    return { ok: true, id: old.id, nv: env.db.get('NhanVien', old.id) };
  };
  A.deleteNhanVien = function (env, u, p) {
    needRole(u, ['QUAN_TRI']);
    var nv = env.db.get('NhanVien', p.id); if (!nv) throw err('Không tìm thấy nhân viên.');
    ['HopDong', 'LichSu', 'NghiPhep', 'KhenThuongKyLuat', 'TaiLieu', 'BangCong', 'ChamCongLog'].forEach(function (t) {
      env.db.all(t).filter(function (r) { return r.nv_id === nv.id; }).forEach(function (r) { env.db.remove(t, r.id); });
    });
    env.db.all('NhanVien').forEach(function (o) { if (o.quan_ly_id === nv.id) env.db.update('NhanVien', o.id, { quan_ly_id: nv.quan_ly_id || '' }); });
    env.db.all('TaiKhoan').forEach(function (a) { if (a.nv_id === nv.id) env.db.remove('TaiKhoan', a.id); });
    env.db.remove('NhanVien', nv.id);
    return { ok: true };
  };
  A.checkDuplicate = function (env, u, p) { needRole(u, ['QUAN_TRI', 'NHAN_SU']); return dupCheck(env.db.all('NhanVien'), cleanNV(p.nv || {})); };

  /* ----- hợp đồng: ký chính thức / gia hạn / ký mới — một bước ----- */
  A.kyHopDong = function (env, u, p) {
    var nv = needWriteNV(env, u, p.nv_id);
    var loai = env.db.get('LoaiHopDong', p.loai_hd_id); if (!loai) throw err('Chọn loại hợp đồng.');
    var bd = normDate(p.ngay_bd); if (!bd || bd === 'INVALID') throw err('Ngày bắt đầu không hợp lệ.');
    var kt = p.ngay_kt ? normDate(p.ngay_kt) : contractEnd(loai, bd);
    if (kt === 'INVALID') throw err('Ngày kết thúc không hợp lệ.');
    var soHd = normText(p.so_hd) || nextSoHD(env, bd);
    var luong = p.luong === '' || p.luong === undefined ? nv.luong : Number(p.luong) || 0;
    var phuCap = p.phu_cap === '' || p.phu_cap === undefined ? nv.phu_cap : Number(p.phu_cap) || 0;
    var now = env.nowISO();
    env.db.all('HopDong').forEach(function (h) { if (h.nv_id === nv.id && h.trang_thai === 'Hiệu lực') env.db.update('HopDong', h.id, { trang_thai: 'Đã thay thế' }); });
    env.db.insert('HopDong', { id: env.uid('HD'), nv_id: nv.id, so_hd: soHd, loai_hd_id: loai.id, ngay_bd: bd, ngay_kt: kt, luong: luong, phu_cap: phuCap, trang_thai: 'Hiệu lực', ghi_chu: p.ghi_chu || '', tao_luc: now, nguoi_tao: u.id });
    var patch = { loai_hd_id: loai.id, so_hd: soHd, ngay_bd_hd: bd, ngay_kt_hd: kt, luong: luong, phu_cap: phuCap, trang_thai: String(loai.thu_viec) === '1' ? 'Thử việc' : 'Đang làm việc', cap_nhat_luc: now };
    if (!nv.ngay_vao_lam) patch.ngay_vao_lam = bd;
    env.db.update('NhanVien', nv.id, patch);
    var kieu = p.kieu || 'Ký hợp đồng';
    var oldLoai = env.db.get('LoaiHopDong', nv.loai_hd_id);
    log(env, u, {
      nv_id: nv.id, ngay_hieu_luc: bd, loai: kieu, so_qd: soHd,
      noi_dung: loai.ten + ' số ' + soHd + ' (' + vnDate(bd) + ' → ' + (vnDate(kt) || 'không xác định') + ')',
      cu: oldLoai ? oldLoai.ten + (nv.ngay_kt_hd ? ' đến ' + vnDate(nv.ngay_kt_hd) : '') : '', moi: loai.ten + (kt ? ' đến ' + vnDate(kt) : '')
    });
    if (Number(luong) !== Number(nv.luong || 0)) log(env, u, { nv_id: nv.id, ngay_hieu_luc: bd, loai: 'Điều chỉnh lương', noi_dung: 'Theo ' + kieu.toLowerCase(), cu: money(nv.luong), moi: money(luong), so_qd: soHd });
    return { ok: true, ngay_kt: kt, so_hd: soHd };
  };
  /** Ký lại hợp đồng cho nhiều nhân viên (in hàng loạt theo mẫu) */
  A.kyHopDongNhieu = function (env, u, p) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    var ok = 0, loi = [];
    (p.items || []).forEach(function (it) {
      try { A.kyHopDong(env, u, { nv_id: it.nv_id, loai_hd_id: it.loai_hd_id, ngay_bd: it.ngay_bd, ngay_kt: it.ngay_kt, so_hd: it.so_hd, kieu: p.kieu || 'Ký lại hợp đồng' }); ok++; }
      catch (e) { loi.push((env.db.get('NhanVien', it.nv_id) || {}).ho_ten + ': ' + e.message); }
    });
    return { ok: true, count: ok, errors: loi };
  };
  A.xoaHopDong = function (env, u, p) {
    needRole(u, ['QUAN_TRI']); var h = env.db.get('HopDong', p.id); if (!h) throw err('Không tìm thấy');
    env.db.remove('HopDong', h.id); return { ok: true };
  };

  /* ----- điều chuyển / điều chỉnh lương có ngày hiệu lực ----- */
  function scheduleChange(env, u, nv, ngay, loai, patch, info) {
    ngay = normDate(ngay) || env.today(); if (ngay === 'INVALID') throw err('Ngày hiệu lực không hợp lệ.');
    var pending = ngay > env.today();
    log(env, u, { nv_id: nv.id, ngay_hieu_luc: ngay, loai: loai, noi_dung: info.noi_dung, cu: info.cu, moi: info.moi, so_qd: info.so_qd, trang_thai: pending ? 'Chờ hiệu lực' : 'Đã áp dụng', du_lieu: patch });
    if (!pending) { patch.cap_nhat_luc = env.nowISO(); env.db.update('NhanVien', nv.id, patch); }
    return { ok: true, pending: pending };
  }
  A.dieuChuyen = function (env, u, p) {
    var nv = needWriteNV(env, u, p.nv_id);
    var s = scopeIds(u); if (s && p.chi_nhanh_id && s.indexOf(p.chi_nhanh_id) < 0) throw err('Chi nhánh đích không thuộc phạm vi của bạn.');
    var patch = {}, cu = [], moi = [], refs = { chi_nhanh_id: 'ChiNhanh', phong_ban_id: 'PhongBan', chuc_danh_id: 'ChucDanh', quan_ly_id: 'NhanVien' };
    var nm = function (t, id) { var r = id && env.db.get(t, id); return r ? (r.ten || r.ho_ten) : '(trống)'; };
    Object.keys(refs).concat(['diem_lam_viec']).forEach(function (k) {
      if (p[k] === undefined || String(p[k]) === String(nv[k] || '')) return;
      patch[k] = p[k];
      cu.push((LABELS[k]) + ': ' + (refs[k] ? nm(refs[k], nv[k]) : nv[k] || '(trống)'));
      moi.push((LABELS[k]) + ': ' + (refs[k] ? nm(refs[k], p[k]) : p[k] || '(trống)'));
    });
    if (p.luong !== undefined && p.luong !== '' && Number(p.luong) !== Number(nv.luong || 0)) { patch.luong = Number(p.luong); cu.push('Lương: ' + money(nv.luong)); moi.push('Lương: ' + money(p.luong)); }
    if (!Object.keys(patch).length) throw err('Không có thay đổi nào.');
    var loai = patch.chuc_danh_id && !patch.chi_nhanh_id && !patch.phong_ban_id ? 'Bổ nhiệm / Đổi chức danh' : 'Điều chuyển';
    return scheduleChange(env, u, nv, p.ngay_hieu_luc, loai, patch, { noi_dung: p.ghi_chu || loai, cu: cu.join('; '), moi: moi.join('; '), so_qd: p.so_qd });
  };
  A.dieuChinhLuong = function (env, u, p) {
    var nv = needWriteNV(env, u, p.nv_id);
    var patch = {}, cu = [], moi = [];
    if (p.luong !== '' && p.luong !== undefined) { patch.luong = Number(p.luong) || 0; cu.push('Lương: ' + money(nv.luong)); moi.push('Lương: ' + money(patch.luong)); }
    if (p.phu_cap !== '' && p.phu_cap !== undefined) { patch.phu_cap = Number(p.phu_cap) || 0; cu.push('Phụ cấp: ' + money(nv.phu_cap)); moi.push('Phụ cấp: ' + money(patch.phu_cap)); }
    if (!Object.keys(patch).length) throw err('Nhập mức lương hoặc phụ cấp mới.');
    var cd = env.db.get('ChucDanh', nv.chuc_danh_id), warn = '';
    if (cd && patch.luong !== undefined) {
      if (Number(cd.luong_min) && patch.luong < Number(cd.luong_min)) warn = 'Thấp hơn khung lương tối thiểu của chức danh (' + money(cd.luong_min) + ')';
      if (Number(cd.luong_max) && patch.luong > Number(cd.luong_max)) warn = 'Vượt khung lương tối đa của chức danh (' + money(cd.luong_max) + ')';
    }
    if (warn && !p.force) return { needConfirm: true, message: warn };
    var r = scheduleChange(env, u, nv, p.ngay_hieu_luc, 'Điều chỉnh lương', patch, { noi_dung: p.ly_do || 'Điều chỉnh lương', cu: cu.join('; '), moi: moi.join('; '), so_qd: p.so_qd });
    r.warning = warn; return r;
  };
  A.huyThayDoi = function (env, u, p) {
    var r = env.db.get('LichSu', p.id); if (!r) throw err('Không tìm thấy');
    needWriteNV(env, u, r.nv_id);
    if (r.trang_thai !== 'Chờ hiệu lực') throw err('Chỉ hủy được thay đổi chưa tới ngày hiệu lực.');
    env.db.update('LichSu', r.id, { trang_thai: 'Đã hủy' }); return { ok: true };
  };

  /* ----- nghỉ việc / nhận lại ----- */
  A.nghiViec = function (env, u, p) {
    var nv = needWriteNV(env, u, p.nv_id);
    if (nv.trang_thai === 'Nghỉ việc') throw err('Nhân viên đã nghỉ việc.');
    var ngay = normDate(p.ngay_nghi); if (!ngay || ngay === 'INVALID') throw err('Nhập ngày nghỉ việc.');
    if (!p.ly_do_nghi) throw err('Nhập lý do nghỉ việc.');
    env.db.update('NhanVien', nv.id, { trang_thai: 'Nghỉ việc', ngay_nghi: ngay, loai_nghi: p.loai_nghi || 'Tự nguyện', ly_do_nghi: p.ly_do_nghi, cap_nhat_luc: env.nowISO() });
    env.db.all('HopDong').forEach(function (h) { if (h.nv_id === nv.id && h.trang_thai === 'Hiệu lực') env.db.update('HopDong', h.id, { trang_thai: 'Đã chấm dứt', ghi_chu: ((h.ghi_chu || '') + ' Chấm dứt ' + vnDate(ngay)).trim() }); });
    env.db.all('TaiKhoan').forEach(function (a) { if (a.nv_id === nv.id) env.db.update('TaiKhoan', a.id, { khoa: '1' }); });
    env.db.all('NhanVien').forEach(function (o) { if (o.quan_ly_id === nv.id && isActive(o)) env.db.update('NhanVien', o.id, { quan_ly_id: nv.quan_ly_id || '' }); });
    log(env, u, { nv_id: nv.id, ngay_hieu_luc: ngay, loai: 'Nghỉ việc', noi_dung: (p.loai_nghi || 'Tự nguyện') + ': ' + p.ly_do_nghi, so_qd: p.so_qd, cu: nv.trang_thai, moi: 'Nghỉ việc' });
    return { ok: true };
  };
  A.nhanLai = function (env, u, p) {
    var nv = needWriteNV(env, u, p.nv_id);
    if (nv.trang_thai !== 'Nghỉ việc') throw err('Nhân viên đang làm việc.');
    var ngay = normDate(p.ngay) || env.today();
    var patch = { trang_thai: 'Đang làm việc', ngay_nghi: '', loai_nghi: '', ly_do_nghi: '', ngay_vao_lam: ngay, cap_nhat_luc: env.nowISO() };
    ['chi_nhanh_id', 'phong_ban_id', 'chuc_danh_id', 'quan_ly_id'].forEach(function (k) { if (p[k]) patch[k] = p[k]; });
    env.db.update('NhanVien', nv.id, patch);
    env.db.all('TaiKhoan').forEach(function (a) { if (a.nv_id === nv.id) env.db.update('TaiKhoan', a.id, { khoa: '' }); });
    log(env, u, { nv_id: nv.id, ngay_hieu_luc: ngay, loai: 'Nhận lại làm việc', noi_dung: p.ghi_chu || 'Tiếp nhận lại', cu: 'Nghỉ việc từ ' + vnDate(nv.ngay_nghi), moi: 'Đang làm việc', so_qd: p.so_qd });
    if (p.loai_hd_id) A.kyHopDong(env, u, { nv_id: nv.id, loai_hd_id: p.loai_hd_id, ngay_bd: ngay, luong: p.luong, kieu: 'Ký hợp đồng' });
    return { ok: true };
  };

  /* ----- nghỉ phép ----- */
  A.taoDonNghi = function (env, u, p) {
    var nvId = p.nv_id || u.nv_id;
    if (!nvId) throw err('Tài khoản chưa gắn với hồ sơ nhân viên.');
    var nv = env.db.get('NhanVien', nvId); if (!nv) throw err('Không tìm thấy nhân viên.');
    if (u.vai_tro === 'NHAN_VIEN' || u.vai_tro === 'CHI_XEM') { if (nvId !== u.nv_id) throw err('Bạn chỉ tạo đơn cho chính mình.'); }
    else if (!canSeeNV(u, nv)) throw err('Nhân viên không thuộc phạm vi của bạn.');
    if (LOAI_PHEP.indexOf(p.loai) < 0) throw err('Chọn loại nghỉ.');
    var tu = normDate(p.tu_ngay), den = normDate(p.den_ngay || p.tu_ngay);
    if (!tu || tu === 'INVALID' || den === 'INVALID') throw err('Ngày nghỉ không hợp lệ.');
    if (den < tu) throw err('Đến ngày phải sau Từ ngày.');
    var cfg = cfgOf(env);
    var so = workingDays(cfg, tu, den, p.buoi);
    if (!so) throw err('Khoảng thời gian chọn không có ngày làm việc nào.');
    var trung = env.db.all('NghiPhep').filter(function (x) { return x.nv_id === nvId && ['Chờ duyệt', 'Đã duyệt'].indexOf(x.trang_thai) >= 0 && !(x.den_ngay < tu || x.tu_ngay > den); });
    if (trung.length) throw err('Đã có đơn nghỉ trùng thời gian (' + vnDate(trung[0].tu_ngay) + ' – ' + vnDate(trung[0].den_ngay) + ').');
    var warn = '';
    if (p.loai === 'Phép năm') {
      var s = leaveSummary(env, cfg, nv, +tu.slice(0, 4), env.db.all('NghiPhep'), index(env.db.all('LoaiHopDong')));
      if (s.con_lai - s.cho_duyet < so) warn = 'Số ngày xin (' + so + ') vượt số phép còn lại (' + (s.con_lai - s.cho_duyet) + ').';
    }
    if (warn && !p.force) return { needConfirm: true, message: warn };
    var autoApprove = p.duyet_luon && (u.vai_tro === 'QUAN_TRI' || u.vai_tro === 'NHAN_SU');
    var r = { id: env.uid('NP'), nv_id: nvId, loai: p.loai, tu_ngay: tu, den_ngay: den, buoi: p.buoi || 'Cả ngày', so_ngay: so, ly_do: p.ly_do || '', trang_thai: autoApprove ? 'Đã duyệt' : 'Chờ duyệt', nguoi_duyet: autoApprove ? u.id : '', ngay_duyet: autoApprove ? env.nowISO() : '', ghi_chu_duyet: '', tao_luc: env.nowISO(), nguoi_tao: u.id };
    env.db.insert('NghiPhep', r);
    return { ok: true, id: r.id, so_ngay: so, warning: warn };
  };
  A.duyetDonNghi = function (env, u, p) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    var r = env.db.get('NghiPhep', p.id); if (!r) throw err('Không tìm thấy đơn.');
    if (!canSeeNV(u, env.db.get('NhanVien', r.nv_id))) throw err('Đơn không thuộc phạm vi của bạn.');
    if (r.trang_thai !== 'Chờ duyệt' && !(r.trang_thai === 'Đã duyệt' && !p.duyet)) throw err('Đơn đã được xử lý.');
    env.db.update('NghiPhep', r.id, { trang_thai: p.duyet ? 'Đã duyệt' : (r.trang_thai === 'Đã duyệt' ? 'Đã hủy' : 'Từ chối'), nguoi_duyet: u.id, ngay_duyet: env.nowISO(), ghi_chu_duyet: p.ghi_chu || '' });
    return { ok: true };
  };
  A.huyDonNghi = function (env, u, p) {
    var r = env.db.get('NghiPhep', p.id); if (!r) throw err('Không tìm thấy đơn.');
    if (r.nv_id !== u.nv_id && u.vai_tro !== 'QUAN_TRI' && u.vai_tro !== 'NHAN_SU') throw err('Không có quyền.');
    if (r.trang_thai !== 'Chờ duyệt') throw err('Chỉ hủy được đơn đang chờ duyệt.');
    env.db.update('NghiPhep', r.id, { trang_thai: 'Đã hủy' }); return { ok: true };
  };

  /* ----- khen thưởng / kỷ luật ----- */
  A.saveKTKL = function (env, u, p) {
    var o = p.row || {}; needWriteNV(env, u, o.nv_id);
    if (['Khen thưởng', 'Kỷ luật'].indexOf(o.loai) < 0) throw err('Chọn Khen thưởng hoặc Kỷ luật.');
    if (!o.hinh_thuc) throw err('Nhập hình thức.');
    var ngay = normDate(o.ngay_qd); if (ngay === 'INVALID') throw err('Ngày quyết định không hợp lệ.');
    var r = { nv_id: o.nv_id, loai: o.loai, hinh_thuc: o.hinh_thuc, so_qd: o.so_qd || '', ngay_qd: ngay, noi_dung: o.noi_dung || '', so_tien: Number(o.so_tien) || '' };
    if (o.id) { env.db.update('KhenThuongKyLuat', o.id, r); return { ok: true, id: o.id }; }
    r.id = env.uid('KT'); r.tao_luc = env.nowISO(); env.db.insert('KhenThuongKyLuat', r);
    log(env, u, { nv_id: o.nv_id, ngay_hieu_luc: ngay || env.today(), loai: o.loai, noi_dung: o.hinh_thuc + (o.noi_dung ? ': ' + o.noi_dung : ''), so_qd: o.so_qd });
    return { ok: true, id: r.id };
  };
  A.deleteKTKL = function (env, u, p) { var r = env.db.get('KhenThuongKyLuat', p.id); if (!r) throw err('Không tìm thấy'); needWriteNV(env, u, r.nv_id); env.db.remove('KhenThuongKyLuat', r.id); return { ok: true }; };

  /* ----- tài liệu & ảnh ----- */
  function toUrl(env, u, p, nv, folder) {
    if (p.file && p.file.base64) {
      if (!env.upload) throw err('Máy chủ không hỗ trợ tải tệp.');
      return env.upload(p.file, folder || (nv.ma_nv + ' - ' + nv.ho_ten));
    }
    var url = String(p.url || '').trim();
    if (!/^https?:\/\//i.test(url)) throw err('Dán đường link hợp lệ (bắt đầu bằng http) hoặc chọn tệp.');
    return { url: url, id: '' };
  }
  A.saveTaiLieu = function (env, u, p) {
    var nv = needWriteNV(env, u, p.nv_id);
    var f = toUrl(env, u, p, nv);
    var r = { id: env.uid('TL'), nv_id: nv.id, ten: p.ten || (p.file && p.file.name) || 'Tài liệu', loai: p.loai || 'Khác', url: f.url, file_id: f.id || '', tao_luc: env.nowISO(), nguoi_tao: u.id };
    env.db.insert('TaiLieu', r); return { ok: true, row: r };
  };
  A.deleteTaiLieu = function (env, u, p) { var r = env.db.get('TaiLieu', p.id); if (!r) throw err('Không tìm thấy'); needWriteNV(env, u, r.nv_id); env.db.remove('TaiLieu', r.id); return { ok: true }; };
  A.setAvatar = function (env, u, p) {
    var nv = needWriteNV(env, u, p.nv_id);
    var f = toUrl(env, u, p, nv);
    var url = f.id ? 'https://drive.google.com/thumbnail?id=' + f.id + '&sz=w400' : f.url;
    env.db.update('NhanVien', nv.id, { anh_url: url, cap_nhat_luc: env.nowISO() });
    return { ok: true, url: url };
  };

  /* ----- danh mục ----- */
  var DM = { ChiNhanh: ['QUAN_TRI'], PhongBan: ['QUAN_TRI', 'NHAN_SU'], ChucDanh: ['QUAN_TRI', 'NHAN_SU'], LoaiHopDong: ['QUAN_TRI'], DinhBien: ['QUAN_TRI', 'NHAN_SU'] };
  var DM_REF = { ChiNhanh: [['NhanVien', 'chi_nhanh_id'], ['PhongBan', 'chi_nhanh_id'], ['DinhBien', 'chi_nhanh_id']], PhongBan: [['NhanVien', 'phong_ban_id'], ['DinhBien', 'phong_ban_id']], ChucDanh: [['NhanVien', 'chuc_danh_id'], ['DinhBien', 'chuc_danh_id']], LoaiHopDong: [['NhanVien', 'loai_hd_id'], ['HopDong', 'loai_hd_id']], DinhBien: [] };
  A.saveDanhMuc = function (env, u, p) {
    if (!DM[p.table]) throw err('Danh mục không hợp lệ.');
    needRole(u, DM[p.table]);
    var o = {}; SCHEMA[p.table].forEach(function (c) { if (p.row[c] !== undefined) o[c] = typeof p.row[c] === 'string' ? p.row[c].trim() : p.row[c]; });
    if (p.table !== 'DinhBien' && !o.ten) throw err('Nhập tên.');
    if (p.table === 'DinhBien' && (!o.chi_nhanh_id || !o.chuc_danh_id)) throw err('Chọn chi nhánh và chức danh.');
    if (p.table !== 'DinhBien') {
      var dup = env.db.all(p.table).filter(function (r) { return r.id !== o.id && key(r.ten) === key(o.ten) && (p.table !== 'PhongBan' || (r.chi_nhanh_id || '') === (o.chi_nhanh_id || '')); });
      if (dup.length) throw err('Tên "' + o.ten + '" đã tồn tại.');
    }
    if (o.id) { env.db.update(p.table, o.id, o); return { ok: true, id: o.id }; }
    o.id = env.uid(p.table.slice(0, 2).toUpperCase()); env.db.insert(p.table, o); return { ok: true, id: o.id };
  };
  A.deleteDanhMuc = function (env, u, p) {
    if (!DM[p.table]) throw err('Danh mục không hợp lệ.');
    needRole(u, DM[p.table]);
    var used = DM_REF[p.table].filter(function (rf) { return env.db.all(rf[0]).some(function (r) { return r[rf[1]] === p.id; }); });
    if (used.length) throw err('Đang được sử dụng ở ' + used.map(function (x) { return x[0]; }).join(', ') + ' — không thể xóa.');
    env.db.remove(p.table, p.id); return { ok: true };
  };

  /* ----- nhập Excel ----- */
  function lookupBy(arr, name) { var k = key(name); return arr.filter(function (r) { return key(r.ten) === k || key(r.ma) === k; })[0]; }
  function prepareImport(env, rows, opts) {
    var db = env.db, cn = db.all('ChiNhanh'), pb = db.all('PhongBan'), cd = db.all('ChucDanh'), lh = db.all('LoaiHopDong');
    var existing = db.all('NhanVien'), seen = { ma_nv: {}, cccd: {}, dien_thoai: {}, email: {} };
    var willCreate = { pb: {}, cd: {} };
    return rows.map(function (raw, i) {
      var r = cleanNV(raw), errors = [], warns = [];
      if (raw.chi_nhanh) { var c = lookupBy(cn, raw.chi_nhanh); if (c) r.chi_nhanh_id = c.id; else errors.push('Chi nhánh "' + raw.chi_nhanh + '" chưa có trong danh mục'); }
      else if (opts.chi_nhanh_id) r.chi_nhanh_id = opts.chi_nhanh_id;
      else errors.push('Thiếu chi nhánh');
      if (raw.phong_ban) { var b = lookupBy(pb.filter(function (x) { return !x.chi_nhanh_id || x.chi_nhanh_id === r.chi_nhanh_id; }), raw.phong_ban) || lookupBy(pb, raw.phong_ban); if (b) r.phong_ban_id = b.id; else if (opts.tao_danh_muc) { r._pb = normText(raw.phong_ban); willCreate.pb[key(raw.phong_ban)] = r._pb; warns.push('Sẽ tạo phòng ban mới "' + r._pb + '"'); } else errors.push('Phòng ban "' + raw.phong_ban + '" chưa có'); }
      if (raw.chuc_danh) { var d = lookupBy(cd, raw.chuc_danh); if (d) r.chuc_danh_id = d.id; else if (opts.tao_danh_muc) { r._cd = normText(raw.chuc_danh); willCreate.cd[key(raw.chuc_danh)] = r._cd; warns.push('Sẽ tạo chức danh mới "' + r._cd + '"'); } else errors.push('Chức danh "' + raw.chuc_danh + '" chưa có'); }
      if (raw.loai_hd) { var l = lookupBy(lh, raw.loai_hd); if (l) { r.loai_hd_id = l.id; if (r.ngay_bd_hd && !r.ngay_kt_hd) r.ngay_kt_hd = contractEnd(l, r.ngay_bd_hd); if (String(l.thu_viec) === '1' && !r.trang_thai) r.trang_thai = 'Thử việc'; } else errors.push('Loại HĐ "' + raw.loai_hd + '" chưa có'); }
      if (r.ngay_bd_hd && !r.ngay_vao_lam) r.ngay_vao_lam = r.ngay_bd_hd;
      if (r.gioi_tinh) { var g = key(r.gioi_tinh); r.gioi_tinh = g === 'nam' || g === 'm' ? 'Nam' : (g === 'nữ' || g === 'nu' || g === 'f') ? 'Nữ' : r.gioi_tinh; }
      if (r.trang_thai && TRANG_THAI.indexOf(r.trang_thai) < 0) { var t = key(r.trang_thai); r.trang_thai = t.indexOf('nghỉ') >= 0 ? 'Nghỉ việc' : t.indexOf('thử') >= 0 ? 'Thử việc' : 'Đang làm việc'; }
      errors = errors.concat(validateNV(r));
      DUP_FIELDS.forEach(function (f) {
        var v = f[2](r[f[0]]); if (!v) return;
        var ex = existing.filter(function (o) { return f[2](o[f[0]]) === v; })[0];
        var msg = '';
        if (ex) msg = f[1] + ' trùng với ' + ex.ho_ten + ' (' + ex.ma_nv + ') đã có';
        else if (seen[f[0]][v]) msg = f[1] + ' trùng với dòng ' + seen[f[0]][v] + ' trong file';
        if (msg) (f[3] ? errors : warns).push(msg);
        seen[f[0]][v] = seen[f[0]][v] || (i + 2);
      });
      return { row: i + 2, data: r, errors: errors, warnings: warns };
    });
  }
  A.validateImport = function (env, u, p) { needRole(u, ['QUAN_TRI', 'NHAN_SU']); return prepareImport(env, p.rows || [], p.opts || {}); };
  A.importNhanVien = function (env, u, p) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    var opts = p.opts || {}, list = prepareImport(env, p.rows || [], opts);
    var s = scopeIds(u), ok = [], skipped = [];
    var created = { pb: {}, cd: {} }, all = env.db.all('NhanVien').slice(), now = env.nowISO();
    var nvRows = [], hdRows = [], lsRows = [];
    list.forEach(function (it) {
      if (it.errors.length || (it.warnings.some(function (w) { return /trùng/.test(w); }) && !opts.bo_qua_canh_bao)) { skipped.push(it); return; }
      var r = it.data;
      if (s && s.indexOf(r.chi_nhanh_id) < 0) { it.errors.push('Chi nhánh ngoài phạm vi quản lý'); skipped.push(it); return; }
      if (r._pb) { var k = key(r._pb); if (!created.pb[k]) { created.pb[k] = env.uid('PB'); env.db.insert('PhongBan', { id: created.pb[k], ma: '', ten: r._pb, chi_nhanh_id: '', truong_id: '', thu_tu: '' }); } r.phong_ban_id = created.pb[k]; }
      if (r._cd) { var k2 = key(r._cd); if (!created.cd[k2]) { created.cd[k2] = env.uid('CD'); env.db.insert('ChucDanh', { id: created.cd[k2], ten: r._cd, cap: 9, luong_min: '', luong_max: '', mo_ta: '' }); } r.chuc_danh_id = created.cd[k2]; }
      delete r._pb; delete r._cd;
      r.id = env.uid('NV'); if (!r.ma_nv) r.ma_nv = nextMaNV(all);
      if (!r.trang_thai) r.trang_thai = 'Đang làm việc';
      r.tao_luc = now; r.cap_nhat_luc = now; all.push(r);
      var full = {}; SCHEMA.NhanVien.forEach(function (c) { full[c] = r[c] === undefined ? '' : r[c]; });
      nvRows.push(full);
      lsRows.push({ id: env.uid('LS'), nv_id: r.id, ngay_hieu_luc: r.ngay_vao_lam || env.today(), loai: 'Tiếp nhận', noi_dung: 'Nhập từ Excel', cu: '', moi: '', so_qd: '', trang_thai: 'Đã áp dụng', du_lieu: '', nguoi_tao: u.id, tao_luc: now });
      if (r.loai_hd_id && r.ngay_bd_hd) hdRows.push({ id: env.uid('HD'), nv_id: r.id, so_hd: r.so_hd || '', loai_hd_id: r.loai_hd_id, ngay_bd: r.ngay_bd_hd, ngay_kt: r.ngay_kt_hd || '', luong: r.luong || '', phu_cap: r.phu_cap || '', trang_thai: r.trang_thai === 'Nghỉ việc' ? 'Đã chấm dứt' : 'Hiệu lực', ghi_chu: 'Nhập từ Excel', tao_luc: now, nguoi_tao: u.id });
      ok.push(it.row);
    });
    env.db.insertMany('NhanVien', nvRows); env.db.insertMany('LichSu', lsRows); env.db.insertMany('HopDong', hdRows);
    return { ok: true, imported: ok.length, skipped: skipped.map(function (x) { return { row: x.row, ho_ten: x.data.ho_ten, errors: x.errors, warnings: x.warnings }; }) };
  };

  /* ----- chấm công ----- */
  function stdWorkdays(cfg, thang) {
    if (Number(cfg.cong_chuan)) return Number(cfg.cong_chuan);
    var n = 0, dim = daysInMonth(thang), off = String(cfg.ngay_nghi_tuan || '0').split(',').map(Number);
    for (var d = 1; d <= dim; d++) { if (off.indexOf(toD(thang + '-' + pad(d)).getUTCDay()) < 0) n++; }
    return n;
  }
  function summarizeCong(ngay, nv, cong_chuan) {
    var s = { cong: 0, huong_luong: 0, dem: {} };
    Object.keys(ngay || {}).forEach(function (d) {
      var k = ngay[d]; if (!k) return; var kh = KY_HIEU[k]; if (!kh) return;
      s.cong += kh[1]; s.huong_luong += kh[2]; s.dem[k] = (s.dem[k] || 0) + 1;
    });
    var tong = (Number(nv.luong) || 0) + (Number(nv.phu_cap) || 0);
    s.luong_theo_cong = cong_chuan ? Math.round(tong / cong_chuan * Math.min(s.huong_luong, cong_chuan)) : 0;
    return s;
  }
  A.bangCong = function (env, u, p) {
    var thang = String(p.thang || env.today().slice(0, 7));
    if (!/^\d{4}-\d{2}$/.test(thang)) throw err('Tháng không hợp lệ.');
    var cfg = cfgOf(env);
    var nvs = env.db.all('NhanVien').filter(function (n) { return canSeeNV(u, n) && (u.vai_tro === 'NHAN_VIEN' || p.nv_id === n.id || !p.nv_id); });
    var ids = {}; nvs.forEach(function (n) { ids[n.id] = n; });
    var rows = env.db.all('BangCong').filter(function (r) { return r.thang === thang && ids[r.nv_id]; });
    var logs = env.db.all('ChamCongLog').filter(function (r) { return r.ngay.slice(0, 7) === thang && ids[r.nv_id]; });
    var cc = stdWorkdays(cfg, thang);
    var hide = u.vai_tro === 'CHI_XEM' && cfg.an_luong_chi_xem === '1';
    var out = rows.map(function (r) { var ng = {}; try { ng = JSON.parse(r.ngay || '{}'); } catch (e) { } var s = summarizeCong(ng, ids[r.nv_id], cc); if (hide) s.luong_theo_cong = ''; return { id: r.id, nv_id: r.nv_id, ngay: ng, khoa: r.khoa, ghi_chu: r.ghi_chu, tong: s }; });
    return { thang: thang, cong_chuan: cc, so_ngay: daysInMonth(thang), rows: out, logs: logs, ngay_le: cfg.ngay_le, ngay_nghi_tuan: cfg.ngay_nghi_tuan };
  };
  A.taoBangCong = function (env, u, p) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    var thang = String(p.thang), cfg = cfgOf(env), dim = daysInMonth(thang), today = env.today();
    var off = String(cfg.ngay_nghi_tuan || '0').split(',').map(Number), le = String(cfg.ngay_le || '').split(',').map(function (x) { return x.trim(); });
    var nvs = env.db.all('NhanVien').filter(function (n) { return canSeeNV(u, n); });
    var existing = {}; env.db.all('BangCong').forEach(function (r) { if (r.thang === thang) existing[r.nv_id] = r; });
    var leaves = env.db.all('NghiPhep').filter(function (x) { return x.trang_thai === 'Đã duyệt' && x.tu_ngay.slice(0, 7) <= thang && x.den_ngay.slice(0, 7) >= thang; });
    var logs = env.db.all('ChamCongLog').filter(function (r) { return r.ngay.slice(0, 7) === thang; });
    var macDinh = cfg.cham_cong_mac_dinh === '1', n = 0, ins = [];
    nvs.forEach(function (nv) {
      var cur = existing[nv.id]; if (cur && cur.khoa === '1') return;
      var start = nv.ngay_vao_lam || '0000', end = nv.trang_thai === 'Nghỉ việc' ? (nv.ngay_nghi || '0000') : '9999';
      if (start > thang + '-31' || end < thang + '-01') return;
      var ng = {}; try { ng = cur ? JSON.parse(cur.ngay || '{}') : {}; } catch (e) { }
      for (var d = 1; d <= dim; d++) {
        var ds = thang + '-' + pad(d);
        if (ng[d] && !p.ghi_de) continue;
        if (ds < start || ds > end) { delete ng[d]; continue; }
        var wd = toD(ds).getUTCDay();
        if (le.indexOf(ds) >= 0) { ng[d] = 'L'; continue; }
        if (off.indexOf(wd) >= 0) { delete ng[d]; continue; }
        var lv = leaves.filter(function (x) { return x.nv_id === nv.id && x.tu_ngay <= ds && x.den_ngay >= ds; })[0];
        if (lv) { var kh = PHEP_TO_KH[lv.loai] || 'P'; ng[d] = (lv.buoi && lv.buoi !== 'Cả ngày' && kh === 'P') ? 'P/2' : (lv.buoi && lv.buoi !== 'Cả ngày' && kh !== 'CT' ? 'N' : kh); continue; }
        var lg = logs.filter(function (x) { return x.nv_id === nv.id && x.ngay === ds; })[0];
        if (lg && lg.gio_vao) { ng[d] = lg.gio_ra ? 'X' : 'N'; continue; }
        if (macDinh && ds <= today) ng[d] = 'X'; else if (p.ghi_de) delete ng[d];
      }
      if (cur) env.db.update('BangCong', cur.id, { ngay: JSON.stringify(ng), cap_nhat_luc: env.nowISO(), nguoi_cap_nhat: u.id });
      else ins.push({ id: nv.id + '_' + thang, nv_id: nv.id, thang: thang, ngay: JSON.stringify(ng), khoa: '', ghi_chu: '', cap_nhat_luc: env.nowISO(), nguoi_cap_nhat: u.id });
      n++;
    });
    env.db.insertMany('BangCong', ins);
    return { ok: true, count: n };
  };
  A.luuBangCong = function (env, u, p) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    var thang = String(p.thang), n = 0, ins = [];
    var existing = {}; env.db.all('BangCong').forEach(function (r) { if (r.thang === thang) existing[r.nv_id] = r; });
    (p.rows || []).forEach(function (r) {
      var nv = env.db.get('NhanVien', r.nv_id); if (!nv || !canSeeNV(u, nv)) return;
      var cur = existing[r.nv_id]; if (cur && cur.khoa === '1') throw err('Bảng công của ' + nv.ho_ten + ' đã khóa.');
      var ng = {}; Object.keys(r.ngay || {}).forEach(function (d) { var k = String(r.ngay[d] || '').toUpperCase().replace('O', 'Ô'); if (k === 'P/2' || KY_HIEU[k]) ng[d] = k; else if (k) throw err('Ký hiệu "' + r.ngay[d] + '" không hợp lệ (' + nv.ho_ten + ', ngày ' + d + ').'); });
      if (cur) env.db.update('BangCong', cur.id, { ngay: JSON.stringify(ng), ghi_chu: r.ghi_chu || cur.ghi_chu || '', cap_nhat_luc: env.nowISO(), nguoi_cap_nhat: u.id });
      else ins.push({ id: nv.id + '_' + thang, nv_id: nv.id, thang: thang, ngay: JSON.stringify(ng), khoa: '', ghi_chu: r.ghi_chu || '', cap_nhat_luc: env.nowISO(), nguoi_cap_nhat: u.id });
      n++;
    });
    env.db.insertMany('BangCong', ins);
    return { ok: true, count: n };
  };
  A.khoaBangCong = function (env, u, p) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    if (!p.khoa && u.vai_tro !== 'QUAN_TRI') throw err('Chỉ Quản trị được mở khóa bảng công.');
    var n = 0;
    env.db.all('BangCong').forEach(function (r) { if (r.thang === p.thang && canSeeNV(u, env.db.get('NhanVien', r.nv_id))) { env.db.update('BangCong', r.id, { khoa: p.khoa ? '1' : '' }); n++; } });
    return { ok: true, count: n };
  };
  A.chamCong = function (env, u, p) {
    if (!u.nv_id) throw err('Tài khoản chưa gắn hồ sơ nhân viên nên không chấm công được.');
    var nv = env.db.get('NhanVien', u.nv_id); if (!nv || nv.trang_thai === 'Nghỉ việc') throw err('Hồ sơ không còn hiệu lực.');
    var t = env.today(), now = env.nowTime();
    var vt = p.lat ? (Number(p.lat).toFixed(5) + ',' + Number(p.lng).toFixed(5)) : '';
    var cur = env.db.all('ChamCongLog').filter(function (r) { return r.nv_id === nv.id && r.ngay === t; })[0];
    if (p.kieu === 'vao') {
      if (cur && cur.gio_vao) throw err('Bạn đã chấm công vào lúc ' + cur.gio_vao + '.');
      var r = { id: env.uid('CC'), nv_id: nv.id, ngay: t, gio_vao: now, gio_ra: '', vi_tri_vao: vt, vi_tri_ra: '', ghi_chu: p.ghi_chu || '' };
      env.db.insert('ChamCongLog', r); return { ok: true, row: r };
    }
    if (!cur) throw err('Bạn chưa chấm công vào hôm nay.');
    env.db.update('ChamCongLog', cur.id, { gio_ra: now, vi_tri_ra: vt });
    cur.gio_ra = now; return { ok: true, row: cur };
  };

  /* ----- mẫu hợp đồng ----- */
  var MAU_CHUNK = 40000, MAU_PARTS = 6; // ô Google Sheets tối đa 50.000 ký tự → chia nhỏ nội dung
  function mauMeta(r) {
    return { id: r.id, ten: r.ten, mo_ta: r.mo_ta, chuc_danh_ids: r.chuc_danh_ids, phong_ban_ids: r.phong_ban_ids, loai_hd_ids: r.loai_hd_ids, thu_tu: r.thu_tu, cap_nhat_luc: r.cap_nhat_luc, kich_thuoc: [1, 2, 3, 4, 5, 6].reduce(function (s, i) { return s + String(r['nd' + i] || '').length; }, 0) };
  }
  A.getMauHD = function (env, u, p) {
    if (u.vai_tro === 'NHAN_VIEN') throw err('Không có quyền.');
    var ids = p.ids || [p.id], out = {};
    ids.forEach(function (id) {
      var r = env.db.get('MauHopDong', id); if (!r) return;
      var m = mauMeta(r); m.noi_dung = [1, 2, 3, 4, 5, 6].map(function (i) { return r['nd' + i] || ''; }).join('');
      out[id] = m;
    });
    if (p.id && !out[p.id]) throw err('Không tìm thấy mẫu hợp đồng.');
    return p.id ? out[p.id] : out;
  };
  A.saveMauHD = function (env, u, p) {
    needRole(u, ['QUAN_TRI']);
    var o = p.row || {}, nd = String(o.noi_dung || '');
    if (!normText(o.ten)) throw err('Nhập tên mẫu hợp đồng.');
    if (nd.length > MAU_CHUNK * MAU_PARTS) throw err('Nội dung mẫu quá dài (tối đa ' + (MAU_CHUNK * MAU_PARTS / 1000) + ' nghìn ký tự).');
    nd = nd.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, ''); // không cho chèn mã chạy
    var r = { ten: normText(o.ten), mo_ta: o.mo_ta || '', chuc_danh_ids: o.chuc_danh_ids || '', phong_ban_ids: o.phong_ban_ids || '', loai_hd_ids: o.loai_hd_ids || '', thu_tu: Number(o.thu_tu) || '', cap_nhat_luc: env.nowISO(), nguoi_cap_nhat: u.id };
    for (var i = 1; i <= MAU_PARTS; i++) r['nd' + i] = nd.slice((i - 1) * MAU_CHUNK, i * MAU_CHUNK);
    if (o.id && env.db.get('MauHopDong', o.id)) { env.db.update('MauHopDong', o.id, r); return { ok: true, id: o.id }; }
    r.id = env.uid('MHD'); env.db.insert('MauHopDong', r); return { ok: true, id: r.id };
  };
  A.deleteMauHD = function (env, u, p) {
    needRole(u, ['QUAN_TRI']);
    if (!env.db.get('MauHopDong', p.id)) throw err('Không tìm thấy mẫu.');
    env.db.all('NhanVien').forEach(function (n) { if (n.mau_hd_id === p.id) env.db.update('NhanVien', n.id, { mau_hd_id: '' }); });
    env.db.remove('MauHopDong', p.id); return { ok: true };
  };
  /** Gán mẫu cho danh sách nhân viên (bỏ gán những người trước đây thuộc mẫu này nhưng không còn trong danh sách) */
  A.ganMauHD = function (env, u, p) {
    needRole(u, ['QUAN_TRI', 'NHAN_SU']);
    if (p.mau_id && !env.db.get('MauHopDong', p.mau_id)) throw err('Không tìm thấy mẫu.');
    var want = {}; (p.nv_ids || []).forEach(function (id) { want[id] = 1; });
    var n = 0;
    env.db.all('NhanVien').forEach(function (nv) {
      if (!canSeeNV(u, nv)) return;
      if (want[nv.id] && nv.mau_hd_id !== p.mau_id) { env.db.update('NhanVien', nv.id, { mau_hd_id: p.mau_id || '' }); n++; }
      else if (!want[nv.id] && p.mau_id && nv.mau_hd_id === p.mau_id && p.thay_the) { env.db.update('NhanVien', nv.id, { mau_hd_id: '' }); n++; }
    });
    return { ok: true, count: n };
  };

  /* ----- tài khoản & cấu hình ----- */
  A.saveTaiKhoan = function (env, u, p) {
    needRole(u, ['QUAN_TRI']);
    var o = p.row || {}, id = String(o.id || '').trim().toLowerCase();
    if (!/^[a-z0-9._@-]{3,}$/.test(id)) throw err('Tên đăng nhập tối thiểu 3 ký tự, không dấu, không khoảng trắng.');
    if (!ROLES[o.vai_tro]) throw err('Chọn vai trò.');
    if (o.vai_tro === 'NHAN_VIEN' && !o.nv_id) throw err('Tài khoản nhân viên phải gắn với hồ sơ.');
    var cur = env.db.get('TaiKhoan', id);
    var patch = { ho_ten: o.ho_ten || '', vai_tro: o.vai_tro, pham_vi: o.pham_vi || '*', nv_id: o.nv_id || '', khoa: o.khoa ? '1' : '' };
    if (cur && !p.isNew) {
      if (cur.id === u.id && o.vai_tro !== 'QUAN_TRI') throw err('Không thể tự hạ quyền của chính mình.');
      env.db.update('TaiKhoan', id, patch); if (o.mat_khau) A.resetMatKhau(env, u, { id: id, mat_khau: o.mat_khau });
      return { ok: true };
    }
    if (cur) throw err('Tên đăng nhập đã tồn tại.');
    if (!o.mat_khau || o.mat_khau.length < 6) throw err('Mật khẩu ban đầu tối thiểu 6 ký tự.');
    var acc = makeAccount(env, Object.assign({ id: id }, patch), o.mat_khau);
    acc.khoa = patch.khoa; env.db.insert('TaiKhoan', acc); return { ok: true };
  };
  A.resetMatKhau = function (env, u, p) {
    needRole(u, ['QUAN_TRI']);
    var acc = env.db.get('TaiKhoan', p.id); if (!acc) throw err('Không tìm thấy tài khoản.');
    var pw = p.mat_khau;
    if (!pw) pw = '123456'; // mật khẩu mặc định khi đặt lại
    var salt = env.uid('s'); env.db.update('TaiKhoan', acc.id, { salt: salt, hash: hashPw(env, salt, pw), phai_doi_mk: '1' });
    return { ok: true, mat_khau: pw };
  };
  A.deleteTaiKhoan = function (env, u, p) { needRole(u, ['QUAN_TRI']); if (p.id === u.id) throw err('Không thể xóa tài khoản đang đăng nhập.'); env.db.remove('TaiKhoan', p.id); return { ok: true }; };
  A.taoTaiKhoanNV = function (env, u, p) {
    needRole(u, ['QUAN_TRI']);
    var has = {}; env.db.all('TaiKhoan').forEach(function (a) { if (a.nv_id) has[a.nv_id] = 1; has['id:' + a.id] = 1; });
    var rows = [];
    env.db.all('NhanVien').forEach(function (nv) {
      if (has[nv.id] || nv.trang_thai === 'Nghỉ việc' || !nv.ma_nv) return;
      var id = String(nv.ma_nv).toLowerCase().replace(/\s/g, ''); if (has['id:' + id]) return;
      rows.push(makeAccount(env, { id: id, ho_ten: nv.ho_ten, vai_tro: 'NHAN_VIEN', pham_vi: nv.chi_nhanh_id, nv_id: nv.id }, birthPw(nv)));
      has['id:' + id] = 1;
    });
    env.db.insertMany('TaiKhoan', rows);
    return { ok: true, count: rows.length };
  };
  /** Bố cục màu: chỉ giữ các khóa hợp lệ và mã màu #rrggbb */
  function cleanTheme(v) {
    if (/^[a-z]{2,10}$/.test(v) || /^#[0-9a-f]{6}$/i.test(v)) return v;
    var o; try { o = JSON.parse(v); } catch (e) { throw err('Bố cục màu không hợp lệ.'); }
    var out = {};
    ['pri', 'c2', 'c3', 'side', 'sideText', 'bg', 'card', 'ink', 'top', 'dock'].forEach(function (k) { if (/^#[0-9a-f]{6}$/i.test(o[k] || '')) out[k] = o[k].toLowerCase(); });
    if (/^[a-z]{2,10}$/.test(o.preset || '')) out.preset = o.preset;
    return JSON.stringify(out);
  }
  A.saveConfig = function (env, u, p) {
    needRole(u, ['QUAN_TRI']);
    Object.keys(p.values || {}).forEach(function (k) {
      if (!DEFAULT_CONFIG[k]) return;
      var v = String(p.values[k]).trim();
      if (k === 'logo_url' && v && !/^https:\/\//i.test(v)) throw err('Link logo phải bắt đầu bằng https://');
      if (k === 'mau_giao_dien' && v) v = cleanTheme(v);
      if (env.db.get('CauHinh', k)) env.db.update('CauHinh', k, { value: v }); else env.db.insert('CauHinh', { id: k, value: v, mo_ta: DEFAULT_CONFIG[k][1] });
    });
    return { ok: true };
  };

  WRITE_ACTIONS = { saveNhanVien: 1, deleteNhanVien: 1, kyHopDong: 1, xoaHopDong: 1, dieuChuyen: 1, dieuChinhLuong: 1, huyThayDoi: 1, nghiViec: 1, nhanLai: 1, taoDonNghi: 1, duyetDonNghi: 1, huyDonNghi: 1, saveKTKL: 1, deleteKTKL: 1, saveTaiLieu: 1, deleteTaiLieu: 1, setAvatar: 1, saveDanhMuc: 1, deleteDanhMuc: 1, importNhanVien: 1, taoBangCong: 1, luuBangCong: 1, khoaBangCong: 1, chamCong: 1, saveMauHD: 1, deleteMauHD: 1, ganMauHD: 1, kyHopDongNhieu: 1, saveTaiKhoan: 1, resetMatKhau: 1, deleteTaiKhoan: 1, taoTaiKhoanNV: 1, saveConfig: 1, changePassword: 1 };

  /** Điểm vào duy nhất */
  function handle(env, token, action, payload) {
    try {
      if (!A[action]) throw err('Thao tác không hợp lệ: ' + action);
      var user = null;
      if (action !== 'login' && action !== 'publicInfo') {
        var uid = token && env.session.get(token);
        if (!uid) return { ok: false, auth: true, error: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.' };
        user = env.db.get('TaiKhoan', uid);
        if (!user || user.khoa === '1') return { ok: false, auth: true, error: 'Tài khoản không còn hiệu lực.' };
        if (user.phai_doi_mk === '1' && ['changePassword', 'logout', 'bootstrap'].indexOf(action) < 0) throw err('Bạn cần đổi mật khẩu trước khi tiếp tục.');
      }
      return { ok: true, data: A[action](env, user, payload || {}, token) };
    } catch (e) {
      return { ok: false, error: e.userError ? e.message : ('Lỗi hệ thống: ' + (e && e.message ? e.message : e)) };
    }
  }

  /** Khởi tạo dữ liệu mặc định */
  function seedDefaults(env, adminPw) {
    var db = env.db;
    if (!db.all('LoaiHopDong').length) db.insertMany('LoaiHopDong', [
      ['Thử việc', 0, 60, '1', '1'], ['HĐLĐ xác định thời hạn 12 tháng', 12, 0, '', '1'], ['HĐLĐ xác định thời hạn 24 tháng', 24, 0, '', '1'],
      ['HĐLĐ xác định thời hạn 36 tháng', 36, 0, '', '1'], ['HĐLĐ không xác định thời hạn', 0, 0, '', '1'],
      ['Hợp đồng 1 công việc (12 tháng)', 12, 0, '', '1'], ['Lao động thuê khoán (12 tháng)', 12, 0, '', ''], ['Cộng tác viên (12 tháng)', 12, 0, '', '']
    ].map(function (r, i) { return { id: 'LHD' + (i + 1), ten: r[0], so_thang: r[1], so_ngay: r[2], thu_viec: r[3], co_phep: r[4], thu_tu: i + 1 }; }));
    Object.keys(DEFAULT_CONFIG).forEach(function (k) { if (!db.get('CauHinh', k)) db.insert('CauHinh', { id: k, value: DEFAULT_CONFIG[k][0], mo_ta: DEFAULT_CONFIG[k][1] }); });
    if (!db.get('TaiKhoan', 'admin')) db.insert('TaiKhoan', makeAccount(env, { id: 'admin', ho_ten: 'Quản trị hệ thống', vai_tro: 'QUAN_TRI', pham_vi: '*' }, adminPw || 'admin123'));
  }

  return {
    APP_VERSION: APP_VERSION, API_VERSION: API_VERSION, SCHEMA: SCHEMA, NUMERIC: NUMERIC, ROLES: ROLES, KY_HIEU: KY_HIEU, DEFAULT_CONFIG: DEFAULT_CONFIG,
    handle: handle, seedDefaults: seedDefaults, makeAccount: makeAccount, normDate: normDate, normPhone: normPhone, normCccd: normCccd,
    contractEnd: contractEnd, addDays: addDays, addMonths: addMonths, leaveQuota: leaveQuota, workingDays: workingDays, cfgOf: cfgOf,
    birthPw: birthPw, WRITE_ACTIONS: WRITE_ACTIONS, api: A, log: log
  };
})();
if (typeof module !== 'undefined') module.exports = HR;
