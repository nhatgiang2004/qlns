/* ================= DANH SÁCH NHÂN VIÊN ================= */
var NVF = { q: '', pb: '', cd: '', tt: 'active', lhd: '', grp: (function () { try { return localStorage.getItem('hr_nv_grp') || 'pb'; } catch (e) { return 'pb'; } })(), closed: {} };
VIEWS.nv = function (v, args) {
  if (args[0] === 'moi') return nvForm(null);
  if (args[0]) return VIEWS.nvDetail(v, args[0], args[1]);
  var d = S.data;
  v.innerHTML = '<div class="ph"><h1>Hồ sơ nhân viên</h1><div class="acts">' + (canEdit() ? '<button class="btn pri" id="add">' + ic('plus') + 'Thêm nhân viên</button>' : '') + '<button class="btn" id="exp">' + ic('download') + 'Xuất Excel</button></div></div>' +
    '<div class="toolbar"><input type="search" id="q" placeholder="Tìm tên, mã NV, SĐT, CCCD, email…" value="' + esc(NVF.q) + '">' +
    '<select id="fgr" title="Nhóm danh sách">' + opt([{ id: 'pb', ten: 'Nhóm theo phòng ban' }, { id: 'cn', ten: 'Nhóm theo chi nhánh' }, { id: 'cd', ten: 'Nhóm theo chức danh' }, { id: '', ten: 'Không nhóm' }], NVF.grp) + '</select>' + cnFilterSelect() +
    '<select id="fpb">' + opt(d.phongBan, NVF.pb, 'Tất cả phòng ban') + '</select>' +
    '<select id="fcd">' + opt(d.chucDanh, NVF.cd, 'Tất cả chức danh') + '</select>' +
    '<select id="flhd">' + opt(d.loaiHopDong, NVF.lhd, 'Mọi loại HĐ') + '</select>' +
    '<select id="ftt">' + opt([{ id: 'active', ten: 'Đang làm (cả thử việc)' }, { id: 'all', ten: 'Tất cả trạng thái' }].concat(d.trangThai.map(function (t) { return { id: t, ten: t }; })), NVF.tt) + '</select></div>' +
    '<div class="small muted" id="cnt" style="margin-bottom:8px"></div><div class="card tw"><table class="t cards" id="tb"></table></div>';
  var draw = function () {
    var list = filterNV();
    $('#cnt').textContent = list.length + ' nhân viên';
    var head = '<thead><tr><th>Nhân viên</th><th>Chức danh</th><th>Chi nhánh / Phòng ban</th><th>Điện thoại</th><th>Hợp đồng</th><th>Hết hạn</th><th>Trạng thái</th></tr></thead><tbody>';
    var row = function (n) {
        var left = n.ngay_kt_hd ? diffDays(d.today, n.ngay_kt_hd) : null;
        var exp = n.ngay_kt_hd ? '<span class="chip ' + (active(n) ? (left < 0 ? 'bad' : left <= (n.trang_thai === 'Thử việc' ? +d.config.canh_bao_tv_ngay : +d.config.canh_bao_hd_ngay) ? 'warn' : '') : '') + '">' + vd(n.ngay_kt_hd) + '</span>' : '<span class="muted small">' + (n.loai_hd_id ? 'Không thời hạn' : '—') + '</span>';
        return '<tr class="clk" data-id="' + n.id + '"><td class="first"><div class="person">' + avatar(n) + '<div><div class="nm">' + esc(n.ho_ten) + '</div><div class="small muted">' + esc(n.ma_nv) + (n.ngay_sinh ? ' · ' + age(n.ngay_sinh) + ' tuổi' : '') + '</div></div></div></td>' +
          '<td data-l="Chức danh">' + esc(cdName(n.chuc_danh_id)) + '</td><td data-l="Đơn vị">' + esc(cnName(n.chi_nhanh_id)) + '<div class="small muted">' + esc(pbName(n.phong_ban_id)) + '</div></td>' +
          '<td data-l="Điện thoại">' + (n.dien_thoai ? '<a href="tel:' + esc(n.dien_thoai) + '" onclick="event.stopPropagation()">' + esc(n.dien_thoai) + '</a>' : '') + '</td><td data-l="Hợp đồng" class="small">' + esc(lhdName(n.loai_hd_id)) + '</td><td data-l="Hết hạn">' + exp + '</td><td data-l="Trạng thái">' + ttChip(n.trang_thai) + '</td></tr>';
    };
    var gk = { pb: ['phong_ban_id', pbName, 'Chưa xếp phòng ban'], cn: ['chi_nhanh_id', cnName, 'Chưa xếp chi nhánh'], cd: ['chuc_danh_id', cdName, 'Chưa có chức danh'] }[NVF.grp];
    var rows = '';
    if (!list.length) rows = '<tr><td colspan="7" class="empty">Không có nhân viên phù hợp</td></tr>';
    else if (!gk) rows = list.slice(0, 500).map(row).join('');
    else {
      var groups = {}, order = [];
      list.forEach(function (n) { var k = n[gk[0]] || ''; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(n); });
      order.sort(function (a, b) { if (!a) return 1; if (!b) return -1; return (gk[1](a) || '').localeCompare(gk[1](b) || '', 'vi'); });
      rows = order.map(function (k) {
        var key = NVF.grp + ':' + k, closed = NVF.closed[key], g = groups[k];
        return '<tr class="grp' + (closed ? ' closed' : '') + '" data-g="' + esc(key) + '"><td colspan="7"><span class="gt">' + ic('chevron', 16) + esc(gk[1](k) || gk[2]) + '</span><span class="chip">' + g.length + ' người</span></td></tr>' +
          (closed ? '' : g.map(row).join(''));
      }).join('');
    }
    $('#tb').innerHTML = head + rows + '</tbody>';
    $$('#tb tr.grp').forEach(function (tr) { tr.onclick = function () { NVF.closed[tr.dataset.g] = !NVF.closed[tr.dataset.g]; draw(); }; });
    $$('#tb tr.clk').forEach(function (tr) { tr.onclick = function () { go('nv/' + tr.dataset.id); }; });
  };
  var t; $('#q').oninput = function (e) { clearTimeout(t); t = setTimeout(function () { NVF.q = e.target.value; draw(); }, 150); };
  $('#fgr').onchange = function (e) { NVF.grp = e.target.value; try { localStorage.setItem('hr_nv_grp', NVF.grp); } catch (x) { } draw(); };
  [['fpb', 'pb'], ['fcd', 'cd'], ['ftt', 'tt'], ['flhd', 'lhd']].forEach(function (p) { $('#' + p[0]).onchange = function (e) { NVF[p[1]] = e.target.value; draw(); }; });
  bindCN('fCN', draw);
  if ($('#add')) $('#add').onclick = function () { nvForm(null); };
  $('#exp').onclick = function () { exportXlsx('Danh_sach_nhan_vien_' + d.today, filterNV().map(nvExportRow)); };
  draw();
};
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
function filterNV() {
  var q = norm(NVF.q), list = scoped(S.data.nhanVien).filter(function (n) {
    if (NVF.tt === 'active' && !active(n)) return false;
    if (NVF.tt !== 'active' && NVF.tt !== 'all' && n.trang_thai !== NVF.tt) return false;
    if (NVF.pb && n.phong_ban_id !== NVF.pb) return false;
    if (NVF.cd && n.chuc_danh_id !== NVF.cd) return false;
    if (NVF.lhd && n.loai_hd_id !== NVF.lhd) return false;
    if (q && norm([n.ho_ten, n.ma_nv, n.dien_thoai, n.cccd, n.email].join(' ')).indexOf(q) < 0) return false;
    return true;
  });
  return list.sort(function (a, b) { var ca = S.data.M.cd[a.chuc_danh_id], cb = S.data.M.cd[b.chuc_danh_id]; return (cnName(a.chi_nhanh_id)).localeCompare(cnName(b.chi_nhanh_id), 'vi') || ((ca ? +ca.cap : 9) - (cb ? +cb.cap : 9)) || a.ho_ten.split(' ').pop().localeCompare(b.ho_ten.split(' ').pop(), 'vi'); });
}
function nvExportRow(n) {
  var L = S.data.labels, o = {};
  ['ma_nv', 'ho_ten', 'gioi_tinh', 'ngay_sinh', 'cccd', 'ngay_cap', 'noi_cap', 'mst', 'bhxh', 'dien_thoai', 'email', 'nguyen_quan', 'dia_chi', 'dan_toc', 'trinh_do', 'chuyen_nganh', 'chi_nhanh_id', 'phong_ban_id', 'chuc_danh_id', 'quan_ly_id', 'diem_lam_viec', 'ngay_vao_nganh', 'ngay_vao_lam', 'trang_thai', 'loai_hd_id', 'so_hd', 'ngay_bd_hd', 'ngay_kt_hd', 'luong', 'phu_cap', 'dang_vien', 'so_the_dang', 'ngay_vao_dang', 'so_tk', 'ngan_hang', 'ngay_nghi', 'ly_do_nghi', 'ghi_chu'].forEach(function (k) {
    var v = n[k];
    if (k === 'chi_nhanh_id') v = cnName(v); else if (k === 'phong_ban_id') v = pbName(v); else if (k === 'chuc_danh_id') v = cdName(v); else if (k === 'quan_ly_id') v = nvName(v); else if (k === 'loai_hd_id') v = lhdName(v);
    else if (/^ngay_/.test(k)) v = vd(v);
    o[L[k] || k] = v === undefined ? '' : v;
  });
  if (n._phep) o['Phép còn lại'] = n._phep.con_lai;
  return o;
}

