/* ================= CHẤM CÔNG ================= */
var CC = { thang: null, pen: 'X', tab: 'bang' };
var WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
function dayInfo(thang, d, cfgNghi, cfgLe) {
  var ds = thang + '-' + pad(d), wd = toD(ds).getUTCDay();
  var off = String(cfgNghi || '0').split(',').map(Number), le = String(cfgLe || '').split(',').map(function (x) { return x.trim(); });
  return { ds: ds, wd: wd, we: off.indexOf(wd) >= 0, hol: le.indexOf(ds) >= 0 };
}
function sumCong(ngay, nv, congChuan) {
  var K = S.data.kyHieu, s = { cong: 0, hl: 0, dem: {} };
  Object.keys(ngay || {}).forEach(function (d) { var k = ngay[d], kh = K[k]; if (!kh) return; s.cong += kh[1]; s.hl += kh[2]; s.dem[k] = (s.dem[k] || 0) + 1; });
  var tong = (Number(nv.luong) || 0) + (Number(nv.phu_cap) || 0);
  s.tien = nv.luong === '' ? '' : congChuan ? Math.round(tong / congChuan * Math.min(s.hl, congChuan)) : 0;
  return s;
}
function clockCard(el) {
  var d = S.data, r = d.chamCongHomNay, late = r && r.gio_vao && d.config.gio_vao_chuan && r.gio_vao > d.config.gio_vao_chuan;
  el.innerHTML = '<div class="card" style="margin-bottom:14px"><div class="bd"><div class="clock"><div class="muted">' + WD[toD(d.today).getUTCDay()].replace('CN', 'Chủ nhật').replace(/^T(\d)$/, 'Thứ $1') + ', ' + vd(d.today) + '</div><div class="tm" id="clk">--:--</div>' +
    '<div style="margin:8px 0 14px">' + (r ? 'Vào: <b>' + esc(r.gio_vao) + '</b>' + (late ? ' <span class="chip warn">muộn</span>' : '') + (r.gio_ra ? ' · Ra: <b>' + esc(r.gio_ra) + '</b>' : '') : '<span class="muted">Bạn chưa chấm công hôm nay</span>') + '</div>' +
    (!r ? '<button class="btn pri big" data-k="vao">' + ic('login') + 'Chấm công VÀO</button>' : !r.gio_ra ? '<button class="btn ok big" data-k="ra">' + ic('square') + 'Chấm công RA</button>' : '<span class="chip ok">Đã hoàn thành ngày công</span> <button class="btn sm" data-k="ra">Cập nhật giờ ra</button>') +
    '<div class="small muted" style="margin-top:10px">Hệ thống ghi nhận giờ máy chủ và vị trí GPS (nếu bạn cho phép).</div></div></div></div>';
  var tick = function () { var c = $('#clk'); if (!c) return clearInterval(t); var n = new Date(); c.textContent = pad(n.getHours()) + ':' + pad(n.getMinutes()) + ':' + pad(n.getSeconds()); };
  var t = setInterval(tick, 1000); tick();
  $$('[data-k]', el).forEach(function (b) {
    b.onclick = function () {
      b.disabled = true;
      var send = function (pos) { api('chamCong', { kieu: b.dataset.k, lat: pos && pos.coords.latitude, lng: pos && pos.coords.longitude }).then(function (x) { toast((b.dataset.k === 'vao' ? 'Đã chấm công vào lúc ' + x.row.gio_vao : 'Đã chấm công ra lúc ' + x.row.gio_ra), 'ok'); reload(); }, function () { b.disabled = false; }); };
      if (navigator.geolocation) navigator.geolocation.getCurrentPosition(send, function () { send(null); }, { timeout: 8000, enableHighAccuracy: true, maximumAge: 60000 });
      else send(null);
    };
  });
}
function monthInput(id, val) { return '<input type="month" id="' + id + '" value="' + val + '" style="width:auto">'; }
function myTimesheet(el, nvId) {
  CC.thang = CC.thang || S.data.today.slice(0, 7);
  el.innerHTML = '<div class="toolbar">' + monthInput('mth', CC.thang) + '</div><div id="mts"><div class="empty">Đang tải…</div></div>';
  var load = function () {
    api('bangCong', { thang: CC.thang, nv_id: nvId }).then(function (b) {
      var row = b.rows.filter(function (r) { return r.nv_id === nvId; })[0] || { ngay: {} }, logs = b.logs.filter(function (l) { return l.nv_id === nvId; }), lg = {};
      logs.forEach(function (l) { lg[+l.ngay.slice(8)] = l; });
      var nv = S.data.M.nv[nvId], s = sumCong(row.ngay, nv, b.cong_chuan), first = toD(CC.thang + '-01').getUTCDay();
      var cells = ''; for (var i = 0; i < (first + 6) % 7; i++) cells += '<div style="visibility:hidden"></div>';
      for (var dd = 1; dd <= b.so_ngay; dd++) {
        var inf = dayInfo(CC.thang, dd, b.ngay_nghi_tuan, b.ngay_le), k = row.ngay[dd] || '', l = lg[dd];
        cells += '<div class="' + (inf.we ? 'we' : '') + '" style="' + (inf.hol ? 'background:#fff2e0' : inf.we ? 'background:#f4f4f6' : '') + '"><span class="muted">' + dd + '</span><b class="ts k-' + esc(k) + '" style="display:block">' + (esc(k) || (l ? '·' : '&nbsp;')) + '</b>' + (l ? '<div class="muted" style="text-align:center">' + esc(l.gio_vao) + (l.gio_ra ? '–' + esc(l.gio_ra) : '') + '</div>' : '') + '</div>';
      }
      $('#mts').innerHTML = '<div class="kpis">' + kpi('Công chuẩn', b.cong_chuan, 'ngày') + kpi('Công làm việc', s.cong, '') + kpi('Công hưởng lương', s.hl, Object.keys(s.dem).map(function (k) { return k + ':' + s.dem[k]; }).join(' · ')) + kpi('Lần chấm vào/ra', logs.length, row.khoa === '1' ? 'Bảng công đã khóa' : 'Bảng công chưa chốt') + '</div>' +
        '<div class="card"><div class="bd"><div class="cal">' + ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(function (x) { return '<div class="hd">' + x + '</div>'; }).join('') + cells + '</div>' + legend() + '</div></div>';
    }, function () { $('#mts').innerHTML = ''; });
  };
  $('#mth').onchange = function (e) { CC.thang = e.target.value; load(); };
  load();
}
function legend() { var K = S.data.kyHieu; return '<div class="small muted" style="margin-top:12px;display:flex;flex-wrap:wrap;gap:4px 14px">' + Object.keys(K).map(function (k) { return '<span><b class="ts k-' + k + '">' + k + '</b> ' + K[k][0] + '</span>'; }).join('') + '</div>'; }

