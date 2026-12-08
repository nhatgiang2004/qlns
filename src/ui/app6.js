/* ================= MẪU HỢP ĐỒNG: soạn mẫu, gán nhân viên, in ================= */
var MAU_FILES = ['nhan-vien-vhx-1.html', 'vhx-ghep-phat-xa.html', 'phat-xa-kiem-vhx-2.html'];
var TPL = {}; // bộ nhớ đệm nội dung mẫu: id → {ten, noi_dung, ...}
var FIELDS = [
  ['Nhân viên (Bên B)', [['xung_ho', 'Ông/Bà'], ['ho_ten', 'Họ tên'], ['HO_TEN', 'HỌ TÊN (in hoa)'], ['ma_nv', 'Mã NV'], ['ngay_sinh', 'Ngày sinh'], ['noi_sinh', 'Nơi sinh (nguyên quán)'], ['dia_chi', 'Địa chỉ thường trú'], ['cccd', 'Số CCCD'], ['ngay_cap', 'Ngày cấp CCCD'], ['noi_cap', 'Nơi cấp CCCD'], ['dien_thoai', 'Điện thoại'], ['email', 'Email'], ['dan_toc', 'Dân tộc'], ['trinh_do', 'Trình độ'], ['chuyen_nganh', 'Chuyên ngành'], ['mst', 'Mã số thuế'], ['bhxh', 'Số BHXH'], ['so_tk', 'Số tài khoản'], ['ngan_hang', 'Ngân hàng']]],
  ['Công việc', [['chuc_danh', 'Chức danh'], ['phong_ban', 'Phòng ban'], ['chi_nhanh', 'Chi nhánh'], ['diem_lam_viec', 'Điểm làm việc'], ['diem_bdvhx', 'Tên điểm BĐ-VHX'], ['dia_ban', 'Địa bàn (xã …)']]],
  ['Hợp đồng', [['so_hd', 'Số hợp đồng'], ['loai_hd', 'Loại hợp đồng'], ['thoi_han', 'Thời hạn (VD 12 tháng)'], ['ngay_bd_hd', 'Ngày bắt đầu'], ['ngay_kt_hd', 'Ngày kết thúc'], ['ngay_ky', 'Ngày ký (dd/mm/yyyy)'], ['ngay', 'Ngày ký – ngày'], ['thang', 'Ngày ký – tháng'], ['nam', 'Ngày ký – năm'], ['luong', 'Lương (số)'], ['luong_chu', 'Lương (bằng chữ)'], ['phu_cap', 'Phụ cấp']]],
  ['Đơn vị (Bên A – Cấu hình)', [['ten_don_vi', 'Tên đơn vị'], ['TEN_DON_VI', 'TÊN ĐƠN VỊ (in hoa)'], ['DON_VI_CAP_TREN', 'ĐƠN VỊ CẤP TRÊN'], ['dia_danh', 'Địa danh'], ['xung_ho_dai_dien', 'Ông/Bà đại diện'], ['dai_dien', 'Người đại diện'], ['DAI_DIEN', 'NGƯỜI ĐẠI DIỆN (in hoa)'], ['chuc_vu_dai_dien', 'Chức vụ đại diện'], ['so_tk_don_vi', 'Số tài khoản'], ['ngan_hang_don_vi', 'Ngân hàng'], ['dia_chi_don_vi', 'Địa chỉ'], ['dien_thoai_don_vi', 'Điện thoại'], ['fax_don_vi', 'Fax'], ['mst_don_vi', 'Mã số thuế']]]
];

/* ----- đọc số thành chữ ----- */
function docSo(n) {
  n = Math.round(Number(n) || 0); if (!n) return '';
  var cs = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  var ba = function (x, full) {
    var tr = Math.floor(x / 100), ch = Math.floor(x % 100 / 10), dv = x % 10, s = [];
    if (full || tr) s.push(cs[tr] + ' trăm');
    if (ch === 0 && dv && (full || tr)) s.push('lẻ');
    if (ch === 1) s.push('mười'); else if (ch > 1) s.push(cs[ch] + ' mươi');
    if (dv) s.push(dv === 1 && ch > 1 ? 'mốt' : dv === 5 && ch > 0 ? 'lăm' : dv === 4 && ch > 1 ? 'tư' : cs[dv]);
    return s.join(' ');
  };
  var units = ['', ' nghìn', ' triệu', ' tỷ'], parts = [], i = 0, first = true;
  var groups = []; while (n > 0) { groups.push(n % 1000); n = Math.floor(n / 1000); }
  for (i = groups.length - 1; i >= 0; i--) { if (groups[i]) parts.push(ba(groups[i], !first) + units[i % 4] + (i >= 4 ? ' tỷ' : '')); first = false; }
  var s = parts.join(' ').replace(/\s+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1) + ' đồng';
}