/* ================= CHI TIẾT HỒ SƠ ================= */
VIEWS.nvDetail = function (v, id, tab) {
  var d = S.data, n = d.M.nv[id];
  if (!n) { v.innerHTML = '<div class="empty">Không tìm thấy nhân viên hoặc bạn không có quyền xem.</div>'; return; }
  tab = tab || 'info';
  var ed = canEdit(), self = role() === 'NHAN_VIEN';
  var left = n.ngay_kt_hd ? diffDays(d.today, n.ngay_kt_hd) : null;
  var acts = '';
  if (ed && active(n)) {
    if (n.trang_thai === 'Thử việc') acts += '<button class="btn ok" data-a="chinhthuc">' + ic('check') + 'Ký HĐ chính thức</button>';
    else if (n.ngay_kt_hd) acts += '<button class="btn ok" data-a="giahan">' + ic('refresh') + 'Gia hạn HĐ</button>';
    acts += '<button class="btn" data-a="inhd">' + ic('file') + 'In hợp đồng</button><button class="btn" data-a="kyhd">' + ic('file-sign') + 'Ký HĐ mới</button><button class="btn" data-a="chuyen">' + ic('swap') + 'Điều chuyển</button><button class="btn" data-a="luong">' + ic('wallet') + 'Điều chỉnh lương</button><button class="btn" data-a="sua">' + ic('edit') + 'Sửa</button><button class="btn bad" data-a="nghi">' + ic('user-x') + 'Nghỉ việc</button>';
  }
  if (ed && !active(n)) acts += '<button class="btn" data-a="inhd">' + ic('file') + 'In hợp đồng</button>';
  if (ed && !active(n)) acts += '<button class="btn ok" data-a="nhanlai">' + ic('undo') + 'Nhận lại làm việc</button><button class="btn" data-a="sua">' + ic('edit') + 'Sửa</button>';
  if (isAdmin()) acts += '<button class="btn bad ghost" data-a="xoa" title="Xóa vĩnh viễn">' + ic('trash') + 'Xóa</button>';
  var mgr = n.quan_ly_id ? nvName(n.quan_ly_id) : '';
  var p = n._phep || {};
  v.innerHTML = (self ? '' : '<a class="back" href="#/nv">' + ic('arrow-left', 16) + 'Danh sách nhân viên</a>') +
    '<div class="card prof-card"><div class="cover"></div><div class="prof"><div class="pav">' + avatar(n, 'xl') + (ed ? '<button class="icb cam" id="avb" title="Đổi ảnh">' + ic('camera', 16) + '</button>' : '') + '</div>' +
    '<div class="meta"><h1>' + esc(n.ho_ten) + '</h1><div class="line"><span class="li">' + ic('briefcase', 15) + esc(cdName(n.chuc_danh_id) || 'Chưa có chức danh') + '</span><span class="sep"></span><span class="li">' + ic('building', 15) + esc(cnName(n.chi_nhanh_id)) + '</span>' + (n.phong_ban_id ? '<span class="sep"></span><span class="li">' + esc(pbName(n.phong_ban_id)) + '</span>' : '') + '</div>' +
    '<div class="line chips"><span class="chip">' + esc(n.ma_nv) + '</span>' + ttChip(n.trang_thai) + (n.loai_hd_id ? '<span class="chip">' + esc(lhdName(n.loai_hd_id)) + '</span>' : '') +
    (left !== null && active(n) ? '<span class="chip ' + (left < 0 ? 'bad' : left <= 30 ? 'warn' : 'ok') + '">' + (left < 0 ? 'HĐ quá hạn ' + (-left) + ' ngày' : 'HĐ còn ' + left + ' ngày') + '</span>' : '') + '</div>' +
    (mgr ? '<div class="line small">Cấp trên: <a href="#/nv/' + n.quan_ly_id + '">' + esc(mgr) + '</a></div>' : '') + '</div>' +
    '<div class="quick">' + (n.dien_thoai ? '<a class="qb" href="tel:' + esc(n.dien_thoai) + '" title="' + esc(n.dien_thoai) + '">' + ic('phone', 17) + '<span>' + esc(n.dien_thoai) + '</span></a>' : '') + (n.email ? '<a class="qb" href="mailto:' + esc(n.email) + '" title="' + esc(n.email) + '">' + ic('mail', 17) + '<span>Email</span></a>' : '') + '</div></div>' +
    '<div class="pstats"><div><b>' + (n.ngay_vao_lam ? yearsMonths(n.ngay_vao_lam) : '—') + '</b><span>Thâm niên</span></div><div><b>' + (p.con_lai !== undefined ? p.con_lai + '/' + p.quy : '—') + '</b><span>Phép còn lại</span></div><div><b>' + (n.ngay_sinh ? age(n.ngay_sinh) : '—') + '</b><span>Tuổi</span></div><div><b>' + (n.ngay_kt_hd ? vd(n.ngay_kt_hd) : (n.loai_hd_id ? 'Không thời hạn' : '—')) + '</b><span>Hết hạn HĐ</span></div></div>' +
    (acts ? '<div class="pacts">' + acts + '</div>' : '') + '</div>' +
    '<div class="tabs">' + [['info', 'Thông tin'], ['hd', 'Hợp đồng'], ['ls', 'Quá trình công tác'], ['phep', 'Nghỉ phép'], ['cc', 'Chấm công'], ['kt', 'Khen thưởng – Kỷ luật'], ['tl', 'Tài liệu']].map(function (t) { return '<a href="#/' + (self ? 'toi' : 'nv/' + n.id) + '/' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div id="tabc"></div>';
  $$('[data-a]', v).forEach(function (b) { b.onclick = function () { NV_ACT[b.dataset.a](n); }; });
  if ($('#avb')) $('#avb').onclick = function () { avatarModal(n); };
  TABS[tab]($('#tabc'), n);
};

var TABS = {};
TABS.info = function (el, n) {
  var hide = n.luong === '' && role() === 'CHI_XEM';
  var sec = function (t, rows) { return '<div class="card" style="margin-bottom:14px"><div class="hd"><h2>' + t + '</h2></div><div class="bd"><dl class="kv">' + rows.filter(function (r) { return r; }).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + (r[1] === '' || r[1] === undefined || r[1] === null ? '<span class="muted">—</span>' : r[1]) + '</dd></div>'; }).join('') + '</dl></div></div>'; };
  var p = n._phep || {};
  el.innerHTML =
    sec('Thông tin cá nhân', [['Họ và tên', esc(n.ho_ten)], ['Giới tính', esc(n.gioi_tinh)], ['Ngày sinh', vd(n.ngay_sinh) + (n.ngay_sinh ? ' (' + age(n.ngay_sinh) + ' tuổi)' : '')], ['Số CCCD', esc(n.cccd)], ['Ngày cấp', vd(n.ngay_cap)], ['Nơi cấp', esc(n.noi_cap)], ['Dân tộc', esc(n.dan_toc)], ['Nguyên quán', esc(n.nguyen_quan)], ['Địa chỉ thường trú', esc(n.dia_chi)], ['Mã số thuế', esc(n.mst)], ['Số BHXH', esc(n.bhxh)], ['Trình độ', esc(n.trinh_do) + (n.chuyen_nganh ? ' – ' + esc(n.chuyen_nganh) : '')]]) +
    sec('Liên hệ & ngân hàng', [['Điện thoại', n.dien_thoai ? '<a href="tel:' + esc(n.dien_thoai) + '">' + esc(n.dien_thoai) + '</a>' : ''], ['Email', n.email ? '<a href="mailto:' + esc(n.email) + '">' + esc(n.email) + '</a>' : ''], ['Số tài khoản', esc(n.so_tk) + (n.ngan_hang ? ' – ' + esc(n.ngan_hang) : '')]]) +
    sec('Công việc', [['Chi nhánh', esc(cnName(n.chi_nhanh_id))], ['Phòng ban', esc(pbName(n.phong_ban_id))], ['Chức danh', esc(cdName(n.chuc_danh_id))], ['Cấp trên trực tiếp', esc(nvName(n.quan_ly_id))], ['Điểm làm việc', esc(n.diem_lam_viec)], ['Ngày vào ngành', vd(n.ngay_vao_nganh)], ['Ngày vào làm', vd(n.ngay_vao_lam) + (n.ngay_vao_lam ? ' (' + yearsMonths(n.ngay_vao_lam) + ')' : '')],
      ['Hợp đồng hiện tại', esc(lhdName(n.loai_hd_id)) + (n.so_hd ? ' số ' + esc(n.so_hd) : '')], ['Thời hạn HĐ', n.ngay_bd_hd ? vd(n.ngay_bd_hd) + ' → ' + (vd(n.ngay_kt_hd) || 'không xác định') : ''], (function () { var r = mauForNV(n); return role() === 'NHAN_VIEN' ? null : ['Mẫu hợp đồng', r ? esc(mauName(r.id)) + (r.auto ? ' <span class="chip pri">gợi ý</span>' : '') : '<span class="muted">Chưa gán</span>']; })(),
      hide ? null : ['Lương', money(n.luong)], hide ? null : ['Phụ cấp', money(n.phu_cap)], ['Phép năm ' + (p.nam || ''), p.quy !== undefined ? 'Quỹ ' + p.quy + ' · đã nghỉ ' + p.da_dung + ' · <b>còn ' + p.con_lai + '</b>' : '']]) +
    (n.dang_vien || n.so_the_dang ? sec('Đảng viên', [['Tình trạng', esc(n.dang_vien)], ['Số thẻ', esc(n.so_the_dang)], ['Ngày vào Đảng', vd(n.ngay_vao_dang)], ['Ngày chính thức', vd(n.ngay_chinh_thuc_dang)]]) : '') +
    (n.trang_thai === 'Nghỉ việc' ? sec('Nghỉ việc', [['Ngày nghỉ', vd(n.ngay_nghi)], ['Hình thức', esc(n.loai_nghi)], ['Lý do', esc(n.ly_do_nghi)]]) : '') +
    (n.ghi_chu ? sec('Ghi chú', [['', esc(n.ghi_chu)]]) : '');
};
TABS.hd = function (el, n) {
  var list = S.data.hopDong.filter(function (h) { return h.nv_id === n.id; }).sort(function (a, b) { return b.ngay_bd.localeCompare(a.ngay_bd); });
  el.innerHTML = '<div class="card tw"><table class="t cards"><thead><tr><th>Số HĐ</th><th>Loại</th><th>Từ ngày</th><th>Đến ngày</th><th class="num">Lương</th><th>Trạng thái</th></tr></thead><tbody>' +
    (list.map(function (h) {
      var st = h.trang_thai === 'Hiệu lực' && h.ngay_kt && h.ngay_kt < S.data.today ? 'Hết hạn' : h.trang_thai;
      return '<tr><td class="first"><b>' + esc(h.so_hd) + '</b></td><td data-l="Loại">' + esc(lhdName(h.loai_hd_id)) + '</td><td data-l="Từ ngày">' + vd(h.ngay_bd) + '</td><td data-l="Đến ngày">' + (vd(h.ngay_kt) || 'Không xác định') + '</td><td data-l="Lương" class="num">' + money(h.luong) + '</td><td data-l="Trạng thái"><span class="chip ' + (st === 'Hiệu lực' ? 'ok' : st === 'Hết hạn' ? 'bad' : '') + '">' + esc(st) + '</span></td></tr>';
    }).join('') || '<tr><td colspan="6" class="empty">Chưa có hợp đồng nào được ghi nhận</td></tr>') + '</tbody></table></div>';
};
TABS.ls = function (el, n) {
  var list = S.data.lichSu.filter(function (l) { return l.nv_id === n.id && l.trang_thai !== 'Đã hủy'; }).sort(function (a, b) { return (b.ngay_hieu_luc + b.tao_luc).localeCompare(a.ngay_hieu_luc + a.tao_luc); });
  el.innerHTML = '<div class="card"><div class="bd"><ul class="timeline">' + (list.map(function (l) {
    var pend = l.trang_thai === 'Chờ hiệu lực';
    return '<li class="' + (pend ? 'pend' : '') + '"><div class="d">' + vd(l.ngay_hieu_luc) + (l.so_qd ? ' · Số ' + esc(l.so_qd) : '') + (pend ? ' <span class="chip warn">Chờ hiệu lực</span>' + (canEdit() ? ' <a href="javascript:void 0" data-huy="' + l.id + '">hủy</a>' : '') : '') + '</div><b>' + esc(l.loai) + '</b> — ' + esc(l.noi_dung) +
      (l.cu || l.moi ? '<div class="cm">' + (l.cu ? '<s>' + esc(l.cu) + '</s> → ' : '') + esc(l.moi) + '</div>' : '') + '<div class="small muted">bởi ' + esc(l.nguoi_tao) + ' lúc ' + vdt(l.tao_luc) + '</div></li>';
  }).join('') || '<li>Chưa có lịch sử</li>') + '</ul></div></div>';
  $$('[data-huy]', el).forEach(function (a) { a.onclick = function () { confirmBox('Hủy thay đổi chưa đến ngày hiệu lực này?').then(function (y) { if (y) api('huyThayDoi', { id: a.dataset.huy }).then(reload); }); }; });
};
TABS.phep = function (el, n) {
  var p = n._phep || {}, list = S.data.nghiPhep.filter(function (x) { return x.nv_id === n.id; }).sort(function (a, b) { return b.tu_ngay.localeCompare(a.tu_ngay); });
  el.innerHTML = '<div class="kpis">' + kpi('Quỹ phép ' + p.nam, p.quy, 'Theo thâm niên ' + yearsMonths(n.ngay_vao_lam || n.ngay_vao_nganh)) + kpi('Đã nghỉ', p.da_dung, 'ngày phép năm') + kpi('Chờ duyệt', p.cho_duyet, 'ngày') + kpi('Còn lại', p.con_lai, 'ngày', p.con_lai < 0 ? 'bad' : 'ok') + '</div>' +
    '<div class="toolbar"><button class="btn pri" id="nd">' + ic('plus') + 'Tạo đơn nghỉ</button></div>' + leaveTable(list, false);
  $('#nd').onclick = function () { leaveForm(n.id); };
  bindLeaveTable(el);
};
TABS.kt = function (el, n) {
  var list = S.data.ktkl.filter(function (x) { return x.nv_id === n.id; }).sort(function (a, b) { return (b.ngay_qd || '').localeCompare(a.ngay_qd || ''); });
  el.innerHTML = (canEdit() ? '<div class="toolbar"><button class="btn pri" id="nk">' + ic('plus') + 'Ghi nhận khen thưởng / kỷ luật</button></div>' : '') + ktklTable(list, false);
  if ($('#nk')) $('#nk').onclick = function () { ktklForm({ nv_id: n.id }); };
  bindKtkl(el);
};
TABS.tl = function (el, n) {
  var list = S.data.taiLieu.filter(function (x) { return x.nv_id === n.id; });
  el.innerHTML = (canEdit() ? '<div class="toolbar"><button class="btn pri" id="nt">' + ic('plus') + 'Thêm tài liệu</button></div>' : '') +
    '<div class="card"><div class="bd">' + (list.map(function (t) { return '<div class="list-row"><span style="font-size:22px">' + (/image|ảnh/i.test(t.loai) ? '' + ic('image') + '' : '' + ic('file') + '') + '</span><div class="grow"><a href="' + esc(t.url) + '" target="_blank" rel="noopener"><b>' + esc(t.ten) + '</b></a><div class="small muted">' + esc(t.loai) + ' · ' + vdt(t.tao_luc) + '</div></div>' + (canEdit() ? '<button class="btn sm bad" data-del="' + t.id + '">Xóa</button>' : '') + '</div>'; }).join('') || '<div class="empty">Chưa có tài liệu</div>') + '</div></div>';
  if ($('#nt')) $('#nt').onclick = function () { docModal(n); };
  $$('[data-del]', el).forEach(function (b) { b.onclick = function () { confirmBox('Xóa tài liệu này khỏi hồ sơ? (Tệp trên Drive không bị xóa)').then(function (y) { if (y) api('deleteTaiLieu', { id: b.dataset.del }).then(reload); }); }; });
};
TABS.cc = function (el, n) { myTimesheet(el, n.id); };

