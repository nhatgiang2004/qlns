# Hướng dẫn cho Claude khi làm việc trên repo này

App quản lý nhân sự (tiếng Việt). Người dùng muốn **mọi thay đổi code được tự động đẩy lên GitHub và chạy luôn**.

## Quy trình bắt buộc sau mỗi lần sửa code
1. Chỉ sửa mã nguồn trong `src/` (không sửa tay `web/index.html`, `web/demo.html`, `apps-script/*` — đó là bản build).
2. Build: `python3 build.py "Ghi chú thay đổi ngắn, tiếng Việt"` (mỗi ý một tham số; hiện trong thông báo "Có phiên bản mới" và CHANGELOG.md).
3. Kiểm thử: `node tests/t1.js` (nghiệp vụ). Nếu sửa giao diện và có Chrome/Playwright: `python3 tests/web_test.py`, `python3 tests/ui2.py`.
4. Commit & push lên `main`: `git add -A && git commit -m "<mô tả>" && git push origin main`.
   - GitHub Actions tự triển khai `web/` lên GitHub Pages và (nếu đã có secret) `apps-script/` lên Apps Script.
5. Báo người dùng: đã đẩy phiên bản nào, thay đổi gì; nếu đổi `src/Core.js` hoặc `src/Server.gs` mà chưa cấu hình secret clasp, nhắc họ cập nhật Apps Script + tạo phiên bản triển khai mới.

## Lưu ý kỹ thuật
- `web/config.js` chứa link máy chủ của người dùng — **không ghi đè** (build.py chỉ tạo khi chưa có).
- Không đưa dữ liệu nhân sự thật vào repo (repo công khai). Bản demo dùng dữ liệu hư cấu trong `src/demo.js`.
- Không được có chuỗi `<?` trong JS (Apps Script HtmlService).
- Khi đổi giao thức API (thêm/đổi action bắt buộc) hãy tăng `API_VERSION` trong `src/Core.js` và `REQUIRED_API` trong `src/ui/app0.js`.
- Giao diện chạy 3 chế độ: trong Apps Script (`google.script.run`), GitHub Pages (`fetch` POST text/plain tới `/exec`), demo (`DEMO_API`).
