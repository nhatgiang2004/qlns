const HR=require('../src/Core.js');const env=require('./memenv')();
const call=(tok,a,p)=>{const r=HR.handle(env,tok,a,p);if(!r.ok)console.log('ERR',a,r.error);return r.data};
HR.seedDefaults(env,'admin123');
let r=HR.handle(env,null,'login',{username:'admin',password:'admin123'});const tok=r.data.token;
console.log('must change',r.data.user.phai_doi_mk, HR.handle(env,tok,'saveDanhMuc',{table:'ChiNhanh',row:{ten:'X'}}).error);
call(tok,'changePassword',{old:'admin123',new:'newpass1'});
const cn=call(tok,'saveDanhMuc',{table:'ChiNhanh',row:{ten:'BĐ xã Thiệu Hóa'}}).id;
const pb=call(tok,'saveDanhMuc',{table:'PhongBan',row:{ten:'Tổ BC trung tâm'}}).id;
const cd=call(tok,'saveDanhMuc',{table:'ChucDanh',row:{ten:'Giao dịch viên',cap:5,luong_min:5000000,luong_max:9000000}}).id;
let a=call(tok,'saveNhanVien',{nv:{ho_ten:'Nguyễn Văn A',gioi_tinh:'Nam',ngay_sinh:'10/01/1990',dien_thoai:'912345678',cccd:'38090001234',chi_nhanh_id:cn,phong_ban_id:cd,chuc_danh_id:cd,loai_hd_id:'LHD1',ngay_bd_hd:'2026-10-01',luong:6000000}});
console.log(a, env.T.NhanVien[0].trang_thai, env.T.NhanVien[0].ngay_kt_hd, env.T.NhanVien[0].dien_thoai, env.T.NhanVien[0].cccd);
let b=call(tok,'saveNhanVien',{nv:{ho_ten:'Trần B',dien_thoai:'0912345678',chi_nhanh_id:cn}});console.log('dup',JSON.stringify(b).slice(0,200));
b=call(tok,'saveNhanVien',{nv:{ho_ten:'Trần B',dien_thoai:'0912345678',chi_nhanh_id:cn},force:true});
console.log(HR.handle(env,tok,'saveNhanVien',{nv:{ho_ten:'C',cccd:'038090001234',chi_nhanh_id:cn}}).error);
// ký chính thức
console.log(call(tok,'kyHopDong',{nv_id:a.id,loai_hd_id:'LHD2',ngay_bd:'2026-11-30',kieu:'Ký chính thức',luong:7000000}));
const nv=env.T.NhanVien[0];console.log(nv.trang_thai,nv.ngay_kt_hd,nv.luong,env.T.HopDong.map(h=>h.trang_thai));
console.log(call(tok,'dieuChinhLuong',{nv_id:a.id,luong:9500000,ngay_hieu_luc:'2026-12-01'}));
console.log(call(tok,'dieuChinhLuong',{nv_id:a.id,luong:9500000,ngay_hieu_luc:'2026-12-01',force:true}), nv.luong);
console.log(call(tok,'dieuChuyen',{nv_id:a.id,phong_ban_id:pb,ngay_hieu_luc:'2026-11-01',so_qd:'12/QĐ'}), nv.phong_ban_id===pb);
// phép
call(tok,'saveNhanVien',{nv:{id:a.id,ngay_vao_lam:'2015-03-01'}});
let boot=call(tok,'bootstrap',{});console.log('phep',boot.nhanVien.find(x=>x.id===a.id)._phep);
console.log(call(tok,'taoDonNghi',{nv_id:a.id,loai:'Phép năm',tu_ngay:'2026-11-20',den_ngay:'2026-11-23'}));
console.log(HR.handle(env,tok,'taoDonNghi',{nv_id:a.id,loai:'Phép năm',tu_ngay:'2026-11-23',den_ngay:'2026-11-23'}).error);
call(tok,'duyetDonNghi',{id:env.T.NghiPhep[0].id,duyet:true});
// tài khoản NV + chấm công
console.log(call(tok,'taoTaiKhoanNV',{}));
let r2=HR.handle(env,null,'login',{username:'nv0001',password:'10011990'});console.log('nv login',r2.ok);
const t2=r2.data.token;call(t2,'changePassword',{old:'10011990',new:'abcdef'});
console.log(call(t2,'chamCong',{kieu:'vao',lat:19.9,lng:105.7}).row.gio_vao, call(t2,'chamCong',{kieu:'ra'}).ok);
console.log(HR.handle(env,t2,'saveNhanVien',{nv:{ho_ten:'x'}}).error);
console.log(call(tok,'taoBangCong',{thang:'2026-11'}));
let bc=call(tok,'bangCong',{thang:'2026-11'});console.log(bc.cong_chuan, JSON.stringify(bc.rows[0].ngay), bc.rows[0].tong);
console.log(call(tok,'nghiViec',{nv_id:b.id,ngay_nghi:'2026-11-15',ly_do_nghi:'Chuyển công tác',loai_nghi:'Tự nguyện'}));
console.log(call(tok,'nhanLai',{nv_id:b.id,ngay:'2026-11-18',loai_hd_id:'LHD1'}), env.T.NhanVien[1].trang_thai);
// import
let v=call(tok,'validateImport',{rows:[{ho_ten:'Lê C',gioi_tinh:'nữ',ngay_sinh:'31/02/1990',chi_nhanh:'BĐ xã Thiệu Hóa'},{ho_ten:'Lê D',dien_thoai:'0912345678',chi_nhanh:'xx'},{ho_ten:'Lê E',chi_nhanh:'bđ xã thiệu hóa',chuc_danh:'Bưu tá'}],opts:{tao_danh_muc:true}});
console.log(JSON.stringify(v.map(x=>[x.row,x.errors,x.warnings])));
console.log(JSON.stringify(call(tok,'importNhanVien',{rows:[{ho_ten:'Lê E',chi_nhanh:'bđ xã thiệu hóa',chuc_danh:'Bưu tá',loai_hd:'thử việc',ngay_bd_hd:'01/11/2026'}],opts:{tao_danh_muc:true}})));
console.log(env.T.NhanVien.map(n=>[n.ma_nv,n.ho_ten,n.trang_thai,n.ngay_kt_hd].join('|')));
console.log(env.T.LichSu.map(l=>l.loai+':'+l.noi_dung+' ['+l.trang_thai+']').join('\n'));
console.log(HR.contractEnd({so_thang:1},'2026-01-31'), HR.leaveQuota({phep_co_ban:'12',tham_nien_so_nam:'5',tham_nien_so_ngay:'1'},{ngay_vao_lam:'2026-07-01'},2026,{},'2026-11-19'));
// --- sửa thông tin HĐ ngay trong hồ sơ (dữ liệu cũ chưa có HĐ)
{
  const id = env.T.NhanVien.find(n => n.ho_ten === 'Lê E').id;
  const r = call(tok, 'saveNhanVien', { nv: { id, loai_hd_id: 'LHD2', ngay_bd_hd: '2026-03-01', luong: 7000000 } });
  const n = env.db.get('NhanVien', id), hds = env.T.HopDong.filter(h => h.nv_id === id);
  console.log('EDIT-HD', r.nv.loai_hd_id, n.trang_thai, n.ngay_kt_hd, hds.map(h => [h.loai_hd_id, h.ngay_bd, h.ngay_kt, h.luong, h.trang_thai].join('|')).join(' ; '));
  if (n.ngay_kt_hd !== '2027-02-28' || n.trang_thai !== 'Đang làm việc' || !hds.some(h => h.trang_thai === 'Hiệu lực' && h.loai_hd_id === 'LHD2' && h.luong === 7000000)) { console.error('FAIL edit-hd'); process.exit(1); }
}
// --- lịch sử ghi đúng giá trị cũ → mới
{
  const ls = env.T.LichSu.filter(l => l.loai === 'Cập nhật công tác').pop();
  const kh = env.T.LichSu.filter(l => l.loai === 'Ký chính thức').pop();
  const nvL = env.T.LichSu.filter(l => l.loai === 'Nghỉ việc').pop();
  console.log('HIST', '|', ls.cu, '=>', ls.moi, '|', kh.cu, '=>', kh.moi, '|', nvL.cu);
  if (ls.cu === ls.moi || kh.cu === kh.moi || nvL.cu === 'Nghỉ việc') { console.error('FAIL history'); process.exit(1); }
}