/* ----- dữ liệu điền vào mẫu ----- */
function hdData(n, o) {
  o = o || {}; var c = S.data.config, ky = o.ngay_ky || S.data.today, l = S.data.M.lhd[n.loai_hd_id];
  var xa = cnName(n.chi_nhanh_id).replace(/^Bưu điện xã\s*/i, '');
  var diem = String(n.diem_lam_viec || '').split(' - ').pop().trim() || xa;
  var bd = o.ngay_bd || n.ngay_bd_hd, kt = o.ngay_bd ? o.ngay_kt : n.ngay_kt_hd;
  return {
    ten_don_vi: c.ten_don_vi, don_vi_cap_tren: c.don_vi_cap_tren, dia_danh: c.dia_danh, xung_ho_dai_dien: c.xung_ho_dai_dien, dai_dien: c.dai_dien,
    chuc_vu_dai_dien: c.chuc_vu_dai_dien, so_tk_don_vi: c.so_tk_don_vi, ngan_hang_don_vi: c.ngan_hang_don_vi, dia_chi_don_vi: c.dia_chi_don_vi,
    dien_thoai_don_vi: c.dien_thoai_don_vi, fax_don_vi: c.fax_don_vi, mst_don_vi: c.mst_don_vi,
    ngay: ky.slice(8, 10), thang: ky.slice(5, 7), nam: ky.slice(0, 4), ngay_ky: vd(ky), so_hd: o.so_hd !== undefined ? o.so_hd : n.so_hd,
    xung_ho: n.gioi_tinh === 'Nữ' ? 'Bà' : n.gioi_tinh === 'Nam' ? 'Ông' : 'Ông (Bà)', ho_ten: n.ho_ten, ma_nv: n.ma_nv, ngay_sinh: vd(n.ngay_sinh), noi_sinh: n.nguyen_quan,
    dia_chi: n.dia_chi, cccd: n.cccd, ngay_cap: vd(n.ngay_cap), noi_cap: n.noi_cap, dien_thoai: n.dien_thoai, email: n.email, dan_toc: n.dan_toc,
    trinh_do: n.trinh_do, chuyen_nganh: n.chuyen_nganh, mst: n.mst, bhxh: n.bhxh, so_tk: n.so_tk, ngan_hang: n.ngan_hang,
    chuc_danh: cdName(n.chuc_danh_id), phong_ban: pbName(n.phong_ban_id), chi_nhanh: cnName(n.chi_nhanh_id), diem_lam_viec: n.diem_lam_viec, diem_bdvhx: diem, dia_ban: xa ? 'xã ' + xa : '',
    loai_hd: l ? l.ten : '', thoi_han: l ? (Number(l.so_thang) ? l.so_thang + ' tháng' : Number(l.so_ngay) ? l.so_ngay + ' ngày' : 'không xác định thời hạn') : '',
    ngay_bd_hd: vd(bd), ngay_kt_hd: kt ? vd(kt) : (bd ? 'khi một trong hai bên chấm dứt hợp đồng' : ''),
    luong: n.luong ? money(n.luong) : '', luong_chu: docSo(n.luong), phu_cap: n.phu_cap ? money(n.phu_cap) : ''
  };
}
function fillTpl(html, data) {
  return String(html || '').replace(/\{\{\s*([A-Za-z_]+)\s*\}\}/g, function (m, k) {
    var low = k.toLowerCase(), v = data[low];
    if (v === undefined || v === null || v === '') return '<span class="blank">……………………</span>';
    v = String(v); if (k !== low && k === k.toUpperCase()) v = v.toUpperCase();
    return esc(v);
  });
}
/** Mẫu áp dụng cho nhân viên: gán trực tiếp, nếu không thì gợi ý theo quy tắc của mẫu */
function mauForNV(n) {
  var list = S.data.mauHD || [];
  if (n.mau_hd_id && list.some(function (m) { return m.id === n.mau_hd_id; })) return { id: n.mau_hd_id, auto: false };
  var best = null, bs = 0;
  list.forEach(function (m) {
    var rules = [['chuc_danh_ids', n.chuc_danh_id, 3], ['phong_ban_ids', n.phong_ban_id, 2], ['loai_hd_ids', n.loai_hd_id, 1]], sc = 0, ok = true, any = false;
    rules.forEach(function (r) { var ids = String(m[r[0]] || '').split(',').filter(String); if (!ids.length) return; any = true; if (ids.indexOf(r[1]) >= 0) sc += r[2]; else ok = false; });
    if (any && ok && sc > bs) { bs = sc; best = m; }
  });
  return best ? { id: best.id, auto: true } : null;
}
function mauName(id) { var m = (S.data.mauHD || []).filter(function (x) { return x.id === id; })[0]; return m ? m.ten : ''; }
function loadTpl(ids) {
  ids = ids.filter(function (id) { return id && !TPL[id]; });
  if (!ids.length) return Promise.resolve();
  return api('getMauHD', { ids: ids }).then(function (r) { for (var k in r) TPL[k] = r[k]; });
}

/* ----- trang in & Word ----- */
var PAPER_CSS = "@page{size:A4;margin:2cm 1.5cm 2cm 2.5cm}" +
  ".hd-doc{font-family:'Times New Roman',Times,serif;font-size:13pt;line-height:1.35;color:#000}" +
  ".hd-doc p{margin:0 0 4pt}.hd-doc table{width:100%;border-collapse:collapse;margin:4pt 0}.hd-doc td{vertical-align:top;padding:1pt 4pt}" +
  ".hd-doc table.grid td{border:1px solid #000}.hd-doc td p{margin:0}.hd-doc .page-break{page-break-before:always;break-before:page;height:0}" +
  ".hd-doc .blank{color:inherit}";