/* ================= FORM HỒ SƠ ================= */
function nvForm(n) {
  var d = S.data, isNew = !n; n = n || { trang_thai: 'Đang làm việc', chi_nhanh_id: S.filterCN || (S.data.user.pham_vi !== '*' ? String(S.data.user.pham_vi).split(',')[0] : '') };
  var sc = S.data.user.pham_vi === '*' ? d.chiNhanh : d.chiNhanh.filter(function (c) { return String(S.data.user.pham_vi).split(',').indexOf(c.id) >= 0; });
  var mgrs = (d.danhBa || d.nhanVien).filter(function (x) { return x.trang_thai !== 'Nghỉ việc' && x.id !== n.id; }).sort(function (a, b) { var ca = d.M.cd[a.chuc_danh_id], cb = d.M.cd[b.chuc_danh_id]; return ((ca ? +ca.cap : 9) - (cb ? +cb.cap : 9)) || a.ho_ten.localeCompare(b.ho_ten, 'vi'); });
  var body = '<form id="nvf">' +
    '<fieldset class="fs"><legend>Thông tin cá nhân</legend><div class="fg">' +
    fld('Họ và tên', 'ho_ten', n.ho_ten, 'text', { req: 1, w: 'w2' }) + fld('Mã nhân viên', 'ma_nv', n.ma_nv, 'text', { ph: 'Để trống để tự sinh' }) +
    fld('Giới tính', 'gioi_tinh', '', 'select', { opts: opt(['Nam', 'Nữ'], n.gioi_tinh, '—') }) + fld('Ngày sinh', 'ngay_sinh', n.ngay_sinh, 'date') + fld('Dân tộc', 'dan_toc', n.dan_toc) +
    fld('Số CCCD', 'cccd', n.cccd, 'text', { attr: ' inputmode="numeric" maxlength="12"' }) + fld('Ngày cấp', 'ngay_cap', n.ngay_cap, 'date') + fld('Nơi cấp', 'noi_cap', n.noi_cap) +
    fld('Mã số thuế', 'mst', n.mst) + fld('Số BHXH', 'bhxh', n.bhxh) + fld('Trình độ', 'trinh_do', '', 'select', { opts: opt(['Trên đại học', 'Đại học', 'Cao đẳng', 'Trung cấp', 'Sơ cấp', 'THPT', 'Chưa qua đào tạo'], n.trinh_do, '—') }) +
    fld('Chuyên ngành đào tạo', 'chuyen_nganh', n.chuyen_nganh, 'text', { w: 'w2' }) + fld('Nguyên quán', 'nguyen_quan', n.nguyen_quan) +
    fld('Địa chỉ thường trú', 'dia_chi', n.dia_chi, 'text', { w: 'w3' }) + '</div></fieldset>' +
    '<fieldset class="fs"><legend>Liên hệ & ngân hàng</legend><div class="fg">' +
    fld('Điện thoại', 'dien_thoai', n.dien_thoai, 'tel', { attr: ' inputmode="tel"' }) + fld('Email', 'email', n.email, 'email') + '<div></div>' +
    fld('Số tài khoản', 'so_tk', n.so_tk) + fld('Ngân hàng', 'ngan_hang', n.ngan_hang, 'text', { w: 'w2' }) + '</div><div id="dupw"></div></fieldset>' +
    '<fieldset class="fs"><legend>Công việc</legend><div class="fg">' +
    fld('Chi nhánh', 'chi_nhanh_id', '', 'select', { req: 1, opts: opt(sc, n.chi_nhanh_id, '— Chọn —') }) + fld('Phòng ban / Bộ phận', 'phong_ban_id', '', 'select', { opts: opt(d.phongBan, n.phong_ban_id, '—') }) + fld('Chức danh', 'chuc_danh_id', '', 'select', { opts: opt(d.chucDanh, n.chuc_danh_id, '—') }) +
    fld('Cấp trên trực tiếp', 'quan_ly_id', '', 'select', { w: 'w2', opts: opt(mgrs, n.quan_ly_id, '— Không có (cấp cao nhất) —', function (x) { return x.ho_ten + ' – ' + (cdName(x.chuc_danh_id) || '') + ' (' + x.ma_nv + ')'; }) }) + fld('Điểm làm việc', 'diem_lam_viec', n.diem_lam_viec) +
    fld('Ngày vào ngành', 'ngay_vao_nganh', n.ngay_vao_nganh, 'date') + fld('Ngày vào làm', 'ngay_vao_lam', n.ngay_vao_lam, 'date', { hint: 'Dùng để tính thâm niên & phép năm' }) +
    ((S.data.mauHD || []).length ? fld('Mẫu hợp đồng (để in)', 'mau_hd_id', '', 'select', { opts: opt(S.data.mauHD, n.mau_hd_id, '— Tự động theo gợi ý —') }) : '') +
    (isNew ? '' : fld('Trạng thái', 'trang_thai', '', 'select', { opts: opt(d.trangThai.filter(function (t) { return t !== 'Nghỉ việc' || n.trang_thai === 'Nghỉ việc'; }), n.trang_thai) })) + '</div></fieldset>' +
    '<fieldset class="fs"><legend>Hợp đồng & lương' + (isNew ? '' : ' hiện tại') + '</legend>' +
      (isNew ? '' : '<div class="alert info small">Đang ký: <b>' + esc(lhdName(n.loai_hd_id) || 'chưa có hợp đồng') + '</b>' + (n.ngay_bd_hd ? ' từ ' + vd(n.ngay_bd_hd) : '') + (n.ngay_kt_hd ? ' đến ' + vd(n.ngay_kt_hd) : (n.loai_hd_id ? ' (không xác định thời hạn)' : '')) + '. Sửa ở đây để <b>điều chỉnh thông tin</b> hợp đồng hiện tại; ký hợp đồng mới / gia hạn nên dùng nút <b>Ký HĐ</b>, <b>Gia hạn</b>.</div>') +
      '<div class="fg">' +
      fld('Loại hợp đồng', 'loai_hd_id', '', 'select', { opts: opt(d.loaiHopDong, n.loai_hd_id, '— Chưa ký —') }) + fld('Ngày bắt đầu HĐ', 'ngay_bd_hd', isNew ? d.today : n.ngay_bd_hd, 'date') + fld('Ngày hết hạn (tự tính, sửa được)', 'ngay_kt_hd', isNew ? '' : n.ngay_kt_hd, 'date', { hint: '<span id="kth"></span>' }) +
      fld('Số hợp đồng', 'so_hd', isNew ? '' : n.so_hd, 'text', { ph: 'Để trống để tự sinh' }) +
      (n.luong === '' && !isNew && role() === 'CHI_XEM' ? '' : fld('Lương', 'luong', isNew ? '' : n.luong, 'number', { attr: ' min="0" step="1000"', hint: '<span id="khung"></span>' }) + fld('Phụ cấp', 'phu_cap', isNew ? '' : n.phu_cap, 'number', { attr: ' min="0" step="1000"' })) + '</div></fieldset>' +
    '<fieldset class="fs"><legend>Đảng viên</legend><div class="fg">' + fld('Tình trạng', 'dang_vien', '', 'select', { opts: opt(['Đảng viên', 'Quần chúng'], n.dang_vien, '—') }) + fld('Số thẻ Đảng', 'so_the_dang', n.so_the_dang) + '<div></div>' + fld('Ngày vào Đảng', 'ngay_vao_dang', n.ngay_vao_dang, 'date') + fld('Ngày chính thức', 'ngay_chinh_thuc_dang', n.ngay_chinh_thuc_dang, 'date') + '</div></fieldset>' +
    fld('Ghi chú', 'ghi_chu', n.ghi_chu, 'textarea') + '</form>';
  var m = modal(isNew ? 'Thêm nhân viên mới' : 'Sửa hồ sơ: ' + n.ho_ten, body, [{ t: 'Hủy' }, {
    t: isNew ? 'Thêm nhân viên' : 'Lưu thay đổi', c: 'pri', f: function (m) {
      var v = formData($('#nvf', m)); if (!isNew) v.id = n.id;
      if (!v.ho_ten) { toast('Nhập họ tên', 'bad'); return false; }
      if (!v.chi_nhanh_id) { toast('Chọn chi nhánh', 'bad'); return false; }
      return apiConfirm('saveNhanVien', { nv: v }).then(function (r) {
        toast(isNew ? 'Đã thêm ' + v.ho_ten + ' (' + r.ma_nv + ')' : (r.unchanged ? 'Không có thay đổi' : 'Đã lưu'), 'ok');
        if (isNew) { S.path = 'nv/' + r.id; return reload(); }
        if (r.nv) applyLocalNV(r.nv);   // hiện ngay dữ liệu mới, sau đó đồng bộ toàn bộ
        reload().catch(function () { });
      });
    }
  }], 'lg');
  var f = $('#nvf', m);
  var upd = function (ev) {
    var l = d.M.lhd[f.loai_hd_id.value], e = contractEnd(l, f.ngay_bd_hd.value);
    // tự tính ngày hết hạn khi thêm mới, hoặc khi người dùng đổi loại HĐ / ngày bắt đầu
    if (isNew || (ev && (ev.target === f.loai_hd_id || ev.target === f.ngay_bd_hd))) f.ngay_kt_hd.value = e;
    $('#kth', m).textContent = l ? (e ? (String(l.thu_viec) === '1' ? 'Hết thử việc ' : 'Hết hạn ') + vd(e) : 'Không xác định thời hạn') : '';
    var cd = d.M.cd[f.chuc_danh_id.value]; $('#khung', m).textContent = cd && (cd.luong_min || cd.luong_max) ? 'Khung: ' + money(cd.luong_min) + ' – ' + money(cd.luong_max) : '';
  };
  ['loai_hd_id', 'ngay_bd_hd', 'chuc_danh_id'].forEach(function (k) { if (f[k]) f[k].addEventListener('change', upd); }); upd(null);
  var dup = function () {
    var v = formData(f), w = [];
    [['dien_thoai', 'Số điện thoại', function (x) { return String(x).replace(/\D/g, ''); }], ['email', 'Email', function (x) { return String(x).trim().toLowerCase(); }], ['cccd', 'CCCD', function (x) { return String(x).replace(/\D/g, ''); }], ['ma_nv', 'Mã NV', function (x) { return String(x).trim(); }]].forEach(function (k) {
      var val = k[2](v[k[0]] || ''); if (!val) return;
      var o = S.data.nhanVien.filter(function (x) { return x.id !== n.id && k[2](x[k[0]] || '') === val; });
      if (o.length) w.push(k[1] + ' trùng với ' + o.map(function (x) { return x.ho_ten + ' (' + x.ma_nv + ')'; }).join(', '));
    });
    $('#dupw', m).innerHTML = w.length ? '<div class="alert" style="margin-top:12px">' + ic('alert') + '' + w.map(esc).join('<br>' + ic('alert') + '') + '</div>' : '';
  };
  ['dien_thoai', 'email', 'cccd', 'ma_nv'].forEach(function (k) { f[k].addEventListener('blur', dup); });
}

