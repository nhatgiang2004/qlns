/* ================= CẢNH BÁO ================= */
VIEWS['canh-bao'] = function (v) {
  var d = S.data, A = d.alerts, ed = canEdit();
  var inCN = function (x) { var n = x.nv || x; return !S.filterCN || n.chi_nhanh_id === S.filterCN; };
  var rowNV = function (x, extra, btn) {
    var n = x.nv;
    return '<div class="list-row">' + avatar(n) + '<div class="grow"><a href="#/nv/' + n.id + '"><b>' + esc(n.ho_ten) + '</b></a> <span class="small muted">' + esc(n.ma_nv) + '</span><div class="small muted">' + esc(cdName(n.chuc_danh_id)) + ' · ' + esc(cnName(n.chi_nhanh_id)) + '</div>' + (extra || '') + '</div>' + (ed && btn ? btn : '') + '</div>';
  };
  var leftChip = function (x) { return '<span class="chip ' + (x.left < 0 ? 'bad' : 'warn') + '">' + (x.left < 0 ? 'Quá hạn ' + (-x.left) + ' ngày' : x.left === 0 ? 'Hết hạn hôm nay' : 'Còn ' + x.left + ' ngày') + '</span> '; };
  var sec = function (title, list, render, emptyTxt, cls) {
    return '<div class="card" style="margin-bottom:14px"><div class="hd"><h2>' + title + '</h2><span class="chip ' + (list.length ? cls || 'warn' : 'ok') + '">' + list.length + '</span></div><div class="bd" style="padding-top:4px;padding-bottom:4px">' + (list.map(render).join('') || '<div class="empty" style="padding:16px">' + (emptyTxt || 'Không có') + '</div>') + '</div></div>';
  };
  var hdBtn = function (x, kind) { return '<button class="btn sm ok" data-q="' + kind + '" data-id="' + x.nv.id + '">' + (kind === 'chinhthuc' ? '' + ic('check') + 'Ký chính thức' : '' + ic('refresh') + 'Gia hạn') + '</button> <button class="btn sm" data-q="nghi" data-id="' + x.nv.id + '">Cho nghỉ</button>'; };
  v.innerHTML = '<div class="ph"><h1>Cảnh báo & nhắc việc</h1><div class="acts">' + cnFilterSelect() + '</div></div>' +
    '<div class="grid g2"><div>' +
    sec('' + ic('hourglass') + 'Thử việc đã hết / sắp hết', A.tvHet.concat(A.tvSap).filter(inCN), function (x) { return rowNV(x, '<div class="small">' + leftChip(x) + 'Hết thử việc ' + vd(x.nv.ngay_kt_hd) + '</div>', hdBtn(x, 'chinhthuc')); }, 'Không có ai sắp hết thử việc', 'bad') +
    sec('' + ic('file') + 'Hợp đồng đã hết hạn', A.hdHet.filter(inCN), function (x) { return rowNV(x, '<div class="small">' + leftChip(x) + esc(lhdName(x.nv.loai_hd_id)) + ' hết hạn ' + vd(x.nv.ngay_kt_hd) + '</div>', hdBtn(x, 'giahan')); }, 'Không có hợp đồng quá hạn', 'bad') +
    sec('' + ic('calendar') + 'Hợp đồng sắp hết hạn (' + d.config.canh_bao_hd_ngay + ' ngày)', A.hdSap.filter(inCN), function (x) { return rowNV(x, '<div class="small">' + leftChip(x) + esc(lhdName(x.nv.loai_hd_id)) + ' hết hạn ' + vd(x.nv.ngay_kt_hd) + '</div>', hdBtn(x, 'giahan')); }, 'Không có hợp đồng sắp hết hạn') +
    sec('' + ic('clock') + 'Thay đổi chờ đến ngày hiệu lực', A.pend.filter(function (l) { return inCN(d.M.nv[l.nv_id] || {}); }), function (l) { return rowNV({ nv: d.M.nv[l.nv_id] }, '<div class="small"><span class="chip pri">' + vd(l.ngay_hieu_luc) + '</span> ' + esc(l.loai) + ': ' + esc(l.moi) + '</div>'); }, 'Không có', 'pri') +
    '</div><div>' +
    sec('' + ic('users') + 'Vị trí thiếu người theo định biên', A.thieu.filter(function (r) { return !S.filterCN || r.r.chi_nhanh_id === S.filterCN; }), function (r) { return '<div class="list-row"><div class="grow"><b>' + esc(cdName(r.r.chuc_danh_id)) + '</b>' + (r.r.phong_ban_id ? ' · ' + esc(pbName(r.r.phong_ban_id)) : '') + '<div class="small muted">' + esc(cnName(r.r.chi_nhanh_id)) + ' · định biên ' + r.dinh + ', hiện có ' + r.thuc + '</div></div><span class="chip bad">Thiếu ' + r.thieu + '</span></div>'; }, 'Đủ người theo định biên' + (d.dinhBien.length ? '' : ' (chưa khai báo định biên)')) +
    sec('' + ic('copy') + 'Trùng SĐT / Email / CCCD', (d.trung || []), function (g) { return '<div class="list-row"><div class="grow"><b>' + esc(g.label) + ': ' + esc(g.value) + '</b><div class="small">' + g.items.map(function (i) { return '<a href="#/nv/' + i.id + '">' + esc(i.ho_ten) + ' (' + esc(i.ma_nv) + ')</a>'; }).join(', ') + '</div></div></div>'; }, 'Không phát hiện trùng lặp', 'bad') +
    sec('' + ic('wallet') + 'Lương ngoài khung chức danh', A.khung.filter(inCN), function (x) { return rowNV(x, '<div class="small">Lương ' + money(x.nv.luong) + ' · khung ' + money(x.cd.luong_min) + ' – ' + money(x.cd.luong_max) + '</div>'); }, 'Không có') +
    sec('' + ic('file-sign') + 'Hồ sơ thiếu thông tin', A.thieuTT.filter(inCN).slice(0, 60), function (x) { return rowNV(x, '<div class="small">Thiếu: ' + x.miss.join(', ') + '</div>'); }, 'Hồ sơ đầy đủ', 'warn') +
    '</div></div>';
  bindCN('fCN', function () { route(); });
  $$('[data-q]', v).forEach(function (b) { b.onclick = function () { NV_ACT[b.dataset.q](d.M.nv[b.dataset.id]); }; });
};