function fullDoc(bodies, title) {
  return '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>' + esc(title || 'Hợp đồng') + '</title><style>' + PAPER_CSS + 'body{margin:0}</style></head><body>' +
    bodies.map(function (b, i) { return (i ? '<div class="page-break" style="page-break-before:always"></div>' : '') + '<div class="hd-doc">' + b + '</div>'; }).join('') + '</body></html>';
}
function printDocs(bodies, title) {
  var html = fullDoc(bodies, title);
  var f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(f);
  var w = f.contentWindow, d = w.document; d.open(); d.write(html); d.close();
  setTimeout(function () {
    try { w.focus(); w.print(); }
    catch (e) { var nw = window.open('', '_blank'); if (nw) { nw.document.write(html); nw.document.close(); nw.focus(); nw.print(); } else toast('Trình duyệt chặn cửa sổ in. Hãy dùng "Tải Word" rồi in từ Word.', 'bad'); }
    setTimeout(function () { f.remove(); }, 60000);
  }, 450);
}
function downloadWord(bodies, name) {
  var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8">' +
    '<style>@page WordSection1{size:21cm 29.7cm;margin:2cm 1.5cm 2cm 2.5cm}div.WordSection1{page:WordSection1}' + PAPER_CSS.replace('@page{size:A4;margin:2cm 1.5cm 2cm 2.5cm}', '') + ' body{font-family:"Times New Roman";font-size:13pt}</style></head><body><div class="WordSection1">' +
    bodies.map(function (b, i) { return (i ? '<br clear="all" style="page-break-before:always">' : '') + '<div class="hd-doc">' + b.replace(/<div class="page-break"><\/div>/g, '<br clear="all" style="page-break-before:always">') + '</div>'; }).join('') + '</div></body></html>';
  var blob = new Blob(['\ufeff', html], { type: 'application/msword' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = (name || 'Hop_dong').replace(/[\\/:*?"<>|]/g, '_') + '.doc';
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
function slugName(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w]+/g, '_'); }

/* ----- In hợp đồng cho 1 nhân viên ----- */
function printModal(n) {
  var d = S.data, list = d.mauHD || [];
  if (!list.length) return modal('Chưa có mẫu hợp đồng', '<p>Chưa có mẫu hợp đồng nào. ' + (isAdmin() ? 'Vào <a href="#/mau-hd">Mẫu hợp đồng</a> để thêm hoặc nạp mẫu có sẵn.' : 'Hãy nhờ Quản trị thêm mẫu hợp đồng.') + '</p>');
  var cur = mauForNV(n), l = d.M.lhd[n.loai_hd_id];
  var body = '<div class="prt"><div class="prt-side"><form id="pf2" class="grid" style="gap:12px">' +
    fld('Mẫu hợp đồng', 'mau', '', 'select', { opts: opt(list, cur ? cur.id : list[0].id) + '', hint: cur ? (cur.auto ? 'Gợi ý theo chức danh/phòng ban' : 'Mẫu đã gán cho nhân viên') : 'Nhân viên chưa được gán mẫu' }) +
    fld('Ngày ký', 'ngay_ky', d.today, 'date') + fld('Số hợp đồng', 'so_hd', n.so_hd, 'text') +
    fld('Hiệu lực từ ngày', 'ngay_bd', n.ngay_bd_hd || d.today, 'date') + fld('Đến hết ngày', 'ngay_kt', n.ngay_kt_hd, 'date', { hint: l ? 'Loại HĐ hiện tại: ' + esc(l.ten) : '' }) +
    (canEdit() ? '<label class="small"><input type="checkbox" name="gan" checked> Gán mẫu này cho nhân viên</label><label class="small"><input type="checkbox" name="ghi"> Ghi nhận là hợp đồng mới (ký lại) vào hồ sơ</label>' : '') +
    '<div class="hint">Có thể sửa trực tiếp nội dung bên phải trước khi in. Đổi lựa chọn bên trên sẽ tạo lại nội dung.</div></form></div>' +
    '<div class="prt-main"><div class="paper hd-doc" id="ppr" contenteditable="true"><div class="empty">Đang tải mẫu…</div></div></div></div>';
  var m = modal('In hợp đồng – ' + n.ho_ten, body, [{ t: 'Đóng' },
    { t: ic('download', 16) + 'Tải Word', f: function () { save(); downloadWord([$('#ppr', m).innerHTML], 'HD_' + n.ma_nv + '_' + slugName(n.ho_ten)); return false; } },
    { t: ic('file', 16) + 'In hợp đồng', c: 'pri', f: function () { save(); printDocs([$('#ppr', m).innerHTML], 'Hợp đồng ' + n.ho_ten); return false; } }], 'xl');
  var f = $('#pf2', m);
  var render = function () {
    var id = f.mau.value;
    loadTpl([id]).then(function () { $('#ppr', m).innerHTML = fillTpl(TPL[id].noi_dung, hdData(n, { ngay_ky: f.ngay_ky.value, so_hd: f.so_hd.value, ngay_bd: f.ngay_bd.value, ngay_kt: f.ngay_kt.value })); });
  };
  var saved = false;
  var save = function () { // gán mẫu / ghi nhận ký lại (chỉ 1 lần mỗi lần mở)
    if (saved || !canEdit()) return; saved = true;
    var v = formData(f);
    if (v.gan === '1' && n.mau_hd_id !== v.mau) api('ganMauHD', { mau_id: v.mau, nv_ids: [n.id] }).then(function () { n.mau_hd_id = v.mau; });
    if (v.ghi === '1' && n.loai_hd_id) api('kyHopDong', { nv_id: n.id, loai_hd_id: n.loai_hd_id, ngay_bd: v.ngay_bd, ngay_kt: v.ngay_kt, so_hd: v.so_hd, kieu: 'Ký lại hợp đồng' }).then(function () { toast('Đã ghi nhận ký lại hợp đồng', 'ok'); reload().catch(function () { }); });
  };
  ['mau', 'ngay_ky', 'so_hd', 'ngay_bd', 'ngay_kt'].forEach(function (k) { f[k].addEventListener('change', render); });
  f.ngay_bd.addEventListener('change', function () { if (l) { f.ngay_kt.value = contractEnd(l, f.ngay_bd.value); render(); } });
  render();
}

/* ----- In hàng loạt (ký lại hợp đồng theo mẫu) ----- */
function bulkPrintModal(mauId) {
  var d = S.data, people = scoped(d.nhanVien).filter(active).filter(function (n) { var r = mauForNV(n); return r && r.id === mauId; });
  if (!people.length) return modal('In hàng loạt', '<p>Chưa có nhân viên nào áp dụng mẫu <b>' + esc(mauName(mauId)) + '</b>. Bấm <b>Nhân viên áp dụng</b> để gán.</p>');
  var y = d.today.slice(0, 4);
  var body = '<form id="bf" class="fg">' + fld('Ngày ký', 'ngay_ky', d.today, 'date') +
    fld('Thời hạn', 'th', '', 'select', { opts: opt([{ id: 'cu', ten: 'Theo hợp đồng hiện tại của từng người' }, { id: 'chung', ten: 'Đặt chung cho tất cả' }], 'chung') }) + '<div></div>' +
    fld('Từ ngày', 'ngay_bd', y + '-01-01', 'date') + fld('Đến hết ngày', 'ngay_kt', y + '-12-31', 'date') + '<div></div>' +
    fld('Số hợp đồng', 'so', '', 'select', { opts: opt([{ id: 'cu', ten: 'Giữ số hiện tại' }, { id: 'moi', ten: 'Đánh số mới theo thứ tự' }], 'moi') }) + fld('Bắt đầu từ số', 'so_dau', 1, 'number', { attr: ' min="1"' }) + fld('Đuôi số HĐ', 'duoi', '/HĐ-BĐ', 'text', { hint: 'VD: 1/HĐ-BĐ, 2/HĐ-BĐ…' }) +
    (canEdit() ? '<label class="small w3"><input type="checkbox" name="ghi"> Ghi nhận là hợp đồng mới (ký lại) vào hồ sơ từng người</label>' : '') + '</form>' +
    '<div style="margin-top:14px"><div class="small muted" style="margin-bottom:6px">Chọn nhân viên (' + people.length + ')</div><div class="pick">' + people.map(function (n) { return '<label><input type="checkbox" value="' + n.id + '" checked> ' + esc(n.ho_ten) + ' <span class="muted small">· ' + esc(cdName(n.chuc_danh_id)) + ' · ' + esc(pbName(n.phong_ban_id)) + '</span></label>'; }).join('') + '</div></div>';
  var m = modal('In hàng loạt – ' + mauName(mauId), body, [{ t: 'Đóng' },
    { t: ic('download', 16) + 'Tải Word', f: function () { return go2(true); } },
    { t: ic('file', 16) + 'In tất cả', c: 'pri', f: function () { return go2(false); } }], 'lg');
  function go2(word) {
    var v = formData($('#bf', m)), ids = $$('.pick input', m).filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
    if (!ids.length) { toast('Chọn ít nhất 1 nhân viên', 'bad'); return false; }
    var no = Number(v.so_dau) || 1, items = [];
    var bodies = ids.map(function (id) {
      var n = d.M.nv[id], o = { ngay_ky: v.ngay_ky };
      if (v.th === 'chung') { o.ngay_bd = v.ngay_bd; o.ngay_kt = v.ngay_kt; }
      if (v.so === 'moi') o.so_hd = (no++) + (v.duoi || '');
      items.push({ nv_id: id, loai_hd_id: n.loai_hd_id, ngay_bd: o.ngay_bd || n.ngay_bd_hd, ngay_kt: o.ngay_bd ? o.ngay_kt : n.ngay_kt_hd, so_hd: o.so_hd || n.so_hd });
      return fillTpl(TPL[mauId].noi_dung, hdData(n, o));
    });
    if (word) downloadWord(bodies, 'HD_' + slugName(mauName(mauId)) + '_' + ids.length + '_nguoi'); else printDocs(bodies, mauName(mauId));
    if (v.ghi === '1') return api('kyHopDongNhieu', { items: items.filter(function (x) { return x.loai_hd_id && x.ngay_bd; }), kieu: 'Ký lại hợp đồng' }).then(function (r) { toast('Đã ghi nhận ký lại ' + r.count + ' hợp đồng', 'ok'); return reload(); });
    return false;
  }
  loadTpl([mauId]);
}

/* ----- Gán nhân viên cho mẫu ----- */
function assignModal(mauId) {
  var d = S.data, people = scoped(d.nhanVien).filter(active).sort(function (a, b) { return pbName(a.phong_ban_id).localeCompare(pbName(b.phong_ban_id), 'vi') || a.ho_ten.localeCompare(b.ho_ten, 'vi'); });
  var groups = {}; people.forEach(function (n) { var k = pbName(n.phong_ban_id) || 'Chưa xếp phòng ban'; (groups[k] = groups[k] || []).push(n); });
  var body = '<div class="toolbar" style="margin-bottom:8px"><input type="search" id="aq" placeholder="Tìm nhân viên…"><button type="button" class="btn sm" id="asg">Chọn theo gợi ý</button><button type="button" class="btn sm" id="anone">Bỏ chọn hết</button></div>' +
    '<div class="small muted" style="margin-bottom:8px">Đánh dấu nhân viên dùng mẫu <b>' + esc(mauName(mauId)) + '</b>. Người đang dùng mẫu khác sẽ được chuyển sang mẫu này.</div><div class="pick tall">' +
    Object.keys(groups).map(function (g) {
      return '<div class="pick-g">' + esc(g) + '</div>' + groups[g].map(function (n) {
        var r = mauForNV(n), other = n.mau_hd_id && n.mau_hd_id !== mauId ? mauName(n.mau_hd_id) : '';
        return '<label data-s="' + esc(norm(n.ho_ten + ' ' + n.ma_nv)) + '"><input type="checkbox" value="' + n.id + '"' + (n.mau_hd_id === mauId ? ' checked' : '') + (r && r.auto && r.id === mauId ? ' data-sug="1"' : '') + '> ' + esc(n.ho_ten) +
          ' <span class="muted small">· ' + esc(cdName(n.chuc_danh_id)) + '</span>' + (r && r.auto && r.id === mauId ? ' <span class="chip pri">gợi ý</span>' : '') + (other ? ' <span class="chip">đang dùng: ' + esc(other) + '</span>' : '') + '</label>';
      }).join('');
    }).join('') + '</div>';
  var m = modal('Nhân viên áp dụng mẫu', body, [{ t: 'Hủy' }, { t: 'Lưu', c: 'pri', f: function (m) {
    var ids = $$('.pick input', m).filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
    return api('ganMauHD', { mau_id: mauId, nv_ids: ids, thay_the: true }).then(function (r) { toast('Đã cập nhật ' + r.count + ' nhân viên', 'ok'); return reload(); });
  } }], 'lg');
  $('#aq', m).oninput = function (e) { var q = norm(e.target.value); $$('.pick label', m).forEach(function (l) { l.style.display = !q || l.dataset.s.indexOf(q) >= 0 ? '' : 'none'; }); };
  $('#asg', m).onclick = function () { $$('.pick input[data-sug]', m).forEach(function (x) { x.checked = true; }); };
  $('#anone', m).onclick = function () { $$('.pick input', m).forEach(function (x) { x.checked = false; }); };
}

/* ----- Trình soạn mẫu (Quản trị) ----- */
function loadScript(src) {
  return new Promise(function (res, rej) { if (document.querySelector('script[src="' + src + '"]')) return res(); var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Không tải được thư viện đọc Word (kiểm tra mạng)')); }; document.head.appendChild(s); });
}
/** Tự nhận diện chỗ trống "……" thường gặp trong mẫu Word → trường {{...}} (giống tools/docx_to_template.py) */
function autoFields(html) {
  var D = '[.…\\s]', box = document.createElement('div'); box.innerHTML = html;
  var PR = [[/^Mẫu\s*[-:].*/, null], [/^BƯU ĐIỆN TỈNH THANH HÓA$/, '{{DON_VI_CAP_TREN}}'], [new RegExp('^BƯU ĐIỆN( HUYỆN)?' + D + '*$'), '{{TEN_DON_VI}}'],
    [new RegExp('^Số\\s*:' + D + '*/HĐ-BĐ' + D + '*$'), 'Số: {{so_hd}}'], [new RegExp('^' + D + '*,\\s*ngày' + D + '*tháng' + D + '*năm' + D + '*$'), '<i>{{dia_danh}}, ngày {{ngay}} tháng {{thang}} năm {{nam}}</i>'],
    [/^Hôm nay, ngày.*chúng tôi gồm:\s*$/, 'Hôm nay, ngày {{ngay}} tháng {{thang}} năm {{nam}}, tại {{ten_don_vi}}, chúng tôi gồm:'],
    [new RegExp('^Bên A:\\s*Bưu [Đđ]iện' + D + '*$'), '<b>Bên A: {{ten_don_vi}}</b>'], [/^Đại diện là:.*$/, 'Đại diện là: {{xung_ho_dai_dien}} <b>{{dai_dien}}</b>'],
    [new RegExp('^Chức vụ:' + D + '*$'), 'Chức vụ: {{chuc_vu_dai_dien}}'], [/^Tài khoản số:.*Ngân hàng.*$/, 'Tài khoản số: {{so_tk_don_vi}}  Ngân hàng: {{ngan_hang_don_vi}}'],
    [new RegExp('^Địa chỉ:' + D + '*$'), 'Địa chỉ: {{dia_chi_don_vi}}'], [/^Điện thoại:.*Fax.*$/, 'Điện thoại: {{dien_thoai_don_vi}};  Fax: {{fax_don_vi}}'],
    [/^Bên B\s*:\s*Ông\s*\(Bà\).*$/, '<b>Bên B: {{xung_ho}} {{HO_TEN}}</b>'], [/^Sinh ngày:.*Tại:.*$/, 'Sinh ngày: {{ngay_sinh}};  Tại: {{noi_sinh}}'],
    [/^Địa chỉ thường trú\s*:.*$/, 'Địa chỉ thường trú: {{dia_chi}}'], [/^(CMND|CCCD|Số CCCD)\s*số?\s*:.*$/, 'Số CCCD: {{cccd}};  Cấp ngày: {{ngay_cap}};  Nơi cấp: {{noi_cap}}']];
  var IR = [[new RegExp('từ ngày' + D + '*/' + D + '*/\\s*20' + D + '*đến hết ngày' + D + '*/' + D + '*/\\s*20[.…]*'), 'từ ngày {{ngay_bd_hd}} đến hết ngày {{ngay_kt_hd}}'],
    [/\(Kèm theo hợp đồng số:.*?\)/, '(Kèm theo hợp đồng số: {{so_hd}} ngày {{ngay}} tháng {{thang}} năm {{nam}} của {{ten_don_vi}})'], [/BĐ-VHX\s*((\.\s*){4,}|[…]{3,}[.…]*)/, 'BĐ-VHX {{diem_bdvhx}} '], [/địa bàn\s*[.…]{4,}/, 'địa bàn {{dia_ban}}']];
  $$('p', box).forEach(function (p) {
    var t = p.textContent.trim(), done = false;
    PR.forEach(function (r) { if (!done && r[0].test(t)) { done = true; if (r[1] === null) p.remove(); else p.innerHTML = r[1]; } });
    if (done) return;
    var nt = t; IR.forEach(function (r) { nt = nt.replace(r[0], r[1]); });
    if (nt !== t) p.textContent = nt;
  });
  return box.innerHTML;
}
function editorModal(mau) {
  var d = S.data, isNew = !mau || !mau.id; mau = mau || {};
  var ids = function (k) { return String(mau[k] || '').split(',').filter(String); };
  var chk = function (name, list, sel) { return '<div class="pick short">' + list.map(function (x) { return '<label><input type="checkbox" name="' + name + '" value="' + x.id + '"' + (sel.indexOf(x.id) >= 0 ? ' checked' : '') + '> ' + esc(x.ten) + '</label>'; }).join('') + '</div>'; };
  var tools = [['bold', 'B', 'Đậm'], ['italic', 'I', 'Nghiêng'], ['underline', 'U', 'Gạch chân'], ['justifyLeft', '⇤', 'Căn trái'], ['justifyCenter', '≡', 'Căn giữa'], ['justifyRight', '⇥', 'Căn phải'], ['justifyFull', '☰', 'Căn đều'], ['insertUnorderedList', '•', 'Danh sách'], ['undo', '↶', 'Hoàn tác'], ['redo', '↷', 'Làm lại']];
  var body = '<div class="fg" id="ef">' + fld('Tên mẫu', 'ten', mau.ten, 'text', { req: 1, w: 'w2' }) + fld('Thứ tự', 'thu_tu', mau.thu_tu, 'number') + fld('Mô tả / dùng cho ai', 'mo_ta', mau.mo_ta, 'text', { w: 'w3' }) + '</div>' +
    '<details class="rules"><summary>' + ic('target', 16) + ' Gợi ý tự động: nhân viên nào phù hợp mẫu này</summary><div class="small muted" style="margin:6px 0 10px">Nhân viên chưa được gán mẫu sẽ tự gợi ý mẫu này nếu khớp TẤT CẢ các nhóm đã chọn (để trống nhóm nào là không xét nhóm đó).</div><div class="grid g3">' +
    '<div><b class="small">Chức danh</b>' + chk('cd', d.chucDanh, ids('chuc_danh_ids')) + '</div><div><b class="small">Phòng ban</b>' + chk('pb', d.phongBan, ids('phong_ban_ids')) + '</div><div><b class="small">Loại hợp đồng</b>' + chk('lh', d.loaiHopDong, ids('loai_hd_ids')) + '</div></div></details>' +
    '<div class="edbar">' + tools.map(function (t) { return '<button type="button" class="eb" data-cmd="' + t[0] + '" title="' + t[2] + '">' + t[1] + '</button>'; }).join('') +
    '<select id="efs" title="Cỡ chữ"><option value="">Cỡ chữ</option>' + [11, 12, 13, 14, 16, 20].map(function (z) { return '<option value="' + z + '">' + z + 'pt</option>'; }).join('') + '</select>' +
    '<select id="efld" title="Chèn trường tự điền"><option value="">＋ Chèn trường tự điền…</option>' + FIELDS.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (f) { return '<option value="' + f[0] + '">' + esc(f[1]) + ' {{' + f[0] + '}}</option>'; }).join('') + '</optgroup>'; }).join('') + '</select>' +
    '<button type="button" class="eb" id="epb" title="Ngắt trang">⤓ Ngắt trang</button><span style="flex:1"></span>' +
    '<label class="btn sm" title="Thay nội dung bằng tệp Word (.docx)">' + ic('upload', 15) + 'Từ tệp Word<input type="file" id="edocx" accept=".docx" hidden></label><button type="button" class="btn sm" id="esrc">HTML</button></div>' +
    '<div class="ed-wrap"><div class="paper hd-doc" id="eed" contenteditable="true"></div><textarea id="ehtml" class="hide" spellcheck="false"></textarea></div>' +
    '<div class="hint">Các trường dạng <code>{{ho_ten}}</code> sẽ tự điền khi in. Viết HOA tên trường (VD <code>{{HO_TEN}}</code>) để in chữ hoa. Chỗ không có dữ liệu sẽ in dấu chấm "……" để điền tay.</div>';
  var m = modal(isNew ? 'Thêm mẫu hợp đồng' : 'Sửa mẫu: ' + mau.ten, body, [{ t: 'Hủy' }, { t: ic('save', 16) + 'Lưu mẫu', c: 'pri', f: function (m) {
    var v = formData($('#ef', m)), src = $('#ehtml', m).classList.contains('hide') ? $('#eed', m).innerHTML : $('#ehtml', m).value;
    var pick = function (n) { return $$('input[name=' + n + ']', m).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }).join(','); };
    var row = { id: mau.id, ten: v.ten, mo_ta: v.mo_ta, thu_tu: v.thu_tu, chuc_danh_ids: pick('cd'), phong_ban_ids: pick('pb'), loai_hd_ids: pick('lh'), noi_dung: src };
    return api('saveMauHD', { row: row }).then(function (r) { delete TPL[r.id]; toast('Đã lưu mẫu', 'ok'); return reload(); });
  } }], 'xl');
  var ed = $('#eed', m), ta = $('#ehtml', m);
  ed.innerHTML = mau.noi_dung || '<p style="text-align:center"><b>HỢP ĐỒNG</b></p><p>Bên A: {{ten_don_vi}}</p><p>Bên B: {{xung_ho}} {{HO_TEN}}</p>';
  $$('[data-cmd]', m).forEach(function (b) { b.onmousedown = function (e) { e.preventDefault(); document.execCommand(b.dataset.cmd, false, null); }; });
  $('#efs', m).onchange = function (e) { var z = e.target.value; if (!z) return; document.execCommand('fontSize', false, '7'); $$('font[size="7"]', ed).forEach(function (f) { var s = document.createElement('span'); s.style.fontSize = z + 'pt'; s.innerHTML = f.innerHTML; f.replaceWith(s); }); e.target.value = ''; };
  var lastRange = null; ed.addEventListener('keyup', function () { var s = getSelection(); if (s.rangeCount) lastRange = s.getRangeAt(0); }); ed.addEventListener('mouseup', function () { var s = getSelection(); if (s.rangeCount) lastRange = s.getRangeAt(0); });
  $('#efld', m).onchange = function (e) { var k = e.target.value; if (!k) return; ed.focus(); if (lastRange) { var s = getSelection(); s.removeAllRanges(); s.addRange(lastRange); } document.execCommand('insertText', false, '{{' + k + '}}'); e.target.value = ''; };
  $('#epb', m).onmousedown = function (e) { e.preventDefault(); document.execCommand('insertHTML', false, '<div class="page-break"></div><p><br></p>'); };
  $('#esrc', m).onclick = function () { var src = ta.classList.contains('hide'); if (src) { ta.value = ed.innerHTML; } else { ed.innerHTML = ta.value; } ta.classList.toggle('hide', !src); ed.classList.toggle('hide', src); };
  $('#edocx', m).onchange = function (e) {
    var file = e.target.files[0]; if (!file) return;
    busy(true);
    loadScript('https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js').then(function () { return file.arrayBuffer(); })
      .then(function (buf) { return mammoth.convertToHtml({ arrayBuffer: buf }, { styleMap: ['b => b', 'i => i', 'u => u'] }); })
      .then(function (r) {
        busy(false);
        var h = autoFields(r.value.replace(/<table>/g, '<table class="grid">'));
        confirmBox('Thay toàn bộ nội dung mẫu bằng tệp "' + file.name + '"?\n(Đã tự nhận diện ' + (h.match(/\{\{/g) || []).length + ' chỗ trống thành trường tự điền. Căn lề có thể cần chỉnh lại bằng thanh công cụ.)', 'Thay nội dung').then(function (y) { if (y) { ed.innerHTML = h; ta.value = h; } });
        if (!$('[name=ten]', m).value) $('[name=ten]', m).value = file.name.replace(/\.docx$/i, '').replace(/_/g, ' ');
      }, function (err) { busy(false); toast(err.message || String(err), 'bad'); });
    e.target.value = '';
  };
}

/* ----- Nạp 3 mẫu có sẵn (từ GitHub Pages) ----- */
function loadDefaultTemplates() {
  var base = IN_GAS ? (window.HR_PAGES_URL || 'https://nhatgiang2004.github.io/qlns/web/') : '';
  var pbBy = function (re) { var x = S.data.phongBan.filter(function (p) { return re.test(p.ten); })[0]; return x ? x.id : ''; };
  var rules = { 'nhan-vien-vhx-1.html': pbBy(/^văn hóa xã$/i), 'vhx-ghep-phat-xa.html': pbBy(/kiêm phát xã/i), 'phat-xa-kiem-vhx-2.html': '' };
  busy(true);
  return Promise.all(MAU_FILES.map(function (f) { return fetch(base + 'mau-hd/' + f, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('Không tải được ' + f); return r.text(); }); }))
    .then(function (texts) {
      busy(false);
      var exist = (S.data.mauHD || []).map(function (m) { return m.ten; });
      var rows = texts.map(function (t, i) {
        var ten = (t.match(/<!-- ten: (.*?) -->/) || [])[1] || MAU_FILES[i], mo = (t.match(/<!-- mo_ta: (.*?) -->/) || [])[1] || '';
        return { ten: ten, mo_ta: mo, thu_tu: i + 1, phong_ban_ids: rules[MAU_FILES[i]] || '', noi_dung: t.replace(/<!--[\s\S]*?-->\n?/g, '') };
      }).filter(function (r) { return exist.indexOf(r.ten) < 0; });
      if (!rows.length) { toast('Các mẫu có sẵn đã được nạp trước đó', 'ok'); return; }
      return rows.reduce(function (p, r) { return p.then(function () { return api('saveMauHD', { row: r }); }); }, Promise.resolve())
        .then(function () { toast('Đã nạp ' + rows.length + ' mẫu hợp đồng', 'ok'); return reload(); });
    }, function (e) { busy(false); toast(e.message + ' (kiểm tra mạng)', 'bad'); });
}

/* ----- Trang Mẫu hợp đồng ----- */
VIEWS['mau-hd'] = function (v) {
  var d = S.data, list = (d.mauHD || []).slice().sort(function (a, b) { return (Number(a.thu_tu) || 99) - (Number(b.thu_tu) || 99) || a.ten.localeCompare(b.ten, 'vi'); });
  var people = scoped(d.nhanVien).filter(active), stat = {}, none = [];
  people.forEach(function (n) { var r = mauForNV(n); if (!r) { none.push(n); return; } var s = stat[r.id] = stat[r.id] || { gan: 0, goiy: 0 }; if (r.auto) s.goiy++; else s.gan++; });
  var cfgMiss = ['dai_dien', 'chuc_vu_dai_dien', 'dia_chi_don_vi'].filter(function (k) { return !d.config[k]; });
  v.innerHTML = '<div class="ph"><h1>Mẫu hợp đồng</h1><div class="acts">' + (isAdmin() ? '<button class="btn" id="mdef">' + ic('download') + 'Nạp mẫu có sẵn</button><button class="btn pri" id="madd">' + ic('plus') + 'Thêm mẫu</button>' : '') + '</div></div>' +
    (cfgMiss.length ? '<div class="alert">' + ic('alert') + '<span>Chưa khai báo thông tin Bên A (' + cfgMiss.map(function (k) { return d.configMeta[k][1].replace('Hợp đồng – Bên A: ', ''); }).join(', ') + ') nên các chỗ này sẽ in dấu chấm. ' + (isAdmin() ? '<a href="#/cau-hinh">Khai báo trong Cấu hình</a>.' : '') + '</span></div>' : '') +
    (list.length ? '<div class="grid g3 mau-list">' + list.map(function (m) {
      var s = stat[m.id] || { gan: 0, goiy: 0 };
      var rule = [['chuc_danh_ids', cdName], ['phong_ban_ids', pbName], ['loai_hd_ids', lhdName]].map(function (r) { return String(m[r[0]] || '').split(',').filter(String).map(r[1]).join(', '); }).filter(String).join(' · ');
      return '<div class="card mau-card"><div class="bd"><div class="mau-ic">' + ic('file-sign', 22) + '</div><h2>' + esc(m.ten) + '</h2><p class="small muted">' + esc(m.mo_ta || '') + '</p>' +
        '<div class="mau-st"><span><b>' + s.gan + '</b> đã gán</span><span><b>' + s.goiy + '</b> gợi ý</span><span>' + Math.round((m.kich_thuoc || 0) / 1024) + ' KB</span></div>' +
        (rule ? '<div class="small" style="margin-top:6px">' + ic('target', 14) + ' Gợi ý cho: ' + esc(rule) + '</div>' : '') +
        '<div class="mau-act"><button class="btn sm" data-as="' + m.id + '">' + ic('users', 15) + 'Nhân viên áp dụng</button><button class="btn sm" data-bp="' + m.id + '">' + ic('file', 15) + 'In hàng loạt</button>' +
        (isAdmin() ? '<button class="btn sm" data-ed="' + m.id + '">' + ic('edit', 15) + 'Sửa mẫu</button><button class="btn sm" data-cp="' + m.id + '">' + ic('copy', 15) + 'Nhân bản</button><button class="btn sm bad" data-dl="' + m.id + '">' + ic('trash', 15) + '</button>' : '') + '</div></div></div>';
    }).join('') + '</div>' : '<div class="card"><div class="empty">Chưa có mẫu hợp đồng nào.' + (isAdmin() ? '<br><br>Bấm <b>Nạp mẫu có sẵn</b> để thêm 3 mẫu hợp đồng BĐ-VHX năm 2026, hoặc <b>Thêm mẫu</b> để soạn / tải lên từ Word.' : '') + '</div></div>') +
    (list.length && none.length ? '<div class="card" style="margin-top:16px"><div class="hd"><h2>' + ic('alert') + ' Nhân viên chưa có mẫu hợp đồng</h2><span class="chip warn">' + none.length + '</span></div><div class="bd small">' + none.map(function (n) { return '<a href="#/nv/' + n.id + '">' + esc(n.ho_ten) + '</a> <span class="muted">(' + esc(pbName(n.phong_ban_id) || cdName(n.chuc_danh_id)) + ')</span>'; }).join(', ') + '</div></div>' : '');
  var get = function (id) { return loadTpl([id]).then(function () { return TPL[id]; }); };
  if ($('#madd')) $('#madd').onclick = function () { editorModal(null); };
  if ($('#mdef')) $('#mdef').onclick = loadDefaultTemplates;
  $$('[data-as]', v).forEach(function (b) { b.onclick = function () { assignModal(b.dataset.as); }; });
  $$('[data-bp]', v).forEach(function (b) { b.onclick = function () { bulkPrintModal(b.dataset.bp); }; });
  $$('[data-ed]', v).forEach(function (b) { b.onclick = function () { get(b.dataset.ed).then(function (t) { editorModal(t); }); }; });
  $$('[data-cp]', v).forEach(function (b) { b.onclick = function () { get(b.dataset.cp).then(function (t) { var c = {}; for (var k in t) c[k] = t[k]; delete c.id; c.ten = t.ten + ' (bản sao)'; editorModal(c); }); }; });
  $$('[data-dl]', v).forEach(function (b) { b.onclick = function () { confirmBox('Xóa mẫu "' + mauName(b.dataset.dl) + '"? Nhân viên đang gán mẫu này sẽ trở về chưa gán.', 'Xóa mẫu').then(function (y) { if (y) api('deleteMauHD', { id: b.dataset.dl }).then(function () { delete TPL[b.dataset.dl]; reload(); }); }); }; });
};
