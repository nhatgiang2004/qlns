# Hướng dẫn cài đặt App Quản lý nhân sự

App gồm 2 phần:

| Phần | Ở đâu | Việc |
|---|---|---|
| **Máy chủ** | Google Apps Script gắn với file Google Sheets (thư mục `apps-script/`) | Lưu & xử lý dữ liệu, phân quyền |
| **Giao diện** | GitHub Pages: **https://nhatgiang2004.github.io/qlns/** (thư mục `web/`) | Chạy trên máy tính & điện thoại, cài được như app |

> Vẫn có thể dùng trực tiếp link `/exec` của Apps Script (giao diện giống hệt), nhưng chỉ bản GitHub Pages mới **cài lên điện thoại có biểu tượng** được.

App chạy ngay trên file Google Sheets hồ sơ CBCNV hiện có. Toàn bộ dữ liệu nằm trong các sheet mới tên `HR_...`, các sheet cũ (DATA, Info, GĐ XÃ…) **không bị sửa**.

## 1. Gắn code vào file Google Sheets (5 phút)

1. Mở file Google Sheets hồ sơ CBCNV → menu **Tiện ích mở rộng → Apps Script**.
2. Trong trình soạn thảo:
   - Xóa nội dung `Mã.gs` mặc định, đổi tên thành **Core** rồi dán toàn bộ nội dung file `Core.gs`.
   - Bấm **＋ → Tập lệnh**, đặt tên **Server**, dán nội dung `Server.gs`.
   - Bấm **＋ → HTML**, đặt tên **Index** (đúng chữ hoa I), dán nội dung `Index.html`.
   - (Tùy chọn) **Cài đặt dự án ⚙ → Hiển thị tệp kê khai "appsscript.json"** rồi dán nội dung `appsscript.json` để đặt múi giờ Việt Nam. Nếu không, hãy đặt múi giờ dự án là *(GMT+07:00) Hồ Chí Minh*.
3. Bấm **💾 Lưu**.

## 2. Khởi tạo & chuyển dữ liệu cũ

1. Quay lại file Sheets, tải lại trang (F5). Sẽ xuất hiện menu **🧑‍💼 Nhân sự**.
2. Chọn **🧑‍💼 Nhân sự → 1. Khởi tạo hệ thống** → cấp quyền khi Google hỏi (chọn tài khoản → Nâng cao → Đi tới dự án → Cho phép).
   - Tạo các sheet `HR_NhanVien`, `HR_HopDong`, `HR_LichSu`, `HR_NghiPhep`, `HR_BangCong`, `HR_ChamCongLog`, `HR_TaiKhoan`, `HR_CauHinh`…
   - Tạo 8 loại hợp đồng mặc định và tài khoản **admin / admin123**.
3. Chọn **2. Chuyển dữ liệu từ sheet DATA**:
   - Đọc sheet `DATA` (đủ 36 cột: Mã cán bộ, CCCD, Đảng viên, Số TK…).
   - Tạo chi nhánh theo cột "Tên xã mới" (Bưu điện xã Thiệu Hóa / Trung / Toán / Tiến / Quang). Dòng nào trống cột này thì lấy theo Mã BC trong sheet `DS_DIEM_PHUCVU`.
   - Phòng ban = cột "Bộ phận", chức danh = cột "Chức vụ".
   - Loại HĐ: Chính thức → HĐ không xác định thời hạn; HĐ 1 công việc; Lao động thuê khoán; nhóm "Cộng tác viên ngoài" → Cộng tác viên.
   - Người thuộc nhóm "Đã nghỉ việc" được ghi trạng thái Nghỉ việc (giữ ghi chú "điều chuyển").
   - Sơ đồ tổ chức: Giám đốc → giám đốc các bưu điện xã (theo sheet `GĐ XÃ`) → nhân viên. Người phụ trách BCVH quản lý tổ Bưu cục Vận hành.
   - Chạy lại lần nữa sẽ chỉ thêm người chưa có (so theo Mã cán bộ / CCCD).
4. (Tùy chọn) **3. Tạo tài khoản cho nhân viên**: tên đăng nhập = mã NV (VD `nv0001`), mật khẩu = ngày sinh `ddmmyyyy`. Nhân viên phải đổi mật khẩu ở lần đăng nhập đầu.

> ⚠️ Dữ liệu cũ không có **ngày ký / ngày hết hạn hợp đồng** và **lương**. Sau khi chuyển, hãy cập nhật qua nút *Ký HĐ mới* / *Điều chỉnh lương* trên từng hồ sơ, hoặc nhập Excel. Khi đó cảnh báo hết hạn và quỹ lương mới có số liệu.

## 3. Triển khai thành web app (dùng trên điện thoại)