/* ================= SƠ ĐỒ TỔ CHỨC ================= */
var ORG = { mode: 'cap', zoom: 1 };
VIEWS['so-do'] = function (v) {
  var d = S.data;
  v.innerHTML = '<div class="ph"><h1>Sơ đồ tổ chức</h1><div class="acts">' + cnFilterSelect() +
    '<select id="om">' + opt([{ id: 'cap', ten: 'Theo cấp trên – cấp dưới' }, { id: 'dv', ten: 'Theo chi nhánh – phòng ban' }], ORG.mode) + '</select>' +
    '<button class="btn" id="zo">−</button><button class="btn" id="zi">' + ic('plus') + '</button><button class="btn" id="exo">' + ic('download') + 'Xuất danh sách</button></div></div>' +
    '<div class="small muted" style="margin-bottom:8px">Sơ đồ tự vẽ theo trường "Cấp trên trực tiếp" trong hồ sơ. Bấm vào một người để mở hồ sơ, bấm số ở góc để thu gọn/mở rộng.</div>' +
    '<div class="card"><div class="org" id="org"><div id="orgi" style="transform-origin:top left;display:inline-block;min-width:100%"></div></div></div>';
  var act = d.nhanVien.filter(active), byId = idx(act);
  var kids = {}; act.forEach(function (n) { var p = n.quan_ly_id && byId[n.quan_ly_id] ? n.quan_ly_id : ''; (kids[p] = kids[p] || []).push(n); });
  var capOf = function (n) { var c = d.M.cd[n.chuc_danh_id]; return c ? +c.cap || 9 : 9; };
  Object.keys(kids).forEach(function (k) { kids[k].sort(function (a, b) { return capOf(a) - capOf(b) || a.ho_ten.localeCompare(b.ho_ten, 'vi'); }); });
  var collapsed = ORG.collapsed = ORG.collapsed || {};
  var nodeHtml = function (n, top) {
    var c = kids[n.id] || [];
    return '<div class="node' + (top ? ' top' : '') + '" data-id="' + n.id + '"><div class="r">' + avatar(n) + '<div><div class="n">' + esc(n.ho_ten) + '</div><div class="c">' + esc(cdName(n.chuc_danh_id)) + '</div><div class="c">' + esc(cnName(n.chi_nhanh_id).replace(/^Bưu điện xã /, 'BĐ ')) + '</div></div></div>' + (c.length ? '<span class="cnt" data-t="' + n.id + '">' + (collapsed[n.id] ? '+' : '') + countAll(n.id) + '</span>' : '') + '</div>';
  };
  var countAll = function (id) { var s = 0; (kids[id] || []).forEach(function (k) { s += 1 + countAll(k.id); }); return s; };
  var tree = function (n, top) {
    var c = kids[n.id] || [];
    if (!c.length || collapsed[n.id]) return '<li>' + nodeHtml(n, top) + '</li>';
    var branch = c.filter(function (k) { return (kids[k.id] || []).length; }), leaves = c.filter(function (k) { return !(kids[k.id] || []).length; });
    var inner = branch.map(function (k) { return tree(k); }).join('');
    if (leaves.length) {
      if (leaves.length <= 3 && !branch.length) inner += leaves.map(function (k) { return '<li>' + nodeHtml(k) + '</li>'; }).join('');
      else inner += '<li><div class="leafbox"><div class="lb-h">' + leaves.length + ' nhân viên trực thuộc</div>' + leaves.map(function (k) { return '<div class="lb-i" data-id="' + k.id + '">' + avatar(k) + '<div><div class="small" style="font-weight:600">' + esc(k.ho_ten) + '</div><div class="small muted">' + esc(cdName(k.chuc_danh_id)) + '</div></div></div>'; }).join('') + '</div></li>';
    }
    return '<li>' + nodeHtml(n, top) + '<ul>' + inner + '</ul></li>';
  };
  var draw = function () {
    var html;
    if (ORG.mode === 'cap') {
      var roots = (kids[''] || []).filter(function (n) { return !S.filterCN || n.chi_nhanh_id === S.filterCN; });
      if (S.filterCN) { // gốc = người trong chi nhánh mà cấp trên nằm ngoài chi nhánh
        roots = act.filter(function (n) { return n.chi_nhanh_id === S.filterCN && (!byId[n.quan_ly_id] || byId[n.quan_ly_id].chi_nhanh_id !== S.filterCN); });
      }
      html = roots.length ? '<ul>' + roots.map(function (r) { return tree(r, true); }).join('') + '</ul>' : '<div class="empty">Chưa có dữ liệu</div>';
    } else {
      var cns = d.chiNhanh.filter(function (c) { return !S.filterCN || c.id === S.filterCN; });
      html = '<ul><li><div class="node top" style="cursor:default"><div class="n">' + esc(d.config.ten_don_vi) + '</div><div class="c">' + act.length + ' nhân sự</div></div><ul>' +
        cns.map(function (c) {
          var mem = act.filter(function (n) { return n.chi_nhanh_id === c.id; });
          var head = d.M.nv[c.truong_id];
          var pbs = {}; mem.forEach(function (n) { (pbs[n.phong_ban_id || ''] = pbs[n.phong_ban_id || ''] || []).push(n); });
          return '<li><div class="node" style="cursor:default"><div class="n">' + esc(c.ten) + '</div><div class="c">' + (head ? 'Phụ trách: ' + esc(head.ho_ten) + ' · ' : '') + mem.length + ' người</div></div>' +
            (Object.keys(pbs).length ? '<ul>' + Object.keys(pbs).map(function (p) { return '<li><div class="leafbox"><div class="lb-h">' + esc(pbName(p) || 'Chưa xếp phòng ban') + ' · ' + pbs[p].length + '</div>' + pbs[p].sort(function (a, b) { return capOf(a) - capOf(b); }).map(function (k) { return '<div class="lb-i" data-id="' + k.id + '">' + avatar(k) + '<div><div class="small" style="font-weight:600">' + esc(k.ho_ten) + '</div><div class="small muted">' + esc(cdName(k.chuc_danh_id)) + '</div></div></div>'; }).join('') + '</div></li>'; }).join('') + '</ul>' : '') + '</li>';
        }).join('') + '</ul></li></ul>';
    }
    $('#orgi').innerHTML = html; $('#orgi').style.transform = 'scale(' + ORG.zoom + ')';
    $$('#orgi [data-id]').forEach(function (e) { e.onclick = function (ev) { if (ev.target.dataset.t) return; go('nv/' + e.dataset.id); }; });
    $$('#orgi [data-t]').forEach(function (e) { e.onclick = function (ev) { ev.stopPropagation(); collapsed[e.dataset.t] = !collapsed[e.dataset.t]; draw(); }; });
  };
  $('#om').onchange = function (e) { ORG.mode = e.target.value; draw(); };
  $('#zi').onclick = function () { ORG.zoom = Math.min(1.5, ORG.zoom + .1); draw(); };
  $('#zo').onclick = function () { ORG.zoom = Math.max(.4, ORG.zoom - .1); draw(); };
  $('#exo').onclick = function () { exportXlsx('So_do_to_chuc', scoped(act).map(function (n) { return { 'Mã NV': n.ma_nv, 'Họ tên': n.ho_ten, 'Chức danh': cdName(n.chuc_danh_id), 'Chi nhánh': cnName(n.chi_nhanh_id), 'Phòng ban': pbName(n.phong_ban_id), 'Cấp trên trực tiếp': nvName(n.quan_ly_id), 'Số cấp dưới': countAll(n.id) }; })); };
  bindCN('fCN', draw);
  if (window.innerWidth < 860 && ORG.zoom === 1) ORG.zoom = .8;
  draw();
};

