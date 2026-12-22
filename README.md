# Checklist Đám Cưới (HTML / CSS / JS)

Trang web quản lý checklist & dự trù chi phí đám cưới lấy cảm hứng từ mẫu Google Sheet, chạy trực tiếp bằng HTML/CSS/JS thuần, không cần server hay cài đặt thư viện — sẵn sàng host miễn phí trên **GitHub Pages**.

## Tính năng chính

- **Khóa mật khẩu đơn giản**: Nhập mật khẩu để mở trang, có tùy chọn ghi nhớ đăng nhập và nút khóa lại nhanh.
- **Cân đối ngân sách chống chi quá tay**:
  - Ô nhập **Tiền đang có (Hạn mức)** và **Tiền mừng dự tính**.
  - Tự động tính tiền mặt còn trong tay sau khi đặt cọc/thanh toán, cảnh báo ngay khi tổng chi phí sắp chạm hoặc vượt số tiền đang có, đồng thời ước tính số tiền dư/thiếu sau tiệc cưới.
- **Đầy đủ 20 nhóm hạng mục lớn & 83 hạng mục nhỏ** (gồm đầy đủ 19 nhóm từ file mẫu + nhóm **Tiệc cưới & Đặt bàn nhà hàng**).
- **Theo dõi Đặt cọc & Còn phải trả trên từng mục và từng nhóm**:
  - Mỗi hạng mục đều có cột **Dự kiến chi**, **Thực chi**, **Đặt cọc**, **Đã TT thêm**, và tự động tính **Còn phải trả** `= (Thực chi hoặc Dự kiến chi) - Đặt cọc - Đã TT thêm`.
  - Có bộ lọc nhanh các mục *Còn phải trả*, *Đã đặt cọc*, *Đã thanh toán đủ* để kiểm tra toàn bộ danh mục trong 1 giây.
- **4 tab tương ứng 4 sheet gốc**:
  1. `Checklist danh mục` — bảng theo dõi tiến độ, người thực hiện (`VỢ`, `CHỒNG`, `CẢ 2`, `BỐ MẸ VỢ`, `BỐ MẸ CHỒNG`), chi phí, đặt cọc, còn phải trả, deadline & liên hệ.
  2. `Moodboard` — lưu link Canva/Pinterest, bảng màu cưới tùy chỉnh & ghi chú concept.
  3. `Note chỉnh ảnh` — lưu link & bảng danh sách mã ảnh cần chỉnh gửi studio.
  4. `Video cưới` — lưu link video, playlist nhạc lễ đường & ghi chú kịch bản.
- **Tự động lưu & đồng bộ**:
  - Mọi chỉnh sửa tự động lưu trên trình duyệt (`localStorage`).
  - Hỗ trợ nhập nhanh số tiền như `500k`, `2.5tr`, `15000000`.
  - Xuất/nhập file sao lưu `.json`, xuất bảng Excel `.csv`, và tải file `data.js` mới để cập nhật lên GitHub.

## Đổi mật khẩu mặc định

Mật khẩu mặc định hiện tại là: **`1234`**

Để đổi mật khẩu:
1. Mở file `data.js`.
2. Tìm dòng:
   ```js
   password: "1234",
   ```
3. Đổi `"1234"` thành mật khẩu bạn muốn (ví dụ `"cuoi2026"` hoặc ngày kỷ niệm của hai bạn), rồi lưu lại.

## Cách đưa lên GitHub Pages (miễn phí)

1. Tạo một repository mới trên [GitHub](https://github.com/new) (ví dụ tên `wedding-checklist`, để **Public**).
2. Upload toàn bộ 4 file vào repository:
   - `index.html`
   - `styles.css`
   - `data.js`
   - `app.js`
3. Vào mục **Settings** → **Pages** → ở phần **Branch**, chọn `main` và thư mục `/ (root)` → nhấn **Save**.
4. Chờ khoảng 1–2 phút, GitHub sẽ tạo link dạng:
   `https://<ten-github-cua-ban>.github.io/wedding-checklist/`

## Đồng bộ tự động 2 vợ chồng qua Google Sheet (miễn phí)

Để 2 vợ chồng cùng sửa trên 2 máy (điện thoại + máy tính) và dữ liệu tự đồng bộ:

1. Tạo 1 Google Sheet trống tại https://sheets.new.
2. Trên thanh menu Google Sheet chọn **Tiện ích mở rộng (Extensions) → Apps Script**.
3. Xóa hết code mẫu, copy toàn bộ nội dung file `google-apps-script.js` dán vào rồi bấm **Lưu (`Ctrl + S`)**.
4. Bấm **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**:
   - Chọn loại: **Ứng dụng web (Web app)**
   - **Thực thi dưới dạng (Execute as)**: *Tôi (Me)*
   - **Người có quyền truy cập (Who has access)**: *Bất kỳ ai (Anyone)*
   - Bấm **Triển khai**, cấp quyền tài khoản Google → copy link dạng `https://script.google.com/macros/s/.../exec`.
5. Dán link đó vào dòng `googleSheetUrl: "..."` trong file `data.js` rồi đẩy lên GitHub (hoặc bấm trực tiếp nút **Lưu trên máy** trên góc phải web → dán link → **Lưu & Kết nối**).

Từ đó, mỗi lần một người chỉnh sửa trên web, dữ liệu sẽ tự động lưu vào tab `Checklist` (dễ đọc như bảng Excel) và tab ẩn `_AppState` trong Google Sheet, đồng thời tự động phát hiện nếu máy kia vừa lưu bản mới hơn để tránh ghi đè nhầm!

## Mẹo đồng bộ thủ công (nếu không dùng Google Sheet)

- Nếu chỉ dùng tạm trên 1 máy: mở link là tự lưu.
- Nếu muốn gửi bản cập nhật sang máy người kia: nhấn **Sao lưu / Xuất** → **Tải file sao lưu (.json)** rồi gửi qua Zalo/Messenger để máy kia bấm **Nhập từ file (.json)**.
- Nếu muốn mọi người mở link GitHub đều thấy dữ liệu mới nhất: nhấn **Sao lưu / Xuất** → **Tải file data.js mới**, sau đó upload đè lên file `data.js` trên GitHub.