/** Cập nhật 1 hồ sơ trong bộ nhớ và vẽ lại trang ngay (không chờ tải lại toàn bộ) */
function applyLocalNV(nv) {
  var d = S.data, old = d.M.nv[nv.id] || {};
  var o = {}; for (var k in old) o[k] = old[k]; for (k in nv) o[k] = nv[k];
  var i = d.nhanVien.findIndex(function (x) { return x.id === nv.id; });
  if (i >= 0) d.nhanVien[i] = o; else d.nhanVien.push(o);
  d.M.nv[nv.id] = o; if (d.M.db && d.M.db[nv.id]) { d.M.db[nv.id].ho_ten = o.ho_ten; d.M.db[nv.id].chuc_danh_id = o.chuc_danh_id; d.M.db[nv.id].chi_nhanh_id = o.chi_nhanh_id; }
  try { d.alerts = computeAlerts(d); } catch (e) { }
  route();
}

/* ================= THAO TÁC HỒ SƠ ================= */
var NV_ACT = {
  sua: function (n) { nvForm(n); },
  inhd: function (n) { printModal(n); },
  chinhthuc: function (n) {
    var l = S.data.loaiHopDong.filter(function (x) { return String(x.thu_viec) !== '1'; })[0];
    contractModal(n, 'Ký chính thức', l ? l.id : '', n.ngay_kt_hd ? addDays(n.ngay_kt_hd, 1) : S.data.today);
  },
  giahan: function (n) { contractModal(n, 'Gia hạn', n.loai_hd_id, n.ngay_kt_hd ? addDays(n.ngay_kt_hd, 1) : S.data.today); },
  kyhd: function (n) { contractModal(n, 'Ký hợp đồng', '', S.data.today); },
  chuyen: function (n) { transferModal(n); },
  luong: function (n) { salaryModal(n); },
  nghi: function (n) { quitModal(n); },
  nhanlai: function (n) { rehireModal(n); },
  xoa: function (n) {
    confirmBox('XÓA VĨNH VIỄN hồ sơ ' + n.ho_ten + ' cùng toàn bộ hợp đồng, lịch sử, đơn phép, chấm công?\nNếu nhân viên chỉ nghỉ việc, hãy dùng nút "Nghỉ việc" để giữ lịch sử.', 'Xóa vĩnh viễn')
      .then(function (y) { if (y) api('deleteNhanVien', { id: n.id }).then(function () { toast('Đã xóa', 'ok'); S.path = 'nv'; reload(); }); });
  }
};
function contractModal(n, kieu, loaiId, start) {
  var d = S.data;
  var body = '<div class="alert info">' + esc(n.ho_ten) + ' — HĐ hiện tại: <b>' + esc(lhdName(n.loai_hd_id) || 'chưa có') + '</b>' + (n.ngay_kt_hd ? ' đến ' + vd(n.ngay_kt_hd) : '') + '</div><form class="fg" id="cf">' +
    fld('Loại hợp đồng', 'loai_hd_id', '', 'select', { req: 1, w: 'w2', opts: opt(d.loaiHopDong, loaiId, '— Chọn —') }) + fld('Số hợp đồng', 'so_hd', '', 'text', { ph: 'Tự sinh nếu để trống' }) +
    fld('Ngày bắt đầu', 'ngay_bd', start, 'date', { req: 1 }) + fld('Ngày kết thúc', 'ngay_kt', '', 'date', { hint: '<span id="ce">Tự tính theo loại HĐ – có thể sửa</span>' }) + '<div></div>' +
    fld('Lương', 'luong', n.luong, 'number', { attr: ' min="0" step="1000"' }) + fld('Phụ cấp', 'phu_cap', n.phu_cap, 'number', { attr: ' min="0" step="1000"' }) + '<div></div>' +
    fld('Ghi chú', 'ghi_chu', '', 'text', { w: 'w3' }) + '</form>';
  var m = modal(kieu + ' – ' + n.ho_ten, body, [{ t: 'Hủy' }, { t: '' + ic('check') + 'Xác nhận ' + kieu.toLowerCase(), c: 'ok', f: function (m) { var v = formData($('#cf', m)); v.nv_id = n.id; v.kieu = kieu; if (!v.loai_hd_id) { toast('Chọn loại hợp đồng', 'bad'); return false; } return api('kyHopDong', v).then(function (r) { toast('Đã ' + kieu.toLowerCase() + ': số ' + r.so_hd + (r.ngay_kt ? ', hết hạn ' + vd(r.ngay_kt) : ''), 'ok'); return reload(); }); } }]);
  var f = $('#cf', m), auto = true;
  var upd = function () { if (!auto) return; var e = contractEnd(d.M.lhd[f.loai_hd_id.value], f.ngay_bd.value); f.ngay_kt.value = e; $('#ce', m).textContent = e ? 'Tự tính: ' + vd(e) : 'Không xác định thời hạn'; };
  f.loai_hd_id.onchange = upd; f.ngay_bd.onchange = upd; f.ngay_kt.oninput = function () { auto = false; }; upd();
}
function transferModal(n) {
  var d = S.data, mgrs = (d.danhBa || d.nhanVien).filter(function (x) { return x.trang_thai !== 'Nghỉ việc' && x.id !== n.id; });
  var body = '<form class="fg" id="tf">' + fld('Ngày hiệu lực', 'ngay_hieu_luc', d.today, 'date', { req: 1, hint: 'Ngày tương lai: tự áp dụng khi đến ngày' }) + fld('Số quyết định', 'so_qd', '') + '<div></div>' +
    fld('Chi nhánh', 'chi_nhanh_id', '', 'select', { opts: opt(d.chiNhanh, n.chi_nhanh_id) }) + fld('Phòng ban', 'phong_ban_id', '', 'select', { opts: opt(d.phongBan, n.phong_ban_id, '—') }) + fld('Chức danh', 'chuc_danh_id', '', 'select', { opts: opt(d.chucDanh, n.chuc_danh_id, '—') }) +
    fld('Cấp trên trực tiếp', 'quan_ly_id', '', 'select', { w: 'w2', opts: opt(mgrs, n.quan_ly_id, '— Không có —', function (x) { return x.ho_ten + ' – ' + cdName(x.chuc_danh_id); }) }) + fld('Điểm làm việc', 'diem_lam_viec', n.diem_lam_viec) +
    fld('Lương mới (nếu thay đổi)', 'luong', '', 'number', { attr: ' min="0" step="1000"', ph: 'Hiện: ' + money(n.luong) }) + fld('Ghi chú', 'ghi_chu', '', 'text', { w: 'w2' }) + '</form>';
  modal('Điều chuyển / bổ nhiệm – ' + n.ho_ten, body, [{ t: 'Hủy' }, { t: 'Xác nhận', c: 'pri', f: function (m) { var v = formData($('#tf', m)); v.nv_id = n.id; return api('dieuChuyen', v).then(function (r) { toast(r.pending ? 'Đã lên lịch, áp dụng từ ' + vd(v.ngay_hieu_luc) : 'Đã điều chuyển', 'ok'); return reload(); }); } }]);
}
function salaryModal(n) {
  var cd = S.data.M.cd[n.chuc_danh_id];
  var body = (cd && (cd.luong_min || cd.luong_max) ? '<div class="alert info">Khung lương ' + esc(cd.ten) + ': <b>' + money(cd.luong_min) + ' – ' + money(cd.luong_max) + '</b></div>' : '') +
    '<form class="fg" id="sf">' + fld('Ngày hiệu lực', 'ngay_hieu_luc', S.data.today, 'date', { req: 1 }) + fld('Số quyết định', 'so_qd', '') + '<div></div>' +
    fld('Lương mới', 'luong', '', 'number', { attr: ' min="0" step="1000"', hint: 'Hiện tại: ' + money(n.luong) }) + fld('Phụ cấp mới', 'phu_cap', '', 'number', { attr: ' min="0" step="1000"', hint: 'Hiện tại: ' + money(n.phu_cap) }) + '<div></div>' + fld('Lý do', 'ly_do', '', 'text', { w: 'w3', ph: 'VD: Nâng bậc lương định kỳ' }) + '</form>';
  modal('Điều chỉnh lương – ' + n.ho_ten, body, [{ t: 'Hủy' }, { t: 'Xác nhận', c: 'pri', f: function (m) { var v = formData($('#sf', m)); v.nv_id = n.id; return apiConfirm('dieuChinhLuong', v).then(function (r) { toast(r.pending ? 'Đã lên lịch, áp dụng từ ' + vd(v.ngay_hieu_luc) : 'Đã điều chỉnh lương', 'ok'); return reload(); }); } }]);
}
function quitModal(n) {
  var body = '<form class="fg" id="qf">' + fld('Ngày nghỉ việc', 'ngay_nghi', S.data.today, 'date', { req: 1 }) + fld('Hình thức', 'loai_nghi', '', 'select', { opts: opt(['Tự nguyện', 'Hết hạn hợp đồng', 'Đơn phương chấm dứt HĐ', 'Thỏa thuận chấm dứt', 'Nghỉ hưu', 'Điều chuyển', 'Sa thải', 'Khác'], 'Tự nguyện') }) + fld('Số quyết định', 'so_qd', '') +
    fld('Lý do nghỉ việc', 'ly_do_nghi', '', 'textarea', { req: 1, w: 'w3' }) + '</form><div class="hint">Hợp đồng hiện hành sẽ được chấm dứt, tài khoản đăng nhập bị khóa, cấp dưới chuyển lên cấp trên kế tiếp.</div>';
  modal('Ghi nhận nghỉ việc – ' + n.ho_ten, body, [{ t: 'Hủy' }, { t: 'Xác nhận nghỉ việc', c: 'pri', f: function (m) { var v = formData($('#qf', m)); v.nv_id = n.id; if (!v.ly_do_nghi) { toast('Nhập lý do', 'bad'); return false; } return api('nghiViec', v).then(function () { toast('Đã ghi nhận nghỉ việc', 'ok'); return reload(); }); } }]);
}
function rehireModal(n) {
  var d = S.data;
  var body = '<div class="alert info">Nghỉ việc từ ' + vd(n.ngay_nghi) + ' — ' + esc(n.ly_do_nghi) + '</div><form class="fg" id="rf">' + fld('Ngày nhận lại', 'ngay', d.today, 'date', { req: 1 }) + fld('Số quyết định', 'so_qd', '') + '<div></div>' +
    fld('Chi nhánh', 'chi_nhanh_id', '', 'select', { opts: opt(d.chiNhanh, n.chi_nhanh_id) }) + fld('Phòng ban', 'phong_ban_id', '', 'select', { opts: opt(d.phongBan, n.phong_ban_id, '—') }) + fld('Chức danh', 'chuc_danh_id', '', 'select', { opts: opt(d.chucDanh, n.chuc_danh_id, '—') }) +
    fld('Ký luôn hợp đồng', 'loai_hd_id', '', 'select', { w: 'w2', opts: opt(d.loaiHopDong, '', '— Không —') }) + fld('Lương', 'luong', n.luong, 'number') + fld('Ghi chú', 'ghi_chu', '', 'text', { w: 'w3' }) + '</form>';
  modal('Nhận lại làm việc – ' + n.ho_ten, body, [{ t: 'Hủy' }, { t: 'Xác nhận', c: 'ok', f: function (m) { var v = formData($('#rf', m)); v.nv_id = n.id; return api('nhanLai', v).then(function () { toast('Đã nhận lại làm việc', 'ok'); return reload(); }); } }]);
}
function uploadPicker(accept) {
  return '<div class="grid"><label class="f"><span>Tải tệp lên Google Drive</span><input type="file" name="__file" accept="' + (accept || '') + '"></label><div class="muted small" style="text-align:center">— hoặc —</div>' + fld('Dán đường link (Drive, ảnh…)', 'url', '', 'text', { ph: 'https://drive.google.com/…' }) + '</div>';
}
function pickedFile(m, maxW) { var f = $('input[type=file]', m).files[0]; if (!f) return Promise.resolve(null); if (f.size > 10 * 1024 * 1024) { toast('Tệp tối đa 10MB', 'bad'); return Promise.reject(new Error('big')); } return readFileB64(f, maxW); }
function avatarModal(n) {
  modal('Ảnh đại diện – ' + n.ho_ten, uploadPicker('image/*'), [{ t: 'Hủy' }, { t: 'Lưu ảnh', c: 'pri', f: function (m) { var url = formData(m).url; return pickedFile(m, 480).then(function (file) { if (!file && !url) { toast('Chọn ảnh hoặc dán link', 'bad'); throw new Error('x'); } return api('setAvatar', { nv_id: n.id, file: file, url: url }); }).then(function () { toast('Đã cập nhật ảnh', 'ok'); return reload(); }); } }]);
}
function docModal(n) {
  var body = '<div class="grid">' + fld('Tên tài liệu', 'ten', '', 'text', { ph: 'VD: Bản sao CCCD, Bằng đại học…' }) + fld('Loại', 'loai', '', 'select', { opts: opt(['CCCD/CMND', 'Bằng cấp/Chứng chỉ', 'Hợp đồng lao động', 'Quyết định', 'Sơ yếu lý lịch', 'Giấy khám sức khỏe', 'Ảnh', 'Khác'], 'Khác') }) + uploadPicker() + '</div>';
  modal('Thêm tài liệu – ' + n.ho_ten, body, [{ t: 'Hủy' }, { t: 'Lưu', c: 'pri', f: function (m) { var v = formData(m); return pickedFile(m).then(function (file) { if (!file && !v.url) { toast('Chọn tệp hoặc dán link', 'bad'); throw new Error('x'); } return api('saveTaiLieu', { nv_id: n.id, ten: v.ten, loai: v.loai, url: v.url, file: file }); }).then(function () { toast('Đã lưu tài liệu', 'ok'); return reload(); }); } }]);
}

/* ================= HỒ SƠ CỦA TÔI ================= */
VIEWS.toi = function (v, args) {
  var id = S.data.user.nv_id;
  if (!id || !S.data.M.nv[id]) { v.innerHTML = '<div class="card"><div class="empty">Tài khoản chưa gắn với hồ sơ nhân viên. Liên hệ bộ phận nhân sự.</div></div>'; return; }
  var self = role() === 'NHAN_VIEN';
  VIEWS.nvDetail(v, id, args[0]);
  if (self) $$('.tabs a', v).forEach(function (a) { a.href = a.getAttribute('href').replace('#/nv/' + id, '#/toi'); });
};