1. *(Bỏ qua nếu đã cấu hình tự triển khai ở mục 12)* Trong Apps Script: **Triển khai → Tùy chọn triển khai mới → ⚙ Ứng dụng web**.
2. Điền:
   - *Thực thi với tư cách*: **Tôi** (tài khoản chủ file).
   - *Người có quyền truy cập*: **Bất kỳ ai** (nhân viên không cần tài khoản Google; app có đăng nhập riêng). Nếu đơn vị dùng Google Workspace, có thể chọn "Bất kỳ ai trong [tên miền]".
3. Bấm **Triển khai**, sao chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`) và gửi cho mọi người.
4. Trên điện thoại: mở link bằng Chrome/Safari → **Thêm vào màn hình chính** để dùng như app.
5. Khi sửa code: **Triển khai → Quản lý bản triển khai → ✎ → Phiên bản: Phiên bản mới → Triển khai** (URL giữ nguyên).

## 4. Việc nên làm sau khi cài

| Việc | Ở đâu |
|---|---|
| Đổi mật khẩu admin | Đăng nhập lần đầu sẽ bắt buộc |
| Tạo tài khoản Nhân sự / Chỉ xem theo từng bưu điện xã | Tài khoản & phân quyền |
| Nhập khung lương cho chức danh | Danh mục → Chức danh & khung lương |
| Khai báo định biên (số người cần cho từng vị trí) | Định biên & khung lương |
| Đặt logo công ty (dán link ảnh) và tên đơn vị | Cấu hình → *Logo công ty* |
| Chọn **bố cục màu** (11 bộ mẫu kể cả chế độ tối, chỉnh riêng 10 vùng màu) | Cấu hình → *Bố cục màu giao diện* |
| Kiểm tra ngày lễ năm sau, giờ vào chuẩn, công chuẩn | Cấu hình |
| Nhận email cảnh báo mỗi sáng | Cấu hình `email_canh_bao` + menu *Cài nhắc việc hằng ngày* |

## 5. Phân quyền

| Vai trò | Quyền |
|---|---|
| **Quản trị** | Toàn quyền (kể cả *Đặt lại MK* cho tài khoản bất kỳ → mật khẩu về `123456`, người dùng phải đổi khi đăng nhập): danh mục, tài khoản, cấu hình, xóa hồ sơ, mở khóa bảng công |
| **Nhân sự** | Thêm/sửa hồ sơ, ký HĐ, điều chuyển, lương, nghỉ việc, duyệt phép, chấm công, nhập Excel — chỉ trong các chi nhánh được giao |
| **Chỉ xem** | Xem hồ sơ, báo cáo, bảng công của các chi nhánh được giao; có thể ẩn lương (cấu hình `an_luong_chi_xem = 1`) |
| **Nhân viên** | Xem hồ sơ của mình, chấm công vào/ra (có GPS), tạo/hủy đơn nghỉ, xem quỹ phép và bảng công của mình |

Phân quyền được kiểm tra ở máy chủ, không chỉ ẩn nút trên giao diện. Nên chỉ chia sẻ file Google Sheets cho người quản trị: ai có quyền mở file vẫn đọc được mọi dữ liệu trong sheet.

## 6. Quy tắc tính tự động

- **Ngày hết hạn HĐ** = ngày bắt đầu + thời hạn của loại HĐ − 1 ngày (VD: 12 tháng từ 01/12/2026 → 30/11/2027; thử việc 60 ngày). HĐ không xác định thời hạn thì để trống.
- **Ký chính thức / Gia hạn** (một bước): ngày bắt đầu mặc định = ngày sau ngày hết hạn cũ; HĐ cũ chuyển "Đã thay thế"; tự ghi lịch sử và cập nhật hồ sơ.
- **Điều chuyển / Điều chỉnh lương có ngày hiệu lực**: ngày tương lai thì lưu ở trạng thái "Chờ hiệu lực" và tự áp dụng khi đến ngày (lúc có người mở app, hoặc 7h sáng nếu đã cài nhắc việc). Có thể hủy trước ngày hiệu lực.
- **Phép năm** = 12 ngày + 1 ngày cho mỗi đủ 5 năm làm việc (Điều 113–114 BLLĐ 2019), tính theo tỷ lệ tháng nếu vào làm hoặc nghỉ việc trong năm. Loại HĐ không đánh dấu "Có phép năm" (thuê khoán, CTV) thì không có phép. Số ngày nghỉ trên đơn tự trừ Chủ nhật và ngày lễ.
- **Chấm công**: ký hiệu X (đủ công), N (nửa công), CT, P, P/2, R, L, Ô, TS, KL, V. Nút *Tự điền* lấy ngày lễ, đơn nghỉ đã duyệt và lượt chấm vào/ra. *Lương theo công* = (lương + phụ cấp) ÷ công chuẩn × công hưởng lương. Khóa tháng xong thì chỉ Quản trị mở lại được.
- **Cảnh báo trùng**: trùng mã NV hoặc CCCD thì chặn không cho lưu; trùng SĐT hoặc email thì hỏi xác nhận trước khi lưu.

## 7. Nhập Excel hàng loạt

Mục **Nhập từ Excel → Tải file mẫu**. App nhận cả tiêu đề cột giống sheet DATA cũ ("Mã cán bộ", "Họ và tên", "Số CCCD", "Chức vụ", "Bộ phận"…). Trước khi ghi, app kiểm tra ngày sai định dạng, số điện thoại không đủ 10 số, CCCD không đủ 12 số, email sai, danh mục chưa có và trùng lặp (trong file và với dữ liệu đã có). Dòng lỗi được bỏ qua và liệt kê lại cho bạn.

## 8. Tài liệu & ảnh

Tệp tải lên được lưu vào thư mục Drive **"HR - Tài liệu nhân sự"** của chủ file, mỗi nhân viên một thư mục con, chia sẻ "ai có link thì xem được". Ảnh đại diện tự thu nhỏ về 480px. Bạn cũng có thể dán link Drive có sẵn thay vì tải tệp.

## 9. Logo công ty

Vào **Cấu hình → Logo công ty**, dán link ảnh (bắt đầu bằng `https://`), xem trước ngay bên cạnh rồi bấm **Lưu cấu hình**. Logo hiện ở màn hình đăng nhập, đầu thanh menu bên trái và thanh trên cùng khi dùng điện thoại.

