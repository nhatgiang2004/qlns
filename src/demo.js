/* ====== BẢN DEMO: máy chủ giả chạy trong trình duyệt, dữ liệu hư cấu ====== */
(function () {
  function sha256(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mp = Math.pow, mw = mp(2, 32), res = '', words = [], bl = ascii.length * 8, i, j;
    ascii = unescape(encodeURIComponent(ascii)); bl = ascii.length * 8;
    var hash = [], k = [], pc = 0, ic = {};
    for (var c = 2; pc < 64; c++) { if (!ic[c]) { for (i = 0; i < 313; i += c) ic[i] = c; hash[pc] = (mp(c, .5) * mw) | 0; k[pc++] = (mp(c, 1 / 3) * mw) | 0; } }
    hash = hash.slice(0, 8); ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) { j = ascii.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
    words[words.length] = ((bl / mw) | 0); words[words.length] = bl;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oh = hash; hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oh[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; res += ((b < 16) ? 0 : '') + b.toString(16); }
    return res;
  }
  var KEY = 'hr_demo_v4', T = null, sess = {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(T)); } catch (e) { } }
  var now = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var TODAY = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var c = 0;
  var env = {
    db: {
      all: function (t) { return T[t] = T[t] || []; },
      get: function (t, id) { var a = env.db.all(t); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; },
      insert: function (t, o) { env.db.all(t).push(Object.assign({}, o)); },
      insertMany: function (t, arr) { arr.forEach(function (o) { env.db.insert(t, o); }); },
      update: function (t, id, p) { var r = env.db.get(t, id); if (r) Object.assign(r, p); },
      remove: function (t, id) { T[t] = env.db.all(t).filter(function (r) { return r.id !== id; }); }
    },
    today: function () { return TODAY; },
    nowTime: function () { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); },
    nowISO: function () { var d = new Date(); return TODAY + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); },
    uid: function (p) { return (p || '') + Date.now().toString(36) + (++c).toString(36) + Math.random().toString(36).slice(2, 6); },
    hash: sha256,
    session: { get: function (t) { try { return sess[t] || sessionStorage.getItem('demo_s_' + t) || localStorage.getItem('demo_s_' + t); } catch (e) { return sess[t]; } }, put: function (t, u, days) { sess[t] = u; try { localStorage.setItem('demo_s_' + t, u); } catch (e) { } }, remove: function (t) { delete sess[t]; try { sessionStorage.removeItem('demo_s_' + t); localStorage.removeItem('demo_s_' + t); } catch (e) { } } },
    upload: function (file) { if (file.base64.length > 400000) throw new Error('Bản demo chỉ nhận tệp nhỏ (< 300KB). Bản thật lưu lên Google Drive.'); return { url: 'data:' + file.mime + ';base64,' + file.base64, id: '' }; }
  };

  /* ---------- dữ liệu hư cấu ---------- */
  function seed() {
    T = {}; var seedN = 7;
    var rnd = function () { seedN = (seedN * 9301 + 49297) % 233280; return seedN / 233280; };
    var pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
    var D = function (y, m, d) { return y + '-' + pad(m) + '-' + pad(d); };
    var shift = function (days) { var d = new Date(Date.UTC(+TODAY.slice(0, 4), +TODAY.slice(5, 7) - 1, +TODAY.slice(8))); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
    HR.seedDefaults(env, 'admin123');
    env.db.update('TaiKhoan', 'admin', { phai_doi_mk: '' });
    env.db.update('CauHinh', 'ten_don_vi', { value: 'Bưu điện huyện (Demo)' });
    var cns = ['Bưu điện xã Thiệu Hóa', 'Bưu điện xã Thiệu Trung', 'Bưu điện xã Thiệu Toán', 'Bưu điện xã Thiệu Tiến', 'Bưu điện xã Thiệu Quang'].map(function (t, i) { var o = { id: 'CN' + (i + 1), ma: 'CN0' + (i + 1), ten: t, dia_chi: '', dien_thoai: '', truong_id: '', thu_tu: i + 1 }; env.db.insert('ChiNhanh', o); return o; });
    var pbs = ['Tổ Bưu cục trung tâm', 'Bưu cục Vận hành', 'Văn hóa xã', 'Phát xã', 'Kinh doanh'].map(function (t, i) { var o = { id: 'PB' + (i + 1), ma: '', ten: t, chi_nhanh_id: '', truong_id: '', thu_tu: '' }; env.db.insert('PhongBan', o); return o; });
    var cds = [['Giám đốc', 1, 18e6, 30e6], ['Phó Giám đốc', 2, 14e6, 22e6], ['Giám đốc bưu điện xã', 3, 10e6, 16e6], ['Kế toán', 4, 8e6, 13e6], ['Kiểm soát viên', 4, 8e6, 12e6], ['Nhân viên kinh doanh', 5, 6e6, 10e6], ['Giao dịch viên', 5, 6e6, 9e6], ['Bưu tá', 6, 5e6, 8e6], ['Văn hóa xã', 6, 4.5e6, 7e6], ['Phát xã', 6, 4.5e6, 7e6]].map(function (r, i) { var o = { id: 'CD' + (i + 1), ten: r[0], cap: r[1], luong_min: r[2], luong_max: r[3], mo_ta: '' }; env.db.insert('ChucDanh', o); return o; });
    var ho = ['Nguyễn', 'Lê', 'Trần', 'Phạm', 'Hoàng', 'Vũ', 'Đỗ', 'Bùi', 'Đặng', 'Ngô', 'Trịnh', 'Lưu'];
    var demNu = ['Thị', 'Thị Thu', 'Thị Ngọc', 'Thị Minh', 'Thị Thanh', 'Thị Hồng'], demNam = ['Văn', 'Đức', 'Minh', 'Quốc', 'Anh', 'Hữu'];
    var tenNu = ['Hà', 'Lan', 'Hương', 'Mai', 'Ngân', 'Thảo', 'Linh', 'Hằng', 'Yến', 'Trang', 'Phương', 'Quyên', 'Nhung', 'Vân', 'Duyên'], tenNam = ['Hùng', 'Dũng', 'Nam', 'Tuấn', 'Sơn', 'Long', 'Khánh', 'Bình', 'Cường', 'Đạt'];
    var people = [], seq = 0;
    var mk = function (cn, cd, pb, opts) {
      opts = opts || {}; seq++;
      var nu = opts.nu !== undefined ? opts.nu : rnd() < .72;
      var name = pick(ho) + ' ' + (nu ? pick(demNu) : pick(demNam)) + ' ' + (nu ? pick(tenNu) : pick(tenNam));
      var by = opts.by || (1966 + Math.floor(rnd() * 37)), dob = D(by, 1 + Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 28));
      var join = opts.join || D(Math.max(by + 20, 1990 + Math.floor(rnd() * 34)), 1 + Math.floor(rnd() * 12), 1);
      if (join > TODAY) join = shift(-400);
      var cdo = cds[cd], lu = Math.round((cdo.luong_min + rnd() * (cdo.luong_max - cdo.luong_min)) / 1e5) * 1e5;
      var nv = { id: 'NV' + pad(seq) + 'x', ma_nv: '000' + (60400 + seq * 7), ho_ten: name, gioi_tinh: nu ? 'Nữ' : 'Nam', ngay_sinh: dob, cccd: '0381' + String(by).slice(2) + String(100000 + seq * 137).slice(-6), ngay_cap: D(2021, 1 + seq % 12, 1 + seq % 27), noi_cap: 'Cục Cảnh sát QLHC về TTXH',
        mst: '', bhxh: '', dien_thoai: '09' + String(10000000 + Math.floor(rnd() * 89999999)).slice(0, 8), email: 'demo' + seq + '@example.com', nguyen_quan: 'Thanh Hóa', dia_chi: 'Thôn ' + (1 + seq % 9) + ', ' + cns[cn].ten.replace('Bưu điện xã ', 'xã ') + ', tỉnh Thanh Hóa', dan_toc: 'Kinh',
        trinh_do: pick(['Đại học', 'Đại học', 'Cao đẳng', 'Trung cấp', 'THPT', 'Sơ cấp']), chuyen_nganh: '', dang_vien: rnd() < .35 ? 'Đảng viên' : 'Quần chúng', so_the_dang: '', ngay_vao_dang: '', ngay_chinh_thuc_dang: '', so_tk: '', ngan_hang: 'LPBank',
        chi_nhanh_id: cns[cn].id, phong_ban_id: pbs[pb].id, chuc_danh_id: cdo.id, quan_ly_id: opts.ql || '', diem_lam_viec: '', ngay_vao_nganh: join, ngay_vao_lam: join, trang_thai: 'Đang làm việc', loai_hd_id: opts.lhd || 'LHD5', so_hd: '', ngay_bd_hd: '', ngay_kt_hd: '',
        luong: lu, phu_cap: cd < 3 ? 1500000 : cd < 5 ? 800000 : 300000, anh_url: '', ngay_nghi: '', loai_nghi: '', ly_do_nghi: '', ghi_chu: '', tao_luc: join + 'T08:00:00', cap_nhat_luc: '' };
      if (opts.hd) { nv.loai_hd_id = opts.hd[0]; nv.ngay_bd_hd = opts.hd[1]; nv.ngay_kt_hd = HR.contractEnd(env.db.get('LoaiHopDong', opts.hd[0]), opts.hd[1]); nv.so_hd = seq + '/' + opts.hd[1].slice(0, 4) + '/HĐLĐ'; if (opts.hd[0] === 'LHD1') nv.trang_thai = 'Thử việc'; }
      else if (nv.loai_hd_id !== 'LHD5') { var st = shift(-Math.floor(rnd() * 300) - 20); nv.ngay_bd_hd = st; nv.ngay_kt_hd = HR.contractEnd(env.db.get('LoaiHopDong', nv.loai_hd_id), st); nv.so_hd = seq + '/' + st.slice(0, 4) + '/HĐLĐ'; }
      else { nv.ngay_bd_hd = join; nv.so_hd = seq + '/' + join.slice(0, 4) + '/HĐLĐ'; }
      env.db.insert('NhanVien', nv); people.push(nv);
      env.db.insert('HopDong', { id: 'HD' + seq, nv_id: nv.id, so_hd: nv.so_hd, loai_hd_id: nv.loai_hd_id, ngay_bd: nv.ngay_bd_hd, ngay_kt: nv.ngay_kt_hd, luong: nv.luong, phu_cap: nv.phu_cap, trang_thai: 'Hiệu lực', ghi_chu: '', tao_luc: nv.tao_luc, nguoi_tao: 'admin' });
      HR.log(env, { id: 'admin' }, { nv_id: nv.id, ngay_hieu_luc: join, loai: 'Tiếp nhận', noi_dung: 'Tiếp nhận vào làm việc' });
      return nv;
    };
    var gd = mk(0, 0, 0, { nu: false, by: 1975, join: '1997-01-15' });
    var pgd = mk(1, 1, 0, { nu: true, by: 1978, join: '2001-03-01', ql: gd.id });
    var heads = [gd, pgd, mk(2, 2, 0, { nu: false, by: 1981, ql: gd.id }), mk(3, 2, 0, { nu: true, by: 1989, ql: gd.id }), mk(4, 2, 0, { nu: true, by: 1984, ql: gd.id })];
    heads.forEach(function (h, i) { env.db.update('ChiNhanh', cns[i].id, { truong_id: h.id }); });
    var ksv = mk(0, 4, 1, { ql: gd.id, nu: true, by: 1994 }); env.db.update('PhongBan', 'PB2', { truong_id: ksv.id });
    mk(0, 3, 0, { ql: gd.id }); mk(0, 3, 0, { ql: gd.id });
    for (var i = 0; i < 4; i++) mk(0, 6, 0, { ql: gd.id });
    for (i = 0; i < 4; i++) mk(0, 7, 1, { ql: ksv.id, nu: false, lhd: 'LHD7' });
    for (i = 0; i < 3; i++) mk(0, 5, 4, { ql: gd.id });
    cns.forEach(function (c, ci) { for (var k = 0; k < (ci === 0 ? 4 : 6); k++) mk(ci, k % 2 ? 9 : 8, k % 2 ? 3 : 2, { ql: heads[ci].id, lhd: 'LHD6' }); });
    // các tình huống cảnh báo
    mk(1, 6, 0, { ql: pgd.id, hd: ['LHD1', shift(-55)], by: 2000, join: shift(-55) });
    mk(2, 5, 4, { ql: heads[2].id, hd: ['LHD1', shift(-66)], by: 1999, join: shift(-66) });
    mk(3, 6, 0, { ql: heads[3].id, hd: ['LHD2', shift(-350)], join: shift(-410) });
    mk(4, 5, 4, { ql: heads[4].id, hd: ['LHD2', shift(-370)], join: shift(-430) });
    mk(0, 6, 0, { ql: gd.id, hd: ['LHD3', shift(-710)], join: shift(-800) });
    // nghỉ việc trong năm
    for (i = 0; i < 6; i++) { var q = mk(i % 5, 8 + i % 2, 2 + i % 2, { ql: heads[i % 5].id, lhd: 'LHD6' }); var nd = shift(-25 - i * 45); env.db.update('NhanVien', q.id, { trang_thai: 'Nghỉ việc', ngay_nghi: nd, loai_nghi: pick(['Tự nguyện', 'Hết hạn hợp đồng', 'Điều chuyển']), ly_do_nghi: pick(['Chuyển công tác', 'Lý do gia đình', 'Tìm việc khác', 'Hết hạn HĐ không gia hạn']), quan_ly_id: '' }); HR.log(env, { id: 'admin' }, { nv_id: q.id, ngay_hieu_luc: nd, loai: 'Nghỉ việc', noi_dung: 'Nghỉ việc' }); }
    // tuyển mới gần đây
    for (i = 0; i < 5; i++) mk(i, 6, 0, { ql: heads[i].id, join: shift(-20 - i * 50), hd: ['LHD2', shift(-20 - i * 50)] });
    // trùng SĐT minh họa
    env.db.update('NhanVien', people[30].id, { dien_thoai: people[12].dien_thoai });
    // định biên
    [['CN1', 'CD7', 6], ['CN1', 'CD8', 5], ['CN2', 'CD9', 4], ['CN3', 'CD9', 4], ['CN4', 'CD10', 4], ['CN5', 'CD9', 3], ['CN2', 'CD6', 2]].forEach(function (r, i) { env.db.insert('DinhBien', { id: 'DB' + i, chi_nhanh_id: r[0], phong_ban_id: '', chuc_danh_id: r[1], so_luong: r[2], ghi_chu: '' }); });
    // nghỉ phép, khen thưởng
    var actp = people.filter(function (p) { return env.db.get('NhanVien', p.id).trang_thai !== 'Nghỉ việc'; });
    for (i = 0; i < 14; i++) { var p = actp[(i * 5) % actp.length], from = shift(i < 4 ? 3 + i * 2 : -10 - i * 9); env.db.insert('NghiPhep', { id: 'NP' + i, nv_id: p.id, loai: i % 5 === 3 ? 'Nghỉ ốm' : 'Phép năm', tu_ngay: from, den_ngay: shift((i < 4 ? 3 + i * 2 : -10 - i * 9) + (i % 3)), buoi: 'Cả ngày', so_ngay: HR.workingDays(HR.cfgOf(env), from, shift((i < 4 ? 3 + i * 2 : -10 - i * 9) + (i % 3))) || 1, ly_do: pick(['Việc gia đình', 'Về quê', 'Khám bệnh', 'Nghỉ ngơi']), trang_thai: i < 4 ? 'Chờ duyệt' : 'Đã duyệt', nguoi_duyet: i < 4 ? '' : 'admin', ngay_duyet: '', ghi_chu_duyet: '', tao_luc: shift(-30 + i) + 'T09:00:00', nguoi_tao: 'admin' }); }
    [[gd, 'Khen thưởng', 'Bằng khen', '125/QĐ-BĐT'], [actp[8], 'Khen thưởng', 'Lao động tiên tiến', '12/QĐ-BĐH'], [actp[15], 'Khen thưởng', 'Giấy khen', '12/QĐ-BĐH'], [actp[22], 'Kỷ luật', 'Khiển trách', '05/QĐ-BĐH']].forEach(function (r, i) { env.db.insert('KhenThuongKyLuat', { id: 'KT' + i, nv_id: r[0].id, loai: r[1], hinh_thuc: r[2], so_qd: r[3], ngay_qd: shift(-60 - i * 40), noi_dung: r[1] === 'Kỷ luật' ? 'Vi phạm quy trình giao dịch' : 'Hoàn thành xuất sắc nhiệm vụ năm', so_tien: r[1] === 'Kỷ luật' ? '' : 500000 * (i + 1), tao_luc: '' }); });
    // chấm công vào/ra tháng này
    var m = TODAY.slice(0, 7);
    actp.slice(0, 20).forEach(function (p, pi) { for (var d = 1; d < +TODAY.slice(8); d++) { var ds = m + '-' + pad(d); if (new Date(ds).getDay() === 0) continue; env.db.insert('ChamCongLog', { id: 'CC' + pi + '_' + d, nv_id: p.id, ngay: ds, gio_vao: '07:' + pad(10 + Math.floor(rnd() * 35)), gio_ra: (rnd() < .93 ? '17:' + pad(Math.floor(rnd() * 40)) : ''), vi_tri_vao: (19.86 + rnd() / 50).toFixed(5) + ',' + (105.68 + rnd() / 50).toFixed(5), vi_tri_ra: '', ghi_chu: '' }); } });
    // tài khoản demo
    // thông tin Bên A (hư cấu) + 3 mẫu hợp đồng
    [['dai_dien', 'Nguyễn Văn Mẫu'], ['dia_chi_don_vi', 'Số 1 đường Demo, Thiệu Hóa, Thanh Hóa'], ['dien_thoai_don_vi', '0237 000 000']].forEach(function (kv) { env.db.update('CauHinh', kv[0], { value: kv[1] }); });
    var adm = env.db.get('TaiKhoan', 'admin');
    (window.DEMO_MAU || []).forEach(function (m, i) {
      if (i === 0) m.phong_ban_ids = 'PB3'; if (i === 2) m.phong_ban_ids = 'PB4';
      HR.api.saveMauHD(env, adm, { row: m });
    });
    env.db.insert('TaiKhoan', Object.assign(HR.makeAccount(env, { id: 'nhansu', ho_ten: 'Cán bộ nhân sự', vai_tro: 'NHAN_SU', pham_vi: '*', nv_id: ksv.id }, 'nhansu1'), { phai_doi_mk: '' }));
    env.db.insert('TaiKhoan', Object.assign(HR.makeAccount(env, { id: 'xem', ho_ten: 'Lãnh đạo xã Thiệu Trung', vai_tro: 'CHI_XEM', pham_vi: 'CN2' }, 'xem1234'), { phai_doi_mk: '' }));
    env.db.insert('TaiKhoan', Object.assign(HR.makeAccount(env, { id: 'nhanvien', ho_ten: actp[9].ho_ten, vai_tro: 'NHAN_VIEN', pham_vi: actp[9].chi_nhanh_id, nv_id: actp[9].id }, 'nhanvien1'), { phai_doi_mk: '' }));
    save();
  }
  try { T = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { T = null; }
  if (!T) seed();
  window.DEMO_ACCOUNTS = [['admin', 'admin123', 'Quản trị'], ['nhansu', 'nhansu1', 'Nhân sự'], ['xem', 'xem1234', 'Chỉ xem (1 xã)'], ['nhanvien', 'nhanvien1', 'Nhân viên']];
  window.DEMO_RESET = function () { localStorage.removeItem(KEY); location.reload(); };
  window.DEMO_API = function (token, action, payload) {
    return new Promise(function (res) {
      setTimeout(function () { var r = HR.handle(env, token, action, JSON.parse(JSON.stringify(payload || {}))); if (HR.WRITE_ACTIONS[action]) save(); res(JSON.parse(JSON.stringify(r))); }, 120);
    });
  };
})();