VIEWS['cham-cong'] = function (v) {
  var d = S.data, me = d.user.nv_id;
  CC.thang = CC.thang || d.today.slice(0, 7);
  if (role() === 'NHAN_VIEN') {
    v.innerHTML = '<div class="ph"><h1>Chấm công</h1></div><div id="clkc"></div><div id="mine"></div>';
    clockCard($('#clkc')); myTimesheet($('#mine'), me); return;
  }
  var ed = canEdit();
  v.innerHTML = '<div class="ph"><h1>Chấm công</h1><div class="acts">' + monthInput('mth', CC.thang) + cnFilterSelect() + '</div></div>' + (me ? '<div id="clkc"></div>' : '') +
    '<div class="tabs" style="margin-top:0">' + [['bang', 'Bảng công tháng'], ['log', 'Nhật ký chấm vào/ra']].map(function (t) { return '<a href="javascript:void 0" data-tab="' + t[0] + '" class="' + (CC.tab === t[0] ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div id="ccb"><div class="empty">Đang tải…</div></div>';
  if (me) clockCard($('#clkc'));
  $$('[data-tab]', v).forEach(function (a) { a.onclick = function () { CC.tab = a.dataset.tab; route(); }; });
  $('#mth').onchange = function (e) { CC.thang = e.target.value; route(); };
  bindCN('fCN', function () { route(); });
  api('bangCong', { thang: CC.thang }).then(function (b) { CC.b = b; CC.dirty = {}; (CC.tab === 'log' ? drawLogs : drawGrid)($('#ccb'), b, ed); }, function () { $('#ccb').innerHTML = ''; });
};
function gridPeople(b) {
  var m1 = CC.thang + '-01', m2 = CC.thang + '-31', have = {};
  b.rows.forEach(function (r) { have[r.nv_id] = r; });
  return scoped(S.data.nhanVien).filter(function (n) {
    if (have[n.id]) return true;
    if ((n.ngay_vao_lam || '0000') > m2) return false;
    return active(n) || (n.ngay_nghi && n.ngay_nghi >= m1);
  }).sort(function (a, b2) { return cnName(a.chi_nhanh_id).localeCompare(cnName(b2.chi_nhanh_id), 'vi') || a.ho_ten.split(' ').pop().localeCompare(b2.ho_ten.split(' ').pop(), 'vi'); })
    .map(function (n) { var r = have[n.id]; return { nv: n, ngay: r ? JSON.parse(JSON.stringify(r.ngay)) : {}, khoa: r && r.khoa === '1' }; });
}
function drawGrid(el, b, ed) {
  var K = S.data.kyHieu, people = gridPeople(b), locked = people.some(function (p) { return p.khoa; });
  CC.people = people;
  var lg = {}; b.logs.forEach(function (l) { lg[l.nv_id + '_' + (+l.ngay.slice(8))] = l; });
  var head = '<tr><th class="nmc">Nhân viên</th>';
  for (var dd = 1; dd <= b.so_ngay; dd++) { var inf = dayInfo(CC.thang, dd, b.ngay_nghi_tuan, b.ngay_le); head += '<th class="' + (inf.hol ? 'hol' : inf.we ? 'we' : '') + '">' + dd + '<div style="font-weight:500;font-size:10px">' + WD[inf.wd] + '</div></th>'; }
  head += '<th>Công</th><th title="Công hưởng lương">HL</th><th>P</th><th>Ô</th><th>KL</th><th>Lương theo công</th></tr>';
  var body = people.map(function (p, i) {
    var tr = '<tr data-i="' + i + '"><td class="nmc" title="' + esc(p.nv.ho_ten) + '"><a href="#/nv/' + p.nv.id + '">' + esc(p.nv.ho_ten) + '</a>' + (p.khoa ? ' ' + ic('lock') + '' : '') + '<div class="small muted">' + esc(cdName(p.nv.chuc_danh_id)) + '</div></td>';
    for (var dd = 1; dd <= b.so_ngay; dd++) {
      var inf = dayInfo(CC.thang, dd, b.ngay_nghi_tuan, b.ngay_le), k = p.ngay[dd] || '', l = lg[p.nv.id + '_' + dd];
      tr += '<td class="c ' + (inf.hol ? 'hol ' : inf.we ? 'we ' : '') + 'k-' + esc(k) + '" data-d="' + dd + '"' + (l ? ' title="Vào ' + esc(l.gio_vao) + (l.gio_ra ? ' – Ra ' + esc(l.gio_ra) : '') + '"' : '') + '>' + esc(k) + (l && !k ? '<span class="muted">·</span>' : '') + '</td>';
    }
    return tr + sumCells(p, b) + '</tr>';
  }).join('');
  el.innerHTML = (ed ? '<div class="card ccbar" style="margin-bottom:12px"><div class="bd" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><div><div class="small muted" style="margin-bottom:4px">Chọn ký hiệu rồi bấm vào ô để chấm (bấm lại để xóa)</div><div class="pal">' + Object.keys(K).map(function (k) { return '<button data-pen="' + k + '" class="' + (CC.pen === k ? 'on' : '') + '" title="' + esc(K[k][0]) + '">' + k + '</button>'; }).join('') + '<button data-pen="" class="' + (CC.pen === '' ? 'on' : '') + '" title="Xóa">⌫</button></div></div>' +
    '<div style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap"><button class="btn" id="gen" title="Điền từ đơn nghỉ đã duyệt, chấm công vào/ra, ngày lễ">' + ic('zap') + 'Tự điền từ dữ liệu</button><button class="btn pri" id="save" disabled>' + ic('save') + 'Lưu bảng công</button><button class="btn" id="lock">' + (locked ? '' + ic('unlock') + 'Mở khóa' : '' + ic('lock') + 'Khóa công tháng') + '</button><button class="btn" id="xls">' + ic('download') + 'Excel</button></div></div></div>'
    : '<div class="toolbar"><button class="btn" id="xls">' + ic('download') + 'Xuất Excel</button></div>') +
    '<div class="small muted" style="margin-bottom:6px">Công chuẩn tháng ' + CC.thang.slice(5) + '/' + CC.thang.slice(0, 4) + ': <b>' + b.cong_chuan + '</b> ngày · ' + people.length + ' nhân viên' + (locked ? ' · <span class="chip warn">Đã khóa</span>' : '') + '</div>' +
    '<div class="card tw" style="max-height:70vh"><table class="ts">' + '<thead>' + head + '</thead><tbody>' + (body || '<tr><td class="empty" colspan="40">Không có nhân viên</td></tr>') + '</tbody></table></div><div class="card" style="margin-top:12px"><div class="bd">' + legend() + '</div></div>';
  $$('[data-pen]', el).forEach(function (bt) { bt.onclick = function () { CC.pen = bt.dataset.pen; $$('[data-pen]', el).forEach(function (x) { x.classList.toggle('on', x === bt); }); }; });
  if (ed) $$('td.c', el).forEach(function (td) {
    td.onclick = function () {
      var tr = td.parentNode, p = people[+tr.dataset.i]; if (p.khoa) return toast('Bảng công của nhân viên này đã khóa', 'bad');
      var dd = td.dataset.d, cur = p.ngay[dd] || '', nw = cur === CC.pen ? '' : CC.pen;
      if (nw) p.ngay[dd] = nw; else delete p.ngay[dd];
      td.className = td.className.replace(/\bk-\S*/g, '') + ' k-' + nw; td.textContent = nw;
      CC.dirty[p.nv.id] = p; $('#save').disabled = false;
      var cells = $$('td.sum', tr); var tmp = document.createElement('tr'); tmp.innerHTML = sumCells(p, b); $$('td', tmp).forEach(function (c, i) { cells[i].innerHTML = c.innerHTML; });
    };
  });
  if ($('#save')) $('#save').onclick = function () {
    var rows = Object.keys(CC.dirty).map(function (id) { return { nv_id: id, ngay: CC.dirty[id].ngay }; });
    api('luuBangCong', { thang: CC.thang, rows: rows }).then(function (r) { toast('Đã lưu bảng công ' + r.count + ' người', 'ok'); route(); });
  };
  if ($('#gen')) $('#gen').onclick = function () {
    var m = modal('Tự điền bảng công', '<p>Hệ thống sẽ điền tự động cho tháng <b>' + CC.thang.slice(5) + '/' + CC.thang.slice(0, 4) + '</b>:</p><ul class="small"><li><b>L</b> cho ngày lễ trong cấu hình</li><li><b>P / Ô / R / KL / TS / CT</b> theo đơn nghỉ đã duyệt</li><li><b>X</b> nếu có chấm vào và ra, <b>N</b> nếu chỉ chấm vào</li>' + (S.data.config.cham_cong_mac_dinh === '1' ? '<li><b>X</b> cho các ngày làm việc còn lại đến hôm nay (theo cấu hình)</li>' : '') + '</ul><label class="small"><input type="checkbox" name="ghi_de"> Ghi đè cả những ô đã chấm tay</label>',
      [{ t: 'Hủy' }, { t: 'Tự điền', c: 'pri', f: function (m) { return api('taoBangCong', { thang: CC.thang, ghi_de: formData(m).ghi_de === '1' }).then(function (r) { toast('Đã cập nhật ' + r.count + ' người', 'ok'); route(); }); } }]);
  };
  if ($('#lock')) $('#lock').onclick = function () {
    if (!people.length) return;
    var run = function () { return api('khoaBangCong', { thang: CC.thang, khoa: !locked }).then(function () { toast(locked ? 'Đã mở khóa' : 'Đã khóa công tháng', 'ok'); route(); }); };
    if (!locked && Object.keys(CC.dirty).length) return toast('Hãy lưu thay đổi trước khi khóa', 'bad');
    if (!locked) {
      // tạo dòng trống cho người chưa có bảng công để khóa được hết
      var missing = people.filter(function (p) { return !b.rows.some(function (r) { return r.nv_id === p.nv.id; }); }).map(function (p) { return { nv_id: p.nv.id, ngay: p.ngay }; });
      confirmBox('Khóa bảng công tháng ' + CC.thang.slice(5) + '/' + CC.thang.slice(0, 4) + '? Sau khi khóa, chỉ Quản trị mở lại được.').then(function (y) { if (y) (missing.length ? api('luuBangCong', { thang: CC.thang, rows: missing }) : Promise.resolve()).then(run); });
    } else run();
  };
  $('#xls').onclick = function () {
    exportXlsx('Bang_cong_' + CC.thang, people.map(function (p) {
      var o = { 'Mã NV': p.nv.ma_nv, 'Họ tên': p.nv.ho_ten, 'Chi nhánh': cnName(p.nv.chi_nhanh_id), 'Chức danh': cdName(p.nv.chuc_danh_id) };
      for (var dd = 1; dd <= b.so_ngay; dd++) o[String(dd)] = p.ngay[dd] || '';
      var s = sumCong(p.ngay, p.nv, b.cong_chuan); o['Công làm việc'] = s.cong; o['Công hưởng lương'] = s.hl;
      Object.keys(S.data.kyHieu).forEach(function (k) { o['Số ' + k] = s.dem[k] || 0; }); o['Lương theo công'] = s.tien; return o;
    }), 'Bang cong');
  };
}
function sumCells(p, b) { var s = sumCong(p.ngay, p.nv, b.cong_chuan); return '<td class="sum">' + s.cong + '</td><td class="sum"><b>' + s.hl + '</b></td><td class="sum">' + ((s.dem.P || 0) + (s.dem['P/2'] || 0) / 2 || '') + '</td><td class="sum">' + (s.dem['Ô'] || '') + '</td><td class="sum">' + (s.dem.KL || '') + '</td><td class="sum" style="text-align:right">' + money(s.tien) + '</td>'; }
function drawLogs(el, b) {
  var std = S.data.config.gio_vao_chuan, ids = {}; scoped(S.data.nhanVien).forEach(function (n) { ids[n.id] = 1; });
  var logs = b.logs.filter(function (l) { return ids[l.nv_id]; }).sort(function (a, c) { return (c.ngay + c.gio_vao).localeCompare(a.ngay + a.gio_vao); });
  var map = function (vt) { return vt ? '<a href="https://www.google.com/maps?q=' + encodeURIComponent(vt) + '" target="_blank" rel="noopener">' + ic('pin') + 'bản đồ</a>' : '<span class="muted small">—</span>'; };
  el.innerHTML = '<div class="toolbar"><button class="btn" id="xl">' + ic('download') + 'Xuất Excel</button><span class="small muted">' + logs.length + ' lượt · đi muộn: ' + logs.filter(function (l) { return std && l.gio_vao > std; }).length + '</span></div><div class="card tw"><table class="t cards"><thead><tr><th>Ngày</th><th>Nhân viên</th><th>Giờ vào</th><th>Vị trí vào</th><th>Giờ ra</th><th>Vị trí ra</th></tr></thead><tbody>' +
    (logs.map(function (l) { return '<tr><td class="first"><b>' + vd(l.ngay) + '</b></td><td data-l="Nhân viên"><a href="#/nv/' + l.nv_id + '">' + esc(nvName(l.nv_id)) + '</a></td><td data-l="Giờ vào">' + esc(l.gio_vao) + (std && l.gio_vao > std ? ' <span class="chip warn">muộn</span>' : '') + '</td><td data-l="Vị trí vào">' + map(l.vi_tri_vao) + '</td><td data-l="Giờ ra">' + (esc(l.gio_ra) || '<span class="chip bad">chưa ra</span>') + '</td><td data-l="Vị trí ra">' + map(l.vi_tri_ra) + '</td></tr>'; }).join('') || '<tr><td colspan="6" class="empty">Chưa có lượt chấm công trong tháng</td></tr>') + '</tbody></table></div>';
  $('#xl').onclick = function () { exportXlsx('Cham_cong_vao_ra_' + CC.thang, logs.map(function (l) { return { 'Ngày': vd(l.ngay), 'Mã NV': (S.data.M.nv[l.nv_id] || {}).ma_nv, 'Họ tên': nvName(l.nv_id), 'Giờ vào': l.gio_vao, 'Giờ ra': l.gio_ra, 'Đi muộn': std && l.gio_vao > std ? 'x' : '', 'Vị trí vào': l.vi_tri_vao, 'Vị trí ra': l.vi_tri_ra }; })); };
}

/* ================= NGHỈ PHÉP ================= */
var NP = { tab: 'cho', nam: null };
function leaveChip(t) { return '<span class="chip ' + ({ 'Chờ duyệt': 'warn', 'Đã duyệt': 'ok', 'Từ chối': 'bad', 'Đã hủy': '' }[t] || '') + '">' + esc(t) + '</span>'; }
function leaveTable(list, showName) {
  var ed = canEdit(), me = S.data.user.nv_id;
  return '<div class="card tw"><table class="t cards"><thead><tr>' + (showName ? '<th>Nhân viên</th>' : '') + '<th>Loại</th><th>Thời gian</th><th class="num">Số ngày</th><th>Lý do</th><th>Trạng thái</th><th></th></tr></thead><tbody>' +
    (list.map(function (p) {
      var acts = '';
      if (p.trang_thai === 'Chờ duyệt' && ed) acts += '<button class="btn sm ok" data-ap="' + p.id + '">Duyệt</button> <button class="btn sm bad" data-rj="' + p.id + '">Từ chối</button> ';
      if (p.trang_thai === 'Chờ duyệt' && (p.nv_id === me || ed)) acts += '<button class="btn sm ghost" data-cx="' + p.id + '">Hủy đơn</button>';
      if (p.trang_thai === 'Đã duyệt' && ed && p.tu_ngay >= S.data.today) acts += '<button class="btn sm ghost" data-rv="' + p.id + '">Thu hồi</button>';
      return '<tr>' + (showName ? '<td class="first"><a href="#/nv/' + p.nv_id + '"><b>' + esc(nvName(p.nv_id)) + '</b></a><div class="small muted">' + esc(cnName((S.data.M.nv[p.nv_id] || {}).chi_nhanh_id)) + '</div></td>' : '') +
        '<td data-l="Loại"' + (showName ? '' : ' class="first"') + '><b>' + esc(p.loai) + '</b></td><td data-l="Thời gian">' + vd(p.tu_ngay) + (p.den_ngay !== p.tu_ngay ? ' → ' + vd(p.den_ngay) : '') + (p.buoi && p.buoi !== 'Cả ngày' ? ' (' + esc(p.buoi) + ')' : '') + '</td><td data-l="Số ngày" class="num">' + p.so_ngay + '</td>' +
        '<td data-l="Lý do" class="small">' + esc(p.ly_do) + (p.ghi_chu_duyet ? '<div class="muted">HR: ' + esc(p.ghi_chu_duyet) + '</div>' : '') + '</td><td data-l="Trạng thái">' + leaveChip(p.trang_thai) + (p.nguoi_duyet ? '<div class="small muted">' + esc(p.nguoi_duyet) + '</div>' : '') + '</td><td>' + acts + '</td></tr>';
    }).join('') || '<tr><td colspan="7" class="empty">Không có đơn nào</td></tr>') + '</tbody></table></div>';
}
function bindLeaveTable(el) {
  var act = function (sel, fn) { $$(sel, el).forEach(function (b) { b.onclick = function () { fn(b.dataset[Object.keys(b.dataset)[0]]); }; }); };
  act('[data-ap]', function (id) { api('duyetDonNghi', { id: id, duyet: true }).then(function () { toast('Đã duyệt đơn', 'ok'); reload(); }); });
  act('[data-rj]', function (id) { modal('Từ chối đơn nghỉ', fld('Lý do từ chối', 'ghi_chu', '', 'textarea'), [{ t: 'Hủy' }, { t: 'Từ chối', c: 'pri', f: function (m) { return api('duyetDonNghi', { id: id, duyet: false, ghi_chu: formData(m).ghi_chu }).then(reload); } }]); });
  act('[data-cx]', function (id) { confirmBox('Hủy đơn nghỉ này?').then(function (y) { if (y) api('huyDonNghi', { id: id }).then(reload); }); });
  act('[data-rv]', function (id) { modal('Thu hồi đơn đã duyệt', fld('Lý do', 'ghi_chu', '', 'textarea'), [{ t: 'Hủy' }, { t: 'Thu hồi', c: 'pri', f: function (m) { return api('duyetDonNghi', { id: id, duyet: false, ghi_chu: formData(m).ghi_chu }).then(reload); } }]); });
}
function leaveForm(nvId) {
  var d = S.data, ed = canEdit(), people = scoped(d.nhanVien).filter(active);
  var body = '<form class="fg" id="lf2">' + (ed && !nvId ? fld('Nhân viên', 'nv_id', '', 'select', { w: 'w3', opts: opt(people, '', '— Chọn —', function (x) { return x.ho_ten + ' (' + x.ma_nv + ') – còn ' + (x._phep ? x._phep.con_lai : 0) + ' ngày phép'; }) }) : '') +
    fld('Loại nghỉ', 'loai', '', 'select', { opts: opt(d.loaiPhep, 'Phép năm') }) + fld('Từ ngày', 'tu_ngay', addDays(d.today, 1), 'date', { req: 1 }) + fld('Đến ngày', 'den_ngay', addDays(d.today, 1), 'date', { req: 1 }) +
    fld('Buổi (khi nghỉ 1 ngày)', 'buoi', '', 'select', { opts: opt(['Cả ngày', 'Sáng', 'Chiều'], 'Cả ngày') }) + fld('Lý do', 'ly_do', '', 'text', { w: 'w2' }) +
    (ed ? '<label class="small w3"><input type="checkbox" name="duyet_luon"> Duyệt luôn (HR tạo hộ)</label>' : '') + '</form><div class="hint" id="lfh"></div>';
  var m = modal('Tạo đơn xin nghỉ', body, [{ t: 'Hủy' }, { t: 'Gửi đơn', c: 'pri', f: function (m) { var v = formData($('#lf2', m)); if (nvId) v.nv_id = nvId; if (!v.nv_id && ed) { toast('Chọn nhân viên', 'bad'); return false; } v.duyet_luon = v.duyet_luon === '1'; return apiConfirm('taoDonNghi', v).then(function (r) { toast('Đã gửi đơn (' + r.so_ngay + ' ngày)' + (v.duyet_luon ? ' và duyệt' : ', chờ HR duyệt'), 'ok'); return reload(); }); } }]);
  var f = $('#lf2', m);
  var upd = function () { if (f.den_ngay.value < f.tu_ngay.value) f.den_ngay.value = f.tu_ngay.value; var id = nvId || (f.nv_id && f.nv_id.value), n = d.M.nv[id]; $('#lfh', m).textContent = n && n._phep ? 'Phép năm còn lại: ' + n._phep.con_lai + ' ngày (đang chờ duyệt ' + n._phep.cho_duyet + ')' : ''; };
  ['tu_ngay', 'den_ngay'].concat(f.nv_id ? ['nv_id'] : []).forEach(function (k) { f[k].addEventListener('change', upd); }); upd();
}
VIEWS['nghi-phep'] = function (v) {
  var d = S.data, me = d.user.nv_id, ed = canEdit(), mine = me && d.M.nv[me];
  var html = '<div class="ph"><h1>Nghỉ phép</h1><div class="acts">' + (ed ? cnFilterSelect() : '') + (mine || ed ? '<button class="btn pri" id="nl">' + ic('plus') + 'Tạo đơn nghỉ</button>' : '') + '</div></div>';
  if (mine) { var p = mine._phep; html += '<div class="kpis">' + kpi('Quỹ phép năm ' + p.nam + ' của tôi', p.quy, 'Thâm niên ' + yearsMonths(mine.ngay_vao_lam || mine.ngay_vao_nganh)) + kpi('Đã nghỉ', p.da_dung, 'ngày') + kpi('Đang chờ duyệt', p.cho_duyet, 'ngày') + kpi('Còn lại', p.con_lai, 'ngày', p.con_lai < 0 ? 'bad' : 'ok') + '</div>'; }
  if (role() === 'NHAN_VIEN' || role() === 'CHI_XEM' && !ed) {
    var own = d.nghiPhep.filter(function (x) { return role() === 'NHAN_VIEN' ? x.nv_id === me : true; }).sort(function (a, b) { return b.tu_ngay.localeCompare(a.tu_ngay); });
    v.innerHTML = html + '<h2 style="margin:6px 0 10px">' + (role() === 'NHAN_VIEN' ? 'Đơn của tôi' : 'Danh sách đơn') + '</h2>' + leaveTable(own, role() !== 'NHAN_VIEN');
  } else {
    var all = d.nghiPhep.filter(function (x) { var n = d.M.nv[x.nv_id]; return n && (!S.filterCN || n.chi_nhanh_id === S.filterCN); }).sort(function (a, b) { return b.tao_luc.localeCompare(a.tao_luc); });
    var cho = all.filter(function (x) { return x.trang_thai === 'Chờ duyệt'; });
    html += '<div class="tabs" style="margin-top:0">' + [['cho', 'Chờ duyệt (' + cho.length + ')'], ['all', 'Tất cả đơn'], ['quy', 'Quỹ phép năm']].map(function (t) { return '<a href="javascript:void 0" data-tab="' + t[0] + '" class="' + (NP.tab === t[0] ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div id="npc"></div>';
    v.innerHTML = html;
    var c = $('#npc');
    if (NP.tab === 'cho') c.innerHTML = leaveTable(cho, true);
    else if (NP.tab === 'all') c.innerHTML = leaveTable(all, true);
    else {
      var people = scoped(d.nhanVien).filter(active).sort(function (a, b) { return a._phep.con_lai - b._phep.con_lai; });
      c.innerHTML = '<div class="toolbar"><button class="btn" id="xq">' + ic('download') + 'Xuất Excel</button><span class="small muted">Quỹ phép = ' + d.config.phep_co_ban + ' ngày + ' + d.config.tham_nien_so_ngay + ' ngày mỗi ' + d.config.tham_nien_so_nam + ' năm làm việc, tính tỷ lệ theo tháng nếu vào/nghỉ trong năm.</span></div><div class="card tw"><table class="t cards"><thead><tr><th>Nhân viên</th><th>Ngày vào làm</th><th>Thâm niên</th><th class="num">Quỹ phép</th><th class="num">Đã nghỉ</th><th class="num">Chờ duyệt</th><th class="num">Còn lại</th></tr></thead><tbody>' +
        people.map(function (n) { var p = n._phep; return '<tr><td class="first"><a href="#/nv/' + n.id + '"><b>' + esc(n.ho_ten) + '</b></a> <span class="small muted">' + esc(n.ma_nv) + '</span></td><td data-l="Vào làm">' + vd(n.ngay_vao_lam || n.ngay_vao_nganh) + '</td><td data-l="Thâm niên">' + yearsMonths(n.ngay_vao_lam || n.ngay_vao_nganh) + '</td><td data-l="Quỹ" class="num">' + p.quy + '</td><td data-l="Đã nghỉ" class="num">' + p.da_dung + '</td><td data-l="Chờ duyệt" class="num">' + (p.cho_duyet || '') + '</td><td data-l="Còn lại" class="num"><b style="color:' + (p.con_lai < 0 ? 'var(--bad)' : 'inherit') + '">' + p.con_lai + '</b></td></tr>'; }).join('') + '</tbody></table></div>';
      $('#xq').onclick = function () { exportXlsx('Quy_phep_' + d.today.slice(0, 4), people.map(function (n) { var p = n._phep; return { 'Mã NV': n.ma_nv, 'Họ tên': n.ho_ten, 'Chi nhánh': cnName(n.chi_nhanh_id), 'Ngày vào làm': vd(n.ngay_vao_lam || n.ngay_vao_nganh), 'Quỹ phép': p.quy, 'Đã nghỉ': p.da_dung, 'Chờ duyệt': p.cho_duyet, 'Còn lại': p.con_lai }; })); };
    }
    $$('[data-tab]', v).forEach(function (a) { a.onclick = function () { NP.tab = a.dataset.tab; route(); }; });
    bindCN('fCN', function () { route(); });
  }
  if ($('#nl')) $('#nl').onclick = function () { leaveForm(ed ? null : me); };
  bindLeaveTable(v);
};

/* ================= KHEN THƯỞNG – KỶ LUẬT ================= */
var KT = { loai: '', nam: '' };
function ktklTable(list, showName) {
  var ed = canEdit();
  return '<div class="card tw"><table class="t cards"><thead><tr>' + (showName ? '<th>Nhân viên</th>' : '') + '<th>Loại</th><th>Hình thức</th><th>Số QĐ</th><th>Ngày QĐ</th><th>Nội dung</th><th class="num">Số tiền</th>' + (ed ? '<th></th>' : '') + '</tr></thead><tbody>' +
    (list.map(function (k) {
      return '<tr>' + (showName ? '<td class="first"><a href="#/nv/' + k.nv_id + '"><b>' + esc(nvName(k.nv_id)) + '</b></a></td>' : '') + '<td data-l="Loại"' + (showName ? '' : ' class="first"') + '><span class="chip ' + (k.loai === 'Kỷ luật' ? 'bad' : 'ok') + '">' + esc(k.loai) + '</span></td><td data-l="Hình thức"><b>' + esc(k.hinh_thuc) + '</b></td><td data-l="Số QĐ">' + esc(k.so_qd) + '</td><td data-l="Ngày QĐ">' + vd(k.ngay_qd) + '</td><td data-l="Nội dung" class="small">' + esc(k.noi_dung) + '</td><td data-l="Số tiền" class="num">' + money(k.so_tien) + '</td>' + (ed ? '<td><button class="btn sm" data-ke="' + k.id + '">Sửa</button> <button class="btn sm bad" data-kd="' + k.id + '">Xóa</button></td>' : '') + '</tr>';
    }).join('') || '<tr><td colspan="8" class="empty">Chưa có quyết định nào</td></tr>') + '</tbody></table></div>';
}
function bindKtkl(el) {
  $$('[data-ke]', el).forEach(function (b) { b.onclick = function () { ktklForm(S.data.ktkl.filter(function (x) { return x.id === b.dataset.ke; })[0]); }; });
  $$('[data-kd]', el).forEach(function (b) { b.onclick = function () { confirmBox('Xóa quyết định này?').then(function (y) { if (y) api('deleteKTKL', { id: b.dataset.kd }).then(reload); }); }; });
}
function ktklForm(k) {
  var d = S.data, people = scoped(d.nhanVien).filter(active);
  var body = '<form class="fg" id="kf">' + (k.id || k.nv_id ? '' : fld('Nhân viên', 'nv_id', '', 'select', { w: 'w3', req: 1, opts: opt(people, '', '— Chọn —', function (x) { return x.ho_ten + ' (' + x.ma_nv + ')'; }) })) +
    fld('Loại', 'loai', '', 'select', { opts: opt(['Khen thưởng', 'Kỷ luật'], k.loai || 'Khen thưởng') }) + fld('Hình thức', 'hinh_thuc', k.hinh_thuc, 'text', { req: 1, w: 'w2', attr: ' list="htl"' }) +
    '<datalist id="htl">' + ['Giấy khen', 'Bằng khen', 'Chiến sĩ thi đua', 'Lao động tiên tiến', 'Thưởng đột xuất', 'Khiển trách', 'Kéo dài thời hạn nâng lương', 'Cách chức', 'Sa thải'].map(function (x) { return '<option value="' + x + '">'; }).join('') + '</datalist>' +
    fld('Số quyết định', 'so_qd', k.so_qd) + fld('Ngày quyết định', 'ngay_qd', k.ngay_qd || d.today, 'date') + fld('Số tiền', 'so_tien', k.so_tien, 'number', { attr: ' min="0" step="1000"' }) + fld('Nội dung / lý do', 'noi_dung', k.noi_dung, 'textarea', { w: 'w3' }) + '</form>';
  modal(k.id ? 'Sửa quyết định' : 'Ghi nhận khen thưởng / kỷ luật', body, [{ t: 'Hủy' }, { t: 'Lưu', c: 'pri', f: function (m) { var v = formData($('#kf', m)); v.id = k.id; v.nv_id = v.nv_id || k.nv_id; return api('saveKTKL', { row: v }).then(function () { toast('Đã lưu', 'ok'); return reload(); }); } }]);
}
VIEWS.ktkl = function (v) {
  var d = S.data, years = {}; d.ktkl.forEach(function (k) { if (k.ngay_qd) years[k.ngay_qd.slice(0, 4)] = 1; });
  var list = d.ktkl.filter(function (k) { var n = d.M.nv[k.nv_id]; return n && (!S.filterCN || n.chi_nhanh_id === S.filterCN) && (!KT.loai || k.loai === KT.loai) && (!KT.nam || (k.ngay_qd || '').slice(0, 4) === KT.nam); }).sort(function (a, b) { return (b.ngay_qd || '').localeCompare(a.ngay_qd || ''); });
  v.innerHTML = '<div class="ph"><h1>Khen thưởng – Kỷ luật</h1><div class="acts">' + (canEdit() ? '<button class="btn pri" id="nk">' + ic('plus') + 'Ghi nhận</button>' : '') + '<button class="btn" id="xk">' + ic('download') + 'Excel</button></div></div>' +
    '<div class="toolbar">' + cnFilterSelect() + '<select id="kl">' + opt(['Khen thưởng', 'Kỷ luật'], KT.loai, 'Tất cả loại') + '</select><select id="kn">' + opt(Object.keys(years).sort().reverse(), KT.nam, 'Tất cả năm') + '</select></div>' +
    '<div class="kpis">' + kpi('Khen thưởng', list.filter(function (k) { return k.loai === 'Khen thưởng'; }).length, money(list.filter(function (k) { return k.loai === 'Khen thưởng'; }).reduce(function (s, k) { return s + (Number(k.so_tien) || 0); }, 0)) + ' đ', 'ok') + kpi('Kỷ luật', list.filter(function (k) { return k.loai === 'Kỷ luật'; }).length, '', list.some(function (k) { return k.loai === 'Kỷ luật'; }) ? 'bad' : '') + '</div>' + ktklTable(list, true);
  bindCN('fCN', function () { route(); });
  $('#kl').onchange = function (e) { KT.loai = e.target.value; route(); };
  $('#kn').onchange = function (e) { KT.nam = e.target.value; route(); };
  if ($('#nk')) $('#nk').onclick = function () { ktklForm({}); };
  $('#xk').onclick = function () { exportXlsx('Khen_thuong_ky_luat', list.map(function (k) { return { 'Mã NV': (d.M.nv[k.nv_id] || {}).ma_nv, 'Họ tên': nvName(k.nv_id), 'Loại': k.loai, 'Hình thức': k.hinh_thuc, 'Số QĐ': k.so_qd, 'Ngày QĐ': vd(k.ngay_qd), 'Nội dung': k.noi_dung, 'Số tiền': Number(k.so_tien) || '' }; })); };
  bindKtkl(v);
};
