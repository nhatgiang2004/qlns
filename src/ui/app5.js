/* ================= BÁO CÁO ================= */
var BC = { tab: 'nghi', nam: null };
VIEWS['bao-cao'] = function (v) {
  var d = S.data; BC.nam = BC.nam || d.today.slice(0, 4);
  var years = []; for (var y = +d.today.slice(0, 4); y >= +d.today.slice(0, 4) - 5; y--) years.push(String(y));
  v.innerHTML = '<div class="ph"><h1>Báo cáo nhân sự</h1><div class="acts">' + cnFilterSelect() + '<select id="bn">' + opt(years, BC.nam) + '</select></div></div>' +
    '<div class="tabs" style="margin-top:0">' + [['nghi', 'Tỷ lệ nghỉ việc'], ['tuoi', 'Tháp tuổi'], ['luong', 'Quỹ lương'], ['co', 'Cơ cấu nhân sự']].map(function (t) { return '<a href="javascript:void 0" data-tab="' + t[0] + '" class="' + (BC.tab === t[0] ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div id="bcc"></div>';
  $$('[data-tab]', v).forEach(function (a) { a.onclick = function () { BC.tab = a.dataset.tab; route(); }; });
  $('#bn').onchange = function (e) { BC.nam = e.target.value; route(); };
  bindCN('fCN', function () { route(); });
  REPORTS[BC.tab]($('#bcc'), scoped(d.nhanVien));
};
var REPORTS = {};
REPORTS.nghi = function (el, all) {
  var y = BC.nam, ms = []; for (var m = 1; m <= 12; m++) ms.push(y + '-' + pad(m));
  var cur = S.data.today.slice(0, 7);
  var rows = ms.filter(function (m) { return m <= cur; }).map(function (m) {
    var start = headcountAt(all, addDays(m + '-01', -1)), end = headcountAt(all, monthEnd(m));
    var out = all.filter(function (n) { return n.trang_thai === 'Nghỉ việc' && (n.ngay_nghi || '').slice(0, 7) === m; }).length;
    var inn = all.filter(function (n) { return (n.ngay_vao_lam || '').slice(0, 7) === m; }).length;
    var avg = (start + end) / 2; return { m: m, start: start, end: end, in: inn, out: out, rate: avg ? out / avg * 100 : 0 };
  });
  var tOut = rows.reduce(function (s, r) { return s + r.out; }, 0), tIn = rows.reduce(function (s, r) { return s + r.in; }, 0);
  var s0 = rows.length ? rows[0].start : 0, e0 = rows.length ? rows[rows.length - 1].end : 0, avgY = (s0 + e0) / 2;
  var leavers = all.filter(function (n) { return n.trang_thai === 'Nghỉ việc' && (n.ngay_nghi || '').slice(0, 4) === y; });
  el.innerHTML = '<div class="kpis">' + kpi('Tỷ lệ nghỉ việc năm ' + y, (avgY ? (tOut / avgY * 100).toFixed(1) : '0') + '%', 'Số nghỉ / nhân sự bình quân') + kpi('Số người nghỉ việc', tOut, '') + kpi('Tuyển mới', tIn, '') + kpi('Nhân sự đầu kỳ → cuối kỳ', s0 + ' → ' + e0, (e0 - s0 >= 0 ? '+' : '') + (e0 - s0)) + '</div>' +
    '<div class="grid g2" style="margin-bottom:14px"><div class="card"><div class="hd"><h2>Tỷ lệ nghỉ việc theo tháng (%)</h2></div><div class="bd"><div class="chartbox"><canvas id="r1"></canvas></div></div></div><div class="card"><div class="hd"><h2>Hình thức nghỉ việc</h2></div><div class="bd"><div class="chartbox"><canvas id="r2"></canvas></div></div></div></div>' +
    '<div class="card tw" style="margin-bottom:14px"><div class="hd"><h2>Chi tiết theo tháng</h2><button class="btn sm" id="x1">' + ic('download') + 'Excel</button></div><table class="t"><thead><tr><th>Tháng</th><th class="num">Đầu kỳ</th><th class="num">Vào</th><th class="num">Nghỉ</th><th class="num">Cuối kỳ</th><th class="num">Tỷ lệ nghỉ</th></tr></thead><tbody>' +
    rows.map(function (r) { return '<tr><td>' + r.m.slice(5) + '/' + y + '</td><td class="num">' + r.start + '</td><td class="num">' + r.in + '</td><td class="num">' + r.out + '</td><td class="num">' + r.end + '</td><td class="num">' + r.rate.toFixed(1) + '%</td></tr>'; }).join('') + '</tbody></table></div>' +
    '<div class="card tw"><div class="hd"><h2>Danh sách nghỉ việc năm ' + y + '</h2></div><table class="t cards"><thead><tr><th>Nhân viên</th><th>Chức danh</th><th>Ngày nghỉ</th><th>Hình thức</th><th>Lý do</th><th>Thâm niên</th></tr></thead><tbody>' +
    (leavers.map(function (n) { return '<tr class="clk" onclick="go(\'nv/' + n.id + '\')"><td class="first"><b>' + esc(n.ho_ten) + '</b></td><td data-l="Chức danh">' + esc(cdName(n.chuc_danh_id)) + '</td><td data-l="Ngày nghỉ">' + vd(n.ngay_nghi) + '</td><td data-l="Hình thức">' + esc(n.loai_nghi) + '</td><td data-l="Lý do" class="small">' + esc(n.ly_do_nghi) + '</td><td data-l="Thâm niên">' + (n.ngay_vao_lam ? Math.max(0, diffDays(n.ngay_vao_lam, n.ngay_nghi) / 365.25).toFixed(1) + ' năm' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="6" class="empty">Không có</td></tr>') + '</tbody></table></div>';
  chart($('#r1'), { type: 'line', data: { labels: rows.map(function (r) { return 'T' + +r.m.slice(5); }), datasets: [{ label: 'Tỷ lệ nghỉ (%)', data: rows.map(function (r) { return +r.rate.toFixed(2); }), borderColor: '#c4372f', backgroundColor: 'rgba(196,55,47,.12)', fill: true, tension: .3 }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: GRID() } }, x: { grid: { display: false } } } } });
  donut($('#r2'), group(leavers, function (n) { return n.loai_nghi || 'Khác'; }));
  $('#x1').onclick = function () { exportXlsx('Ty_le_nghi_viec_' + y, rows.map(function (r) { return { 'Tháng': r.m, 'Đầu kỳ': r.start, 'Vào': r.in, 'Nghỉ': r.out, 'Cuối kỳ': r.end, 'Tỷ lệ nghỉ (%)': +r.rate.toFixed(2) }; })); };
};
REPORTS.tuoi = function (el, all) {
  var act = all.filter(active), groups = [['< 25', 0, 24], ['25–29', 25, 29], ['30–34', 30, 34], ['35–39', 35, 39], ['40–44', 40, 44], ['45–49', 45, 49], ['50–54', 50, 54], ['55–59', 55, 59], ['≥ 60', 60, 200]];
  var cnt = function (g, sex) { return act.filter(function (n) { var a = age(n.ngay_sinh); return a !== null && a >= g[1] && a <= g[2] && (sex === 'Nam' ? n.gioi_tinh === 'Nam' : n.gioi_tinh !== 'Nam'); }).length; };
  var male = groups.map(function (g) { return cnt(g, 'Nam'); }), fem = groups.map(function (g) { return cnt(g, 'Nữ'); });
  var retire = act.filter(function (n) { var a = age(n.ngay_sinh); return a !== null && (n.gioi_tinh === 'Nam' ? a >= 60 : a >= 55); }).sort(function (a, b) { return a.ngay_sinh.localeCompare(b.ngay_sinh); });
  el.innerHTML = '<div class="kpis">' + kpi('Tuổi bình quân', avgAge(act) || '—', act.length + ' người đang làm') + kpi('Nam', act.filter(function (n) { return n.gioi_tinh === 'Nam'; }).length, 'TB ' + (avgAge(act.filter(function (n) { return n.gioi_tinh === 'Nam'; })) || '—') + ' tuổi') + kpi('Nữ', act.filter(function (n) { return n.gioi_tinh !== 'Nam'; }).length, 'TB ' + (avgAge(act.filter(function (n) { return n.gioi_tinh !== 'Nam'; })) || '—') + ' tuổi') + kpi('Gần tuổi nghỉ hưu', retire.length, 'Nam ≥ 60, nữ ≥ 55', retire.length ? 'warn' : '') + '</div>' +
    '<div class="grid g2"><div class="card"><div class="hd"><h2>Tháp tuổi theo giới tính</h2><button class="btn sm" id="x2">' + ic('download') + 'Excel</button></div><div class="bd"><div class="chartbox" style="height:340px"><canvas id="r3"></canvas></div></div></div>' +
    '<div class="card"><div class="hd"><h2>Gần tuổi nghỉ hưu</h2></div><div class="bd" style="max-height:392px;overflow:auto">' + (retire.map(function (n) { return '<div class="list-row">' + avatar(n) + '<div class="grow"><a href="#/nv/' + n.id + '"><b>' + esc(n.ho_ten) + '</b></a><div class="small muted">' + esc(cdName(n.chuc_danh_id)) + ' · ' + esc(n.gioi_tinh) + ', sinh ' + vd(n.ngay_sinh) + '</div></div><span class="chip warn">' + age(n.ngay_sinh) + ' tuổi</span></div>'; }).join('') || '<div class="empty">Không có</div>') + '</div></div></div>';
  chart($('#r3'), { type: 'bar', data: { labels: groups.map(function (g) { return g[0]; }), datasets: [{ label: 'Nam', data: male.map(function (x) { return -x; }), backgroundColor: TH.c1, borderRadius: 3 }, { label: 'Nữ', data: fem, backgroundColor: '#e8a317', borderRadius: 3 }] },
    options: { indexAxis: 'y', maintainAspectRatio: false, scales: { x: { stacked: true, ticks: { callback: function (v) { return Math.abs(v); }, precision: 0 }, grid: { color: GRID() } }, y: { stacked: true, reverse: true, grid: { display: false } } }, plugins: { tooltip: { callbacks: { label: function (c) { return c.dataset.label + ': ' + Math.abs(c.raw); } } } } } });
  $('#x2').onclick = function () { exportXlsx('Thap_tuoi', groups.map(function (g, i) { return { 'Nhóm tuổi': g[0], 'Nam': male[i], 'Nữ': fem[i], 'Tổng': male[i] + fem[i] }; })); };
};
REPORTS.luong = function (el, all) {
  var act = all.filter(active), hasSal = act.some(function (n) { return n.luong !== ''; });
  if (!hasSal && role() === 'CHI_XEM') { el.innerHTML = '<div class="card"><div class="empty">Thông tin lương đã được ẩn với tài khoản chỉ xem.</div></div>'; return; }
  var sum = function (l, k) { return l.reduce(function (s, n) { return s + (Number(n[k]) || 0); }, 0); };
  var by = function (key, name) { var g = {}; act.forEach(function (n) { var k = n[key] || ''; (g[k] = g[k] || []).push(n); }); return Object.keys(g).map(function (k) { var l = g[k]; return { ten: name(k) || 'Chưa xếp', n: l.length, luong: sum(l, 'luong'), pc: sum(l, 'phu_cap') }; }).sort(function (a, b) { return (b.luong + b.pc) - (a.luong + a.pc); }); };
  var cn = by('chi_nhanh_id', cnName), pb = by('phong_ban_id', pbName), cd = by('chuc_danh_id', cdName);
  var tl = sum(act, 'luong'), tp = sum(act, 'phu_cap'), co = act.filter(function (n) { return Number(n.luong); }).length;
  var tbl = function (rows, title, id) { return '<div class="card tw" style="margin-bottom:14px"><div class="hd"><h2>' + title + '</h2><button class="btn sm" id="' + id + '">' + ic('download') + 'Excel</button></div><table class="t"><thead><tr><th>' + title.replace('Quỹ lương theo ', '').replace(/^./, function (c) { return c.toUpperCase(); }) + '</th><th class="num">Số người</th><th class="num">Lương</th><th class="num">Phụ cấp</th><th class="num">Tổng</th><th class="num">Bình quân</th><th class="num">Tỷ trọng</th></tr></thead><tbody>' + rows.map(function (r) { var t = r.luong + r.pc; return '<tr><td>' + esc(r.ten) + '</td><td class="num">' + r.n + '</td><td class="num">' + money(r.luong) + '</td><td class="num">' + money(r.pc) + '</td><td class="num"><b>' + money(t) + '</b></td><td class="num">' + money(t / r.n) + '</td><td class="num">' + ((tl + tp) ? (t / (tl + tp) * 100).toFixed(1) : 0) + '%</td></tr>'; }).join('') + '</tbody></table></div>'; };
  el.innerHTML = '<div class="kpis">' + kpi('Tổng quỹ lương tháng', money(tl + tp), 'đồng') + kpi('Lương cơ bản', money(tl), '') + kpi('Phụ cấp', money(tp), '') + kpi('Bình quân / người', co ? money((tl + tp) / co) : '—', co + '/' + act.length + ' người có dữ liệu lương', co < act.length ? 'warn' : '') + '</div>' +
    (co < act.length ? '<div class="alert">' + (act.length - co) + ' nhân viên chưa có dữ liệu lương — hãy cập nhật qua "Điều chỉnh lương" hoặc "Ký HĐ".</div>' : '') +
    '<div class="card" style="margin-bottom:14px"><div class="hd"><h2>Quỹ lương theo chi nhánh</h2></div><div class="bd"><div class="chartbox"><canvas id="r4"></canvas></div></div></div>' +
    tbl(cn, 'Quỹ lương theo chi nhánh', 'x3') + tbl(pb, 'Quỹ lương theo phòng ban', 'x4') + tbl(cd, 'Quỹ lương theo chức danh', 'x5');
  chart($('#r4'), { type: 'bar', data: { labels: cn.map(function (r) { return r.ten.replace(/^Bưu điện xã /, 'BĐ '); }), datasets: [{ label: 'Lương', data: cn.map(function (r) { return r.luong; }), backgroundColor: TH.c1, borderRadius: 4 }, { label: 'Phụ cấp', data: cn.map(function (r) { return r.pc; }), backgroundColor: '#e8a317', borderRadius: 4 }] }, options: { maintainAspectRatio: false, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, ticks: { callback: function (v) { return (v / 1e6) + 'tr'; } }, grid: { color: GRID() } } } } });
  [['x3', cn, 'chi_nhanh'], ['x4', pb, 'phong_ban'], ['x5', cd, 'chuc_danh']].forEach(function (p) { $('#' + p[0]).onclick = function () { exportXlsx('Quy_luong_' + p[2], p[1].map(function (r) { return { 'Đơn vị': r.ten, 'Số người': r.n, 'Lương': r.luong, 'Phụ cấp': r.pc, 'Tổng': r.luong + r.pc }; })); }; });
};
REPORTS.co = function (el, all) {
  var act = all.filter(active);
  var tn = group(act, function (n) { var s = n.ngay_vao_lam || n.ngay_vao_nganh; if (!s) return 'Chưa rõ'; var y = diffDays(s, S.data.today) / 365.25; return y < 1 ? '< 1 năm' : y < 3 ? '1–3 năm' : y < 5 ? '3–5 năm' : y < 10 ? '5–10 năm' : y < 20 ? '10–20 năm' : '≥ 20 năm'; });
  el.innerHTML = '<div class="grid g2"><div class="card"><div class="hd"><h2>Theo loại hợp đồng</h2></div><div class="bd"><div class="chartbox"><canvas id="c5"></canvas></div></div></div><div class="card"><div class="hd"><h2>Theo thâm niên</h2></div><div class="bd"><div class="chartbox"><canvas id="c6"></canvas></div></div></div>' +
    '<div class="card"><div class="hd"><h2>Theo trình độ</h2></div><div class="bd"><div class="chartbox"><canvas id="c7"></canvas></div></div></div><div class="card"><div class="hd"><h2>Đảng viên</h2></div><div class="bd"><div class="chartbox"><canvas id="c8"></canvas></div></div></div></div>';
  donut($('#c5'), group(act, function (n) { return lhdName(n.loai_hd_id) || 'Chưa có'; }));
  donut($('#c6'), tn);
  donut($('#c7'), group(act, function (n) { return n.trinh_do || 'Chưa cập nhật'; }));
  donut($('#c8'), group(act, function (n) { return n.dang_vien === 'Đảng viên' ? 'Đảng viên' : 'Quần chúng / chưa rõ'; }));
};

/* ================= NHẬP EXCEL ================= */
var IMPORT_COLS = [['ma_nv', 'Mã NV', ['mã nv', 'mã nhân viên', 'mã cán bộ', 'mã cb', 'mã hrm']], ['ho_ten', 'Họ và tên', ['họ và tên', 'họ tên', 'tên']], ['gioi_tinh', 'Giới tính', ['giới tính']], ['ngay_sinh', 'Ngày sinh', ['ngày sinh']],
  ['cccd', 'Số CCCD', ['số cccd', 'cccd', 'số cmnd/cccd', 'cmnd/cccd', 'cmnd']], ['ngay_cap', 'Ngày cấp', ['ngày cấp']], ['noi_cap', 'Nơi cấp', ['nơi cấp']], ['mst', 'Mã số thuế', ['mã số thuế', 'mst']], ['bhxh', 'Số BHXH', ['mã số bhxh', 'số bhxh', 'bhxh']],
  ['dien_thoai', 'Điện thoại', ['điện thoại', 'số điện thoại', 'sđt', 'sdt']], ['email', 'Email', ['email', 'e-mail']], ['nguyen_quan', 'Nguyên quán', ['nguyên quán']], ['dia_chi', 'Địa chỉ thường trú', ['địa chỉ thường trú', 'địa chỉ']], ['dan_toc', 'Dân tộc', ['dân tộc']],
  ['trinh_do', 'Trình độ', ['trình độ']], ['chuyen_nganh', 'Chuyên ngành', ['chuyên ngành', 'trình độ đào tạo']], ['chi_nhanh', 'Chi nhánh', ['chi nhánh', 'đơn vị']], ['phong_ban', 'Phòng ban', ['phòng ban', 'bộ phận']], ['chuc_danh', 'Chức danh', ['chức danh', 'chức vụ']],
  ['diem_lam_viec', 'Điểm làm việc', ['điểm làm việc']], ['ngay_vao_nganh', 'Ngày vào ngành', ['ngày vào ngành']], ['ngay_vao_lam', 'Ngày vào làm', ['ngày vào làm', 'ngày tiếp nhận']], ['trang_thai', 'Trạng thái', ['trạng thái làm việc']],
  ['loai_hd', 'Loại HĐ', ['loại hđ', 'loại hợp đồng']], ['so_hd', 'Số HĐ', ['số hđ', 'số hợp đồng']], ['ngay_bd_hd', 'Ngày bắt đầu HĐ', ['ngày bắt đầu hđ', 'ngày ký hđ', 'ngày hiệu lực hđ']], ['ngay_kt_hd', 'Ngày hết hạn HĐ', ['ngày hết hạn hđ', 'ngày kết thúc hđ']],
  ['luong', 'Lương', ['lương', 'lương cơ bản', 'mức lương']], ['phu_cap', 'Phụ cấp', ['phụ cấp']], ['dang_vien', 'Đảng viên', ['đảng viên']], ['so_the_dang', 'Số thẻ Đảng', ['số thẻ đảng viên', 'số thẻ đảng']], ['ngay_vao_dang', 'Ngày vào Đảng', ['ngày vào đảng']],
  ['so_tk', 'Số tài khoản', ['số tk', 'số tài khoản']], ['ngan_hang', 'Ngân hàng', ['ngân hàng']], ['ghi_chu', 'Ghi chú', ['ghi chú']]];
var IMP = {};
VIEWS['nhap-excel'] = function (v) {
  var d = S.data;
  v.innerHTML = '<div class="ph"><h1>Nhập nhân viên từ Excel</h1><div class="acts"><button class="btn" id="tpl">' + ic('download') + 'Tải file mẫu</button></div></div>' +
    '<div class="card" style="margin-bottom:14px"><div class="bd"><div class="grid g3"><label class="f"><span>1. Chọn file Excel (.xlsx, .xls, .csv)</span><input type="file" id="xf" accept=".xlsx,.xls,.csv"></label>' +
    fld('Chi nhánh mặc định (khi file không có cột Chi nhánh)', 'cn_def', '', 'select', { opts: opt(d.chiNhanh, S.filterCN, '— Không —') }) +
    '<div><label class="small" style="display:block;margin-top:22px"><input type="checkbox" id="tdm" checked> Tự tạo phòng ban / chức danh chưa có</label><label class="small" style="display:block;margin-top:6px"><input type="checkbox" id="bqc"> Vẫn nhập khi trùng SĐT / Email (chỉ cảnh báo)</label></div></div>' +
    '<div class="hint" style="margin-top:10px">Hệ thống nhận diện tiêu đề cột tiếng Việt (VD: "Họ và tên", "Mã cán bộ", "Số CCCD", "Chức vụ", "Bộ phận"…). Ngày nhập dạng dd/mm/yyyy. Mã NV và CCCD trùng sẽ bị chặn.</div></div></div><div id="imr"></div>';
  $('#tpl').onclick = function () {
    if (!window.XLSX) return toast('Không tải được thư viện Excel (kiểm tra kết nối mạng)', 'bad');
    var wb = XLSX.utils.book_new(), head = IMPORT_COLS.map(function (c) { return c[1]; });
    var ex = { 'Họ và tên': 'Nguyễn Văn Mẫu', 'Giới tính': 'Nam', 'Ngày sinh': '15/08/1995', 'Số CCCD': "'038095000000", 'Điện thoại': "'0912000000", 'Chi nhánh': d.chiNhanh[0] ? d.chiNhanh[0].ten : '', 'Phòng ban': d.phongBan[0] ? d.phongBan[0].ten : '', 'Chức danh': d.chucDanh[0] ? d.chucDanh[0].ten : '', 'Loại HĐ': d.loaiHopDong[0] ? d.loaiHopDong[0].ten : '', 'Ngày bắt đầu HĐ': '01/12/2026', 'Lương': 6000000 };
    var ws = XLSX.utils.aoa_to_sheet([head, head.map(function (h) { return ex[h] || ''; })]); ws['!cols'] = head.map(function (h) { return { wch: Math.max(12, h.length + 3) }; });
    XLSX.utils.book_append_sheet(wb, ws, 'Nhan vien');
    var max = Math.max(d.chiNhanh.length, d.phongBan.length, d.chucDanh.length, d.loaiHopDong.length), dm = [['Chi nhánh', 'Phòng ban', 'Chức danh', 'Loại HĐ']];
    for (var i = 0; i < max; i++) dm.push([(d.chiNhanh[i] || {}).ten || '', (d.phongBan[i] || {}).ten || '', (d.chucDanh[i] || {}).ten || '', (d.loaiHopDong[i] || {}).ten || '']);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dm), 'Danh muc');
    XLSX.writeFile(wb, 'Mau_nhap_nhan_vien.xlsx');
  };
  $('#xf').onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    if (!window.XLSX) return toast('Không tải được thư viện Excel (kiểm tra kết nối mạng)', 'bad');
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var wb = XLSX.read(fr.result, { type: 'array', cellDates: true });
        var ws = wb.Sheets[wb.SheetNames[0]], aoa = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
        var hr = aoa.findIndex(function (r) { return r.some(function (c) { return /họ (và )?tên/i.test(String(c)); }); });
        if (hr < 0) return toast('Không tìm thấy dòng tiêu đề có cột "Họ và tên"', 'bad');
        var map = aoa[hr].map(function (h) { var k = String(h).trim().toLowerCase().replace(/\s+/g, ' '); var c = IMPORT_COLS.filter(function (c) { return c[2].indexOf(k) >= 0 || c[1].toLowerCase() === k; })[0]; return c ? c[0] : null; });
        var rows = aoa.slice(hr + 1).filter(function (r) { var ni = map.indexOf('ho_ten'); return String(r[ni] || '').trim(); }).map(function (r) {
          var o = {}; map.forEach(function (k, i) { if (!k) return; var val = r[i]; if (val instanceof Date) val = val.getFullYear() + '-' + pad(val.getMonth() + 1) + '-' + pad(val.getDate()); o[k] = typeof val === 'string' ? val.replace(/^'/, '').trim() : val; });
          if (typeof o.dien_thoai === 'number') o.dien_thoai = String(o.dien_thoai); if (typeof o.cccd === 'number') o.cccd = String(o.cccd); if (typeof o.ma_nv === 'number') o.ma_nv = String(o.ma_nv);
          return o;
        });
        IMP.rows = rows; IMP.cols = map.filter(Boolean);
        validateImport();
      } catch (err) { toast('Không đọc được file: ' + err.message, 'bad'); }
    };
    fr.readAsArrayBuffer(f);
  };
  function opts() { return { chi_nhanh_id: $('[name=cn_def]').value, tao_danh_muc: $('#tdm').checked, bo_qua_canh_bao: $('#bqc').checked }; }
  function validateImport() {
    api('validateImport', { rows: IMP.rows, opts: opts() }).then(function (res) {
      IMP.res = res; var ok = res.filter(function (r) { return !r.errors.length; }), bad = res.length - ok.length, warn = ok.filter(function (r) { return r.warnings.length; }).length;
      $('#imr').innerHTML = '<div class="kpis">' + kpi('Số dòng đọc được', res.length, IMP.cols.length + ' cột nhận diện') + kpi('Hợp lệ', ok.length, '', 'ok') + kpi('Có cảnh báo', warn, 'Trùng SĐT/email, tạo danh mục mới', warn ? 'warn' : '') + kpi('Lỗi (sẽ bỏ qua)', bad, '', bad ? 'bad' : '') + '</div>' +
        '<div class="toolbar"><button class="btn pri" id="doimp"' + (ok.length ? '' : ' disabled') + '>' + ic('upload') + 'Nhập ' + ok.length + ' nhân viên hợp lệ</button><button class="btn" id="rev">' + ic('refresh') + 'Kiểm tra lại</button><span class="small muted">Cột nhận diện: ' + IMP.cols.map(function (c) { return (IMPORT_COLS.filter(function (x) { return x[0] === c; })[0] || [])[1]; }).join(', ') + '</span></div>' +
        '<div class="card tw" style="max-height:60vh"><table class="t cards"><thead><tr><th>Dòng</th><th>Họ tên</th><th>Mã NV</th><th>Ngày sinh</th><th>Điện thoại</th><th>CCCD</th><th>Kết quả kiểm tra</th></tr></thead><tbody>' +
        res.map(function (r) { var x = r.data; return '<tr><td class="first"><span class="chip ' + (r.errors.length ? 'bad' : r.warnings.length ? 'warn' : 'ok') + '">Dòng ' + r.row + '</span></td><td data-l="Họ tên"><b>' + esc(x.ho_ten) + '</b></td><td data-l="Mã NV">' + esc(x.ma_nv || 'tự sinh') + '</td><td data-l="Ngày sinh">' + (x.ngay_sinh === 'INVALID' ? '<span style="color:var(--bad)">sai</span>' : vd(x.ngay_sinh)) + '</td><td data-l="Điện thoại">' + esc(x.dien_thoai) + '</td><td data-l="CCCD">' + esc(x.cccd) + '</td><td data-l="Kết quả" class="small">' + (r.errors.map(function (e) { return '<div style="color:var(--bad)">' + ic('x') + '' + esc(e) + '</div>'; }).join('') + r.warnings.map(function (e) { return '<div style="color:var(--warn)">' + ic('alert') + '' + esc(e) + '</div>'; }).join('') || '<span style="color:var(--ok)">' + ic('check') + 'Hợp lệ</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
      $('#rev').onclick = validateImport;
      $('#doimp').onclick = function () {
        confirmBox('Nhập ' + ok.length + ' nhân viên vào hệ thống?').then(function (y) {
          if (!y) return;
          api('importNhanVien', { rows: IMP.rows, opts: opts() }).then(function (r) {
            modal('Kết quả nhập', '<div class="alert ok">Đã nhập thành công <b>' + r.imported + '</b> nhân viên.</div>' + (r.skipped.length ? '<p>Bỏ qua ' + r.skipped.length + ' dòng:</p><ul class="small">' + r.skipped.map(function (s) { return '<li>Dòng ' + s.row + ' – ' + esc(s.ho_ten) + ': ' + esc(s.errors.concat(s.warnings).join('; ')) + '</li>'; }).join('') + '</ul>' : ''), [{ t: 'Xem danh sách', c: 'pri', f: function () { go('nv'); } }]);
            $('#xf').value = ''; $('#imr').innerHTML = ''; reload();
          });
        });
      };
    });
  }
  ['cn_def'].forEach(function (k) { $('[name=' + k + ']').onchange = function () { if (IMP.rows) validateImport(); }; });
  $('#tdm').onchange = $('#bqc').onchange = function () { if (IMP.rows) validateImport(); };
};

/* ================= DANH MỤC ================= */
var DMDEF = {
  ChiNhanh: { t: 'Chi nhánh', cols: [['ma', 'Mã'], ['ten', 'Tên chi nhánh'], ['dia_chi', 'Địa chỉ'], ['dien_thoai', 'Điện thoại'], ['truong_id', 'Người phụ trách', 'nv'], ['thu_tu', 'Thứ tự', 'number']], admin: 1 },
  PhongBan: { t: 'Phòng ban / Bộ phận', cols: [['ma', 'Mã'], ['ten', 'Tên phòng ban'], ['chi_nhanh_id', 'Thuộc chi nhánh', 'cn'], ['truong_id', 'Trưởng bộ phận', 'nv']] },
  ChucDanh: { t: 'Chức danh & khung lương', cols: [['ten', 'Tên chức danh'], ['cap', 'Cấp bậc (1 = cao nhất)', 'number'], ['luong_min', 'Lương tối thiểu', 'money'], ['luong_max', 'Lương tối đa', 'money'], ['mo_ta', 'Mô tả']] },
  LoaiHopDong: { t: 'Loại hợp đồng', cols: [['ten', 'Tên loại HĐ'], ['so_thang', 'Thời hạn (tháng)', 'number'], ['so_ngay', 'Thời hạn (ngày)', 'number'], ['thu_viec', 'Là thử việc', 'bool'], ['co_phep', 'Có phép năm', 'bool'], ['thu_tu', 'Thứ tự', 'number']], admin: 1, note: 'Ngày hết hạn = ngày bắt đầu + số tháng + số ngày − 1. Để cả hai bằng 0 cho HĐ không xác định thời hạn.' }
};
VIEWS['danh-muc'] = function (v, args) {
  var d = S.data, tab = args[0] || 'ChiNhanh', def = DMDEF[tab], key = { ChiNhanh: 'chiNhanh', PhongBan: 'phongBan', ChucDanh: 'chucDanh', LoaiHopDong: 'loaiHopDong' }[tab];
  var can = def.admin ? isAdmin() : canEdit();
  var cell = function (r, c) { var val = r[c[0]]; if (c[2] === 'nv') return esc(nvName(val)); if (c[2] === 'cn') return esc(cnName(val) || 'Dùng chung'); if (c[2] === 'money') return money(val); if (c[2] === 'bool') return String(val) === '1' ? '' + ic('check') + '' : ''; return esc(val); };
  var count = function (r) { var f = { ChiNhanh: 'chi_nhanh_id', PhongBan: 'phong_ban_id', ChucDanh: 'chuc_danh_id', LoaiHopDong: 'loai_hd_id' }[tab]; return d.nhanVien.filter(function (n) { return n[f] === r.id && active(n); }).length; };
  v.innerHTML = '<div class="ph"><h1>Danh mục</h1><div class="acts">' + (can ? '<button class="btn pri" id="adm">' + ic('plus') + 'Thêm</button>' : '') + '</div></div><div class="tabs" style="margin-top:0">' + Object.keys(DMDEF).map(function (k) { return '<a href="#/danh-muc/' + k + '" class="' + (k === tab ? 'on' : '') + '">' + DMDEF[k].t + '</a>'; }).join('') + '</div>' +
    (def.note ? '<div class="alert info">' + def.note + '</div>' : '') +
    '<div class="card tw"><table class="t cards"><thead><tr>' + def.cols.map(function (c) { return '<th' + (c[2] === 'money' || c[2] === 'number' ? ' class="num"' : '') + '>' + c[1] + '</th>'; }).join('') + '<th class="num">Đang dùng</th>' + (can ? '<th></th>' : '') + '</tr></thead><tbody>' +
    (d[key].map(function (r) { return '<tr>' + def.cols.map(function (c, i) { return '<td data-l="' + c[1] + '"' + (i === 0 ? ' class="first"' : (c[2] === 'money' || c[2] === 'number' ? ' class="num"' : '')) + '>' + (i === 0 ? '<b>' + cell(r, c) + '</b>' : cell(r, c)) + '</td>'; }).join('') + '<td data-l="Đang dùng" class="num">' + count(r) + '</td>' + (can ? '<td><button class="btn sm" data-e="' + r.id + '">Sửa</button> <button class="btn sm bad" data-d="' + r.id + '">Xóa</button></td>' : '') + '</tr>'; }).join('') || '<tr><td colspan="9" class="empty">Chưa có dữ liệu</td></tr>') + '</tbody></table></div>';
  var form = function (r) {
    r = r || {};
    var act = d.nhanVien.filter(active);
    var body = '<form class="fg" id="dmf">' + def.cols.map(function (c) {
      if (c[2] === 'nv') return fld(c[1], c[0], '', 'select', { w: 'w2', opts: opt(act, r[c[0]], '—', function (x) { return x.ho_ten + ' – ' + cdName(x.chuc_danh_id); }) });
      if (c[2] === 'cn') return fld(c[1], c[0], '', 'select', { opts: opt(d.chiNhanh, r[c[0]], 'Dùng chung mọi chi nhánh') });
      if (c[2] === 'bool') return '<label class="small" style="margin-top:22px"><input type="checkbox" name="' + c[0] + '"' + (String(r[c[0]]) === '1' ? ' checked' : '') + '> ' + c[1] + '</label>';
      return fld(c[1], c[0], r[c[0]], c[2] === 'number' || c[2] === 'money' ? 'number' : 'text', { req: c[0] === 'ten', w: c[0] === 'ten' || c[0] === 'dia_chi' || c[0] === 'mo_ta' ? 'w2' : '' });
    }).join('') + '</form>';
    modal((r.id ? 'Sửa ' : 'Thêm ') + def.t.toLowerCase(), body, [{ t: 'Hủy' }, { t: 'Lưu', c: 'pri', f: function (m) { var o = formData($('#dmf', m)); o.id = r.id; return api('saveDanhMuc', { table: tab, row: o }).then(function () { toast('Đã lưu', 'ok'); return reload(); }); } }]);
  };
  if ($('#adm')) $('#adm').onclick = function () { form(); };
  $$('[data-e]', v).forEach(function (b) { b.onclick = function () { form(d[key].filter(function (x) { return x.id === b.dataset.e; })[0]); }; });
  $$('[data-d]', v).forEach(function (b) { b.onclick = function () { confirmBox('Xóa mục này?').then(function (y) { if (y) api('deleteDanhMuc', { table: tab, id: b.dataset.d }).then(reload); }); }; });
};

/* ================= TÀI KHOẢN & PHÂN QUYỀN ================= */
VIEWS['tai-khoan'] = function (v) {
  var d = S.data, list = d.taiKhoan || [];
  var scopeTxt = function (p) { return !p || p === '*' ? 'Tất cả chi nhánh' : String(p).split(',').map(cnName).join(', '); };
  var staff = list.filter(function (a) { return a.vai_tro !== 'NHAN_VIEN'; }), emp = list.filter(function (a) { return a.vai_tro === 'NHAN_VIEN'; });
  v.innerHTML = '<div class="ph"><h1>Tài khoản & phân quyền</h1><div class="acts"><button class="btn" id="bulk">' + ic('users') + 'Tạo tài khoản cho tất cả NV</button><button class="btn pri" id="ada">' + ic('plus') + 'Thêm tài khoản</button></div></div>' +
    '<div class="grid g4" style="margin-bottom:14px">' + [['Quản trị', 'Toàn quyền: danh mục, tài khoản, cấu hình, xóa hồ sơ.'], ['Nhân sự', 'Thêm/sửa hồ sơ, hợp đồng, lương, duyệt phép, chấm công – trong chi nhánh được giao.'], ['Chỉ xem', 'Xem hồ sơ, báo cáo trong chi nhánh được giao; có thể ẩn lương.'], ['Nhân viên', 'Xem hồ sơ của mình, chấm công, tạo đơn nghỉ.']].map(function (r) { return '<div class="card"><div class="bd"><b>' + r[0] + '</b><div class="small muted" style="margin-top:4px">' + r[1] + '</div></div></div>'; }).join('') + '</div>' +
    '<div class="card tw" style="margin-bottom:14px"><div class="hd"><h2>Tài khoản quản lý (' + staff.length + ')</h2></div>' + accTable(staff, scopeTxt) + '</div>' +
    '<div class="card tw"><div class="hd"><h2>Tài khoản nhân viên (' + emp.length + ')</h2></div>' + accTable(emp, scopeTxt) + '</div>';
  $('#ada').onclick = function () { accForm(null); };
  $('#bulk').onclick = function () { confirmBox('Tạo tài khoản cho mọi nhân viên đang làm việc chưa có tài khoản?\nTên đăng nhập = Mã NV (chữ thường), mật khẩu = ngày sinh ddmmyyyy (buộc đổi lần đầu).').then(function (y) { if (y) api('taoTaiKhoanNV').then(function (r) { toast('Đã tạo ' + r.count + ' tài khoản', 'ok'); reload(); }); }); };
  $$('[data-ae]', v).forEach(function (b) { b.onclick = function () { accForm(list.filter(function (a) { return a.id === b.dataset.ae; })[0]); }; });
  $$('[data-ar]', v).forEach(function (b) { b.onclick = function () { confirmBox('Đặt lại mật khẩu cho "' + b.dataset.ar + '" về mặc định 123456?').then(function (y) { if (y) api('resetMatKhau', { id: b.dataset.ar }).then(function (r) { modal('Đã đặt lại mật khẩu', '<p>Mật khẩu mới của <b>' + esc(b.dataset.ar) + '</b>: <code style="font-size:16px">' + esc(r.mat_khau) + '</code></p><p class="small muted">Người dùng sẽ phải đổi mật khẩu khi đăng nhập.</p>'); }); }); }; });
  $$('[data-ad]', v).forEach(function (b) { b.onclick = function () { confirmBox('Xóa tài khoản "' + b.dataset.ad + '"?').then(function (y) { if (y) api('deleteTaiKhoan', { id: b.dataset.ad }).then(reload); }); }; });
};
function accTable(list, scopeTxt) {
  return '<table class="t cards"><thead><tr><th>Tên đăng nhập</th><th>Họ tên</th><th>Vai trò</th><th>Phạm vi</th><th>Đăng nhập gần nhất</th><th>Trạng thái</th><th></th></tr></thead><tbody>' +
    (list.map(function (a) { return '<tr><td class="first"><b>' + esc(a.id) + '</b></td><td data-l="Họ tên">' + esc(a.ho_ten || nvName(a.nv_id)) + '</td><td data-l="Vai trò"><span class="chip pri">' + esc(S.data.roles[a.vai_tro]) + '</span></td><td data-l="Phạm vi" class="small">' + esc(a.vai_tro === 'NHAN_VIEN' ? 'Bản thân' : scopeTxt(a.pham_vi)) + '</td><td data-l="Gần nhất" class="small">' + vdt(a.lan_cuoi) + '</td><td data-l="Trạng thái">' + (a.khoa === '1' ? '<span class="chip bad">Khóa</span>' : a.phai_doi_mk === '1' ? '<span class="chip warn">Chờ đổi MK</span>' : '<span class="chip ok">Hoạt động</span>') + '</td><td><button class="btn sm" data-ae="' + esc(a.id) + '">Sửa</button> <button class="btn sm" data-ar="' + esc(a.id) + '">Đặt lại MK</button> <button class="btn sm bad" data-ad="' + esc(a.id) + '">Xóa</button></td></tr>'; }).join('') || '<tr><td colspan="7" class="empty">Chưa có</td></tr>') + '</tbody></table>';
}
function accForm(a) {
  var d = S.data, isNew = !a; a = a || { vai_tro: 'NHAN_SU', pham_vi: '*' };
  var sc = !a.pham_vi || a.pham_vi === '*' ? [] : String(a.pham_vi).split(',');
  var body = '<form class="fg" id="af">' + fld('Tên đăng nhập', 'id', a.id, 'text', { req: 1, attr: isNew ? ' autocomplete="off"' : ' readonly' }) + fld('Họ tên', 'ho_ten', a.ho_ten, 'text', { w: 'w2' }) +
    fld('Vai trò', 'vai_tro', '', 'select', { opts: opt(Object.keys(d.roles).map(function (k) { return { id: k, ten: d.roles[k] }; }), a.vai_tro) }) +
    fld('Gắn với hồ sơ nhân viên', 'nv_id', '', 'select', { w: 'w2', opts: opt(d.nhanVien.filter(active), a.nv_id, '— Không gắn —', function (x) { return x.ho_ten + ' (' + x.ma_nv + ')'; }), hint: 'Bắt buộc với vai trò Nhân viên; giúp HR cũng tự chấm công/xin nghỉ được' }) +
    '<div class="w3" id="scw"><label class="f"><span>Phạm vi chi nhánh</span></label><label class="small"><input type="checkbox" id="all"' + (!sc.length ? ' checked' : '') + '> Tất cả chi nhánh</label><div id="cnl" style="display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:6px">' + d.chiNhanh.map(function (c) { return '<label class="small"><input type="checkbox" class="cnc" value="' + c.id + '"' + (sc.indexOf(c.id) >= 0 ? ' checked' : '') + '> ' + esc(c.ten) + '</label>'; }).join('') + '</div></div>' +
    fld(isNew ? 'Mật khẩu ban đầu' : 'Đặt mật khẩu mới (để trống nếu giữ)', 'mat_khau', '', 'text', { attr: ' autocomplete="new-password"', hint: 'Người dùng phải đổi khi đăng nhập lần đầu' }) +
    '<label class="small" style="margin-top:22px"><input type="checkbox" name="khoa"' + (a.khoa === '1' ? ' checked' : '') + '> Khóa tài khoản</label></form>';
  var m = modal(isNew ? 'Thêm tài khoản' : 'Sửa tài khoản ' + a.id, body, [{ t: 'Hủy' }, { t: 'Lưu', c: 'pri', f: function (m) {
    var o = formData($('#af', m)); o.khoa = o.khoa === '1';
    o.pham_vi = $('#all', m).checked ? '*' : $$('.cnc', m).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }).join(',');
    if (o.vai_tro === 'NHAN_VIEN' && o.nv_id) o.pham_vi = (d.M.nv[o.nv_id] || {}).chi_nhanh_id || '*';
    if (!o.pham_vi) { toast('Chọn ít nhất một chi nhánh', 'bad'); return false; }
    return api('saveTaiKhoan', { row: o, isNew: isNew }).then(function () { toast('Đã lưu tài khoản', 'ok'); return reload(); });
  } }]);
  var sync = function () { var allc = $('#all', m).checked; $('#cnl', m).style.opacity = allc ? .4 : 1; $$('.cnc', m).forEach(function (x) { x.disabled = allc; }); $('#scw', m).style.display = $('[name=vai_tro]', m).value === 'NHAN_VIEN' ? 'none' : ''; };
  $('#all', m).onchange = sync; $('[name=vai_tro]', m).onchange = sync; sync();
}

/* ================= CẤU HÌNH ================= */
VIEWS['cau-hinh'] = function (v) {
  var d = S.data, meta = d.configMeta;
  v.innerHTML = '<div class="ph"><h1>Cấu hình hệ thống</h1></div><div class="card"><div class="bd"><form class="fg" id="cfg">' + Object.keys(meta).map(function (k) {
      if (k === 'mau_giao_dien') return '<div class="w3" id="themeBox"></div>';
      if (k === 'logo_url') return '<div class="w3"><div style="display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap"><div style="flex:1;min-width:240px">' + fld(meta[k][1], k, d.config[k], 'text', { ph: 'https://…  (link ảnh PNG/JPG, hoặc link chia sẻ Google Drive)', hint: 'Ảnh trên Google Drive phải đặt quyền "Bất kỳ ai có đường liên kết đều xem được". Nên dùng ảnh vuông hoặc ngang, nền trong suốt.' }) + '</div><div class="logo-prev" id="lprev">' + logoHtml(d.config.logo_url, 'lg') + '</div></div></div>';
      return fld(meta[k][1], k, d.config[k], 'text', { w: k === 'ngay_le' || k === 'ten_don_vi' ? 'w3' : '' });
    }).join('') + '</form><div style="margin-top:16px"><button class="btn pri" id="svc">Lưu cấu hình</button></div></div></div>' +
    '<div class="card" style="margin-top:14px"><div class="bd small muted">Ký hiệu chấm công: ' + Object.keys(d.kyHieu).map(function (k) { return '<b>' + k + '</b> = ' + d.kyHieu[k][0] + ' (công ' + d.kyHieu[k][1] + ', hưởng lương ' + d.kyHieu[k][2] + ')'; }).join(' · ') + '</div></div>';
  var lt; $('[name=logo_url]').oninput = function (e) { clearTimeout(lt); lt = setTimeout(function () { $('#lprev').innerHTML = logoHtml(e.target.value.trim(), 'lg'); }, 400); };
  themeDesigner($('#themeBox'), d.config.mau_giao_dien);
  $('#svc').onclick = function () { var vals = formData($('#cfg')); vals.mau_giao_dien = JSON.stringify(TD.cur); api('saveConfig', { values: vals }).then(function () { toast('Đã lưu cấu hình', 'ok'); reload(); }); };
};

/* ================= THIẾT KẾ BỐ CỤC MÀU ================= */
var TD = { cur: null };
function themeDesigner(box, val) {
  TD.cur = themeLayout(val);
  var draw = function () {
    var t = TD.cur;
    box.innerHTML = '<div class="card" style="box-shadow:none;background:var(--soft)"><div class="hd" style="background:transparent"><h2>' + ic('settings') + ' Bố cục màu giao diện</h2><button type="button" class="btn sm" id="tdReset">' + ic('refresh') + 'Mặc định</button></div><div class="bd">' +
      '<div class="small muted" style="margin-bottom:10px">Chọn một bộ mẫu rồi tinh chỉnh từng màu bên dưới. Thay đổi hiện ngay để xem thử; bấm <b>Lưu cấu hình</b> để áp dụng cho mọi người.</div>' +
      '<div class="swatches">' + Object.keys(THEMES).map(function (k) { var p = THEMES[k]; return '<button type="button" class="sw' + (t.preset === k ? ' on' : '') + '" data-th="' + k + '"><i style="background:linear-gradient(90deg,' + p.side + ' 0 28%,' + p.bg + ' 28% 46%,' + p.pri + ' 46% 64%,' + p.c2 + ' 64% 82%,' + p.c3 + ' 82%)"></i>' + esc(p.name) + '</button>'; }).join('') + '</div>' +
      '<div class="theme-grid">' + THEME_FIELDS.map(function (f) { return '<label class="tc"><span class="sq" style="background:' + t[f[0]] + '"><input type="color" data-k="' + f[0] + '" value="' + t[f[0]] + '"></span><span><b>' + f[1] + '</b><small>' + f[2] + '</small></span><code>' + t[f[0]] + '</code></label>'; }).join('') + '</div>' +
      '<div class="theme-prev"><div class="ps"><i class="on"></i><i></i><i></i><i></i><i></i></div><div class="pm"><div class="ph2"></div><div class="pc"><div>Nhân sự<b>57</b></div><div>Chờ duyệt<b style="color:var(--pri)">4</b></div><div>Cảnh báo<b style="color:var(--bad)">2</b></div></div></div></div>' +
      '</div></div>';
    $$('[data-th]', box).forEach(function (b) { b.onclick = function () { TD.cur = themeLayout(b.dataset.th); TD.cur.preset = b.dataset.th; applyTheme(TD.cur); draw(); }; });
    $$('input[type=color]', box).forEach(function (i) { i.oninput = function () { TD.cur[i.dataset.k] = i.value; TD.cur.preset = ''; i.parentNode.style.background = i.value; i.closest('.tc').querySelector('code').textContent = i.value; $$('.sw', box).forEach(function (x) { x.classList.remove('on'); }); applyTheme(TD.cur); }; });
    $('#tdReset', box).onclick = function () { TD.cur = themeLayout('tim'); TD.cur.preset = 'tim'; applyTheme(TD.cur); draw(); };
  };
  draw();
}

/* ================= KHỞI ĐỘNG ================= */
(function start() {
  S.token = store('hr_token'); if (!S.token) { try { S.token = sessionStorage.getItem('hr_token'); } catch (e) { } }
  if (needsSetup()) return renderSetup();
  if (S.token) boot(); else renderLogin();
})();