- Ảnh để trên **Google Drive**: chuột phải → *Chia sẻ* → *Bất kỳ ai có đường liên kết* → *Người xem*, rồi *Sao chép đường liên kết* và dán vào. App tự chuyển link chia sẻ thành link ảnh.
- Hoặc dùng link ảnh trực tiếp kết thúc bằng `.png` / `.jpg` (VD ảnh trên website công ty).
- Nên dùng ảnh nền trong suốt, cao ~100–200px. Link hỏng hoặc chưa chia sẻ công khai thì app tự hiện chữ "HR" thay thế.

## 10. Mở trang trong tab mới & đăng nhập

- Mỗi mục menu và mỗi link trong app có địa chỉ riêng dạng `.../exec?page=nv`, `.../exec?page=cham-cong`… Bạn có thể **chuột giữa / Ctrl + click / chuột phải → Mở trong tab mới**, đánh dấu trang (bookmark) hoặc gửi link cho đồng nghiệp.
- Các tab mở cùng trình duyệt dùng chung một lần đăng nhập.
- Có tick **Ghi nhớ đăng nhập**: giữ đăng nhập 30 ngày. Không tick: tự đăng xuất sau 6 giờ không sử dụng. Bấm **Đăng xuất** để thoát ngay (nên làm khi dùng máy chung).

## 11. Chạy trên GitHub Pages & cài app lên điện thoại

**Bật GitHub Pages (làm 1 lần):** vào kho https://github.com/nhatgiang2004/qlns → **Settings → Pages**. Chọn nguồn **GitHub Actions** (khuyên dùng) hoặc **Deploy from a branch → main / (root)** — cả hai đều chạy. Vài phút sau app chạy ở **https://nhatgiang2004.github.io/qlns/** (tự chuyển tới `/qlns/web/`).

**Kết nối máy chủ:** mở tệp `web/config.js` trên GitHub (bấm ✎), điền link `/exec` của Apps Script vào `window.HR_API_URL = '...'` → *Commit changes*. Mọi người mở app là vào thẳng màn hình đăng nhập. Nếu để trống, app sẽ hỏi link ở lần mở đầu tiên trên mỗi thiết bị.

> Bản triển khai Apps Script phải chọn *Người có quyền truy cập: **Bất kỳ ai*** thì GitHub Pages mới gọi được.

**Cài app có biểu tượng:**
- **Android (Chrome):** mở link → menu **⋮** → **Cài đặt ứng dụng** (hoặc bấm *Cài app lên điện thoại* trong menu của app).
- **iPhone (Safari):** mở link → nút **Chia sẻ** → **Thêm vào MH chính**.
- **Máy tính (Chrome/Edge):** biểu tượng cài đặt ở cuối thanh địa chỉ.

Biểu tượng nằm trong `web/icons/`. Muốn đổi màu biểu tượng: sửa màu trong `tools/make_icons.py` rồi chạy `python3 tools/make_icons.py`, hoặc thay trực tiếp các tệp PNG cùng kích thước.