/* ================= ĐỊNH BIÊN & KHUNG LƯƠNG ================= */
VIEWS['dinh-bien'] = function (v) {
  var d = S.data, ed = canEdit(), rows = d.alerts.dinhBien.filter(function (r) { return !S.filterCN || r.r.chi_nhanh_id === S.filterCN; });
  var act = scoped(d.nhanVien.filter(active));
  var tong = rows.reduce(function (s, r) { return s + r.dinh; }, 0), thuc = rows.reduce(function (s, r) { return s + r.thuc; }, 0), thieu = rows.reduce(function (s, r) { return s + Math.max(0, r.thieu); }, 0);
  v.innerHTML = '<div class="ph"><h1>Định biên & khung lương</h1><div class="acts">' + cnFilterSelect() + (ed ? '<button class="btn pri" id="adb">' + ic('plus') + 'Thêm định biên</button>' : '') + '</div></div>' +
    '<div class="kpis">' + kpi('Tổng định biên', tong, rows.length + ' vị trí') + kpi('Đang có (theo định biên)', thuc, '') + kpi('Thiếu người', thieu, rows.filter(function (r) { return r.thieu > 0; }).length + ' vị trí', thieu ? 'warn' : 'ok') + kpi('Vượt định biên', rows.reduce(function (s, r) { return s + Math.max(0, -r.thieu); }, 0), '', '') + '</div>' +
    '<div class="card tw" style="margin-bottom:16px"><div class="hd"><h2>Định biên theo vị trí</h2></div><table class="t cards"><thead><tr><th>Chi nhánh</th><th>Phòng ban</th><th>Chức danh</th><th class="num">Định biên</th><th class="num">Hiện có</th><th>Mức đáp ứng</th><th>Tình trạng</th>' + (ed ? '<th></th>' : '') + '</tr></thead><tbody>' +
    (rows.map(function (r) {
      var pct = r.dinh ? Math.min(100, Math.round(r.thuc / r.dinh * 100)) : 100;
      return '<tr><td class="first"><b>' + esc(cnName(r.r.chi_nhanh_id)) + '</b></td><td data-l="Phòng ban">' + esc(pbName(r.r.phong_ban_id) || 'Tất cả') + '</td><td data-l="Chức danh">' + esc(cdName(r.r.chuc_danh_id)) + '</td><td data-l="Định biên" class="num">' + r.dinh + '</td><td data-l="Hiện có" class="num">' + r.thuc + '</td><td data-l="Đáp ứng" style="min-width:110px"><div class="bar"><i style="width:' + pct + '%;background:' + (r.thieu > 0 ? 'var(--warn)' : 'var(--ok)') + '"></i></div></td><td data-l="Tình trạng">' +
        (r.thieu > 0 ? '<span class="chip bad">Thiếu ' + r.thieu + '</span>' : r.thieu < 0 ? '<span class="chip warn">Vượt ' + (-r.thieu) + '</span>' : '<span class="chip ok">Đủ</span>') + '</td>' + (ed ? '<td><button class="btn sm" data-e="' + r.r.id + '">Sửa</button> <button class="btn sm bad" data-d="' + r.r.id + '">Xóa</button></td>' : '') + '</tr>';
    }).join('') || '<tr><td colspan="8" class="empty">Chưa khai báo định biên. Bấm "Thêm định biên" để đặt số lượng người cần cho từng vị trí.</td></tr>') + '</tbody></table></div>' +
    '<div class="card tw"><div class="hd"><h2>Khung lương theo chức danh</h2>' + (ed ? '<a class="btn sm" href="#/danh-muc/ChucDanh">Sửa khung lương</a>' : '') + '</div><table class="t cards"><thead><tr><th>Chức danh</th><th class="num">Số người</th><th class="num">Lương tối thiểu</th><th class="num">Lương tối đa</th><th class="num">Lương TB thực tế</th><th class="num">Ngoài khung</th></tr></thead><tbody>' +
    d.chucDanh.map(function (c) {
      var m = act.filter(function (n) { return n.chuc_danh_id === c.id; }), ls = m.map(function (n) { return Number(n.luong) || 0; }).filter(Boolean);
      var out = ls.filter(function (l) { return (Number(c.luong_min) && l < c.luong_min) || (Number(c.luong_max) && l > c.luong_max); }).length;
      return '<tr><td class="first"><b>' + esc(c.ten) + '</b></td><td data-l="Số người" class="num">' + m.length + '</td><td data-l="Tối thiểu" class="num">' + money(c.luong_min) + '</td><td data-l="Tối đa" class="num">' + money(c.luong_max) + '</td><td data-l="TB thực tế" class="num">' + (ls.length ? money(ls.reduce(function (s, x) { return s + x; }, 0) / ls.length) : '') + '</td><td data-l="Ngoài khung" class="num">' + (out ? '<span class="chip warn">' + out + '</span>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  bindCN('fCN', function () { route(); });
  var form = function (r) {
    r = r || { chi_nhanh_id: S.filterCN };
    modal(r.id ? 'Sửa định biên' : 'Thêm định biên', '<form class="fg" id="dbf">' + fld('Chi nhánh', 'chi_nhanh_id', '', 'select', { req: 1, opts: opt(d.chiNhanh, r.chi_nhanh_id, '— Chọn —') }) + fld('Phòng ban', 'phong_ban_id', '', 'select', { opts: opt(d.phongBan, r.phong_ban_id, 'Tất cả phòng ban') }) + fld('Chức danh', 'chuc_danh_id', '', 'select', { req: 1, opts: opt(d.chucDanh, r.chuc_danh_id, '— Chọn —') }) + fld('Số lượng định biên', 'so_luong', r.so_luong || 1, 'number', { attr: ' min="0"' }) + fld('Ghi chú', 'ghi_chu', r.ghi_chu, 'text', { w: 'w2' }) + '</form>',
      [{ t: 'Hủy' }, { t: 'Lưu', c: 'pri', f: function (m) { var o = formData($('#dbf', m)); o.id = r.id; return api('saveDanhMuc', { table: 'DinhBien', row: o }).then(reload); } }]);
  };
  if ($('#adb')) $('#adb').onclick = function () { form(); };
  $$('[data-e]', v).forEach(function (b) { b.onclick = function () { form(d.dinhBien.filter(function (x) { return x.id === b.dataset.e; })[0]); }; });
  $$('[data-d]', v).forEach(function (b) { b.onclick = function () { confirmBox('Xóa dòng định biên này?').then(function (y) { if (y) api('deleteDanhMuc', { table: 'DinhBien', id: b.dataset.d }).then(reload); }); }; });
};
