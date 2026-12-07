# QLNS – App quản lý nhân sự

Ứng dụng quản lý nhân sự chạy trên **Google Sheets + Apps Script** (máy chủ, lưu dữ liệu) và **GitHub Pages** (giao diện, cài được lên điện thoại).

- 🌐 App: **https://nhatgiang2004.github.io/qlns/**
- 🧪 Bản demo (dữ liệu hư cấu, không cần máy chủ): **https://nhatgiang2004.github.io/qlns/web/demo.html**
- 📘 Hướng dẫn cài đặt & sử dụng: [HUONG_DAN.md](HUONG_DAN.md) · Nhật ký thay đổi: [CHANGELOG.md](CHANGELOG.md)

## Tính năng
Hồ sơ nhân viên đầy đủ · nhiều chi nhánh/phòng ban/chức danh · sơ đồ tổ chức tự vẽ · định biên & khung lương · tự tính hạn hợp đồng · cảnh báo hết hạn HĐ/thử việc · ký chính thức/gia hạn một bước · điều chuyển & điều chỉnh lương có ngày hiệu lực · lịch sử công tác tự ghi · nghỉ việc/nhận lại · tài liệu & ảnh lên Drive · đơn nghỉ phép duyệt trực tuyến · quỹ phép theo thâm niên · khen thưởng/kỷ luật · **chấm công GPS & bảng công tháng** · nhập Excel có kiểm tra lỗi · cảnh báo trùng SĐT/email/CCCD · tổng quan KPI & báo cáo · phân quyền theo chi nhánh · **bố cục màu tùy chỉnh (sáng/tối)** · **cài app lên điện thoại (PWA)** · **báo phiên bản mới**.

## Cấu trúc
| Thư mục | Nội dung |
|---|---|
| `src/` | Mã nguồn: `Core.js` (nghiệp vụ dùng chung), `Server.gs`, `ui/` (giao diện), `demo.js`, `sw.js` |
| `web/` | **Bản build** cho GitHub Pages (tự triển khai qua Actions). `web/config.js` chứa link máy chủ |
| `apps-script/` | **Bản build** để dán/đẩy lên Google Apps Script |
| `tools/` | Tạo biểu tượng app |
| `tests/` | Kiểm thử nghiệp vụ & giao diện |

## Sửa code
```bash
python3 build.py "Mô tả thay đổi"   # sinh web/ + apps-script/, tăng phiên bản, ghi CHANGELOG
node tests/t1.js                     # kiểm thử nghiệp vụ
git add -A && git commit -m "..." && git push   # Pages + Apps Script tự triển khai
```