**Báo phiên bản mới:** mỗi lần cập nhật code, số phiên bản (ngày-giờ) thay đổi. App đang mở sẽ hiện thông báo **"Có phiên bản mới"** kèm nội dung thay đổi và nút **Cập nhật** (tự kiểm tra khi mở app, khi quay lại app và mỗi 10 phút). Nếu máy chủ Apps Script chưa được cập nhật tương ứng, tài khoản Quản trị sẽ thấy cảnh báo đỏ để cập nhật máy chủ.

## 12. Tự động triển khai khi sửa code (GitHub Actions)

- **Giao diện (`web/`)**: mỗi lần có code mới trên nhánh `main`, workflow *Triển khai GitHub Pages* tự cập nhật trang — không cần làm gì.
- **Máy chủ (`apps-script/`)**: workflow *Triển khai Apps Script* tự đẩy mã lên Apps Script và cập nhật bản triển khai (giữ nguyên link `/exec`). Cần cấu hình 1 lần:
  1. Bật Apps Script API: https://script.google.com/home/usersettings → **Google Apps Script API: Bật**.
  2. Trên máy tính có Node.js: `npm i -g @google/clasp@2.4.2` → `clasp login` (đăng nhập tài khoản chủ file Sheets). Mở tệp `~/.clasprc.json` vừa tạo, sao chép toàn bộ nội dung.
  3. Trong GitHub: **Settings → Secrets and variables → Actions → New repository secret**, tạo 3 secret:
     - `CLASPRC_JSON` = nội dung tệp `.clasprc.json`
     - `SCRIPT_ID` = Apps Script → ⚙ *Cài đặt dự án* → **ID tập lệnh**
     - `DEPLOYMENT_ID` = Apps Script → *Triển khai → Quản lý bản triển khai* → **ID bản triển khai** của ứng dụng web
  4. Vào **Actions → Triển khai Apps Script → Run workflow** để chạy thử.

  Chưa cấu hình thì workflow tự bỏ qua (chỉ cảnh báo), bạn vẫn có thể dán tay 3 tệp trong `apps-script/` như mục 1.

## 13. Mẫu hợp đồng (in ký lại hợp đồng)
- Menu **Nhân sự → Mẫu hợp đồng**. Quản trị bấm **Nạp mẫu có sẵn** để thêm 3 mẫu BĐ-VHX năm 2026 (Nhân viên VHX 1; VHX ghép Phát xã; Phát xã kiêm VHX – Nhân viên 2).
- **Sửa mẫu**: sửa trực tiếp như Word (đậm, căn lề, ngắt trang…), chèn *trường tự điền* như `{{ho_ten}}`, `{{HO_TEN}}` (in hoa), `{{cccd}}`, `{{ngay_bd_hd}}`, `{{luong_chu}}`… hoặc **Từ tệp Word** (.docx) để thay nội dung — app tự nhận diện các chỗ "……" quen thuộc thành trường.
- **Nhân viên nào dùng mẫu nào**: bấm **Nhân viên áp dụng** để gán; hoặc đặt *Gợi ý tự động* theo chức danh / phòng ban / loại HĐ trong trình sửa mẫu. Cũng chọn được ở ô "Mẫu hợp đồng" khi Sửa hồ sơ.
- **In**: trong hồ sơ nhân viên bấm **In hợp đồng** (chọn ngày ký, số HĐ, thời hạn; sửa được trước khi in; **In** hoặc **Tải Word**). In nhiều người: nút **In hàng loạt** ở từng mẫu (đánh số HĐ tự động, có thể ghi nhận luôn là ký lại hợp đồng).
- Khai báo thông tin **Bên A** (người đại diện, chức vụ, tài khoản, địa chỉ, điện thoại, fax, MST, địa danh) trong **Cấu hình** để in đầy đủ. Chỗ thiếu dữ liệu sẽ in dấu chấm để điền tay.

## 14. Khắc phục sự cố

- **Quên mật khẩu admin** → menu *🧑‍💼 Nhân sự → Đặt lại mật khẩu admin* (về `admin123`).
- **Báo "Hệ thống đang bận"** → nhiều người lưu cùng lúc, thử lại sau vài giây.
- **Bấm menu không chuyển trang / giao diện cũ** → bạn chưa tạo *Phiên bản mới* khi triển khai lại (mục 3.5).
- **Bản GitHub Pages báo "Không kết nối được"** → kiểm tra link `/exec` (không dùng link `/dev`), bản triển khai để *Bất kỳ ai*, và máy chủ đã có `Server.gs` mới (có hàm `doPost`).
- **Không thấy nút cài app** → app đã được cài, hoặc đang mở trong trình duyệt nhúng (Zalo, Facebook…): hãy mở bằng Chrome/Safari.
- **Biểu đồ / Excel không hiện** → mạng chặn `cdn.jsdelivr.net`.
- **Giới hạn Google**: phù hợp vài trăm nhân viên. Mỗi thao tác mất khoảng 1–3 giây vì Apps Script phải đọc và ghi Google Sheets.
