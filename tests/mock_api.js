// Máy chủ API giả (giống doPost của Apps Script) để kiểm thử bản web: node tests/mock_api.js 9100
const http = require('http'); const HR = require('../src/Core.js'); const env = require('./memenv')();
HR.seedDefaults(env, 'admin123'); env.db.update('TaiKhoan', 'admin', { phai_doi_mk: '' });
const tok = HR.handle(env, null, 'login', { username: 'admin', password: 'admin123' }).data.token;
const cn = HR.handle(env, tok, 'saveDanhMuc', { table: 'ChiNhanh', row: { ten: 'Bưu điện xã Thiệu Hóa' } }).data.id;
for (let i = 0; i < 6; i++) HR.handle(env, tok, 'saveNhanVien', { nv: { ho_ten: 'Nhân Viên ' + i, gioi_tinh: i % 2 ? 'Nữ' : 'Nam', ngay_sinh: '1990-0' + (i + 1) + '-10', chi_nhanh_id: cn, loai_hd_id: 'LHD2', ngay_bd_hd: '2026-01-0' + (i + 1), luong: 6000000 } });
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') { res.writeHead(400); return res.end('preflight not allowed'); } // Apps Script không hỗ trợ preflight
  let b = ''; req.on('data', d => b += d); req.on('end', () => {
    if (req.method !== 'POST') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(HR.handle(env, null, 'publicInfo', {}))); }
    if (!/^text\/plain/.test(req.headers['content-type'] || '')) { res.writeHead(415); return res.end('bad ct'); }
    const o = JSON.parse(b || '{}'); const r = HR.handle(env, o.token, o.action, o.payload);
    res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(r));
  });
}).listen(+process.argv[2] || 9100, () => console.log('mock api ready'));
